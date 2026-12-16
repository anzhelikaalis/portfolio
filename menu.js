const siteHeader = document.querySelector('.site-header');
const menuToggle = siteHeader.querySelector('.menu-toggle');
const siteNavigation = siteHeader.querySelector('#site-navigation');
const mobileLayout = window.matchMedia('(max-width: 650px)');

function setMenuOpen(open) {
  siteHeader.toggleAttribute('data-menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', () => {
  const opening = !siteHeader.hasAttribute('data-menu-open');
  setMenuOpen(opening);
  if (opening) siteNavigation.querySelector('a').focus({ preventScroll: true });
});

siteNavigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});

document.addEventListener('click', event => {
  if (!siteHeader.contains(event.target) && siteHeader.hasAttribute('data-menu-open')) {
    setMenuOpen(false);
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && siteHeader.hasAttribute('data-menu-open')) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

mobileLayout.addEventListener('change', () => setMenuOpen(false));
