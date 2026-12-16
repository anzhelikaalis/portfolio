const technologyTabList = document.querySelector('.stack [role="tablist"]');
const technologyTabs = [...technologyTabList.querySelectorAll('[role="tab"]')];
const technologyThumb = document.createElement('span');
technologyThumb.className = 'category-thumb';
technologyThumb.setAttribute('aria-hidden', 'true');
technologyThumb.hidden = true;
technologyTabList.prepend(technologyThumb);
const technologyReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let technologyGlide;

function glideTechnologyThumb(from, to) {
  const list = technologyTabList.getBoundingClientRect();
  const frame = (left, top, width, height, scaleY = 1) => ({
    transform: `translate(${left - list.left + technologyTabList.scrollLeft}px, ${top - list.top}px) scaleY(${scaleY})`,
    width: `${width}px`,
    height: `${height}px`,
  });
  const movingRight = to.left >= from.left;
  const stretchLeft = movingRight ? from.left + (to.left - from.left) * .35 : to.left;
  const stretchRight = movingRight ? to.right : from.right + (to.right - from.right) * .35;

  technologyThumb.hidden = false;
  const glide = technologyThumb.animate([
    frame(from.left, from.top, from.width, from.height),
    { ...frame(stretchLeft, (from.top + to.top) / 2, stretchRight - stretchLeft, to.height, .94), offset: .47 },
    frame(to.left, to.top, to.width, to.height),
  ], { duration: 420, easing: 'cubic-bezier(.22, .75, .25, 1)' });
  technologyGlide = glide;
  glide.onfinish = () => {
    technologyThumb.hidden = true;
    technologyGlide = undefined;
  };
}

function selectTechnologyTab(selectedTab) {
  const previous = technologyTabs.find(tab => tab.getAttribute('aria-selected') === 'true');
  if (previous === selectedTab) return;

  const from = (technologyGlide ? technologyThumb : previous)?.getBoundingClientRect();
  technologyGlide?.cancel();
  technologyGlide = undefined;
  technologyThumb.hidden = true;

  for (const tab of technologyTabs) {
    const selected = tab === selectedTab;
    tab.classList.toggle('button-primary', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  }

  if (from && !technologyReducedMotion.matches && technologyThumb.animate) {
    glideTechnologyThumb(from, selectedTab.getBoundingClientRect());
  }
}

technologyTabList.addEventListener('click', event => {
  const tab = event.target.closest('[role="tab"]');
  if (tab && !tab.disabled) selectTechnologyTab(tab);
});

technologyTabList.addEventListener('keydown', event => {
  const enabledTabs = technologyTabs.filter(tab => !tab.disabled);
  const index = enabledTabs.indexOf(event.target);
  if (index < 0) return;

  const last = enabledTabs.length - 1;
  let next;
  switch (event.key) {
    case 'ArrowRight': next = (index + 1) % enabledTabs.length; break;
    case 'ArrowLeft': next = (index + last) % enabledTabs.length; break;
    case 'Home': next = 0; break;
    case 'End': next = last; break;
    default: return;
  }
  event.preventDefault();
  selectTechnologyTab(enabledTabs[next]);
  enabledTabs[next].focus();
});
