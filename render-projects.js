const projectList = document.querySelector('#project-list');
const projectTemplate = document.querySelector('#project-card');

function projectImage(src, alt = '') {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  img.loading = 'lazy';
  return img;
}

for (const project of projects) {
  const card = projectTemplate.content.firstElementChild.cloneNode(true);
  card.classList.toggle('project-pending', !project.preview);

  const mark = card.querySelector('.project-mark');
  if (project.logo) {
    mark.src = project.logo;
  } else {
    mark.remove();
  }
  card.querySelector('h3').textContent = project.title;
  card.querySelector('p').textContent = project.description;

  const media = card.querySelector('.project-media');
  media.id = project.id + '-preview';

  if (project.preview) {
    if (project.preview.className) media.classList.add(project.preview.className);
    media.append(projectImage(project.preview.src, project.preview.alt));
  } else {
    media.classList.add('coming');
    const icon = document.createElement('span');
    icon.className = 'coming-icon';
    icon.append(projectImage('assets/GraphicNdaAndProjectStates.svg'));
    const status = document.createElement('span');
    status.textContent = project.status || 'Coming soon';
    media.append(icon, status);
  }

  if (project.year) {
    const year = document.createElement('span');
    year.className = 'year';
    year.textContent = project.year;
    media.prepend(year);
  }

  const tiles = card.querySelector('.project-tiles');
  for (const src of project.tiles || []) {
    const tile = document.createElement('span');
    if (src) tile.append(projectImage(src));
    tiles.append(tile);
  }

  const actions = card.querySelector('.project-actions');
  for (const button of project.buttons || []) {
    const action = document.createElement(button.url ? 'a' : 'span');
    action.className = button.primary ? 'button button-primary' : 'button';
    action.textContent = button.label;
    if (button.url) {
      action.href = button.url;
    } else {
      action.setAttribute('aria-disabled', 'true');
    }
    if (button.arrow) action.append(projectImage('assets/Variant6.svg'));
    actions.append(action);
  }

  projectList.append(card);
}
