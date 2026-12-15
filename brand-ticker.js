const brands = document.querySelector('.brands');
const brandsTrack = brands.querySelector('.brands-track');
const brandsPause = brands.querySelector('.brands-pause');
const brandsRepeat = brandsTrack.firstElementChild.cloneNode(true);

brandsRepeat.className = 'brands-repeat';
brandsRepeat.setAttribute('aria-hidden', 'true');
brandsTrack.append(brandsRepeat);
brands.dataset.ticker = '';
brandsPause.hidden = false;

brandsPause.addEventListener('click', () => {
  const paused = brands.toggleAttribute('data-paused');
  brandsPause.setAttribute('aria-pressed', String(paused));
});
