(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const pages = [...document.querySelectorAll('.screen')];
  const menu = $('#menu');
  const compact = matchMedia('(max-width:800px), (max-height:500px), (orientation:portrait)');
  const explicitTrack = new URLSearchParams(location.search).get('track');
  const track = ['advanced','basic'].includes(explicitTrack) ? '&track='+explicitTrack : '';
  let pageNo = 1;
  let reading = false;
  const current = () => pages[pageNo-1];
  function resetHint() {
    current().querySelector('aside').hidden = true;
    current().querySelector('.quiz').setAttribute('aria-expanded', 'false');
  }
  function toggleHint() {
    const question = current().querySelector('.quiz');
    const hint = current().querySelector('aside');
    if (!hint.hidden) {
      resetHint();
      question.focus({preventScroll:true});
      return;
    }
    question.setAttribute('aria-expanded', 'true');
    hint.hidden = false;
    hint.querySelector('button').focus({preventScroll:true});
    if (document.body.classList.contains('reading')) hint.scrollIntoView({block:'center'});
  }
  function show(value) {
    if (!Number.isInteger(value) || value<1 || value>pages.length) return;
    const leavingPage = current().contains(document.activeElement);
    resetHint();
    current().classList.remove('active');
    pageNo = value;
    const day = Math.ceil(pageNo / 8);
    const period = Math.ceil(pageNo / 2);
    const section = current();
    section.classList.add('active');
    const query = '?day='+day+track;
    const block = 'block-'+period;
    const anchor = query+'#'+pageNo;
    if (location.search + location.hash !== anchor) history.replaceState(null,'',anchor);
    $('#home').href = 'index.html'+query+'#'+block;
    $('#record').href = section.querySelector('.sheet').href = 'record.html'+query+'&from='+block;
    $('#lab').href = 'lab.html'+query+'&from='+block;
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
    const page = /^#\d+$/.test(location.hash) ? Number(location.hash.slice(1)) : 0;
    show(page >=1 && page<=pages.length ? page :
      (Number.isInteger(day) && day>=1 && day<=5 ? (day-1)*8+1 : 1));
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
  document.querySelectorAll('.quiz,aside button').forEach(button => button.onclick = toggleHint);
  menu.querySelectorAll('[data-page]').forEach(button => {
    button.onclick = () => {menu.close();show(Number(button.dataset.page));};
  });
  document.querySelectorAll('.example-link').forEach(link => {
    if (track) link.search = link.search+track;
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
  $('#copy').onclick = async event => {
    const button = event.currentTarget;
    const repo = $('#repo');
    try {
      await navigator.clipboard.writeText(repo.textContent);
      button.textContent = '복사했습니다';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(repo);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = '선택한 주소를 복사하세요';
    }
    setTimeout(() => {button.textContent='주소 복사';},2300);
  };
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || menu.open || event.isComposing) return;
    if (event.key===' ' && event.target.closest('button,a')) return;
    const key = event.key;
    if (key==='ArrowRight' || key==='PageDown') show(pageNo+1);
    else if (key==='ArrowLeft' || key==='PageUp') show(pageNo-1);
    else if (key==='Home') show(1);
    else if (key==='End') show(pages.length);
    else if (key===' ' || event.code==='KeyA') toggleHint();
    else if (event.code==='KeyM') openMenu();
    else if (key==='Escape') resetHint();
    else return;
    event.preventDefault();
  });
  addEventListener('hashchange', byUrl);
  setReading();
  byUrl();
})();
