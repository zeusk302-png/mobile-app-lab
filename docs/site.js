'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const dayNum=Number(new URLSearchParams(location.search).get("day"));
const day=Number.isInteger(dayNum)&&dayNum>=1&&dayNum<=5?dayNum:1;
const today=course[day-1], intro=today.intro;
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=k=>{try{return sessionStorage.getItem('appclass:'+k)}catch{return null}};
const set=(k,v)=>{try{sessionStorage.setItem('appclass:'+k,v)}catch{}};
let track=(new URLSearchParams(location.search).get('track')||get('track'))==='advanced'?'advanced':'basic';
const ui='https://zeusk302-png.github.io/mobile-app-lab/';
const money=x=>x.toLocaleString('ko-KR')+'원';
const dlink=n=>'?day='+n+(track==='advanced'?'&track=advanced':'');
function path(type,b){
  const extra=b&&type!=='present'?'&from=block-'+b.n:'';
  return type+'.html'+dlink(day)+extra+(type==='present'&&b?'#'+(2*b.n-1):'');
}
document.title=day+'일차 '+intro[0]+' | 모바일앱개발 실습실';
$('#date').textContent=day+'일차　 /　 '+today.date+'　 18:00~22:00';
$('#question').innerHTML=intro[1]+'<br>'+intro[2];
$('#brief').textContent=intro[3];
$('#titleArt').textContent=day===1?'파란 오후':'우리의 오후';
$('#version').textContent=intro[4];
function tryPrice(){
 const limits=day===5?(track==='advanced'?[1000,50000,50001]:[1000,1999,2000]):[999,1000,1001];
 $('#feedback').textContent=intro[5];$('#feedback').className='';
 $('#priceButtons').innerHTML=limits.map(x=>'<button type="button" aria-pressed="false" data-value="'+x+'">'+money(x)+'</button>').join('');
 $$('[data-value]').forEach(btn=>btn.onclick=()=>{
    $$('[data-value]').forEach(b=>b.setAttribute('aria-pressed',b===btn));
    const v=Number(btn.dataset.value);
    const pass=day===3||day===5?v>=1000:v>1000;
    const t=pass?(day>3?'등록할 수 있어요':'등록 가능'):'가격 조건을 확인하세요';
    $('#feedback').textContent=money(v)+'　'+t;$('#feedback').className=pass?'pass':'fail';
 });
}
function marked(text){
 return escapeHTML(text).replace(/(\/\/[^\n]*|&quot;.*?&quot;|\b(?:val|var|const|fun|return|if|else)\b|\b\d+(?:\.sp)?\b)/g,t=>'<span class="'+(t.startsWith('//')?'comment':t.startsWith('&')?'literal':/^\d/.test(t)?'number':'keyword')+'">'+t+'</span>');
}
function code(text,copy=true){
 return '<div class="copybox code"><pre><code>'+marked(text)+'</code></pre>'+(copy?'<button data-copy>복사</button>':'')+'</div>';
}
function example(f){
 const str=f.ex.slice(1);
 if(f.pics) return '<div class="shots">'+f.pics.map(([img,label])=>'<button class="zoom" data-src="assets/'+img+'.png" aria-label="'+label+' 크게 보기"><img width="720" height="1520" loading="lazy" src="assets/'+img+'.png" alt="'+label+'"><span>'+label+'　＋</span></button>').join('')+'</div>';
 if(f.ex[0]==='C')return code(str);
 if(f.ex[0]==='Q')return '<blockquote>'+escapeHTML(str)+'</blockquote>';
 const row=(r,tag)=>'<tr>'+r.split('~').map(x=>'<'+tag+'>'+escapeHTML(x)+'</'+tag+'>').join('')+'</tr>';
 const rows=str.split('|');
 return '<div class="table"><table><thead>'+row(rows[0],'th')+'</thead><tbody>'+rows.slice(1).map(r=>row(r,'td')).join('')+'</tbody></table></div>';
}
function starter(id){
 const adv=id==='button';
 return '<section class="starter" id="'+id+'"><h4>'+(adv?'심화 실습　버튼과 판정 연결하기':'오류 재현　4일차에 사용할 코드')+'</h4><p>기존 AlbumScreen.kt를 프로젝트 밖에 따로 보관하세요. 아래 코드 전체를 복사해 기존 파일 내용을 교체하고 저장한 뒤 다시 실행합니다.</p>'+
 '<p>'+(adv?'999와 1000을 각각 입력해 보세요. 버튼을 누르면 왜 같은 글자가 나올까요? 입력값으로 판정한 결과를 표시하도록 바꿔 보세요.':'세 가지 입력을 넣기 전에 기록지에 예상부터 적으세요. 짝이 같은 파일로 시작했는지 확인합니다.')+'</p>'+
 '<details><summary>AlbumScreen.kt 전체 코드 열기</summary>'+code(practice[id])+'</details></section>';
}
function frame(f){
 return '<section class="item"><h4>'+escapeHTML(f.title)+'</h4><p>'+escapeHTML(f.lead)+'</p>'+example(f)+
 '<ol>'+f.steps.map(step=>'<li>'+escapeHTML(step)+'</li>').join('')+'</ol><div class="think"><b>생각해 보기</b> '+escapeHTML(f.q)+'</div></section>';
}
function lesson(b,i){
 const key='done:'+track+':'+b.n;
 let extra=b.n===14?starter('reproduce'):b.n===11&&track==='advanced'?starter('button'):'';
 const frames=b.frames.filter(f=>!f.track||f.track===track);
 return '<article id="block-'+b.n+'"><div class="overline">'+(i+1)+'교시　 '+b.time+'<a href="'+path('present',b)+'">이 교시 발표 ↗</a></div><h3>'+b.topic+'</h3>'+
 '<p>'+escapeHTML(b.intro)+'</p><div class="task"><b>'+(track==='advanced'?'심화':'기본')+' 과제</b><span>'+escapeHTML(b[track])+'</span></div>'+
 extra+frames.map(frame).join('')+
 '<div class="tools"><a href="'+path('lab',b)+'">가격 실험실 →</a><a href="'+path('record',b)+(track==='advanced'&&day!==5?'&sheet=extra':'')+'">기록지 작성 →</a><label><input type="checkbox" data-save="'+key+'" '+(get(key)==='1'?'checked':'')+'> 실습 완료</label></div></article>';
}
function update(){
 const boxes=$$('[data-save]');
 const sum=boxes.filter(x=>x.checked).length;
 $('#done').textContent=sum+' / 4';$('progress').value=sum;
 $$('#toc a').forEach((a,i)=>a.classList.toggle('done',boxes[i].checked));
}
function render(){
 set('track',track);
 $$('[data-track]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.track===track));
 $('#days').innerHTML=course.map((d,i)=>'<a href="'+dlink(i+1)+'" '+(i+1===day?'aria-current="page"':'')+'><span>'+(i+1)+'일차</span><b class="long">'+d.intro[0]+'</b><b class="short">'+['첫 실행','조건문','화면 구성','오류 찾기','개별 과제'][i]+'</b></a>').join('');
 $$('[data-go]').forEach(a=>a.href=path(a.dataset.go));
 $('#toc').innerHTML=today.blocks.map((b,i)=>'<a href="#block-'+b.n+'"><span>0'+(i+1)+'</span><div><b>'+b.topic+'</b><small>'+b.time+'</small></div></a>').join('');
 $('#lessons').innerHTML=today.blocks.map(lesson).join('')+
 (day<5?'<a class="next" href="'+dlink(day+1)+'">다음 수업　'+course[day].intro[0]+' →</a>':'<p class="finish">제출 전에 기록지의 <b>작성본 저장</b>을 누르고, 내 번호 폴더에서 최종 파일을 다시 확인하세요.</p>');
 $('#start').href='#block-'+today.blocks[0].n;
 $$('[data-save]').forEach(el=>el.onchange=()=>{set(el.dataset.save,el.checked?'1':'0');update()});
 tryPrice();update();scrollMark();
}
function scrollMark(){
 const blocks=$$('article');
 let active=blocks.filter(b=>b.getBoundingClientRect().top<=155).length-1;
 if(active<0)active=0;
 $$('#toc a').forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
function openHash(){
 const id=location.hash.slice(1);
 if(id==='button'&&day===3&&track!=='advanced'){track='advanced';render()}
 if(id==='reproduce'&&day===4||id==='button'&&day===3||/^block-\d+$/.test(id)||['course','setup'].includes(id)){
   const target=document.getElementById(id);if(target)target.scrollIntoView({block:'start'});
 }
}
$$('[data-track]').forEach(btn=>btn.onclick=()=>{
 track=btn.dataset.track;
 history.replaceState(null,'',dlink(day)+'#course');
 render();$('#course').scrollIntoView();
});
$('#qrBtn').onclick=()=>{
 $('#qr h2').textContent=day+'일차 교재 접속';
 $('#qr img').src='assets/qr-'+day+'.png';
 $('#qr code').textContent=ui+'?day='+day;$('#qr').showModal();
};
$$('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.addEventListener('click',async ev=>{
 const btn=ev.target.closest('[data-copy]');
 if(btn){
    const val=btn.closest('.copybox').querySelector('code').textContent;
    let copied=false;
    try{await navigator.clipboard.writeText(val);copied=true}catch{
        const area=document.createElement('textarea');area.value=val;area.style.position='fixed';area.style.top='0';
        (btn.closest('dialog')||document.body).append(area);area.select();try{copied=document.execCommand('copy')}catch{}area.remove();
    }
    const prev=btn.textContent;btn.textContent=copied?'복사 완료':'직접 선택하세요';setTimeout(()=>btn.textContent=prev,1500);
 }
 const photo=ev.target.closest('.zoom');
 if(photo){$('#detail img').src=photo.dataset.src;$('#detail').showModal()}
});
addEventListener('scroll',scrollMark,{passive:true});addEventListener('hashchange',openHash);
render();
if(location.hash)document.fonts.ready.then(()=>requestAnimationFrame(openHash));
