const badgeButton = document.querySelector('.badge');
const badgeImage = badgeButton.querySelector('img');
const badgeReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let badgeSway;

badgeButton.addEventListener('click', () => {
  if (badgeReducedMotion.matches || badgeButton.getAnimations().length) return;

  badgeSway?.cancel();
  badgeSway = badgeImage.animate([
    { transform: 'rotate(0deg)' },
    { transform: 'rotate(3deg)', offset: 0.18 },
    { transform: 'rotate(-2deg)', offset: 0.4 },
    { transform: 'rotate(1deg)', offset: 0.62 },
    { transform: 'rotate(-0.4deg)', offset: 0.82 },
    { transform: 'rotate(0deg)' },
  ], { duration: 950 });
});
