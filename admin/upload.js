const connection = document.querySelector('#connection');
const publisher = document.querySelector('#publisher');
const status = document.querySelector('#status');
const fileInput = document.querySelector('#files');
const preview = document.querySelector('#preview');
const collection = document.querySelector('#collection');
const group = document.querySelector('#group');
const repoInput = document.querySelector('#repo');
const tokenInput = document.querySelector('#token');
const branchInput = document.querySelector('#branch');
const replacement = document.querySelector('#replace-photo');
const replacementPanel = document.querySelector('#cnc-replacement');
const replacementPreview = document.querySelector('#replace-preview');
const manifestPath = 'data/gallery.json';
const api = 'https://api.github.com';
const maxPhotos = 15;
let session;
let pendingBatch;
let savedEntries = [];
let previewURLs = [];

repoInput.value = localStorage.getItem('azza-website-repository') || '';
branchInput.value = localStorage.getItem('azza-website-branch') || '';

function message(text, isError = false) {
  status.textContent = text;
  status.dataset.error = String(isError);
}

async function request(path, token, payload, method = payload ? 'POST' : 'GET') {
  const response = await fetch(api + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(payload && { 'Content-Type': 'application/json' }),
    },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.message || 'GitHub could not complete this request.');
    error.status = response.status;
    throw error;
  }
  return result;
}

function repositoryName(value) {
  const name = value.trim().replace(/^https:\/\/github\.com\//i, '').replace(/\/$/, '').replace(/\.git$/, '');
  if (!/^[a-z\d][a-z\d-]*\/[a-z\d_.-]+$/i.test(name)) throw new Error('Enter a GitHub repository such as owner/azza-jewels.');
  return name;
}

function clearFiles() {
  for (const url of previewURLs) URL.revokeObjectURL(url);
  previewURLs = [];
  preview.replaceChildren();
}

connection.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = connection.querySelector('button');
  button.disabled = true;
  try {
    const repo = repositoryName(repoInput.value);
    const path = '/repos/' + repo;
    const token = tokenInput.value.trim();
    const metadata = await request(path, token);
    const branch = branchInput.value.trim() || metadata.default_branch;
    const ref = branch.split('/').map(encodeURIComponent).join('/');
    const contents = await request(path + '/contents/' + manifestPath + '?ref=' + encodeURIComponent(branch), token);
    savedEntries = JSON.parse(decodeContent(contents.content));
    session = { path, token, ref };
    tokenInput.value = '';
    localStorage.setItem('azza-website-repository', repo);
    localStorage.setItem('azza-website-branch', branchInput.value.trim());
    connection.hidden = true;
    publisher.hidden = false;
    collection.focus();
    message('Connected to ' + repo + '.');
  } catch (error) {
    message('Could not connect. ' + error.message, true);
  } finally {
    button.disabled = false;
  }
});

document.querySelector('#disconnect').addEventListener('click', () => {
  session = undefined;
  pendingBatch = undefined;
  publisher.reset();
  updateReplacementOptions();
  clearFiles();
  publisher.hidden = true;
  connection.hidden = false;
  document.querySelector('#necklace-style').hidden = true;
  tokenInput.focus();
  message('Disconnected.');
});

function updateReplacementOptions() {
  const [method, category] = collection.value.split(':');
  replacementPanel.hidden = method !== 'cnc';
  replacement.replaceChildren(new Option('Add new photos', ''));
  replacementPreview.replaceChildren();
  if (method !== 'cnc') return;
  const matches = savedEntries.filter((entry) => entry.method === method && entry.category === category);
  matches.forEach((entry, index) => replacement.add(new Option((index + 1) + '. ' + entry.alt, entry.src)));
}

replacement.addEventListener('change', () => {
  pendingBatch = undefined;
  replacementPreview.replaceChildren();
  const selected = savedEntries.find((entry) => entry.src === replacement.value);
  if (!selected || !/^images\/[a-zA-Z0-9_./-]+$/.test(selected.src) || selected.src.includes('..')) return;
  const image = document.createElement('img');
  image.src = '../' + selected.src;
  image.alt = selected.alt;
  replacementPreview.append(image);
});

collection.addEventListener('change', () => {
  updateReplacementOptions();
  const visible = collection.value === 'handmade:necklaces';
  document.querySelector('#necklace-style').hidden = !visible;
  if (!visible) group.value = '';
  pendingBatch = undefined;
});
group.addEventListener('change', () => { pendingBatch = undefined; });

fileInput.addEventListener('change', () => {
  pendingBatch = undefined;
  clearFiles();
  if (fileInput.files.length > maxPhotos) {
    fileInput.value = '';
    message('Choose up to ' + maxPhotos + ' photos at a time.', true);
    return;
  }
  for (const file of fileInput.files) {
    const image = document.createElement('img');
    image.alt = file.name;
    const url = URL.createObjectURL(file);
    previewURLs.push(url);
    image.src = url;
    preview.append(image);
  }
  message(fileInput.files.length ? fileInput.files.length + ' photo(s) selected.' : '');
});

async function preparePhoto(file, method, category) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Choose JPEG, PNG or WebP product photos.');
  }
  if (file.size > 25 * 1024 * 1024) throw new Error(file.name + ' exceeds the 25 MB limit.');
  const bitmap = await createImageBitmap(file);
  let data;
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    data = canvas.toDataURL('image/webp', .91);
  } finally {
    bitmap.close();
  }
  const [header, content] = data.split(',');
  const extension = header.includes('image/webp') ? 'webp' : 'png';
  const src = 'images/uploads/' + crypto.randomUUID() + '.' + extension;
  const alt = { bangles: 'Gold bangles', necklaces: 'Gold necklace', pendants: 'Gold pendant', anklets: 'Gold anklet' }[category];
  return { entry: { src, method, category, alt, ...(group.value && { group: group.value }) }, content };
}

function decodeContent(content) {
  return new TextDecoder().decode(Uint8Array.from(atob(content), (char) => char.charCodeAt(0)));
}

async function publishBatch(photos, head) {
  const { path, token, ref } = session;
  const reference = await request(path + '/git/ref/heads/' + ref, token);
  const parent = reference.object.sha;
  const commit = await request(path + '/git/commits/' + parent, token);
  const contents = await request(path + '/contents/' + manifestPath + '?ref=' + parent, token);
  const entries = JSON.parse(decodeContent(contents.content));
  const newPhotos = photos.filter(({ entry }) => !entries.some(({ src }) => src === entry.src));
  if (!newPhotos.length) {
    savedEntries = entries;
    return parent;
  }
  const original = newPhotos[0].replaces;
  const replaceIndex = original ? entries.findIndex(({ src, method, category }) =>
    src === original && method === newPhotos[0].entry.method && category === newPhotos[0].entry.category) : -1;
  if (original && replaceIndex < 0) throw new Error('This photo changed on GitHub. Reconnect to refresh the collection.');

  const tree = [];
  for (const photo of newPhotos) {
    if (!photo.sha) {
      const blob = await request(path + '/git/blobs', token, { content: photo.content, encoding: 'base64' });
      photo.sha = blob.sha;
    }
    tree.push({ path: photo.entry.src, mode: '100644', type: 'blob', sha: photo.sha });
  }
  if (original) {
    entries[replaceIndex] = { ...entries[replaceIndex], src: newPhotos[0].entry.src };
  } else {
    entries.unshift(...newPhotos.map(({ entry }) => entry));
  }
  tree.push({ path: manifestPath, mode: '100644', type: 'blob', content: JSON.stringify(entries, null, 2) + '\n' });
  const updatedTree = await request(path + '/git/trees', token, { base_tree: commit.tree.sha, tree });
  const next = await request(path + '/git/commits', token, {
    message: original ? 'Replace CNC collection photo' : 'Add ' + newPhotos.length + ' collection photo(s)',
    tree: updatedTree.sha,
    parents: [parent],
  });
  try {
    await request(path + '/git/refs/heads/' + ref, token, { sha: next.sha, force: false }, 'PATCH');
  } catch (error) {
    if ([409, 422].includes(error.status) && !head) {
      const latest = await request(path + '/git/ref/heads/' + ref, token);
      if (latest.object.sha !== parent) return publishBatch(photos, parent);
    }
    throw error;
  }
  savedEntries = entries;
  return next.sha;
}

publisher.addEventListener('submit', async (event) => {
  event.preventDefault();
  const controls = [...publisher.elements];
  controls.forEach((control) => { control.disabled = true; });
  message('Preparing photos…');
  try {
    const [method, category] = collection.value.split(':');
    if (replacement.value && fileInput.files.length !== 1) throw new Error('Choose exactly one replacement photo.');
    if (!pendingBatch) {
      pendingBatch = await Promise.all([...fileInput.files].map((file) => preparePhoto(file, method, category)));
      if (replacement.value) pendingBatch[0].replaces = replacement.value;
    }
    message('Publishing ' + pendingBatch.length + ' photo(s)…');
    await publishBatch(pendingBatch);
    const count = pendingBatch.length;
    pendingBatch = undefined;
    fileInput.value = '';
    clearFiles();
    updateReplacementOptions();
    message(count + ' photo(s) saved to GitHub. They’ll appear after the website finishes deploying.');
  } catch (error) {
    message('Could not publish. ' + error.message + ' You can retry this batch.', true);
  } finally {
    controls.forEach((control) => { control.disabled = false; });
  }
});
