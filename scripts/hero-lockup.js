const lockup = document.querySelector('.oman-hero-lockup');
const heading = lockup.querySelector('h1');
const line = lockup.querySelector('.oman-hero-subtitle span');

function fitSubtitle() {
  line.style.fontSize = '';
  const titleWidth = heading.getBoundingClientRect().width;
  const lineWidth = line.getBoundingClientRect().width;
  if (titleWidth && lineWidth) {
    const fontSize = parseFloat(getComputedStyle(line).fontSize);
    line.style.fontSize = (fontSize * titleWidth / lineWidth) + 'px';
  }
}

fitSubtitle();
document.fonts.ready.then(fitSubtitle);
const fitObserver = new ResizeObserver(fitSubtitle);
fitObserver.observe(heading);
