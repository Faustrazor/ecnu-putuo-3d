'use strict';
// Lightweight map, also available if 3D resources could not be initialized.
function offlineMap(reason='gpu'){
  document.body.dataset.mode='map';
  const why=reason==='missing'?'部分三维资源未能加载':reason==='map'?'当前为平面导览':'当前浏览器不支持 WebGL 2';
  const scene=$('scene'),g=scene.getContext('2d');
  const chart=campusMap({},(id,x,z)=>id?show(id):place(x,z),closeMap);
  let cx=33,cz=-57,zoom=1,chosenId='home',drag=null,labels=true;
  for(const id of ['enter','compass','clock','tourbar','hint'])$(id).hidden=true;
  document.querySelector('.modes').hidden=true;
  document.querySelector('.tools em').hidden=true;
  $('scene').setAttribute('aria-label','校园平面地图，可拖动和缩放');
  $('info').querySelector('h2').textContent='校园平面导览';
  for(const n of $('info').querySelectorAll('.guide'))n.hidden=true;
  $('info').querySelector('.note').insertAdjacentHTML('beforebegin','<p>'+why+'。拖动平移，滚轮缩放，点按地标阅读介绍。使用 3D 漫步需要浏览器支持 WebGL 2 并开启硬件加速。</p>');
  const scaleOf=(w,h)=>Math.max(.5,Math.min((w-94)/690,(h-165)/412));
  function paint(){
    const W=innerWidth,H=innerHeight,scale=scaleOf(W,H)*zoom;
    const ratio=Math.min(2,devicePixelRatio||1);
    scene.width=Math.round(W*ratio);scene.height=Math.round(H*ratio);g.setTransform(ratio,0,0,ratio,0,0);
    g.fillStyle='#ebebe2';g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';
    g.drawImage(chart.base,W/2-(730+cx)*scale,H/2-(730+cz)*scale,1460*scale,1460*scale);
    const covered=[];
    for(const name of ['tools','map','viewActions','story','dock']){
      const el=$(name);if(el.hidden||!el.clientWidth)continue;
      covered.push(el.getBoundingClientRect());
    }
    const overlaps=(a,b)=>a.left<b.right+6&&a.right>b.left-6&&a.top<b.bottom+6&&a.bottom>b.top-6;
    const priority=p=>p.id===chosenId?3:p.id==='monument'?2:p.id==='gate'?1:0;
    for(let p of places.slice(1).sort((a,b)=>priority(b)-priority(a))){
      const b=markers.get(p.id),u=(p.xyz[0]-cx)*scale+W/2,v=(p.xyz[2]-cz)*scale+H/2;
      const width=W<780?46:52;
      b.hidden=true;
      if(!labels||u<width+4||u>W-width-4||v<83||v>H-74)continue;
      for(const below of [false,true]){
        const box={left:u-width,right:u+width,top:v+(below?18:-59),bottom:v+(below?59:-18)};
        const stem={left:u-6,right:u+6,top:v+(below?-5:-22),bottom:v+(below?22:5)};
        if(box.top<82||box.bottom>H-66||covered.some(other=>overlaps(box,other)||overlaps(stem,other)))continue;
        b.hidden=false;b.classList.toggle('below',below);
        b.style.transform='translate('+u+'px,'+(v+(below?22:-22))+'px) translate(-50%,'+(below?'0':'-100%')+')';
        covered.push(box,stem);break;
      }
    }
    chart(cx,cz,0,chosenId);
  }
  function place(x,z){cx=clamp(x,-464,403);cz=clamp(z,-536,516);paint()}
  function show(id){
    const p=find(id);chosenId=id;chosen(id);story(p);
    if(reason==='map')address(id,'map');
    zoom=id==='home'?1:Math.min(4.5,2.8/scaleOf(innerWidth,innerHeight));place(p.xyz?.[0]??77,p.xyz?.[2]??-133);
  }
  for(const [id,b] of [...cards,...markers])b.onclick=()=>show(id);
  $('pin').onclick=()=>{labels=!labels;press('pin',labels);label('pin',labels?'隐藏地标':'显示地标');paint()};
  $('brand').onclick=$('reset').onclick=()=>show('home');
  $('map').onclick=()=>{$('atlas').showModal();paint()};
  $('plus').onclick=()=>{zoom=Math.min(5,zoom*1.3);paint()};
  $('minus').onclick=()=>{zoom=Math.max(.6,zoom/1.3);paint()};
  scene.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0015),.6,5);paint()};
  scene.onpointerdown=e=>{scene.setPointerCapture(e.pointerId);drag=e};
  scene.onpointermove=e=>{if(!drag)return;const k=scaleOf(innerWidth,innerHeight)*zoom;place(cx+(drag.clientX-e.clientX)/k,cz+(drag.clientY-e.clientY)/k);drag=e};
  scene.onlostpointercapture=()=>drag=null;window.addEventListener('resize',paint);
  document.querySelector('.brand small').textContent='普陀校区 · 平面导览';
  const page=new URLSearchParams(location.search);
  const portrait=['portrait','compare'].includes(page.get('mode'));
  show(portrait?'monument':find(page.get('place'))?.id||'home');
  ready();
  if(portrait){
    $('photo').click();
    $('photoTitle').textContent=why+'，当前展示校内实拍';
  }else if(reason!=='map')toast(why+'，已切换至平面地图');
}
