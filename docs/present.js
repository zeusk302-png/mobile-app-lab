(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const pages = [...document.querySelectorAll('.screen')];
  // 기존 숫자 주소를 유지하고 발표 순서와 주소를 분리한다.
  const positions = new Map(pages.map((page, i) => [page.dataset.index, i+1]));
  const menu = $('#menu');
  const compact = matchMedia('(max-width:800px), (max-height:500px), (orientation:portrait)');
  let pageNo = 1;
  let reading = false;
  const current = () => pages[pageNo-1];
  function show(value) {
    if (!Number.isInteger(value) || value<1 || value>pages.length) return;
    const leavingPage = current().contains(document.activeElement);
    current().classList.remove('active');
    pageNo = value;
    const section = current();
    const period = Number(section.dataset.period);
    const day = Math.ceil(period/4);
    section.classList.add('active');
    const query = '?day='+day;
    const block = 'block-'+period;
    const anchor = query+'#'+section.dataset.index;
    if (location.search + location.hash !== anchor) history.replaceState(null,'',anchor);
    $('#home').href = 'index.html'+query+'#'+block;
    $('#prev').disabled = pageNo === 1;
    $('#next').disabled = pageNo === pages.length;
    document.title = day+'일차 수업 '+pageNo+'/'+pages.length+'　'+section.querySelector('h1').textContent;
    menu.querySelectorAll('[data-page]').forEach(button => {
      if (+button.dataset.page===period*2-1) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    if (leavingPage) {
      const heading=section.querySelector('h1');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
    }
    window.scrollTo(0,0);
  }
  function byUrl() {
    const day = Number(new URLSearchParams(location.search).get('day'));
    const first = Number.isInteger(day) && day>=1 && day<=5 ? (day-1)*8+1 : 1;
    show(positions.get(location.hash.slice(1)) || positions.get(String(first)));
  }
  function setReading() {
    document.body.classList.toggle('reading', reading || compact.matches);
    $('#size').setAttribute('aria-pressed',String(reading));
    $('#size').textContent = reading ? '한 화면' : '큰 글씨';
  }
  function openMenu() {
    menu.showModal();
    const here = menu.querySelector('[aria-current]');
    if (here) {
      here.focus({preventScroll:true});
      here.scrollIntoView({block:'center'});
    }
  }
  $('nav #toc').onclick = openMenu;
  $('#close').onclick = () => menu.close();
  $('#prev').onclick = () => show(pageNo - 1);
  $('#next').onclick = () => show(pageNo + 1);
  menu.querySelectorAll('[data-page]').forEach(button => {
    button.onclick = () => {menu.close();show(positions.get(button.dataset.page));};
  });
  $('#size').onclick = () => {reading = !reading;setReading();window.scrollTo(0,0);};
  compact.addEventListener('change',setReading);
  $('#full').hidden = !document.fullscreenEnabled;
  $('#full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      $('#full').textContent = 'F11 전체 화면';
    }
  };
  document.addEventListener('fullscreenchange', () => {
    $('#full').textContent=document.fullscreenElement ? '전체 화면 종료' : '전체 화면';
  });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || menu.open || event.isComposing) return;
    if (event.key===' ' && event.target.closest('button,a')) return;
    const key = event.key;
    if (key==='ArrowRight' || key==='PageDown') show(pageNo+1);
    else if (key==='ArrowLeft' || key==='PageUp') show(pageNo-1);
    else if (key==='Home') show(1);
    else if (key==='End') show(pages.length);
    else if (key===' ') show(pageNo+1);
    else if (event.code==='KeyM') openMenu();
    else return;
    event.preventDefault();
  });
  addEventListener('hashchange', byUrl);
  setReading();
  byUrl();
})();
