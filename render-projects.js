const projectList = document.querySelector('#project-list');
const projectTemplate = document.querySelector('#project-card');
const projectArrow = document.querySelector('#project-link-arrow').content.firstElementChild;
const projectImageDialog = document.querySelector('.project-image-dialog');
let enlargedProjectImage = projectImageDialog.querySelector('img');
const projectImageNavigation = projectImageDialog.querySelector('.project-image-navigation');
let openedProjectImages = [];
let openedProjectImageIndex = 0;
let projectImageRequest = 0;

async function showProjectImage(index, animate = false) {
  const request = ++projectImageRequest;
  openedProjectImageIndex = index;
  const { thumbnail, src } = openedProjectImages[index];
  const preview = new Image();
  preview.src = animate ? src : thumbnail;
  preview.alt = document.documentElement.lang === 'ru'
    ? `Изображение проекта ${index + 1} из ${openedProjectImages.length}`
    : `Project image ${index + 1} of ${openedProjectImages.length}`;
  if (animate) {
    try {
      await preview.decode();
    } catch {
      if (src === thumbnail || request !== projectImageRequest) return;
      preview.src = thumbnail;
      try {
        await preview.decode();
      } catch {
        return;
      }
    }
    if (!projectImageDialog.open || request !== projectImageRequest) return;
  }
  const previous = enlargedProjectImage;
  if (animate && preview.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    previous.classList.add('project-image-outgoing');
    previous.setAttribute('aria-hidden', 'true');
    previous.after(preview);
    const transition = preview.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    transition.finished.then(() => previous.remove(), () => previous.remove());
  } else {
    previous.replaceWith(preview);
  }
  enlargedProjectImage = preview;

  if (animate || src === thumbnail) return;
  const fullImage = new Image();
  fullImage.src = src;
  try {
    await fullImage.decode();
  } catch {
    return;
  }
  if (projectImageDialog.open && request === projectImageRequest) preview.src = src;
}

function stepProjectImage(step) {
  const count = openedProjectImages.length;
  if (count < 2) return;
  showProjectImage((openedProjectImageIndex + step + count) % count, true);
}

projectImageNavigation.addEventListener('click', event => {
  const button = event.target.closest('[data-image-step]');
  if (button) stepProjectImage(Number(button.dataset.imageStep));
});

projectImageDialog.addEventListener('keydown', event => {
  if (openedProjectImages.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const step = event.key === 'ArrowLeft' ? -1 : 1;
  projectImageNavigation.querySelector(`[data-image-step="${step}"]`).focus({ preventScroll: true });
  stepProjectImage(step);
});

projectImageDialog.addEventListener('click', event => {
  if (event.target === projectImageDialog) projectImageDialog.close();
});

function projectImage(src, alt = '') {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  img.loading = 'lazy';
  return img;
}

function projectText(element, english, russian) {
  element.textContent = english;
  if (russian) element.dataset.ru = russian;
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
  projectText(card.querySelector('h3'), project.title, project.titleRu);
  projectText(card.querySelector('p'), project.description, project.descriptionRu);

  const media = card.querySelector('.project-media');
  media.id = project.id + '-preview';

  if (project.preview) {
    if (project.preview.className) media.classList.add(project.preview.className);
    const preview = projectImage(project.preview.src, project.preview.alt);
    if (project.preview.altRu) {
      preview.dataset.enAlt = preview.alt;
      preview.dataset.ruAlt = project.preview.altRu;
    }
    media.append(preview);
  } else {
    media.classList.add('coming');
    const icon = document.createElement('span');
    icon.className = 'coming-icon';
    icon.append(projectImage('assets/GraphicNdaAndProjectStates.svg'));
    const status = document.createElement('span');
    projectText(status, project.status || 'Coming soon', project.statusRu || (project.status ? '' : 'Скоро'));
    const comingContent = document.createElement('div');
    comingContent.className = 'coming-content';
    comingContent.append(icon, status);
    media.append(comingContent);
  }

  if (project.year) {
    const year = document.createElement('span');
    year.className = 'year';
    year.textContent = project.year;
    media.prepend(year);
  }

  const tiles = card.querySelector('.project-tiles');
  const gallery = (project.tiles || []).flatMap((src, index) =>
    src ? [{ index, thumbnail: src, src: project.fullSizeTiles?.[index] || src }] : []);
  for (const [index, src] of (project.tiles || []).entries()) {
    const tile = document.createElement(src ? 'button' : 'span');
    if (src) {
      tile.type = 'button';
      tile.setAttribute('aria-label', `Enlarge project image ${index + 1}`);
      tile.dataset.ruLabel = `Увеличить изображение проекта ${index + 1}`;
      tile.append(projectImage(src));
      tile.addEventListener('click', () => {
        openedProjectImages = gallery;
        projectImageNavigation.hidden = gallery.length < 2;
        showProjectImage(gallery.findIndex(image => image.index === index));
        projectImageDialog.showModal();
      });
    } else {
      tile.setAttribute('aria-hidden', 'true');
    }
    tiles.append(tile);
  }

  const actions = card.querySelector('.project-actions');
  for (const button of project.buttons || []) {
    const action = document.createElement(button.url ? 'a' : 'span');
    action.className = button.primary ? 'button button-primary' : 'button';
    const label = document.createElement('span');
    projectText(label, button.label, button.labelRu);
    action.append(label);
    if (button.url) {
      action.href = button.url;
      if (action.origin !== window.location.origin && ['http:', 'https:'].includes(action.protocol)) {
        action.target = '_blank';
        action.rel = 'noopener';
      }
    } else {
      action.setAttribute('aria-disabled', 'true');
    }
    if (button.arrow) action.append(projectArrow.cloneNode(true));
    actions.append(action);
  }

  projectList.append(card);
}

if ('IntersectionObserver' in window && Element.prototype.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const projectEntrance = new IntersectionObserver((entries, observer) => {
    let delay = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;

      observer.unobserve(target);
      target.removeAttribute('data-awaiting-entrance');
      if (target.matches(':focus-within')) continue;

      target.animate([
        { opacity: 0, transform: 'translateY(32px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 680, delay, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
      delay += 170;
    }
  }, { rootMargin: '0px 0px -48px 0px', threshold: .12 });

  for (const card of projectList.children) {
    card.setAttribute('data-awaiting-entrance', '');
    projectEntrance.observe(card);
  }
}
