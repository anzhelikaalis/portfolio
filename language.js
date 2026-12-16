const prepositions = {
  en: /(?<![\p{L}\p{N}'’-])(?:according[ \t]+to|because[ \t]+of|in[ \t]+front[ \t]+of|instead[ \t]+of|out[ \t]+of|up[ \t]+to|about|above|across|after|against|along|among|around|as|at|before|behind|below|beneath|beside|between|beyond|by|despite|during|for|from|in|inside|into|like|near|of|off|on|onto|out|outside|over|past|per|since|through|throughout|till|to|toward|towards|under|until|upon|via|with|within|without)[ \t\r\n]+(?=[\p{L}\p{N}«“"‘(–—])/giu,
  ru: /(?<![\p{L}\p{N}'’-])(?:в[ \t]+отличие[ \t]+от|в[ \t]+связи[ \t]+с|в[ \t]+течение|в[ \t]+том[ \t]+числе|несмотря[ \t]+на|по[ \t]+сравнению[ \t]+с|без|безо|благодаря|близ|в|вблизи|ввиду|вдоль|вместо|вне|внутри|во|возле|вокруг|вопреки|вслед|для|до|за|из|из-за|из-под|изо|к|ко|кроме|меж|между|мимо|на|над|надо|навстречу|наперекор|напротив|насчёт|невзирая|несмотря|о|об|обо|около|от|ото|перед|передо|по|под|подо|позади|помимо|после|посреди|при|про|против|ради|с|сверх|сквозь|со|согласно|среди|у|через)[ \t\r\n]+(?=[\p{L}\p{N}«“"‘(–—])/giu,
};

function bindPrepositions(text, language) {
  return text.replace(prepositions[language], match => match.replace(/[ \t\r\n]+/g, '\u00a0'));
}

const englishWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (englishWalker.nextNode()) {
  const text = englishWalker.currentNode;
  text.data = bindPrepositions(text.data, 'en');
}

const languageButtons = document.querySelectorAll('[data-language]');
const translatedText = [...document.querySelectorAll('[data-ru]')].map(element => ({
  element,
  english: [...element.childNodes],
  russian: document.createTextNode(bindPrepositions(element.dataset.ru, 'ru')),
}));
const translatedLabels = [...document.querySelectorAll('[data-ru-label]')].map(element => ({
  element,
  english: element.getAttribute('aria-label'),
  russian: element.dataset.ruLabel,
}));

const heroName = document.querySelector('.hero-name');

function animateHeroName() {
  if (!heroName.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const line = document.createElement('span');
  let letterIndex = 0;
  for (const character of heroName.textContent) {
    if (/\s/u.test(character)) {
      line.append(character);
      continue;
    }

    const letter = document.createElement('span');
    letter.textContent = character;
    line.append(letter);

    // Reveal each character over 276 ms, staggered across a 2 s entrance.
    const start = letterIndex++ * 237.3377 / 2000;
    letter.animate([
      { opacity: 0, offset: 0 },
      { opacity: 0, offset: start, easing: 'cubic-bezier(0, 0, 0.58, 1)' },
      { opacity: 1, offset: start + 275.974 / 2000 },
      { opacity: 1, offset: 1 },
    ], { duration: 2000 });
  }
  heroName.replaceChildren(line);
}

async function animateMobileHeroName() {
  const originalText = heroName.firstChild;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  heroName.style.visibility = 'hidden';
  try {
    await document.fonts?.load('90px "Pinyon Script"', heroName.textContent);
  } catch {
    // Reveal the name with the fallback font if the web font fails.
  } finally {
    heroName.style.removeProperty('visibility');
  }
  if (heroName.firstChild === originalText && !reduceMotion.matches) {
    heroName.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 650, easing: 'ease-out' });
  }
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

  for (const link of document.querySelectorAll('#site-navigation a[href^="#"]')) {
    const label = link.textContent;
    const word = document.createElement('span');
    word.className = 'nav-roll';
    word.setAttribute('aria-hidden', 'true');

    [...label].forEach((character, index) => {
      const letter = document.createElement('span');
      letter.className = 'nav-roll-letter';
      const faces = document.createElement('span');
      faces.className = 'nav-roll-faces';
      faces.style.setProperty('--roll-delay', `${index * 30}ms`);
      for (let face = 0; face < 2; face++) {
        const copy = document.createElement('span');
        copy.textContent = character;
        faces.append(copy);
      }
      letter.append(faces);
      word.append(letter);
    });

    link.setAttribute('aria-label', label);
    link.replaceChildren(word);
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

setLanguage(initialLanguage);
if (initialLanguage === 'en' && matchMedia('(max-width: 650px)').matches) {
  animateMobileHeroName();
} else {
  animateHeroName();
}
for (const button of languageButtons) {
  button.addEventListener('click', () => {
    const { language } = button.dataset;
    heroName.style.removeProperty('visibility');
    setLanguage(language);
    try {
      localStorage.setItem(languageStorageKey, language);
    } catch {
      // The selected language still applies to the current page.
    }
  });
}
