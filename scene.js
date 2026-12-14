/* Small, reusable set of instanced architectural and landscape primitives. */
'use strict';
function createCampus(canvas){
  const T=THREE,{rand,pick,clamp,bank,island,deck,inside,nearest,roads,bridges,river,canal}=EC;
  const ctx=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  if(!ctx) return null;
  const render=new T.WebGLRenderer({canvas,context:ctx,antialias:true,alpha:false});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(41,1,.22,1700);
  const V=T.Vector3,PI=Math.PI,half=PI/2;
  const skyLight=new T.HemisphereLight(0xfffcf4,0xb0c2df,1.82);
  const sun=new T.DirectionalLight(0xffe6c1,2.12);
  sun.castShadow=true;
  const shadow=sun.shadow;
  const narrow=matchMedia('(max-width: 760px)').matches;
  shadow.mapSize.setScalar(Math.min(render.capabilities.maxTextureSize,narrow?2048:4096));
  Object.assign(shadow.camera,{left:-365,right:365,top:365,bottom:-365,near:2,far:1240});
  shadow.camera.updateProjectionMatrix();
  shadow.bias=-.00019; shadow.normalBias=.13;
  render.shadowMap.enabled=true;
  render.shadowMap.type=T.PCFShadowMap;
  render.shadowMap.autoUpdate=false;
  scene.add(skyLight,sun,sun.target);
  scene.fog=new T.Fog(0xd3ecf6,217,687);
  const sky=new T.Mesh(new T.SphereGeometry(1100,32,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{horizon:{value:new T.Color()},zenith:{value:new T.Color()},stars:{value:0}},
    vertexShader:`varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v; uniform vec3 horizon,zenith;uniform float stars;
    float h2(vec2 p){return fract(sin(dot(p,vec2(23.18,69.818)))*43758.5453);}
    float soft(vec2 p){
      vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
      return mix(mix(h2(i),h2(i+vec2(1,0)),a.x),mix(h2(i+vec2(0,1)),h2(i+1.),a.x),a.y);
    }
    void main(){
      vec3 p=normalize(v);float f=pow(clamp(p.y*1.35,0.,1.),.63);
      vec3 col=mix(horizon,zenith,f);
      if(p.y>.06&&stars<.5) {
        vec2 u=p.xz*2.43/(p.y+.045);
        float clouds=soft(u*.69)*.67+soft(u*1.36)*.21+soft(u*3.32)*.12;
        float amount=smoothstep(.535,.76,clouds)*smoothstep(.06,.38,p.y)*.67;
        col=mix(col,mix(horizon,vec3(1.),.4),amount);
      }
      float dotSun=max(dot(p,normalize(vec3(-.55,.45,.79))),0.);
      col+=vec3(1.,.83,.52)*(pow(dotSun,18.)*.21+pow(dotSun,720.)*.63)*(1.-stars);
      if(stars>.0&&p.y>.0){vec3 d=p*245.;float r=fract(sin(dot(floor(d),vec3(31.23,21.5,619.7)))*4155.7);col+=vec3(smoothstep(.992,1.,r)*max(.0,1.-length(fract(d)-.5)*2.)*f*stars);}
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }));scene.add(sky);
  const blocks=[],footprints=[],batch=new Map();
  const obj=new T.Object3D(),up=new V(0,1,0);
  const solid=new T.MeshLambertMaterial(),glass=new T.MeshLambertMaterial(),lamp=new T.MeshLambertMaterial(),lightWindows=new T.MeshLambertMaterial();
  const boxG=new T.BoxGeometry(),poleG=new T.CylinderGeometry(.5,.5,1,9),coneG=new T.ConeGeometry(.5,1,8);
  const ballG=new T.IcosahedronGeometry(.5,0),roundG=new T.IcosahedronGeometry(.5,1);
  const c=new T.Color();
  const painting=(w,h,fn)=>{
    const a=document.createElement('canvas');a.width=w;a.height=h;const g=a.getContext('2d');fn(g,w,h);
    const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,render.capabilities.getMaxAnisotropy());return tex;
  };
  function put(geo,x,y,z,w,h,d,col,ry=0,rz=0,rx=0,mat=solid,casts=true,quat=null){
    if(w<=0||d<=0||h<=0) return;
    const k=geo.id+'|'+mat.id+'|'+(+casts)+'|'+(Math.floor((x+80)/160))+','+(Math.floor((z+80)/160));
    if(!batch.has(k))batch.set(k,{geo,mat,list:[],casts});
    obj.position.set(x,y,z);obj.scale.set(w,h,d);
    if(quat)obj.quaternion.copy(quat);else obj.rotation.set(rx,ry,rz,'YXZ');
    obj.updateMatrix();
    batch.get(k).list.push([obj.matrix.clone(),col]);
  }
  function finish(){
    for(const {geo,mat,list,casts} of batch.values()){
      const mesh=new T.InstancedMesh(geo,mat,list.length);
      for(let i=0;i<list.length;i++){
        mesh.setMatrixAt(i,list[i][0]);mesh.setColorAt(i,c.set(list[i][1]));
      }
      mesh.castShadow=casts;mesh.receiveShadow=mat!==lamp;
      mesh.computeBoundingSphere();scene.add(mesh);
    }
    batch.clear();
  }
  function box(x,y,z,w,h,d,col,rot=0,mat=solid,cast=true){put(boxG,x,y,z,w,h,d,col,rot,0,0,mat,cast)}
  function cyl(x,y,z,diam,h,col,mat=solid){put(poleG,x,y,z,diam,h,diam,col,0,0,0,mat)}
  function ball(x,y,z,w,h,d,col,detail=false,mat=solid){put(detail?roundG:ballG,x,y,z,w,h,d,col,rand()*PI,rand()*.2,0,mat)}
  function beam(a,b,r,col,square=false){
    const from=new V(...a),to=new V(...b),v=to.clone().sub(from),m=from.add(to).multiplyScalar(.5);
    put(square?boxG:poleG,m.x,m.y,m.z,r,v.length(),r,col,0,0,0,solid,true,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  // Local positive Z faces the viewer. Rotate the complete facade, including lettering.
  function local(x,z,ang=0){
    const cs=Math.cos(ang),sn=Math.sin(ang);
    const at=(u,v)=>[x+cs*u+sn*v,z-sn*u+cs*v];
    function b(u,y,v,w,h,d,col,mat=solid,cast=true){let [X,Z]=at(u,v);box(X,y,Z,w,h,d,col,ang,mat,cast)}
    function p(u,y,v,diam,h,col){let [X,Z]=at(u,v);cyl(X,y,Z,diam,h,col)}
    function l(a,q,r,col,sq=true){const xyz=([u,y,v])=>{const [X,Z]=at(u,v);return [X,y,Z]};beam(xyz(a),xyz(q),r,col,sq)}
    function plaque(txt,u,y,v,w,h,bg,fg,rev=false){
      const tex=painting(1024,Math.max(96,Math.round(1024*h/w)),(g,W,H)=>{
        if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#e3b96d';g.lineWidth=6;g.strokeRect(9,9,W-18,H-18)}
        g.fillStyle=fg;g.font='bold '+Math.round(Math.min(H*.88,W/(txt.length+.25)))+'px STKaiti,KaiTi,"Songti SC",serif';
        g.textAlign='center';g.textBaseline='middle';
        if(!bg){g.shadowColor='#522c1e88';g.shadowBlur=5;g.shadowOffsetY=4;g.shadowOffsetX=2}
        const step=W/(txt.length+.4);
        [...txt].forEach((letter,i)=>g.fillText(letter,W/2+(i-(txt.length-1)/2)*step,H*.53));
      });
      const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.04,depthWrite:false}));
      const [X,Z]=at(u,v);m.position.set(X,y,Z);m.rotation.y=ang+(rev?PI:0);scene.add(m);
    }
    function polygon(pts,v,d,col,holes=[]){
      const sh=new T.Shape(pts.map(p=>new T.Vector2(...p)));
      for(const [cx,cy,r] of holes){const h=new T.Path();h.absarc(cx,cy,r,0,PI*2,false);sh.holes.push(h)}
      const geo=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:24});
      const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:col}));
      const [X,Z]=at(0,v-d/2);m.position.set(X,0,Z);m.rotation.y=ang;m.castShadow=m.receiveShadow=true;scene.add(m);
    }
    function block(u,v,w,d,building=true){
      const [X,Z]=at(u,v);obstruct(X,Z,w,d,ang,building)
    }
    return {at,b,p,l,plaque,polygon,block};
  }
  function obstruct(x,z,w,d,ang=0,building=true){
    const rect={x,z,w,d,ang,c:Math.cos(ang),s:Math.sin(ang)};
    blocks.push(rect); if(building) footprints.push(rect);
  }
  function overlap(x,z,rect,space=0){
    const dx=x-rect.x,dz=z-rect.z;
    return Math.abs(dx*rect.c-dz*rect.s)<rect.w/2+space &&
      Math.abs(dx*rect.s+dz*rect.c)<rect.d/2+space;
  }
  function clear(x,z,margin=.48){
    if(!inside(x,z))return false;
    if(!deck(x,z)&&!island(x,z)&&bank(x,z)<margin)return false;
    for(const [bx,bz,w,d] of bridges){
      if(bz===-264&&z>bz&&Math.abs(x+25)<1.62)continue;
      if(Math.abs(x-bx)<w/2-.2 && Math.abs(Math.abs(z-bz)-d/2)<.54)return false;
    }
    return !blocks.some(r=>overlap(x,z,r,margin));
  }
  function safe(x,z){
    if(clear(x,z)) return [x,z];
    for(let rad=1;rad<=60;rad+=1.5) for(let n=0;n<24;n++){
      const tx=x+rad*Math.sin(n*PI/12),tz=z+rad*Math.cos(n*PI/12);
      if(clear(tx,tz))return [tx,tz];
    }
    return [0,0];
  }
  // The same two-dimensional plan feeds the ground and the live locator map.
  const land=document.createElement('canvas');land.width=land.height=narrow?3072:4096;
  const g=land.getContext('2d',{alpha:false}),scale=land.width/1024;
  g.setTransform(scale,0,0,scale,land.width/2,land.height/2);
  function patch(x,z,w,h,col,round=0,rot=0){
    g.save();g.translate(x,z);g.rotate(-rot);g.fillStyle=col;g.beginPath();g.roundRect(-w/2,-h/2,w,h,round);g.fill();g.restore();
  }
  function stroke(line,w,col,dash=[]){
    g.beginPath();g.lineCap='round';g.lineJoin='round';g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);
    for(const [x,z] of line)g.lineTo(x,z);
    g.stroke();g.setLineDash([]);
  }
  function shade(x,z,rx,rz,alpha=.45){
    g.save();g.translate(x,z);g.scale(rx,rz);
    const gr=g.createRadialGradient(0,0,0,0,0,1);
    gr.addColorStop(0,'rgba(29,51,41,'+alpha+')');gr.addColorStop(.54,'rgba(32,62,43,'+(alpha*.49)+')');gr.addColorStop(1,'rgba(34,69,57,0)');
    g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore();
  }
  function pavement(x,z,w,d,angle=0,color='#e6dac3'){
    patch(x,z,w,d,'#c4bc9b',1,angle);patch(x,z,w-.7,d-.7,color,1,angle);
    if(w*d>80){
      g.save();g.translate(x,z);g.rotate(-angle);g.strokeStyle='rgba(106,96,92,.19)';g.lineWidth=.12;g.beginPath();
      for(let a=-w/2+2;a<w/2;a+=2){g.moveTo(a,-d/2);g.lineTo(a,d/2)}
      for(let i=-d/2+2;i<d/2;i+=2){g.moveTo(-w/2,i);g.lineTo(w/2,i)}
      g.stroke();g.restore();
    }
  }
  function terrain(){
    patch(0,0,1024,1024,'#98b887');
    g.beginPath();EC.outline.forEach(([x,z])=>g.lineTo(x,z));g.closePath();g.fillStyle='#a2c973';g.fill();
    for(let i=0;i<24000;i++){
      g.fillStyle=pick(['#36693a0c','#ffdf770f','#60a15313','#ffec970c']);g.beginPath();
      g.arc(rand()*900-450,rand()*900-450,rand()*11+.3,0,2*PI);g.fill();
    }
    for(let i=0;i<61000;i++){
      g.fillStyle=pick(['#faffbd32','#2f6b481c','#4a8a4019']);g.fillRect(rand()*700-350,rand()*760-380,rand()*.8+.1,.4);
    }
    for(const [w,line] of roads) stroke(line,w+3.5,'#bdb391');
    for(const [w,line] of roads) stroke(line,w+3,'#f4e8d7');
    for(const [w,line] of roads) stroke(line,w,w>15?'#879091':w>8?'#b7b8b1':'#c8c7bb');
    for(const [w,line] of roads) if(w>8)stroke(line,.24,'#fff7d7',[2.5,3.5]);
    for(const x of [29,104,184,197,261,-121,-34,-18])for(let i=-5;i<=5;i++)patch(x,i,2.6,.54,'#fcf9ec');
    pavement(292,0,24,56);pavement(57,-72,48,18);pavement(65,-26,35,30);pavement(66,0,40,20);
    pavement(-141,0,49,22);pavement(229,-71,55,19);pavement(190,-52,18,23);
    patch(229,-36,65,51,'#eadcc0',4);
    patch(229,-36,60,47,'#86be5d',3);
    for(let i=0;i<10;i++)patch(202+i*6,-36,5.9,44,i%2?'#91c658':'#9ace65',1);
    for(const s of [-1,1])stroke([[229+s*30,-59],[229+s*29,-15],[229+s*26,-12],[229,-12]],1,'#f3e5c5');
    for(const [w,lines] of [[3,[[151,-84],[171,-85],[191,-85]]],[3,[[164,-36],[164,0]]],[3,[[291,-30],[264,-30]]],[2.8,[[35,-56],[35,0]]],[3,[[220,-60],[238,-60]]]])stroke(lines,w,'#ebdabb');
    for(const pts of [river,canal]){
      for(let i=1;i<pts.length;i++){
        const p=pts[i-1],q=pts[i],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1]));
        for(let k=0;k<=n;k++){
          const u=k/n,x=p[0]+(q[0]-p[0])*u,z=p[1]+(q[1]-p[1])*u,r=p[2]+(q[2]-p[2])*u;
          g.beginPath();g.arc(x,z,r+.79,0,2*PI);g.fillStyle='#efe5c9';g.fill();
        }
      }
    }
    const lanes=[[-85,-154,79,146],[-260,260,62,112]];
    for(const [x,z,w,h] of lanes){
      patch(x,z,w+3,h+3,'#e1d5b2',45);
      patch(x,z,w,h,'#da7154',w/2);
      g.strokeStyle='#fff0db';g.lineWidth=.2;
      for(let i=1;i<7;i++){g.beginPath();g.roundRect(x-w/2+i,z-h/2+i,w-2*i,h-2*i,w/2);g.stroke()}
      patch(x,z,w-15,h-15,'#57a969',w/2);
      const ww=w*.64,hh=h*.605;
      for(let j=0;j<10;j++)patch(x,z-hh*.45+j*hh/10,ww,hh/10,j%2?'#61b372':'#59aa69');
      g.lineWidth=.43;g.strokeStyle='#f8f7da';g.strokeRect(x-ww/2,z-hh/2,ww,hh);g.strokeRect(x-ww/2,z,ww,.14);
      g.beginPath();g.arc(x,z,ww*.16,0,PI*2);g.stroke();
      for(const s of [-1,1]){
        g.strokeRect(x-ww*.30,z+s*hh/2,ww*.60,-s*hh*.18);g.strokeRect(x-ww*.15,z+s*hh/2,ww*.30,-s*hh*.065);
        const z1=z+s*hh/2;
        for(const a of [-1,1])cyl(x+a*4.2,1.44,z1,.23,2.8,0xffffff);
        box(x,2.8,z1,8.6,.2,.2,0xffffff);
        for(let j=-4;j<=4;j+=.8)beam([x+j,.2,z1+s*2],[x+j,2.8,z1],.056,0xfff7e5);
      }
    }
    for(const [sx,sz,n] of [[-119,-244,4],[133,-124,3],[-94,-284,4],[-191,-165,2]]){
      for(let j=0;j<n;j++){
        const x=sx+16*j,z=sz;
        patch(x,z,15.95,28,'#68af9e');patch(x,z,14,26,j%2?'#d48562':'#d87b59');
        g.lineWidth=.23;g.strokeStyle='#fff9e6';g.strokeRect(x-7,z-13,14,26);
        g.beginPath();g.arc(x,z,2.3,0,PI*2);g.stroke();g.strokeRect(x-7,z,14,.1);
        for(let k of [-1,1]){
          patch(x,z+k*10.5,5,5,'#629a92');
          g.beginPath();g.arc(x,z+k*11,6.1,k>0?PI:0,k>0?2*PI:PI);g.stroke();
          cyl(x,1.75,z+k*13,.18,3.5,0x19635f);box(x,3.6,z+k*12.6,1.8,1.2,.13,0xeceee8);
        }
      }
    }
    patch(126,-192,33,49,'#f1e4cb',2);patch(126,-192,28,45,'#59c6d8');
    for(let i=0;i<7;i++)patch(115+i*3.6,-192,.28,44,'#fffae4');
    obstruct(126,-192,28,45,0,false);
  }
  terrain();
  const pondMats=[], motion=[], wind=[];
  const kit={T,scene,rand,pick,clamp,bank,island,deck,inside,nearest,roads,bridges,river,canal,PI,half,boxG,poleG,coneG,ballG,roundG,solid,glass,lamp,lightWindows,put,box,cyl,ball,beam,local,obstruct,overlap,clear,blocks,footprints,g,patch,stroke,shade,pavement,painting,pondMats,motion,wind};
  buildArchitecture(kit);
  growCampus(kit);
  finish();
  const groundTex=new T.CanvasTexture(land);groundTex.colorSpace=T.SRGBColorSpace;groundTex.anisotropy=Math.min(12,render.capabilities.getMaxAnisotropy());
  const ground=new T.Mesh(new T.PlaneGeometry(1024,1024),new T.MeshLambertMaterial({map:groundTex}));
  ground.rotation.x=-half;ground.receiveShadow=true;scene.add(ground);
  const more=new T.Mesh(new T.PlaneGeometry(2600,2600),new T.MeshLambertMaterial({color:0x95b48b}));
  more.rotation.x=-half;more.position.y=-.15;scene.add(more);
  let period='day';
  function light(mode){
    const day=mode==='day',dark=mode==='night';period=mode;
    const [h,z,hemi,bounce,power,dir,intensity,x,y,surface]=day?
      [0xd7eff6,0x469ade,0xfffefa,0xb8cade,1.76,0xffeed2,2.02,296,494,0x44bebc]:
      dark?[0x465687,0x0e1743,0x92affc,0x858dd5,.62,0xc8dbff,.48,-323,340,0x19527f]:
      [0xffd7ae,0x6a87ce,0xffe2ca,0xa6a2c2,1.25,0xffb56e,2.36,-450,229,0x729fab];
    sky.material.uniforms.horizon.value.set(h);sky.material.uniforms.zenith.value.set(z);sky.material.uniforms.stars.value=dark?1:0;
    skyLight.color.set(hemi);skyLight.groundColor.set(bounce);skyLight.intensity=power;
    scene.fog.color.set(h);scene.background=new T.Color(h);
    sun.color.set(dir);sun.intensity=intensity;sun.position.set(x,y,212);sun.target.position.set(0,0,-25);
    for(const m of pondMats){m.uniforms.water.value.set(surface);m.uniforms.air.value.set(h);m.uniforms.dark.value=dark?.8:day?0:.2}
    glass.emissive.set(dark?0x162640:day?0x071316:0x45291b);
    lightWindows.emissive.set(dark?0xffb554:day?0x132832:0xdf8740);
    for(const m of wind)m.visible=!day;
    lamp.emissive.set(day?0x111111:0xffbd66);render.shadowMap.needsUpdate=true;
  }
  light('day');
  const resize=(quality=1)=>{
    const w=canvas.clientWidth,h=canvas.clientHeight;
    camera.aspect=w/h;camera.updateProjectionMatrix();
    render.setPixelRatio(Math.min(devicePixelRatio,narrow?1.65:1.6,Math.sqrt(3400000/(w*h)))*quality);
    render.setSize(w,h,false);
  };
  resize();
  function paint(t){
    sky.position.copy(camera.position);
    const near=Math.min(1,Math.max(0,(camera.position.y-35)/240));
    scene.fog.near=113+near*300;scene.fog.far=period==='night'?494+near*410:522+near*490;
    for(const m of pondMats){m.uniforms.time.value=t;m.uniforms.start.value=scene.fog.near;m.uniforms.end.value=scene.fog.far}
    for(const tick of motion)tick(t);
    render.render(scene,camera);
  }
  return {scene,camera,render,clear,safe,light,paint,resize,footprints,land};
}
