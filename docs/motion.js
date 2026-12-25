// One WebGL context serves every diagram. All labels and explanations also have
// a static reading path. Only the figure in view needs a scene or a render loop.
import * as T from './vendor/three.js';

const W=600, H=440, beat=4450, motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const ink='#133847', teal='#007967', orange='#e86a36', coral='#b34522', white='#fffef9';
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const cap=x=>Math.min(1,Math.max(0,x));
const vec=(x,y,z=0)=>new T.Vector3(x-W/2,H/2-y,z);
const xy=(obj,x,y,z=0)=>obj.position.copy(vec(x,y,z));
const font='Pretendard, "Malgun Gothic", sans-serif';
let engine;

function label(ctx,s,x,y,size,color=ink,weight=700,max=580,align='center'){
  ctx.font=weight+' '+size+'px '+font;
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.fillText(s,x,y,max);
}
function rect(ctx,x,y,w,h,r,fill,line){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(line){ctx.strokeStyle=line;ctx.lineWidth=1.8;ctx.stroke()}
}
function shade(ctx,x,y,w,h,amount=.18){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);
  const gradient=ctx.createRadialGradient(0,0,0,0,0,1);
  gradient.addColorStop(0,'rgba(21,67,72,'+amount+')');gradient.addColorStop(1,'rgba(40,87,90,0)');
  ctx.fillStyle=gradient;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
function line(ctx,coords,color,width=2){
  ctx.beginPath();for(const [x,y] of coords)ctx.lineTo(x,y);
  ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=width;ctx.stroke();
}
function point(ctx,x,y,color,r=5){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
}
function group(parent){
  const obj=new T.Group();parent.add(obj);return obj;
}
function solid(parent,geo,color,metal=.06){
  const mat=typeof color==='string'?new T.MeshStandardMaterial({color,roughness:.65,metalness:metal}):color;
  const m=new T.Mesh(geo,mat);parent.add(m);return m;
}
function rounded(parent,w,h,d,r,c){
  return solid(parent,new T.RoundedBoxGeometry(w,h,d,3,r),c);
}
function tile(parent,x,y,w,h,depth,color,pitch=-.3,z=0){
  const obj=rounded(parent,w,h,depth,Math.min(8,depth/2),color);
  xy(obj,x,y,z);obj.rotation.x=pitch;return obj;
}
// The travelling record identifies the current input, like the record on the cover.
function record(parent,r){
  const g=group(parent);
  const body=solid(g,new T.CylinderGeometry(r,r,8,64),'#193649',.12);
  body.rotation.x=Math.PI/2;
  for(const k of [.48,.64,.79,.93]){
    const ring=solid(g,new T.TorusGeometry(r*k,.52,6,64),'#718c8c');
    ring.position.z=4.1;
  }
  for(const [radius,z,color] of [[r*.39,4.4,orange],[r*.088,5.2,white]]){
    const label=solid(g,new T.CylinderGeometry(radius,radius,1,48),color);
    label.rotation.x=Math.PI/2;label.position.z=z;
  }
  g.rotation.x=-.63;g.rotation.y=-.18;
  return g;
}
function textureSurface(parent,w,h){
  const surface=document.createElement('canvas');surface.width=w*3;surface.height=h*3;
  const ctx=surface.getContext('2d');ctx.scale(3,3);
  const texture=new T.CanvasTexture(surface);
  texture.colorSpace=T.SRGBColorSpace;
  const plane=solid(parent,new T.PlaneGeometry(w,h),
    new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
  return {plane,ctx,texture};
}
function makePhone(scene,s){
  const root=group(scene);xy(root,168,219,10);
  root.rotation.set(-.19,-.27,.045);
  rounded(root,256,401,23,11,'#142b38');
  const rim=rounded(root,251,396,12,6,'#426071');rim.position.z=9;
  const screen=rounded(root,244,389,9,4,'#fcfdfa');screen.position.z=13;
  const glass=textureSurface(root,242,384);glass.plane.position.z=18;
  const lens=rounded(root,52,8,3,1.5,'#122e3c');lens.position.set(0,179,19);
  const button=rounded(root,5,55,6,2,'#516977');button.position.set(129,58,0);
  const parts=[0,1,2,3].map(i=>{
    const layer=group(root), height=[52,85,51,45][i];
    const bg=rounded(layer,218,height,6,3,'#f2f8f6');
    const face=textureSurface(layer,218,height);
    face.plane.position.z=3.1;
    return {layer,bg,...face,height};
  });
  const c=glass.ctx;
  rect(c,0,0,242,384,5,'#fbfcfa');
  point(c,30,46,ink,13);point(c,30,46,orange,6);point(c,30,46,white,2);
  label(c,'음반 등록',55,47,18,ink,760,160,'left');
  line(c,[[14,73],[228,73]],'#d0d9d9',1.4);
  rect(c,81,370,80,4,2,'#bac9cd');
  const pointer=record(scene,32);
  let previous=-1;
  return (ctx,i,t,p,under)=>{
    const [value,answer,key,out]=s.steps[i],n=s.n;
    const index=n===4?0:n===9?i:n===10?(i<2?0:2):n===11?[2,3,1,3][i]:3;
    const tall=n===11 || (n===10&&i>0);
    const y=[107,183,265,321].map((v,k)=>v+(k&&tall?11:0));
    if(under){
      shade(ctx,173,409,169,34,.26);
      // Keep the body fixed. Lift only the Compose element under discussion.
      const rise=Math.sin(Math.PI*t);
      root.rotation.y=-.29+.037*rise;
      parts.forEach(({layer,bg,ctx:c,texture,height},k)=>{
        const active=index===k;
        const lift=(n===9?29:12)+(n===9?11:6)*rise;
        layer.position.set(active?lift*.72:0,192-y[k],active?22+lift:22);
        if(i===previous)return;
        bg.material.color.set(active?'#e2a16a':'#f4f8f7');
        c.clearRect(0,0,218,height);
        rect(c,0,0,218,height,4,active?'#ffeed8':'#fbfcfa');
        if(k===0)label(c,n===1||(n===4&&i<2)?'파란 오후':'우리의 오후',9,26,tall?30:24,ink,660,202,'left');
        if(k===1){
          rect(c,8,12,202,47,4,null,ink);
          rect(c,17,1,95,18,1,active?'#ffeed8':'#fbfcfa');
          label(c,'판매 가격(원)',21,11,14,ink,600,92,'left');
          label(c,value,21,37,22,ink,550,178,'left');
          label(c,'1,000원 이상 입력',18,73,14,ink,510,195,'left');
        }
        if(k===2){rect(c,6,4,206,43,22,active?teal:'#194c6c');label(c,'등록',109,26,18,white)}
        if(k===3)label(c,answer,8,23,18,ink,620,201,'left');
        texture.needsUpdate=true;
      });
      xy(pointer,464,105-9*rise,42);pointer.rotation.z=i+t;
      previous=i;return;
    }
    const v=parts[index].layer.localToWorld(new T.Vector3(109,0,4));
    const fx=v.x+300,fy=220-v.y;
    const ay=245;
    line(ctx,[[fx,fy],[330,fy],[353,ay],[373,ay]],'#497671',2.6);
    point(ctx,fx,fy,orange,5);point(ctx,373,ay,teal,4);
    label(ctx,key,465,197,24,teal,710,207);
    label(ctx,out,467,245,32,ink,790,193);
    const foot=n===1?'등록을 누른 뒤':n===4?'ALBUM_TITLE':n===9?'Column':n===10?'fontSize':i===2?'입력 변경':'등록 버튼';
    label(ctx,foot,464,307,20,'#49626b',620,224);
  };
}
function makeCompare(scene,s){
  const [a,b,prices,u,v]=s.rules;
  const expressions={gt:x=>x>1000,ge:x=>x>=1000,basic:x=>x>=2000,adv:x=>x>=1000&&x<=50000};
  const pos=j=>55+490*(j+.5)/prices.length;
  const width=490/prices.length-10;
  const cells=[];
  [u,v].forEach((test,row)=>{
    const y=187+row*158;
    tile(scene,300,y+4,521,94,22,'#8caaaa',-.48,-18);
    prices.forEach((x,j)=>{
      const block=tile(scene,pos(j),y,width,82,23,'#fafafa',-.48,14);
      cells.push({block,y,j,ok:expressions[test](x)});
    });
  });
  const disc=record(scene,34);
  return (ctx,i,t,prev,under)=>{
    const index=prices.indexOf(s.steps[i]),last=prices.indexOf(s.steps[prev]),jump=Math.sin(Math.PI*t);
    const current=mix(pos(last),pos(index),t);
    if(under){
      xy(disc,current,56-jump*22,70);disc.rotation.z=t*3;
      shade(ctx,current,82,45,11,.18);
      shade(ctx,300,232,300,26,.27);shade(ctx,300,390,300,26,.27);
      cells.forEach(({block,y,j,ok})=>{
        const on=j===index;
        block.material.color.set(on?(ok?'#077c6d':'#bf4b28'):'#f5faf8');
        block.position.y=220-y+(on?10+6*jump:0);
      });
      return;
    }
    [a,b].forEach((txt,r)=>label(ctx,txt,49,111+158*r,23,ink,780,500,'left'));
    cells.forEach(({block,y,j,ok})=>{
      const on=j===index,dy=220-block.position.y-7;
      label(ctx,prices[j].toLocaleString('en-US'),pos(j),dy-12,24,on?white:ink,740,width-10);
      const answer=s.n===7?(ok?'true':'false'):(ok?'허용':'거절');
      label(ctx,answer,pos(j),dy+16,20,on?white:(ok?teal:coral),720,width-10);
    });
  };
}
function makeStack(scene,s){
  const slabs=[];
  for(let j=0;j<4;j++){
    const y=66+j*101;
    const slab=tile(scene,344,y,420,78,24,'#ffffff',-.39,0);
    slab.rotation.y=-.06;slabs.push(slab);
    if(j<3)tile(scene,73,y+49,7,86,5,'#91b5b0',0,-30);
  }
  const disc=record(scene,34);
  return (ctx,i,t,prev,under)=>{
    const current=66+101*mix(prev,i,t);
    if(under){
      xy(disc,73,current,33);disc.rotation.z=t*3+i;
      for(let j=0;j<4;j++){
        const y=66+101*j,on=i===j;
        shade(ctx,344,y+39,254,23,.26);
        slabs[j].material.color.set(on?'#11695e':'#f9fcf8');
        slabs[j].position.x=44-(on?14+9*Math.sin(Math.PI*t):0);
      }
      return;
    }
    for(let j=0;j<4;j++){
      const y=60+j*101,x=300+slabs[j].position.x,on=i===j;
      const [k,v]=s.steps[j];
      label(ctx,k,x-181,y,21,on?'#ccf7ea':'#456965',660,125,'left');
      label(ctx,v,x+65,y,26,on?white:ink,760,238);
    }
  };
}

// SAMPLE_PRICE stays fixed. Only input accepts a new string. A press reads
// that string and writes the return value to result.
function makeMemory(scene,s){
  tile(scene,152,152,244,112,27,'#fffdf6',-.43);
  const input=tile(scene,444,152,244,112,27,'#fffdf6',-.43);
  const message=tile(scene,445,348,242,105,27,'#14685f',-.4);
  const dot=record(scene,23);
  return (ctx,i,t,prev,under)=>{
    const hop=Math.sin(t*Math.PI);
    if(under){
      [152,444].forEach(x=>shade(ctx,x,203,149,27,.23));
      shade(ctx,444,395,149,28,.23);
      if(i===0)line(ctx,[[152,147],[152,245],[444,245],[444,152]],teal,4);
      if(i===1)line(ctx,[[239,348],[299,348],[299,244],[444,244],[444,154]],teal,4);
      if(i===2)line(ctx,[[444,170],[444,340]],teal,5);
      const u=i===0?mix(152,444,t):i===1?mix(297,444,t):444;
      const y=i===0?245:i===1?mix(348,245,Math.min(1,t*2)):mix(200,295,t);
      xy(dot,u,y,70);
      dot.rotation.z=3*t;
      input.position.y=68-(i===1?10*hop:0);
      message.position.y=220-348+(i===2?9*hop:0);
      input.material.color.set(i===2?'#fffdf6':'#ffdea4');
      message.material.color.set(i===2?'#14685f':'#fffdf6');
      return;
    }
    label(ctx,'SAMPLE_PRICE',152,55,25,ink,750,239);
    label(ctx,'input',444,55,27,ink,760);
    label(ctx,'1000',152,128,35,ink);
    label(ctx,'정수 · 고정',152,170,22,teal);
    label(ctx,i===0?'"1000"':'"1001"',444,220-input.position.y-24,34);
    label(ctx,'글자 · 변경 가능',444,220-input.position.y+18,21,teal);
    label(ctx,['처음 실행','판매자 입력','등록 버튼'][i],152,317,24,teal);
    label(ctx,['toString()','"1001"','가격 검사'][i],152,360,28,ink,750);
    label(ctx,'result',444,220-message.position.y-24,22,i===2?'#ccf7ea':teal);
    label(ctx,i===2?'등록 가능':'""',444,220-message.position.y+12,30,i===2?white:ink);
  };
}

function makeStore(scene,s){
  const disc=record(scene,26);
  const left=tile(scene,146,139,194,101,27,'#fdfdf6',-.45);
  const right=tile(scene,454,139,194,101,27,'#fdfdf6',-.45);
  const result=tile(scene,300,343,372,105,30,'#14685f',-.4);
  return (ctx,i,t,p,under)=>{
    const [type,a,op,b,dest,title]=s.steps[i];
    const join=ease(cap(t*2)), drop=ease(cap((t-.42)/.58));
    const y=139+15*(join-drop);
    const off=25*(join-drop);
    if(under){
      shade(ctx,146,184,128,24,.23);shade(ctx,454,184,128,24,.23);
      shade(ctx,300,397,235,24,.26);
      line(ctx,[[146,155],[146,230],[454,230],[454,155]],'#749b98',3);
      line(ctx,[[300,230],[300,330]],'#749b98',3);
      xy(left,146+off,y);xy(right,454-off,y);
      result.position.y=220-343+10*Math.sin(drop*Math.PI);
      xy(disc,300,225+48*drop,25);
      disc.rotation.z=t*4;
      return;
    }
    label(ctx,type,146,52,24,ink,700,236);
    label(ctx,type,454,52,24,ink,700,190);
    label(ctx,a,146+off,y-8,34,ink,790,163);
    label(ctx,op,300,130,36,teal);
    label(ctx,b,454-off,y-8,33,ink,790,169);
    label(ctx,dest,300,220-result.position.y-21,34,white,780,320);
    label(ctx,title,300,220-result.position.y+15,21,'#d7f6ea',620,320);
  };
}
function makeBranch(scene,s){
  const input=tile(scene,300,57,144,62,20,'#fffaf2',-.38);
  const test=tile(scene,300,170,380,82,24,'#173f53',-.31);
  const gates=[151,449].map(x=>tile(scene,x,353,266,110,28,'#fffdf5',-.36));
  const disc=record(scene,25);
  return (ctx,i,t,p,under)=>{
    const [val,ok,success]=s.steps[i];
    const [expression,yes,no]=s.rules;
    const end=ok?151:449;
    const along=ease(cap((t-.45)/.55));
    const down=ease(cap(t/.44));
    if(under){
      line(ctx,[[300,56],[300,245]],'#709994',4);
      for(const x of [151,449]){
        line(ctx,[[300,245],[x,245],[x,343]],(end===x&&t>.5)?(ok?teal:coral):'#83a7a0',4);
        shade(ctx,x,407,148,21,.22);
      }
      shade(ctx,300,204,221,24,.21);
      gates.forEach((obj,j)=>{
        const selected=ok===(j===0);
        obj.material.color.set(selected?(ok?'#087e6b':'#b94e2a'):'#fcfcf6');
        obj.position.y=220-353+(selected?9*along:0);
      });
      const x=mix(300,end,along);
      const y=mix(101,245,down)+Math.pow(along,5)*27;
      xy(disc,x,y,t<.45?-80:46);disc.rotation.z=t*4;
      return;
    }
    label(ctx,val,300,52,29,ink,790,130);
    label(ctx,expression,300,164,27,white,730,340);
    gates.forEach((obj,j)=>{
      const active=ok===(j===0),x=j===0?151:449;
      const y=220-obj.position.y;
      label(ctx,j===0?'true':'false',x,y-24,21,active?white:(j===0?teal:coral));
      label(ctx,j===0?(success||yes):no,x,y+11,23,active?white:ink,760,238);
    });
  };
}
const builders={memory:makeMemory,phone:makePhone,compare:makeCompare,store:makeStore,branch:makeBranch,stack:makeStack};

function app(el){
  const data=JSON.parse(el.dataset.scene);
  const surface=el.querySelector('canvas'), ctx=surface.getContext('2d',{alpha:false});
  const rows=[...el.querySelectorAll('.trace li')];
  const stage=el.querySelector('.stage3d');
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-300,300,220,-220,1,3000);
  camera.position.set(0,0,1000);
  scene.add(new T.HemisphereLight(0xfffdf6,0xb4d8df,1.86));
  const sunlight=new T.DirectionalLight(0xfff7e4,2.27);
  sunlight.position.set(-400,670,795);scene.add(sunlight);
  const render=builders[data.kind](scene,data);
  let index=-1,frame=-1;
  const count=rows.length;
  const start=performance.now();
  return {
    update(now){
      const tick=Math.max(0,now-start),i=Math.floor(tick/beat)%count;
      const t=cap((tick%beat)/1350);
      if(i===index&&frame===1)return;
      if(i!==index)rows.forEach((el,k)=>el.classList.toggle('lit',i===k));
      const prev=tick<beat?i:(i-1+count)%count;
      index=i;frame=t;
      ctx.setTransform(1.5,0,0,1.5,0,0);
      ctx.fillStyle='#e2eeea';ctx.fillRect(0,0,W,H);
      render(ctx,i,ease(t),prev,true);
      engine.render(scene,camera);
      ctx.drawImage(engine.domElement,0,0,W,H);
      render(ctx,i,ease(t),prev,false);
      stage.classList.add('ready');
    },
    release(){
      scene.traverse(node=>{
        if(!node.isMesh)return;
        node.geometry.dispose();
        node.material.map?.dispose();
        node.material.dispose();
      });
      stage.classList.remove('ready');
      rows.forEach(row=>row.classList.remove('lit'));
    }
  };
}
function init(){
  const visible=new Set(), active=new Map();
  let animation=0,last=0;
  function stop(){
    cancelAnimationFrame(animation);animation=0;
    active.forEach(v=>v.release());active.clear();
  }
  function paint(now){
    animation=0;
    if(document.hidden||motionQuery.matches||!active.size)return;
    if(now-last>1000/30){active.forEach(v=>v.update(now));last=now}
    animation=requestAnimationFrame(paint);
  }
  function reconcile(){
    if(!visible.size||document.hidden||motionQuery.matches){stop();return}
    if(!engine){
      const canvas=document.createElement('canvas');
      const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
      if(!context){observer.disconnect();return}
      engine=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
      engine.setSize(900,660,false);
      canvas.addEventListener('webglcontextlost',stop);
      canvas.addEventListener('webglcontextrestored',reconcile);
    }
    active.forEach((inst,el)=>{if(!visible.has(el)){inst.release();active.delete(el)}});
    visible.forEach(el=>{if(!active.has(el))active.set(el,app(el))});
    if(!animation)animation=requestAnimationFrame(paint);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting&&entry.intersectionRatio>.08)visible.add(entry.target);
      else visible.delete(entry.target);
    }
    reconcile();
  },{threshold:[0,.08,.15]});
  document.querySelectorAll('.motion').forEach(el=>observer.observe(el));
  motionQuery.addEventListener('change',reconcile);
  document.addEventListener('visibilitychange',reconcile);
}
if(window.IntersectionObserver&&window.WebGL2RenderingContext)document.fonts.ready.then(init);
