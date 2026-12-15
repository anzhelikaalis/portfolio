const brands = document.querySelector('.brands');
const brandsTrack = brands.querySelector('.brands-track');
const brandsRepeat = brandsTrack.firstElementChild.cloneNode(true);

brandsRepeat.className = 'brands-repeat';
brandsRepeat.setAttribute('aria-hidden', 'true');
brandsTrack.append(brandsRepeat);
brands.dataset.ticker = '';
