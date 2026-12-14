'use strict';
// Only used on devices where a WebGL 2 context cannot be obtained.
function offlineMap(){
  const scene=$('scene'),g=scene.getContext('2d');
  const chart=campusMap({},(id,x,z)=>id?show(id):place(x,z),closeMap);
  let cx=33,cz=-57,zoom=1,chosenId='home',drag=null,labels=true;
  for(const id of ['enter','compass','clock','tourbar','hint'])$(id).hidden=true;
  document.querySelector('.modes').hidden=true;
  document.querySelector('.tools em').hidden=true;
  $('scene').setAttribute('aria-label','校园平面地图，可拖动和缩放');
  $('info').querySelector('h2').textContent='校园平面导览';
  for(const n of $('info').querySelectorAll('.guide'))n.hidden=true;
  $('info').querySelector('.note').insertAdjacentHTML('beforebegin','<p>当前浏览器未提供 WebGL 2，正在使用可交互的平面地图。拖动平移，点按地标阅读介绍。如需 3D 漫步，请在支持 WebGL 2 的浏览器中开启硬件加速后重新打开。</p>');
  function paint(){
    const W=scene.width=innerWidth,H=scene.height=innerHeight,scale=Math.max(W/768,H/620)*zoom;
    g.fillStyle='#edeadd';g.fillRect(0,0,W,H);g.drawImage(chart.base,W/2-(730+cx)*scale,H/2-(730+cz)*scale,1460*scale,1460*scale);
    const covered=[];
    for(let p of places.slice(1).sort((a,b)=>Number(b.id===chosenId)-Number(a.id===chosenId))){
      const b=markers.get(p.id),u=(p.xyz[0]-cx)*scale+W/2,v=(p.xyz[2]-cz)*scale+H/2;
      b.hidden=!labels||u<50||u>W-47||v<143||v>H-123||covered.some(([a,b])=>Math.abs(a-u)<99&&Math.abs(b-v)<61);
      if(!b.hidden){b.style.transform='translate('+u+'px,'+(v-22)+'px) translate(-50%,-100%)';covered.push([u,v])}
    }
    chart(cx,cz,0,chosenId);
  }
  function place(x,z){cx=clamp(x,-464,403);cz=clamp(z,-536,516);paint()}
  function show(id){
    const p=find(id);chosenId=id;chosen(id);story(p);
    zoom=id==='home'?1:1.93;place(p.xyz?.[0]??33,p.xyz?.[2]??-57);
  }
  for(const [id,b] of [...cards,...markers])b.onclick=()=>show(id);
  $('pin').onclick=()=>{labels=!labels;press('pin',labels);label('pin',labels?'隐藏地标':'显示地标');paint()};
  $('brand').onclick=$('reset').onclick=()=>show('home');
  $('map').onclick=()=>{$('atlas').showModal();paint()};
  $('plus').onclick=()=>{zoom=Math.min(5,zoom*1.3);paint()};
  $('minus').onclick=()=>{zoom=Math.max(.6,zoom/1.3);paint()};
  scene.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0015),.6,5);paint()};
  scene.onpointerdown=e=>{scene.setPointerCapture(e.pointerId);drag=e};
  scene.onpointermove=e=>{if(!drag)return;const k=Math.max(innerWidth/768,innerHeight/620)*zoom;place(cx+(drag.clientX-e.clientX)/k,cz+(drag.clientY-e.clientY)/k);drag=e};
  scene.onlostpointercapture=()=>drag=null;window.addEventListener('resize',paint);
  document.querySelector('.brand small').textContent='普陀校区 · 平面导览';
  show('home');ready();toast('当前设备不支持 WebGL 2，已切换至平面地图');
}
