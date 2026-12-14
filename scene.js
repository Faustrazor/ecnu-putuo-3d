'use strict';
function groundShadows(T,trees){
  const c=document.createElement('canvas');
  c.width=c.height=2048;
  const s=c.width/1152,g=c.getContext('2d',{alpha:false});
  g.fillStyle='white';g.fillRect(0,0,c.width,c.height);
  g.scale(s,s);g.translate(576,576);
  function path(p){g.beginPath();for(const a of p)g.lineTo(...a);g.closePath()}
  const blocks=[...SURVEY.footprints.map(v=>v[1]),...SURVEY.buildings.filter(b=>b[3]<2&&b[2]>4).map(b=>b[1])];
  for(const [width,k] of [[6,'#00000010'],[3,'#00000018'],[1,'#0000002b']]){
    g.lineWidth=width;g.strokeStyle=k;g.lineJoin='round';
    for(let p of blocks){path(p);g.stroke()}
  }
  for(const [x,z,h,t] of trees){
    const r=Math.min(6,h*(t===1?.225:.334));
    g.beginPath();g.arc(x,z,r,0,2*Math.PI);g.fillStyle='#00000022';g.fill();
    g.beginPath();g.arc(x,z,.66,0,2*Math.PI);g.fillStyle='#00000040';g.fill();
  }
  for(const [kind,,p] of SURVEY.barriers){
    if(kind===1)continue;
    g.beginPath();for(const q of p)g.lineTo(...q);
    g.lineWidth=1.37;g.strokeStyle='#00000037';g.stroke();
  }
  const b=document.createElement('canvas');b.width=b.height=c.width;
  const a=b.getContext('2d');a.fillStyle='white';a.fillRect(0,0,b.width,b.height);
  a.filter='blur(2px)';a.drawImage(c,0,0);a.filter='none';
  a.globalAlpha=.29;a.drawImage(c,0,0);
  const tex=new T.CanvasTexture(b);tex.flipY=false;return tex;
}
async function createCampus(canvas){
  const T=THREE,low=matchMedia('(pointer:coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<=4);
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!gl)return null;
  const render=new T.WebGLRenderer({canvas,context:gl,antialias:false,alpha:false});
  render.setClearColor(0xd7e0e4,1);
  const camera=new T.PerspectiveCamera(56,1,.11,2500);
  const scene=new T.Scene(),finalPass=optics(render,camera,!!low);
  const collision=EC.collider();
  const resolution=Math.min(render.capabilities.maxTextureSize,low?1536:3072);
  const sunView=new T.OrthographicCamera(-80,80,80,-80,1,780);
  const reflectionCam=new T.PerspectiveCamera();
  function buffer(w,h,shadow){
    const t=new T.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false});
    if(shadow){
      t.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
      t.depthTexture.minFilter=t.depthTexture.magFilter=T.NearestFilter;
    }
    return t;
  }
  const projection=buffer(resolution,resolution,true),mirror=buffer(640,360,false);
  const images=await loadMaterials();
  const materials=daylight(images,projection,mirror,null);
  const U=materials.common,sky=new T.Mesh(new T.SphereGeometry(40,32,16),materials.sky);
  sky.frustumCulled=false;sky.renderOrder=9;scene.add(sky);
  const wake=()=>new Promise(r=>requestAnimationFrame(r));
  const message=loadingCampus.step;
  message('铺设河岸与道路');
  await wake();
  const g=masonry(scene,materials);
  terrain(g);
  message('加载校园建筑');
  await wake();
  campusArchitecture(g);
  gardenDetails(g);
  streetscape(g,collision);
  const {cells,faces,vertices}=g.flush();
  await wake();
  message('还原林荫和日照');
  const grove=greenery(T,scene,materials);
  U.aoMap.value=groundShadows(T,grove.trees);
  const jets=fountain(T,scene,U,!!low);
  const water=cells.filter(v=>v.m==='water');
  const sunAt=new T.Vector3(5000,0,5000),ahead=new T.Vector3(),focus=new T.Vector3();
  let prevSpan=0,dirty=true,quality=1,refTime=-100,prevRef=new T.Vector3(9e4,9e4,9e4),refDir=new T.Vector3();
  function resize(q=1){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    quality=q;
    camera.aspect=w/h;camera.updateProjectionMatrix();
    const max=Math.sqrt((low?1300000:2750000)/(w*h));
    render.setPixelRatio(Math.max(.6,Math.min(max,low?1.6:1.8,window.devicePixelRatio||1)*q));
    render.setSize(w,h,false);finalPass.resize();
    const ratio=Math.min(.66,(low?540:960)/Math.max(w,h));
    mirror.setSize(Math.max(40,Math.round(w*ratio)),Math.max(40,Math.round(h*ratio)));
    jets.material.uniforms.viewportHeight.value=canvas.height;
    dirty=true;
  }
  function light(key){materials.set(key);dirty=true}
  const sunMat=new T.Matrix4();
  function shadowMap(player,range){
    const close=camera.userData.monument;
    const span=close?2.39:range<22?73:range<85?146:range<186?296:range<366?496:752;
    if(!dirty&&prevSpan===span&&player.distanceToSquared(sunAt)<(span*.25)**2)return;
    sunAt.copy(player);sunAt.y=close?10.74:0;prevSpan=span;
    const dist=close?35:span+155;
    Object.assign(sunView,{top:span,right:span,bottom:-span,left:-span,near:.2,far:dist+span+(close?8:190)});
    sunView.position.copy(sunAt).addScaledVector(U.sunDir.value,dist);
    sunView.lookAt(sunAt);sunView.updateProjectionMatrix();sunView.updateMatrixWorld(true);
    sunMat.multiplyMatrices(sunView.projectionMatrix,sunView.matrixWorldInverse);
    U.depthView.value.copy(sunMat);
    U.shadowMetric.value=(2*span/(sunView.far-sunView.near))**2;
    U.shadeBias.value=(close?.00062+span/resolution*.65:.036+span/resolution*1.56)/(sunView.far-sunView.near);
    scene.overrideMaterial=materials.shadow;
    // The water plane and sky do not cast shadows.
    sky.visible=false;
    for(const a of water)a.mesh.visible=false;
    render.setRenderTarget(projection);render.clear();render.render(scene,sunView);
    render.setRenderTarget(null);scene.overrideMaterial=null;sky.visible=true;
    for(const a of water)a.mesh.visible=true;
  }
  const e=new T.Vector3(),target=new T.Vector3(),frustum=new T.Frustum(),vp=new T.Matrix4();
  function renderWater(t,pos){
    const {x,y,z}=pos;
    const canReflect=y<116&&x>-228&&x<311&&z>-433&&z<415;
    if(!canReflect){U.reflectionOn.value=0;return}
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(!water.some(a=>frustum.intersectsSphere(a.mesh.geometry.boundingSphere))){U.reflectionOn.value=0;return}
    U.reflectionOn.value=1;
    const need=prevRef.distanceToSquared(pos)>.018||refDir.dot(ahead)<.99976;
    if(!dirty&&!need&&t-refTime<3)return;
    refTime=t;refDir.copy(ahead);prevRef.copy(pos);
    reflectionCam.copy(camera);
    reflectionCam.position.set(x,-1.68-y,z);
    e.copy(ahead);e.y=-e.y;reflectionCam.up.set(0,-1,0);
    reflectionCam.lookAt(target.copy(reflectionCam.position).add(e));
    reflectionCam.updateMatrixWorld(true);
    U.mirrorView.value.multiplyMatrices(reflectionCam.projectionMatrix,reflectionCam.matrixWorldInverse);
    for(const v of water)v.mesh.visible=false;
    U.mirrorPass.value=1;
    render.setRenderTarget(mirror);render.clear();render.render(scene,reflectionCam);
    render.setRenderTarget(null);U.mirrorPass.value=0;
    for(const v of water)v.mesh.visible=true;
  }
  // One small, view-dependent reflection probe for the nearest glazed facade.
  // Wall positions are shared with the portico geometry in buildings.js.
  const fenestration=[
    [87.1,-110.84,.0332,2.294,14],
    [287.56,-115.68,.071,7.60,31],
    [236.47,-76.117,Math.PI/2+.054,.392,11],
    [-218.59,-4.83,Math.PI/2-.014,10.529,35],
    [87.142,-35.107,.016,.25,11]
  ].map(([x,z,a,d,w])=>{
    const n=new T.Vector3(Math.sin(a),0,Math.cos(a)),origin=new T.Vector3(x,0,z).addScaledVector(n,d);
    return {n,origin,plane:new T.Vector4(n.x,0,n.z,-origin.dot(n)),w};
  });
  const glassRT=buffer(low?384:704,low?256:416,false),glassCamera=new T.PerspectiveCamera();
  const lastEye=new T.Vector3(),lastDirection=new T.Vector3(),ray=new T.Vector3(),aux=new T.Vector3();
  let active=null;
  function updateGlass(pos){
    let wall=null,best=Infinity;
    if(pos.y<32)for(const item of fenestration){
      const rel=aux.subVectors(pos,item.origin),dist=rel.length();
      const straight=rel.dot(item.n);
      if(straight<.06||dist>(low?53:71))continue;
      if(Math.abs(rel.x*item.n.z-rel.z*item.n.x)>item.w+30)continue;
      if(ahead.dot(item.n)>.16||rel.dot(ahead)>item.w)continue;
      if(dist<best){best=dist;wall=item}
    }
    if(!wall){active=null;U.facadeOn.value=0;return}
    if(!dirty&&active===wall&&lastEye.distanceToSquared(pos)<(low?1:.32)&&ahead.dot(lastDirection)>.995)return;
    active=wall;lastEye.copy(pos);lastDirection.copy(ahead);
    glassCamera.copy(camera);
    glassCamera.fov=Math.min(135,camera.fov*1.168);
    glassCamera.updateProjectionMatrix();
    const side=aux.subVectors(pos,wall.origin).dot(wall.n);
    glassCamera.position.copy(pos).addScaledVector(wall.n,-2*side);
    ray.copy(ahead).addScaledVector(wall.n,-2*ahead.dot(wall.n));
    glassCamera.lookAt(aux.copy(glassCamera.position).add(ray));glassCamera.updateMatrixWorld(true);
    U.facadeView.value.multiplyMatrices(glassCamera.projectionMatrix,glassCamera.matrixWorldInverse);
    U.facadePlane.value.copy(wall.plane);
    U.facadeMap.value=null;U.facadeOn.value=0;U.facadePass.value=1;
    for(const item of water)item.mesh.visible=false;
    jets.visible=false;
    render.setRenderTarget(glassRT);render.clear();render.render(scene,glassCamera);render.setRenderTarget(null);
    U.facadeMap.value=glassRT.texture;U.facadeOn.value=1;U.facadePass.value=0;
    for(const item of water)item.mesh.visible=true;
  }
  const oldPos=new T.Vector3(1e5,0,0),oldDir=new T.Vector3();
  let prevFov=0,prevT=-10,wasInteracting=false;
  function paint(t){
    const pos=camera.position,{x,y,z}=pos;
    camera.getWorldDirection(ahead);
    if(!dirty&&wasInteracting===!!camera.userData.interacting&&oldPos.distanceToSquared(pos)<.0000001&&oldDir.distanceToSquared(ahead)<.0000001&&camera.fov===prevFov&&(!U.reflectionOn.value||t-prevT<.063))return;
    wasInteracting=!!camera.userData.interacting;
    oldPos.copy(pos);oldDir.copy(ahead);prevFov=camera.fov;prevT=t;
    U.time.value=t;
    U.air.value=1/(1+.00586*Math.max(0,y-9));
    const close=camera.userData.monument;
    const near=close?camera.userData.focusDistance*.4:y>150?1.8:y>66?.63:y>18?.293:.105;
    if(near!==camera.near){camera.near=near;camera.updateProjectionMatrix()}
    focus.copy(pos).addScaledVector(ahead,Math.min(580,Math.max(19,y/(Math.max(.43,-ahead.y)))));focus.y=0;
    if(close){
      g.refine();
      focus.set(-157.8,10.74,-2.64);
    }
    grove.update(x,y,z,low||quality<.71?32:52);
    for(const c of cells){
      if(c.l===5||c.l===6){c.mesh.visible=(c.l===6)===!!close;continue}
      const d2=(x-c.a)**2+(z-c.b)**2+y*y;
      const cutoff=c.l===2?(low?55:85):c.l===1?(low?147:198):Infinity;
      c.mesh.visible=d2<(cutoff+c.r)**2;
    }
    jets.visible=false;
    shadowMap(focus,y);
    if(close){
      U.facadeOn.value=0;U.reflectionOn.value=0;active=null;
    }else{
      updateGlass(pos);
      jets.visible=y<132&&Math.hypot(x,z+49.7)<162;
      renderWater(t,pos);
    }
    finalPass.paint(scene);dirty=false;
  }
  resize();
  return {scene,camera,render,clear:collision.clear,safe:collision.safe,resize,light,paint,
    footprints:SURVEY.footprints.map(v=>v[1]),faces,vertices};
}
