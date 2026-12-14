'use strict';
const $=id=>document.getElementById(id);
const DEG=Math.PI/180, TAU=Math.PI*2, {clamp,places,find,course}=EC;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function symbol(id,name){$(id).innerHTML=icon(name)}
function label(id,s){$(id).title=s;$(id).setAttribute('aria-label',s)}
function press(id,on){$(id).setAttribute('aria-pressed',String(on))}
function toast(msg){$('notice').textContent=msg;$('notice').hidden=false;clearTimeout(toast.wait);toast.wait=setTimeout(()=>$('notice').hidden=true,2450)}
function closeMap(){if($('atlas').open)$('atlas').close()}
function ready(){
  loadingCampus.finish();
  $('load').style.opacity='0';$('load').style.pointerEvents='none';
  setTimeout(()=>$('load').hidden=true,490);
}
document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
symbol('help','help');
const cards=new Map(),markers=new Map();
for(const p of places.slice(1)){
  const btn=document.createElement('button');btn.textContent=p.name;btn.title=p.name;
  $('dock').append(btn);cards.set(p.id,btn);
}
for(const p of places.slice(1)){
  const b=document.createElement('button');b.innerHTML=icon(p.icon)+p.name;b.className='marker '+p.type;b.hidden=true;
  $('labels').append(b);markers.set(p.id,b);
}
let currentPlace='gate',jumpPhoto;
function address(id,mode='walk'){
  if(!id||!/^https?:$/.test(location.protocol))return;
  const url=new URL(location.href);
  url.searchParams.delete('mode');url.searchParams.delete('place');
  if(id!=='gate'&&mode!=='avenue')url.searchParams.set('place',id);
  if(mode==='map'||(mode!=='walk'&&id!=='home'))url.searchParams.set('mode',mode);
  if(url.href!==location.href)history.replaceState(null,'',url);
}
const shots=Object.entries(PHOTOS).flatMap(([id,photos])=>photos.map(pic=>({...pic,place:id})));
let photoIndex=0;
function picture(n) {
  photoIndex=(shots.length+n)%shots.length;
  const pic=shots[photoIndex],name=find(pic.place).name;
  $('photoTitle').textContent='校园实拍 · '+name;
  $('photoStatus').hidden=false;$('photoStatus').textContent='正在载入实拍';
  $('shot').style.opacity=0;
  $('shot').alt=pic.what;$('shot').src=assetPath('photos/'+pic.id+'.'+(pic.ext||'webp'));
  $('photoName').textContent=pic.what+' · '+(pic.year?pic.year+' 年':'年份未注明');
  $('photoCount').textContent=String(photoIndex+1).padStart(2,'0')+' / '+shots.length;
  $('author').textContent='摄影 '+pic.author;
  $('lic').textContent=pic.lic;$('lic').href=pic.link;$('original').href=pic.url;
  $('visitPhoto').textContent='前往'+name;
}
$('photo').onclick=()=>{
  picture(Math.max(0,shots.findIndex(v=>v.place===currentPlace)));
  $('gallery').showModal();
};
$('beforePic').onclick=()=>picture(photoIndex-1);
$('afterPic').onclick=()=>picture(photoIndex+1);
$('shot').onload=()=>{$('photoStatus').hidden=true;$('shot').style.opacity=1};
$('shot').onerror=()=>{$('photoStatus').hidden=false;$('photoStatus').textContent='照片未载入，可切换照片或查看原图'};
$('gallery').addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();picture(photoIndex+(e.key==='ArrowRight'?1:-1));
  }
});
$('visitPhoto').onclick=()=>{
  const id=shots[photoIndex].place;$('gallery').close();
  if(jumpPhoto)jumpPhoto(id);else cards.get(id).click();
};
let swipeFrom;
$('shot').onpointerdown=e=>{swipeFrom=e.clientX;$('shot').setPointerCapture(e.pointerId)};
$('shot').onpointerup=e=>{if(Math.abs(e.clientX-swipeFrom)>38)picture(photoIndex+(e.clientX>swipeFrom?-1:1))};
$('shot').ondragstart=()=>false;
function chosen(id){
  currentPlace=id;
  $('photo').querySelector('span').textContent=PHOTOS[id]?'实拍对照':'校园实拍';
  $('photo').setAttribute('aria-label',PHOTOS[id]?'查看'+find(id).name+'实拍对照':'查看校园实拍');
  $('real').href=id==='qunxian'?'https://3dmap.ecnu.edu.cn/scenes/html3/index.html':'https://3dmap.ecnu.edu.cn/';
  $('real').title=id==='qunxian'?'新窗口打开校方群贤堂 VR':'新窗口打开校方「云萦丽娃」';
  for(const [key,b] of cards)b.setAttribute('aria-current',String(key===id));
  for(const [key,b] of markers)b.classList.toggle('active',key===id);
  const btn=cards.get(id);
  if(id==='monument'){
    $('photo').querySelector('span').textContent='校园实拍';
    $('photo').setAttribute('aria-label','查看毛泽东像实拍全图');
  }
  if(btn&&$('dock').scrollWidth>$('dock').clientWidth+1){
    $('dock').scrollTo({left:btn.offsetLeft-($('dock').clientWidth-btn.offsetWidth)/2,behavior:reduceMotion?'auto':'smooth'});
  }
}
function story(p){
  if(!p||!p.xyz){$('story').hidden=true;return}
  $('storySub').textContent=p.aka;$('place').textContent=p.name;
  $('desc').textContent=p.desc;$('source').href=p.url;$('story').hidden=false;
}
$('hideStory').onclick=()=>story(null);
$('help').onclick=()=>$('info').showModal();
$('map').onclick=()=>$('atlas').showModal();
for(const d of document.querySelectorAll('dialog')){
  d.querySelectorAll('.close').forEach(b=>b.onclick=()=>d.close());
  d.addEventListener('click',e=>{
    if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)d.close()}
  })
}
function soundscape(){
  let ac,master,timer,running=false;
  function call(){
    const n=2+Math.floor(Math.random()*3),start=ac.currentTime+.1,base=1930+Math.random()*950;
    for(let j=0;j<n;j++){
      const osc=ac.createOscillator(),a=ac.createGain(),t=start+j*.17;
      osc.frequency.setValueAtTime(base*(j%2?.92:1.08),t);
      osc.frequency.exponentialRampToValueAtTime(base*1.37,t+.071);
      osc.frequency.exponentialRampToValueAtTime(base*.98,t+.138);
      a.gain.setValueAtTime(.00001,t);a.gain.exponentialRampToValueAtTime(.023,t+.036);a.gain.exponentialRampToValueAtTime(.00001,t+.142);
      osc.connect(a);a.connect(master);osc.start(t);osc.stop(t+.16);
    }
    timer=setTimeout(call,2500+Math.random()*5100);
  }
  $('sound').onclick=async()=>{
    try{
      if(!ac){
        ac=new AudioContext();master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
        const buf=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate),track=buf.getChannelData(0);
        let prev=0;
        for(let i=0;i<track.length;i++){prev=(prev+.021*(Math.random()*2-1))/1.026;track[i]=prev}
        const noise=ac.createBufferSource(),filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=850;
        noise.buffer=buf;noise.loop=true;noise.connect(filter);filter.connect(master);noise.start();
      }
      await ac.resume();running=!running;
      master.gain.setTargetAtTime(running?.43:0,ac.currentTime,.14);clearTimeout(timer);
      if(running)call();
      symbol('sound',running?'volume':'mute');press('sound',running);label('sound',running?'关闭环境音':'开启环境音');
    }catch{toast('此浏览器不支持环境音')}
  };
  document.addEventListener('visibilitychange',()=>{if(ac&&running)document.hidden?ac.suspend():ac.resume()})
}
soundscape();
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{toast('当前窗口不支持全屏')}};
document.addEventListener('fullscreenchange',()=>{symbol('full',document.fullscreenElement?'shrink':'expand');label('full',document.fullscreenElement?'退出全屏':'全屏')});
function start(world) {
  const {camera,render}=world,canvas=$('scene');
  const updateMap=campusMap(world,goMap,closeMap);
  const reduced=matchMedia('(max-width:760px)');
  const V=THREE.Vector3;
  let mode='fly',selected='home',showLabels=true,phase='day',moving=null,touched=false;
  let trail=false,walked=0,rate=1;
  let auto=false,paused=false,step=0,elapsed=0,stay=10.5,loadDone=false;
  let orbit={},feet={x:0,z:0,angle:0,pitch:.07},camDir=new V(),walkDist=0;
  const keys=new Set(),touch=new Map(),joy={x:0,y:0},target=new V();
  const shortest=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a));
  // The sculpture is fixed. A long lens keeps facial proportions stable when
  // inspecting the relief. The optional comparison repeats the 2013 viewpoint.
  const angleButtons=Array.from(document.querySelectorAll('[data-angle]'));
  const pose={yaw:0,pitch:-11,scale:1},photo=$('portraitPhoto');
  const comparison={yaw:-22.1,pitch:-28.45,scale:1};
  const angles=[[0,-13],[30,-10],[comparison.yaw,comparison.pitch]];
  const sceneLabel=canvas.getAttribute('aria-label');
  let inspecting=false,comparing=false,previousURL='';
  const caption=document.querySelector('.replicaCaption');
  function markAngle(i){
    angleButtons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  }
  function lookFrom(i){
    [pose.yaw,pose.pitch]=angles[i];pose.scale=1;markAngle(i);
    document.querySelector('.portraitHint').hidden=false;
  }
  angleButtons.forEach((b,i)=>b.onclick=()=>lookFrom(i));
  photo.onload=()=>{$('portraitStatus').hidden=true};
  photo.onerror=()=>{$('portraitStatus').textContent='原照未能载入，可通过下方链接查看';photo.hidden=true};
  function present(){
    camera.userData.monument=inspecting;
    camera.userData.interacting=false;
    camera.userData.focusDistance=inspecting?(comparing?18:4.8):0;
    $('portrait').hidden=!inspecting;
    $('photoPanel').hidden=caption.hidden=!comparing;
    $('comparePortrait').querySelector('span').textContent=comparing?'返回近观':'实拍对照';
    press('comparePortrait',comparing);
    if(inspecting){
      document.body.dataset.portrait=comparing?'compare':'detail';
      if(comparing&&(!photo.getAttribute('src')||photo.hidden)){
        photo.hidden=false;$('portraitStatus').hidden=false;
        $('portraitStatus').textContent='正在载入校内实拍';
        photo.src=assetPath('photos/monument.jpg');
      }
      canvas.setAttribute('aria-label',comparing?'根据校内实拍仰角观看雕像的三维复原':'毛泽东像近观，拖动或按方向键调整角度，按 Esc 返回');
      address('monument',comparing?'compare':'portrait');
      world.light(comparing?'compare':'stone');
    }else{
      delete document.body.dataset.portrait;
      chosen(selected);
      canvas.setAttribute('aria-label',sceneLabel);
      if(/^https?:$/.test(location.protocol)&&previousURL)history.replaceState(null,'',previousURL);
      else if(!previousURL)address('monument');
      world.light(phase);
    }
    touch.clear();keys.clear();resetJoy();
    world.resize(inspecting?1:quality);
    prevDraw=-1000;
  }
  function openPortrait(direct=false,compare=false){
    previousURL=direct?'':location.href;
    hideTimes();routeMenu(false);$('notice').hidden=true;
    inspecting=true;comparing=compare;lookFrom(0);present();
    canvas.focus({preventScroll:true});
  }
  function backToCampus(){
    inspecting=false;comparing=false;present();
    $('inspect').focus({preventScroll:true});
  }
  function compare(){
    comparing=!comparing;present();
  }
  $('inspect').onclick=()=>openPortrait();
  $('fullPhoto').onclick=()=>{
    picture(shots.findIndex(p=>p.id==='monument'));
    $('gallery').showModal();
  };
  $('exitPortrait').onclick=backToCampus;
  $('comparePortrait').onclick=compare;
  function adjust(dx,dy){
    if(comparing)return;
    pose.yaw=clamp(pose.yaw+dx,-23,95);
    pose.pitch=clamp(pose.pitch+dy,-33,11);
    markAngle(-1);document.querySelector('.portraitHint').hidden=true;
  }
  function placeCamera(){
    camera.userData.interacting=!comparing&&(keys.size>0||touch.size>0);
    const p=comparing?comparison:pose;
    const bearing=Math.PI/2-.032;
    const az=bearing+p.yaw*DEG,el=p.pitch*DEG;
    const d=camera.userData.focusDistance,r=d*Math.cos(el);
    const height=comparing?10.763:10.722;
    const depth=comparing?0:.094;
    const x=-157.8+.007*Math.cos(bearing)+depth*Math.sin(bearing);
    const z=-2.64-.007*Math.sin(bearing)+depth*Math.cos(bearing);
    camera.position.set(x+r*Math.sin(az),height+d*Math.sin(el),z+r*Math.cos(az));
    camera.lookAt(x,height,z);
    const aspect=camera.aspect;
    const span=comparing?Math.max(1.31,1.055/aspect):Math.max(1.347,1.06/aspect)*p.scale;
    const fov=2*Math.atan(.5*span/d)/DEG;
    if(camera.fov!==fov){
      camera.fov=fov;camera.updateProjectionMatrix();
    }
    if(comparing){
      // Native image width / projected pixels per metre at the reference plane.
      const width=(3216*canvas.clientHeight/(251.7*span)).toFixed(1)+'px';
      if(photo.style.width!==width)photo.style.width=width;
    }
    camera.updateMatrixWorld();
  }
  function view(p){
    let [x,z,y,d,az,el]=p.view;
    const aspect=canvas.clientWidth/canvas.clientHeight;
    if(p.id==='home'){
      if(aspect<1.12){x=8;z=-69;d=735;az=12;el=49}
    }else if(aspect<1.22){
      const limit={gate:1.86,qunxian:2.14,siqun:1.82,library:1.91,field:1.92,science:2.08,monument:1.49,office:1.92,chishui:1.71}[p.id]||1.54;
      d*=clamp(1.06/aspect,1,limit);el+=7;
    }
    return {x,z,y,d,angle:az*DEG,pitch:el*DEG};
  }
  function buttonMode(){
    document.body.dataset.mode=mode;
    press('walk',mode==='walk'&&!auto);press('fly',mode==='fly'&&!auto);press('tour',auto);
    $('tourbar').hidden=!auto;
    $('rate').hidden=!trail;
    document.body.dataset.trail=String(trail);
    if(!auto)routeMenu(false);
  }
  function hints(){
    const isTouch=matchMedia('(pointer:coarse)').matches||reduced.matches;
    $('hint').classList.toggle('gone',touched||auto||selected!=='home'&&mode==='fly');
    $('hint').innerHTML=mode==='walk'?(isTouch?'摇杆移动<em></em>拖动环顾':icon('key')+'W A S D 行走<em></em>'+icon('drag')+'拖动环顾<em></em>Shift 加速'):
      isTouch?icon('drag')+'拖动旋转<em></em>双指缩放':icon('drag')+'拖动旋转<em></em>'+icon('mouse')+'滚轮缩放<em></em>'+icon('walk')+'双击漫步';
  }
  function updateSelection(p,open=true){
    selected=p?.id||'';chosen(selected);story(open?p:null);
  }
  function stopAuto(){
    if(auto)address(selected||'gate',mode);
    auto=false;trail=false;paused=false;buttonMode();hints();
  }
  function flyTo(o,instant=false){
    const old=mode==='walk'?{x:feet.x,z:feet.z,d:4,y:1.4,pitch:.09,angle:feet.angle}:orbit;
    mode='fly';buttonMode();
    const end={...o,angle:shortest(old.angle||0,o.angle)};
    moving=null;
    if(!old.d||instant||reduceMotion){orbit=end;return}
    orbit={...old};
    moving={a:{...old},b:end,t:0,span:Math.min(2.2,.83+Math.hypot(o.x-old.x,o.z-old.z)*.0042+Math.abs(o.d-old.d)*.0014)};
  }
  function jump(id,inTour=false,instant=false){
    const p=find(id);if(!p)return;
    if(!inTour)stopAuto();
    touched=false;
    if(mode==='walk'&&id!=='home'&&!inTour){land(p);return}
    updateSelection(p);flyTo(view(p),instant);hints();
    if(!inTour)address(id,'fly');
  }
  function goMap(id,x,z){
    if(id){jump(id);return}
    if(!EC.inside(x,z)){toast('请点选校园范围内的位置');return}
    stopAuto();updateSelection(null);
    if(mode==='walk')land(null,x,z);else flyTo({...orbit,x,z,y:2,d:110,pitch:.78});
  }
  function land(p=null,x=orbit.x,z=orbit.z,silent=false){
    stopAuto();moving=null;let angle=mode==='walk'?feet.angle:orbit.angle;
    if(p){
      const [a,b,c,d]=p.foot;
      x=a;z=b;angle=Math.atan2(a-c,b-d);
    }
    const [X,Z]=world.safe(x,z);
    feet={x:X,z:Z,angle,entrance:p?.id==='gate',pitch:p?.id==='gate'?-.226:p?.id==='library'?-.197:p?.id==='monument'?-.213:p?.id==='science'?-.171:p?.id==='siqun'?-.182:p?.id==='river'?.027:p&&['qunxian','office'].includes(p.id)?-.112:.014};
    updateSelection(p,false);mode='walk';buttonMode();touched=false;hints();
    if(p&&!silent){address(p.id);toast(p.name+' · '+p.aka)}
    walkDist=0;
  }
  function above(){
    if(mode==='fly'){jump('home');return}
    updateSelection(null);flyTo({x:feet.x,z:feet.z,y:2,d:154,pitch:.75,angle:feet.angle});hints();
  }
  function free(){
    if(auto){stopAuto();story(null)}
    moving=null;touched=true;$('hint').classList.add('gone');
  }
  function zoom(k){
    free();if(mode==='walk')return;
    orbit.d=clamp(orbit.d*k,24,1505);orbit.y=clamp(orbit.y,0,orbit.d*.2);
  }
  function pan(dx,dz){
    const cs=Math.cos(orbit.angle),sn=Math.sin(orbit.angle);
    orbit.x=clamp(orbit.x+cs*dx+sn*dz,-478,410);
    orbit.z=clamp(orbit.z-sn*dx+cs*dz,-550,522);
    if(selected&&selected!=='home'&&Math.hypot(orbit.x-find(selected).view[0],orbit.z-find(selected).view[1])>37)updateSelection(null);
  }
  const interpEntrance=t=>Math.atan2(27,-6)*(1-t)+1.5767*t;
  function shiftView(dx,dz){
    const co=Math.cos(feet.angle),si=Math.sin(feet.angle);
    const a=co*dx+si*dz,b=-si*dx+co*dz;
    if(Math.abs(dx)>Math.abs(dz)*.15)feet.entrance=false;
    const n=Math.ceil(Math.hypot(a,b)/.18);
    let walked=false;
    for(let i=0;i<n;i++){
      if(world.clear(feet.x+a/n,feet.z)){feet.x+=a/n;walked=walked||Math.abs(a)>.001}
      if(world.clear(feet.x,feet.z+b/n)){feet.z+=b/n;walked=walked||Math.abs(b)>.001}
    }
    if(walked&&!reduceMotion)walkDist+=Math.hypot(a,b);
    if(walked&&feet.entrance&&dz<0){
      // From the diagonal opening shot ease towards the avenue as the walker
      // passes through the gate. A manual change of heading always takes over.
      const t=clamp((383-feet.x)/21,0,1),s=t*t*(3-2*t);
      feet.pitch=-.226+s*.246;
      feet.angle=interpEntrance(s);
      if(t>=1)feet.entrance=false;
    }
  }
  function playPause(){
    symbol('pause',paused?'play':'pause');label('pause',paused?'继续导览':'暂停导览');
  }
  function station(n){
    elapsed=0;
    if(n>=course.length){stopAuto();jump('home');toast('已逛完 '+course.length+' 处地标');return}
    step=(n+course.length)%course.length;
    jump(course[step],true);
    $('progress').textContent=String(step+1).padStart(2,'0')+' / '+course.length;
    $('stopName').textContent=find(course[step]).name;
    playPause();
  }
  function routeMenu(show){
    $('routes').hidden=!show;
    $('tour').setAttribute('aria-expanded',String(show));
  }
  function onFoot(meters){
    const road=EC.avenuePath;
    walked=clamp(meters,0,road.total);
    feet=road.pose(walked);
    walkDist=walked;
    const current=road.stops.reduce((last,p)=>p.distance<=walked+.05?p:last,road.stops[0]);
    const last=walked>=road.total-.001;
    const distance=Math.round(walked)+' m';
    if($('progress').textContent!==distance)$('progress').textContent=distance;
    if($('stopName').textContent!==current.name)$('stopName').textContent=current.name;
    $('line').style.transform='scaleX('+(walked/road.total)+')';
    if(last){
      stopAuto();updateSelection(find('monument'),false);address('monument');
      toast('已到三馆前广场 · 全程约 '+Math.round(road.total)+' 米');
    }
  }
  function walkTour(){
    land(find('gate'),0,0,true);
    auto=trail=true;touched=true;paused=false;
    $('notice').hidden=true;
    buttonMode();hints();playPause();onFoot(0);address('gate','avenue');
  }
  function stepTour(delta){
    if(!trail){station(step+delta);return}
    const p=EC.avenuePath.stops;
    const goal=delta>0?p.find(s=>s.distance>walked+.42):[...p].reverse().find(s=>s.distance<walked-1.25);
    onFoot(goal?.distance??(delta>0?EC.avenuePath.total:0));
  }
  $('rate').onclick=()=>{
    rate=rate<4?rate*2:1;
    $('rate').textContent=rate+'×';
  };
  $('follow').onclick=()=>{routeMenu(false);walkTour()};
  $('overview').onclick=()=>{
    routeMenu(false);$('notice').hidden=true;
    auto=true;trail=paused=false;station(0);
  };
  $('tour').onclick=()=>{
    if(auto){stopAuto();return}
    routeMenu($('routes').hidden);
  };
  window.addEventListener('pointerdown',e=>{
    if(!e.target.closest('#routes,#tour'))routeMenu(false);
  });
  $('fly').onclick=()=>{stopAuto();above()};
  $('walk').onclick=()=>{if(trail){stopAuto();return}mode==='walk'?land(find(selected)||find('gate')):land(selected==='home'&&touched?null:find(selected))};
  $('enter').onclick=()=>land(find(selected));
  $('prev').onclick=()=>stepTour(-1);$('next').onclick=()=>stepTour(1);
  $('pause').onclick=()=>{paused=!paused;playPause()};$('end').onclick=()=>stopAuto();
  $('reset').onclick=()=>{if(mode==='walk')land(find(selected)||find('gate'));else jump('home')};
  $('brand').onclick=()=>jump('home');
  jumpPhoto=id=>{if(inspecting)backToCampus();land(find(id))};
  $('minus').onclick=()=>zoom(1.24);$('plus').onclick=()=>zoom(.8);
  $('pin').onclick=()=>{showLabels=!showLabels;press('pin',showLabels);label('pin',showLabels?'隐藏地标':'显示地标')};
  $('compass').onclick=()=>{free();if(mode==='fly')flyTo({...orbit,angle:-EC.angle*DEG});else{feet.entrance=false;feet.angle=-EC.angle*DEG}};
  for(const [id,b] of [...cards,...markers])b.onclick=()=>jump(id);
  $('clock').onclick=()=>{$('times').hidden=!$('times').hidden;$('clock').setAttribute('aria-expanded',String(!$('times').hidden))};
  function hideTimes(){$('times').hidden=true;$('clock').setAttribute('aria-expanded','false')}
  window.addEventListener('pointerdown',e=>{if(!e.target.closest('.utilities'))hideTimes()});
  for(const b of document.querySelectorAll('[data-time]')){
    b.onclick=()=>{
      phase=b.dataset.time;document.body.dataset.light=phase;world.light(phase);
      $('clock').querySelector('span').textContent=b.textContent.trim();
      $('clock').querySelector('i').innerHTML=b.querySelector('i').innerHTML;
      for(let k of b.parentElement.children)k.setAttribute('aria-pressed',String(k===b));
      hideTimes();
    }
  }
  function screenToGround(clientX,clientY){
    const r=canvas.getBoundingClientRect();
    const v=new V(2*(clientX-r.left)/r.width-1,1-2*(clientY-r.top)/r.height,.5).unproject(camera).sub(camera.position).normalize();
    if(v.y>=-.015)return null;
    return v.multiplyScalar(-camera.position.y/v.y).add(camera.position);
  }
  let lastTap=null;
  canvas.addEventListener('pointerdown',e=>{
    canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
    touch.set(e.pointerId,{x:e.clientX,y:e.clientY,original:[e.clientX,e.clientY],side:e.button===2||e.shiftKey,time:performance.now()});
    if(touch.size>1)for(let ptr of touch.values())ptr.multi=true;
  });
  canvas.addEventListener('pointermove',e=>{
    if(!touch.has(e.pointerId))return;
    const p=touch.get(e.pointerId),dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(!dx&&!dy)return;
    if(Math.hypot(e.clientX-p.original[0],e.clientY-p.original[1])<3&&!p.moved)return;
    if(inspecting){
      p.moved=true;
      if(touch.size===2){
        const q=[...touch.values()].find(a=>a!==p);
        const d1=Math.hypot(q.x-p.x,q.y-p.y),d2=Math.hypot(q.x-e.clientX,q.y-e.clientY);
        if(d1>8&&d2>8&&!comparing)pose.scale=clamp(pose.scale*d1/d2,.82,1.46);
      }else adjust(-dx*.285,dy*.19);
      p.x=e.clientX;p.y=e.clientY;return;
    }
    free();p.moved=true;
    const k=orbit.d/canvas.clientHeight*.81;
    if(touch.size===2&&mode==='fly'){
      const q=[...touch.values()].find(a=>a!==p);
      const distA=Math.hypot(q.x-p.x,q.y-p.y),distB=Math.hypot(q.x-e.clientX,q.y-e.clientY);
      if(distA>8&&distB>8)zoom(distA/distB);
      pan(-dx*k*.5,-dy*k*.5/Math.max(.36,Math.sin(orbit.pitch)));
    }else if(mode==='fly'){
      if(p.side)pan(-dx*k,-dy*k/Math.max(.36,Math.sin(orbit.pitch)));
      else{orbit.angle-=dx*.0053;orbit.pitch=clamp(orbit.pitch+dy*.004,.117,1.536)}
    }else{
      feet.entrance=false;feet.angle+=dx*.0043;feet.pitch=clamp(feet.pitch-dy*.0037,-1.34,1.18);
    }
    p.x=e.clientX;p.y=e.clientY;
  });
  function up(e){
    const p=touch.get(e.pointerId);touch.delete(e.pointerId);
    if(!inspecting&&e.type==='pointerup'&&p&&!p.moved&&!p.multi&&!p.side&&mode==='fly'&&!auto){
      const now=performance.now(),x=e.clientX,y=e.clientY;
      if(lastTap&&now-lastTap.t<376&&Math.hypot(lastTap.x-x,lastTap.y-y)<26){
        const hit=screenToGround(x,y);lastTap=null;
        if(hit&&EC.inside(hit.x,hit.z))land(null,hit.x,hit.z);
        else toast('请双击校园内的地面');
      }else lastTap={t:now,x,y};
    }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,up);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(inspecting){
      if(!comparing)pose.scale=clamp(pose.scale*Math.exp(clamp(e.deltaY*.0012,-.21,.21)),.82,1.46);
      return;
    }
    if(mode==='fly')zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.032:.0013),-.37,.37)));
    else{free();shiftView(0,clamp(e.deltaY*.018,-4,4))}
  },{passive:false});
  canvas.oncontextmenu=e=>e.preventDefault();
  const joystick=$('joy');
  function stick(e){
    const r=joystick.getBoundingClientRect(),dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2;
    const k=Math.max(r.width*.33,Math.hypot(dx,dy));
    joy.x=dx/k;joy.y=dy/k;
    joystick.firstElementChild.style.transform='translate('+joy.x*r.width*.28+'px,'+joy.y*r.width*.28+'px)';
  }
  joystick.onpointerdown=e=>{free();joystick.setPointerCapture(e.pointerId);stick(e)};
  joystick.onpointermove=e=>{if(joystick.hasPointerCapture(e.pointerId))stick(e)};
  function resetJoy(){joy.x=joy.y=0;joystick.firstElementChild.style.transform=''}
  joystick.onlostpointercapture=resetJoy;
  function dialogOpen(){return !!document.querySelector('dialog[open]')}
  const supported=['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'];
  addEventListener('keydown',e=>{
    if(dialogOpen()||e.metaKey||e.ctrlKey||e.altKey)return;
    if(inspecting){
      if(e.code==='Escape'&&!e.repeat)comparing?compare():backToCampus();
      if(supported.includes(e.code)){e.preventDefault();keys.add(e.code)}
      if(e.code==='Home')lookFrom(0);
      return;
    }
    if(e.code==='Escape'){
      if(!$('routes').hidden)routeMenu(false);
      else if(!$('times').hidden)hideTimes();
      else if(auto)stopAuto();else if(mode==='walk')above();else if(!$('story').hidden)story(null);else jump('home');
    }
    if(e.code==='KeyM'&&!e.repeat)$('map').click();
    if(e.code==='KeyH'&&!e.repeat)$('pin').click();
    if(e.code==='Home'&&!e.repeat)jump('home');
    if(e.code==='Space'&&auto&&!e.repeat&&!e.target.closest('button')){e.preventDefault();$('pause').click()}
    if(supported.includes(e.code)){
      keys.add(e.code);if(!e.code.startsWith('Shift')){e.preventDefault();free()}
    }
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',()=>{keys.clear();touch.clear();resetJoy()});
  function input(dt){
    const down=(...ks)=>Number(ks.some(k=>keys.has(k)));
    const dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joy.x,dz=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+joy.y;
    if(!dx&&!dz)return;
    const speed=dt/Math.max(1,Math.hypot(dx,dz));
    if(inspecting){adjust(dx*speed*40,dz*speed*27);return}
    if(mode==='walk'){
      const v=(down('ShiftLeft','ShiftRight')?7.1:1.65)*speed;
      shiftView(dx*v,dz*v);
    }else{pan(dx*speed*orbit.d*.46,dz*speed*orbit.d*.46)}
  }
  function position(dt){
    if(mode==='walk'){
      const y=1.65+EC.floorY(feet.x,feet.z)+(reduceMotion?0:Math.sin(walkDist*4.57)*(trail?.012/rate:.019));
      camera.position.set(feet.x,y,feet.z);
      const cp=Math.cos(feet.pitch);
      camDir.set(-Math.sin(feet.angle)*cp,-Math.sin(feet.pitch),-Math.cos(feet.angle)*cp);
      camera.lookAt(target.copy(camera.position).add(camDir));
    }else{
      if(moving){
        moving.t=Math.min(1,moving.t+dt/moving.span);const t=moving.t,f=t*t*(3-2*t);
        for(let k in moving.b)orbit[k]=moving.a[k]+(moving.b[k]-moving.a[k])*f;
        orbit.d+=Math.sin(Math.PI*f)*Math.min(93,Math.hypot(moving.b.x-moving.a.x,moving.b.z-moving.a.z)*.31);
        if(t>=1)moving=null;
      }else if(auto&&!paused&&!reduceMotion)orbit.angle+=dt*.029;
      let dist=orbit.d,hor=dist*Math.cos(orbit.pitch);
      const x=orbit.x+hor*Math.sin(orbit.angle),z=orbit.z+hor*Math.cos(orbit.angle);
      let y=orbit.y+dist*Math.sin(orbit.pitch);
      if(!moving)y=Math.max(5.5,y);
      camera.position.set(x,y,z);camera.lookAt(orbit.x,orbit.y,orbit.z);
    }
    const portrait=Math.min(1,Math.max(0,(1.18-camera.aspect)/.76));
    const fov=mode==='walk'?56+portrait*34:42+portrait*17;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    camera.updateMatrixWorld();
  }
  // Declutter screen-space labels without letting two destinations occupy one spot.
  const ordering=['river','qunxian','field','library','siqun','science','monument','gate','island','office','chishui'];
  const tmp=new V();
  function layout(){
    const width=canvas.clientWidth,height=canvas.clientHeight,small=reduced.matches,walking=mode==='walk',taken=[];
    const x=walking?feet.x:orbit.x,z=walking?feet.z:orbit.z,yaw=walking?feet.angle:orbit.angle;
    $('needle').style.transform='rotate('+(yaw/DEG+EC.angle)+'deg)';
    updateMap(x,z,yaw,selected);
    const sorted=markers.has(selected)?[selected,...ordering.filter(k=>k!==selected)]:ordering;
    const storyRect=$('story').hidden?null:$('story').getBoundingClientRect();
    for(let id of sorted){
      const p=find(id),b=markers.get(id),priority=id===selected;
      tmp.set(...p.xyz);if(id==='gate')tmp.y=18.9;
      if(id==='monument')tmp.y=13.24;
      const dist=camera.position.distanceTo(tmp);
      tmp.project(camera);
      const u=(tmp.x*.5+.5)*width,v=(-tmp.y*.5+.5)*height;
      const bottom=height-(small?103:133);
      let hide=!showLabels||tmp.z<0||tmp.z>1||u<54||u>width-58||v<(small?193:141)||v>bottom;
      if(walking&&(dist>90||dist<12||priority))hide=true;
      // Keep the central sightline clear. The monument and the science hall
      // occupy the same axis, one directly in front of the other.
      if(walking&&((selected==='monument'&&id==='science')||
        (selected==='science'&&id==='monument'))&&Math.abs(u-width/2)<width*.28)hide=true;
      if(!$('notice').hidden&&Math.abs(u-width/2)<184&&v<(small?235:201))hide=true;
      if(!walking&&orbit.d<130&&!priority&&dist>orbit.d*1.35)hide=true;
      if(!walking&&orbit.d>480&&['office','chishui'].includes(id))hide=true;
      if(!walking&&!small&&selected==='home'&&['office','chishui','monument'].includes(id)&&orbit.d>230)hide=true;
      if(storyRect&&u>storyRect.left-58&&u<storyRect.right+58&&v>storyRect.top-3&&v<storyRect.bottom+64)hide=true;
      if(auto&&v<(small?251:196)&&Math.abs(u-width/2)<210)hide=true;
      if(u>width-(small?107:140)&&Math.abs(v-height*.5)<(small?114:165))hide=true;
      if(u<(small?146:246)&&v>height-(small?191:218))hide=true;
      if(!hide&&taken.some(([a,b])=>Math.abs(u-a)<(small?94:111)&&Math.abs(v-b)<62))hide=true;
      if(!hide&&taken.length>=(small?4:7))hide=true;
      b.hidden=hide;
      if(!hide){b.style.transform='translate3d('+u.toFixed(1)+'px,'+(v-24).toFixed(1)+'px,0) translate(-50%,-100%)';taken.push([u,v])}
    }
  }
  let last=0,total=0,prevDraw=-1000,slow=0,quality=1,fail=false,hidden=false;
  function size(){
    world.resize(inspecting?1:quality);
    if(!touched&&!auto&&!moving&&mode==='fly'&&selected)orbit=view(find(selected));
    hints();prevDraw=-1000
  }
  addEventListener('resize',size);
  document.addEventListener('visibilitychange',()=>{last=0;hidden=document.hidden;keys.clear()});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail=true;toast('图形上下文中断，正在恢复')});
  canvas.addEventListener('webglcontextrestored',()=>{fail=false;world.light(phase)});
  orbit=view(find('gate'));
  const link=new URLSearchParams(location.search);
  const area=find(link.get('place'))||find('gate');
  if(['portrait','compare'].includes(link.get('mode'))){
    land(find('monument'),undefined,undefined,true);
    openPortrait(true,link.get('mode')==='compare');
  }else if(link.get('mode')==='avenue')walkTour();
  else if(link.get('mode')==='fly'||area.id==='home')jump(area.id,false,true);
  else land(area,undefined,undefined,true);
  function draw(now){
    if(fail||hidden){requestAnimationFrame(draw);return}
    const held=dialogOpen(),desired= held?5:(moving||auto||keys.size||touch.size||joy.x||joy.y||!loadDone)?60:reduceMotion?8:30;
    if(now-prevDraw<1000/desired-1.4){requestAnimationFrame(draw);return}
    prevDraw=now;
    const frame=last?now-last:16;last=now;const dt=held?0:Math.min(.14,frame/1000);
    if(!inspecting&&!held&&frame>73&&frame<3000&&quality>.68){
      if(++slow>8){quality*=.81;size();slow=0}
    }else if(frame<52)slow=Math.max(0,slow-1);
    if(trail&&!paused){
      onFoot(walked+dt*1.65*rate);
    }else if(auto&&!paused){
      elapsed+=dt;if(elapsed>=stay)station(step+1);
      $('line').style.transform='scaleX('+(elapsed/stay)+')';
    }
    if(!reduceMotion)total+=dt;
    if(!held)input(dt);
    if(!inspecting&&mode==='walk'&&touched){
      let near=null,best=Infinity;
      for(const p of places.slice(1)){
        const d=Math.min(Math.hypot(p.xyz[0]-feet.x,p.xyz[2]-feet.z),Math.hypot(p.foot[0]-feet.x,p.foot[1]-feet.z)+12);
        if(d<best){best=d;near=p}
      }
      const id=best<72?near.id:'';
      if(selected!==id){selected=id;chosen(id)}
    }
    $('inspect').hidden=auto||!(selected==='monument'||selected==='science');
    if(inspecting)placeCamera();
    else{position(dt);layout()}
    world.paint(total);
    if(!loadDone){loadDone=true;ready()}
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
async function boot(){
  let world;
  if(new URLSearchParams(location.search).get('mode')==='map'){offlineMap('map');return}
  try{
    world=await createCampus($('scene'));
  }catch(e){
    console.warn(e.message);
    // Once a WebGL canvas has been opened it cannot be reused as a 2D one.
    const old=$('scene');
    old.replaceWith(old.cloneNode(false));
    offlineMap('missing');return;
  }
  if(!world){offlineMap();return}
  try{start(world)}catch(e){console.error(e);loadingCampus.failed()}
}
requestAnimationFrame(()=>requestAnimationFrame(()=>boot().catch(e=>{console.error(e);loadingCampus.failed()})));
