(() => {
  const navigation = document.querySelector('#site-navigation');
  const sections = [...navigation.querySelectorAll('a[href^="#"]')]
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(({ section }) => section)
    .sort((a, b) => a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);

  let activeLink;
  let frame;

  function updateCurrentSection() {
    frame = undefined;

    const root = document.documentElement;
    const activationLine = parseFloat(getComputedStyle(root).scrollPaddingTop) + 24;
    const scrollLimit = root.scrollHeight - root.clientHeight;
    const atBottom = scrollLimit > 0 && window.scrollY >= scrollLimit - 2;
    const current = atBottom ? sections.at(-1) : sections.findLast(
      ({ section }) => section.getBoundingClientRect().top <= activationLine
    );

    if (activeLink !== current?.link) {
      activeLink?.removeAttribute('aria-current');
      activeLink = current?.link;
      activeLink?.setAttribute('aria-current', 'location');
    }

    if (activeLink && navigation.offsetWidth) {
      const linkBounds = activeLink.getBoundingClientRect();
      const navigationBounds = navigation.getBoundingClientRect();
      navigation.style.setProperty('--section-indicator-offset', `${linkBounds.left - navigationBounds.left}px`);
      navigation.style.setProperty('--section-indicator-width', `${linkBounds.width}px`);
    }
  }

  function scheduleUpdate() {
    frame ??= requestAnimationFrame(updateCurrentSection);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('hashchange', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);

  const observer = new ResizeObserver(scheduleUpdate);
  observer.observe(document.body);
  for (const { link } of sections) observer.observe(link);
  scheduleUpdate();
})();
