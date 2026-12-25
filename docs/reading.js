// 모든 본문은 HTML로 제공한다. 기존 일차별 주소와 목차의 현재 위치만 보완한다.
(() => {
  const chapters = [...document.querySelectorAll('.day')];
  const dayLinks = [...document.querySelectorAll('#days a')];
  const periodLinks = [...document.querySelectorAll('aside nav a')];
  const periods = [...document.querySelectorAll('article')];
  const requested = Number(new URLSearchParams(location.search).get('day'));
  if (!location.hash && requested > 1 && chapters[requested - 1]) {
    location.replace('#day-' + requested);
  }
  const current = (sections, links) => {
    let active = 0;
    for (let i = 1; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top > 142) break;
      active = i;
    }
    links.forEach((a, i) => {
      if (i === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };
  let waiting = false;
  function highlight() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      current(chapters, dayLinks);
      current(periods, periodLinks);
      waiting = false;
    });
  }
  window.addEventListener('scroll', highlight, {passive: true});
  window.addEventListener('resize', highlight);
  highlight();
})();
