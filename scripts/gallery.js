const gallery = document.querySelector('[data-gallery]');
const results = gallery.querySelector('[data-gallery-results]');
const dialog = gallery.querySelector('dialog');
const method = gallery.dataset.method || ['handmade', 'cnc'].find((name) => new URLSearchParams(location.search).get('method') === name);
const category = gallery.dataset.gallery;
const root = new URL('../', document.currentScript.src);
let current = 0;
let activeTile;
let tiles = Array.from(results.querySelectorAll('.catalog-tile'));

document.querySelector('.nav-toggle')?.addEventListener('click', () => {
  document.querySelector('.nav-menu').classList.toggle('nav-menu_visible');
});

if (method && !gallery.dataset.method) {
  gallery.querySelector('h1')?.prepend(method === 'cnc' ? 'CNC ' : 'Handmade ');
}

function showPhoto(index) {
  if (!tiles.length) return;
  current = (index + tiles.length) % tiles.length;
  const thumb = tiles[current].querySelector('img');
  const image = dialog.querySelector('img');
  image.src = thumb.src;
  image.alt = thumb.alt;
  dialog.querySelector('p').textContent = thumb.alt + ' · ' + (current + 1) + ' of ' + tiles.length;
}

results.addEventListener('click', (event) => {
  const tile = event.target.closest('.catalog-tile');
  const index = tiles.indexOf(tile);
  if (index < 0 || typeof dialog.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  activeTile = tile;
  showPhoto(index);
  dialog.showModal();
});

dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
dialog.querySelector('[data-prev]').addEventListener('click', () => showPhoto(current - 1));
dialog.querySelector('[data-next]').addEventListener('click', () => showPhoto(current + 1));
dialog.addEventListener('close', () => activeTile?.focus());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showPhoto(current - 1);
  if (event.key === 'ArrowRight') showPhoto(current + 1);
});

async function refreshGallery() {
  const response = await fetch(new URL('data/gallery.json', root), { cache: 'no-cache' });
  if (!response.ok) return;
  const manifest = await response.json();
  const groups = new Map();
  for (const entry of manifest) {
    if (entry.category !== category || (method && entry.method !== method)) continue;
    if (!/^images\/[a-zA-Z0-9_./-]+$/.test(entry.src) || entry.src.includes('..')) continue;
    const label = gallery.hasAttribute('data-flat') ? '' : entry.method === 'archive' ? 'More gold designs' : entry.group || '';
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(entry);
  }
  if (!groups.size || dialog.open) return;
  const rendered = document.createDocumentFragment();
  for (const [label, group] of groups) {
    const block = document.createElement('div');
    block.className = 'catalog-block';
    if (label) {
      const heading = document.createElement('h2');
      heading.textContent = label;
      block.append(heading);
    }
    const grid = document.createElement('div');
    grid.className = 'catalog-grid';
    for (const entry of group) {
      const tile = document.createElement('a');
      tile.className = 'catalog-tile';
      tile.href = new URL(entry.src, root);
      const image = document.createElement('img');
      image.src = tile.href;
      image.alt = entry.alt;
      image.loading = 'lazy';
      image.decoding = 'async';
      tile.append(image);
      grid.append(tile);
    }
    block.append(grid);
    rendered.append(block);
  }
  results.replaceChildren(rendered);
  tiles = Array.from(results.querySelectorAll('.catalog-tile'));
}

if (location.protocol !== 'file:') {
  refreshGallery().catch(() => {
    if (!tiles.length) results.textContent = 'The gallery could not load. Please refresh to try again.';
  });
}
