const languageButtons = document.querySelectorAll('[data-language]');
const translatedText = [...document.querySelectorAll('[data-ru]')].map(element => ({
  element,
  english: [...element.childNodes],
  russian: document.createTextNode(element.dataset.ru),
}));
const translatedLabels = [...document.querySelectorAll('[data-ru-label]')].map(element => ({
  element,
  english: element.getAttribute('aria-label'),
  russian: element.dataset.ruLabel,
}));
const languageStorageKey = 'portfolio-language';

function initialLanguage() {
  try {
    const saved = localStorage.getItem(languageStorageKey);
    if (saved === 'en' || saved === 'ru') return saved;
  } catch {
    // The browser may disable storage, especially in local previews.
  }
  return /^ru(?:-|$)/i.test(navigator.language) ? 'ru' : 'en';
}

function setLanguage(language) {
  const russian = language === 'ru';
  document.documentElement.lang = language;
  document.title = russian ? 'Анжелика Мельникова | Продуктовый дизайнер' : 'Anzhelika Melnikava | Product Designer';

  for (const translation of translatedText) {
    if (russian) {
      translation.element.replaceChildren(translation.russian);
    } else {
      translation.element.replaceChildren(...translation.english);
    }
  }

  for (const translation of translatedLabels) {
    translation.element.setAttribute('aria-label', russian ? translation.russian : translation.english);
  }
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  for (const link of document.querySelectorAll('[data-resume]')) {
    link.href = russian ? 'assets/resume-ru.pdf' : 'assets/resume-en.pdf';
  }
  for (const image of document.querySelectorAll('[data-ru-alt]')) {
    image.alt = russian ? image.dataset.ruAlt : image.dataset.enAlt;
  }
}

setLanguage(initialLanguage());
for (const button of languageButtons) {
  button.addEventListener('click', () => {
    const { language } = button.dataset;
    setLanguage(language);
    try {
      localStorage.setItem(languageStorageKey, language);
    } catch {
      // The selected language still applies to the current page.
    }
  });
}
