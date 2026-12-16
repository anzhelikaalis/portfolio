const technologyTabList = document.querySelector('.stack [role="tablist"]');
const technologyTabs = [...technologyTabList.querySelectorAll('[role="tab"]')];

function selectTechnologyTab(selectedTab) {
  for (const tab of technologyTabs) {
    const selected = tab === selectedTab;
    tab.classList.toggle('button-primary', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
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
