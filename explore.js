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
  $('load').style.opacity='0';$('load').style.pointerEvents='none';
  setTimeout(()=>$('load').hidden=true,490);
}
document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
symbol('help','help');
const cards=new Map(),markers=new Map();
for(const p of places.slice(0,8)){
  const btn=document.createElement('button');btn.innerHTML=drawing(p.id)+'<span>'+p.name+'</span>';btn.title=p.name;
  $('dock').append(btn);cards.set(p.id,btn);
}
for(const p of places.slice(1)){
  const b=document.createElement('button');b.innerHTML=icon(p.icon)+p.name;b.className='marker '+p.type;b.hidden=true;
  $('labels').append(b);markers.set(p.id,b);
}
function chosen(id){
  for(const [key,b] of cards)b.setAttribute('aria-current',String(key===id));
  for(const [key,b] of markers)b.classList.toggle('active',key===id);
  const btn=cards.get(id);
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
  let auto=false,paused=false,step=0,elapsed=0,stay=10.5,loadDone=false;
  let orbit={},feet={x:0,z:0,angle:0,pitch:.07},camDir=new V(),walkDist=0;
  const keys=new Set(),touch=new Map(),joy={x:0,y:0},target=new V();
  const shortest=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a));
  function view(p){
    let [x,z,y,d,az,el]=p.view;
    const aspect=canvas.clientWidth/canvas.clientHeight;
    if(p.id==='home'){
      if(aspect<1.12){x=18;z=-56;d=342;az=16;el=40}
    }else if(aspect<1.22){
      const limit={gate:1.86,qunxian:2.14,siqun:1.82,library:1.91,field:1.92,science:2.08,office:1.92,chishui:1.71}[p.id]||1.54;
      d*=clamp(1.06/aspect,1,limit);el+=7;
    }
    return {x,z,y,d,angle:az*DEG,pitch:el*DEG};
  }
  function buttonMode(){
    document.body.dataset.mode=mode;
    press('walk',mode==='walk');press('fly',mode==='fly'&&!auto);press('tour',auto);
    $('tourbar').hidden=!auto;
  }
  function hints(){
    const isTouch=matchMedia('(pointer:coarse)').matches||reduced.matches;
    $('hint').classList.toggle('gone',touched||auto||selected!=='home'&&mode==='fly');
    $('hint').innerHTML=mode==='walk'?icon('key')+'W A S D 移动<em></em>'+icon('drag')+'拖动环顾<em></em>Shift 加速':
      isTouch?icon('drag')+'拖动旋转<em></em>双指缩放':icon('drag')+'拖动旋转<em></em>'+icon('mouse')+'滚轮缩放<em></em>'+icon('walk')+'双击漫步';
  }
  function updateSelection(p,open=true){
    selected=p?.id||'';chosen(selected);story(open?p:null);
  }
  function stopAuto(){
    auto=false;paused=false;buttonMode();hints();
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
  }
  function goMap(id,x,z){
    if(id){jump(id);return}
    if(!EC.inside(x,z)){toast('请点选校园范围内的位置');return}
    stopAuto();updateSelection(null);
    if(mode==='walk')land(null,x,z);else flyTo({...orbit,x,z,y:2,d:110,pitch:.78});
  }
  function land(p=null,x=orbit.x,z=orbit.z){
    stopAuto();moving=null;let angle=mode==='walk'?feet.angle:orbit.angle;
    if(p){
      const [a,b,c,d]=p.foot;
      x=a;z=b;angle=Math.atan2(a-c,b-d);
    }
    const [X,Z]=world.safe(x,z);
    feet={x:X,z:Z,angle,pitch:p?.id==='gate'?-.238:p&&['library','qunxian','science','siqun','office'].includes(p.id)?-.165:-.025};
    updateSelection(p,false);mode='walk';buttonMode();touched=false;hints();
    if(p)toast(p.name+' · '+p.aka);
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
    orbit.d=clamp(orbit.d*k,25,805);orbit.y=clamp(orbit.y,0,orbit.d*.2);
  }
  function pan(dx,dz){
    const cs=Math.cos(orbit.angle),sn=Math.sin(orbit.angle);
    orbit.x=clamp(orbit.x+cs*dx+sn*dz,-323,304);
    orbit.z=clamp(orbit.z-sn*dx+cs*dz,-377,355);
    if(selected&&selected!=='home'&&Math.hypot(orbit.x-find(selected).view[0],orbit.z-find(selected).view[1])>37)updateSelection(null);
  }
  function shiftView(dx,dz){
    const co=Math.cos(feet.angle),si=Math.sin(feet.angle);
    const a=co*dx+si*dz,b=-si*dx+co*dz;
    const n=Math.ceil(Math.hypot(a,b)/.18);
    let walked=false;
    for(let i=0;i<n;i++){
      if(world.clear(feet.x+a/n,feet.z)){feet.x+=a/n;walked=walked||Math.abs(a)>.001}
      if(world.clear(feet.x,feet.z+b/n)){feet.z+=b/n;walked=walked||Math.abs(b)>.001}
    }
    if(walked&&!reduceMotion)walkDist+=Math.hypot(a,b);
  }
  function playPause(){
    symbol('pause',paused?'play':'pause');label('pause',paused?'继续导览':'暂停导览');
  }
  function station(n){
    elapsed=0;
    if(n>=course.length){stopAuto();jump('home');toast('已逛完十处地标');return}
    step=(n+course.length)%course.length;
    jump(course[step],true);
    $('progress').textContent=String(step+1).padStart(2,'0')+' / '+course.length;
    $('stopName').textContent=find(course[step]).name;
    playPause();
  }
  function toggleTour(){
    if(auto){stopAuto();return}
    auto=true;paused=false;station(0);
  }
  $('fly').onclick=()=>{stopAuto();above()};
  $('walk').onclick=()=>{mode==='walk'?above():land(selected==='home'&&touched?null:find(selected))};
  $('enter').onclick=()=>land(find(selected));
  $('tour').onclick=toggleTour;
  $('prev').onclick=()=>station(step-1);$('next').onclick=()=>station(step+1);
  $('pause').onclick=()=>{paused=!paused;playPause()};$('end').onclick=()=>stopAuto();
  $('reset').onclick=$('brand').onclick=()=>jump('home');
  $('minus').onclick=()=>zoom(1.24);$('plus').onclick=()=>zoom(.8);
  $('pin').onclick=()=>{showLabels=!showLabels;press('pin',showLabels);label('pin',showLabels?'隐藏地标':'显示地标')};
  $('compass').onclick=()=>{free();if(mode==='fly')flyTo({...orbit,angle:-15*DEG});else feet.angle=-15*DEG};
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
      feet.angle+=dx*.0043;feet.pitch=clamp(feet.pitch-dy*.0037,-1.34,1.18);
    }
    p.x=e.clientX;p.y=e.clientY;
  });
  function up(e){
    const p=touch.get(e.pointerId);touch.delete(e.pointerId);
    if(e.type==='pointerup'&&p&&!p.moved&&!p.multi&&!p.side&&mode==='fly'&&!auto){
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
  joystick.onpointerdown=e=>{joystick.setPointerCapture(e.pointerId);stick(e)};
  joystick.onpointermove=e=>{if(joystick.hasPointerCapture(e.pointerId))stick(e)};
  function resetJoy(){joy.x=joy.y=0;joystick.firstElementChild.style.transform=''}
  joystick.onlostpointercapture=resetJoy;
  function dialogOpen(){return $('info').open||$('atlas').open}
  const supported=['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'];
  addEventListener('keydown',e=>{
    if(dialogOpen()||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.code==='Escape'){
      if(!$('times').hidden)hideTimes();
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
    if(mode==='walk'){
      const v=(down('ShiftLeft','ShiftRight')?13.5:5.9)*speed;
      shiftView(dx*v,dz*v);
    }else{pan(dx*speed*orbit.d*.46,dz*speed*orbit.d*.46)}
  }
  function position(dt){
    if(mode==='walk'){
      const y=1.87+EC.floorY(feet.x,feet.z)+Math.sin(walkDist*2.61)*.036;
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
    const fov=mode==='walk'?(camera.aspect<.75?84:68):41;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    camera.updateMatrixWorld();
  }
  // Declutter screen-space labels without letting two destinations occupy one spot.
  const ordering=['river','qunxian','field','library','siqun','science','gate','island','office','chishui'];
  const tmp=new V();
  function layout(){
    const width=canvas.clientWidth,height=canvas.clientHeight,small=reduced.matches,walking=mode==='walk',taken=[];
    const x=walking?feet.x:orbit.x,z=walking?feet.z:orbit.z,yaw=walking?feet.angle:orbit.angle;
    $('needle').style.transform='rotate('+(yaw/DEG+15)+'deg)';
    updateMap(x,z,yaw,selected);
    const sorted=markers.has(selected)?[selected,...ordering.filter(k=>k!==selected)]:ordering;
    const storyRect=$('story').hidden?null:$('story').getBoundingClientRect();
    for(let id of sorted){
      const p=find(id),b=markers.get(id),priority=id===selected;
      tmp.set(...p.xyz);if(id==='gate')tmp.y=18.9;
      const dist=camera.position.distanceTo(tmp);
      tmp.project(camera);
      const u=(tmp.x*.5+.5)*width,v=(-tmp.y*.5+.5)*height;
      const bottom=height-(small?103:133);
      let hide=!showLabels||tmp.z<0||tmp.z>1||u<54||u>width-58||v<(small?193:141)||v>bottom;
      if(walking&&(dist>135||dist<12||(priority&&dist<48)))hide=true;
      if(!walking&&orbit.d<130&&!priority&&dist>orbit.d*1.35)hide=true;
      if(!walking&&orbit.d>480&&['office','chishui'].includes(id))hide=true;
      if(!walking&&!small&&selected==='home'&&['office','chishui'].includes(id)&&orbit.d>230)hide=true;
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
    world.resize(quality);
    if(!touched&&!auto&&!moving&&mode==='fly'&&selected)orbit=view(find(selected));
    hints();prevDraw=-1000
  }
  addEventListener('resize',size);
  document.addEventListener('visibilitychange',()=>{last=0;hidden=document.hidden;keys.clear()});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail=true;toast('图形上下文中断，正在恢复')});
  canvas.addEventListener('webglcontextrestored',()=>{fail=false;world.light(phase)});
  jump('home',false,true);
  function draw(now){
    if(fail||hidden){requestAnimationFrame(draw);return}
    const held=dialogOpen(),desired=held?5:(moving||auto||keys.size||touch.size||joy.x||joy.y||!loadDone)?60:reduceMotion?8:30;
    if(now-prevDraw<1000/desired-1.4){requestAnimationFrame(draw);return}
    prevDraw=now;
    const frame=last?now-last:16;last=now;const dt=held?0:Math.min(.14,frame/1000);
    if(!held&&frame>73&&frame<3000&&quality>.68){
      if(++slow>8){quality*=.81;size();slow=0}
    }else if(frame<52)slow=Math.max(0,slow-1);
    if(auto&&!paused){
      elapsed+=dt;if(elapsed>=stay)station(step+1);
      $('line').style.transform='scaleX('+(elapsed/stay)+')';
    }
    if(!reduceMotion)total+=dt;
    if(!held)input(dt);
    position(dt);layout();world.paint(total);
    if(!loadDone){loadDone=true;ready()}
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
function boot(){
  try{
    const world=createCampus($('scene'));
    if(!world){offlineMap();return}
    start(world);
  }catch(e){
    console.error(e);$('load').innerHTML='<strong>暂时无法绘制校园</strong><span></span><button class="main">重新载入</button>';
    $('load').querySelector('span').textContent=e.message;
    $('load').querySelector('button').onclick=()=>location.reload();
  }
}
requestAnimationFrame(()=>requestAnimationFrame(boot));
