'use strict';
// Only used on devices where a WebGL 2 context cannot be obtained.
function offlineMap(){
  const scene=$('scene'),g=scene.getContext('2d');
  const r=[[57,-111,52,34],[166,-52,37,23],[229,-89,62,17],[290,0,7,21],[66,-46,35,12],[43,-32,14,29],[89,-32,14,29],
    [-174,0,17,72],[-175,-37,17,51],[-175,37,17,51],[-70,-34,68,22],[-71,31,65,19],[-105,94,63,19],[240,41,67,43],[147,54,65,18],
    [39,-163,48,16],[40,-198,41,26],[26,-249,32,27],[223,-127,48,17],[36,36,24,22],[80,29,30,14],[80,52,30,14],
    [82,90,41,22],[149,90,75,13],[231,94,47,15],[-172,-94,58,25],[-173,-125,59,15],[-163,-201,27,13],[-165,-238,34,13]];
  const footprints=r.map(([x,z,w,d])=>({x,z,w,d,ang:0}));
  const chart=campusMap({footprints},(id,x,z)=>id?show(id):place(x,z),closeMap);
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
    g.fillStyle='#edeadd';g.fillRect(0,0,W,H);g.drawImage(chart.base,W/2-(470+cx)*scale,H/2-(470+cz)*scale,940*scale,940*scale);
    const covered=[];
    for(let p of places.slice(1).sort((a,b)=>Number(b.id===chosenId)-Number(a.id===chosenId))){
      const b=markers.get(p.id),u=(p.xyz[0]-cx)*scale+W/2,v=(p.xyz[2]-cz)*scale+H/2;
      b.hidden=!labels||u<50||u>W-47||v<143||v>H-123||covered.some(([a,b])=>Math.abs(a-u)<99&&Math.abs(b-v)<61);
      if(!b.hidden){b.style.transform='translate('+u+'px,'+(v-22)+'px) translate(-50%,-100%)';covered.push([u,v])}
    }
    chart(cx,cz,0,chosenId);
  }
  function place(x,z){cx=clamp(x,-313,297);cz=clamp(z,-370,368);paint()}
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
