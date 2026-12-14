'use strict';
function growCampus(K){
  const {T,scene,rand,pick,clamp,bank,island,deck,inside,nearest,roads,bridges,river,canal,PI,half,boxG,poleG,coneG,ballG,roundG,solid,glass,lamp,lightWindows,put,box,cyl,ball,beam,local,obstruct,overlap,clear,blocks,footprints,g,patch,stroke,shade,pavement,painting,pondMats,motion}=K;
  makeWater(K);
  const bark=0x76553b;
  const leaf=[[0x4c964c,0x7db948,0x9fcb49],[0x39865e,0x4ba459,0x88c363],[0x638f3b,0x97be4d,0xc3d956],[0x327955,0x409454,0x60ae59],[0x448870,0x53ad76,0x76c47b],[0x758d32,0x9eba38,0xc8d249]];
  const pink=[0xd27982,0xf6a6a5,0xffcfbb],gold=[0xbd682c,0xec9935,0xffca45];
  const planted=[],grid=new Map(),key=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);
  function closeTree(x,z,r){
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const ls=grid.get(key(x+i*8,z+j*8));
      if(ls&&ls.some(t=>(t[0]-x)**2+(t[1]-z)**2<r*r))return true;
    }
    return false;
  }
  function tree(x,z,h,kind='normal',palette=null,force=false){
    if(!force && (closeTree(x,z,h*.47)||bank(x,z)<.3||deck(x,z,-1.1)||footprints.some(r=>overlap(x,z,r,1.12))))return;
    if(Math.abs(z)<7.71&&x>-163&&x<317)return;
    if(Math.abs(z+264)<3.74&&Math.abs(x+25)<29)return;
    if(x>185&&x<212&&Math.abs(z+52)<10.4)return;
    if(Math.abs(x-229)<8.6&&z>-78&&z<0)return;
    if(x>46&&x<68&&z>-87&&z<-60)return;
    if(x>49&&x<83&&z>-42&&z<-7)return;
    if(EC.places.some(p=>Math.hypot(p.foot[0]-x,p.foot[1]-z)<2.25))return;
    const k=key(x,z);if(!grid.has(k))grid.set(k,[]);
    grid.get(k).push([x,z]);planted.push([x,z]);
    const pal=palette||pick(leaf),R=kind==='pine'?.208:.403,w=h*R;
    shade(x,z,w*1.54,w*1.36,.39);
    const far=Math.abs(x)>248&&z>130||z<-297||z>212;
    cyl(x,h*.23,z,h*.046,h*.46,bark);
    if(!far)obstruct(x,z,h*.034,h*.034,0,false);
    if(kind==='pine'){
      for(let a=0;a<3;a++){
        let r=w*(2-a*.42);
        put(coneG,x,h*(.45+a*.189),z,r,h*.52,r,pal[a],rand()*3);
      }
    } else {
      const face=rand()*6.28;
      if(!far){
        for(const n of [-1,1])beam([x,h*.225,z],[x+n*w*.61*Math.cos(face),h*.58,z+n*w*.61*Math.sin(face)],h*.026,bark);
        ball(x,h*.635,z,w*1.89,h*.55,w*1.89,pal[0],true);
        for(let i=0;i<4;i++){
          const a=face+i*1.571;
          ball(x+w*.49*Math.cos(a),h*(.62+rand()*.17),z+w*.49*Math.sin(a),w*1.34,h*.42,w*1.34,pal[1+(i%3===0?1:0)]);
        }
        ball(x+w*.08,h*.83,z,w*1.54,h*.42,w*1.54,pal[2],h>8);
      } else {
        ball(x,h*.67,z,w*2,h*.67,w*2,pal[1],true);
        ball(x,h*.83,z,w*1.54,h*.4,w*1.54,pal[2]);
      }
    }
  }
  function hedge(x,z,w,d,h=1,c=0x5b983d){
    shade(x,z,w*.83,d*.9,.34);box(x,h/2,z,w,h,d,c);
    const n=Math.ceil(Math.max(w,d)/1.3);
    for(let a=0;a<n;a++){
      const f=(a+.5)/n-.5;
      ball(x+(w>d?w*f:0),h*.88,z+(d>=w?d*f:0),1.75,.7,1.64,pick([0x6caa46,0x75b244,0x9abd41]));
    }
  }
  const fixture=[];
  function pathLight(x,z,high=false){
    const h=high?5.64:3.65,c=0x2d4848;fixture.push([x,h,z]);
    cyl(x,h/2,z,.145,h,c);cyl(x,.43,z,.38,.84,c);cyl(x,h-.42,z,.26,.32,c);
    cyl(x,h-.17,z,.59,.19,c);
    ball(x,h+.12,z,.58,.74,.58,0xffe7bb,true,lamp);
    put(coneG,x,h+.62,z,.87,.37,.87,c);
    if(high){
      box(x,3.69,z+.55,.097,2.56,.91,0xcd3c32);
      box(x,4.94,z+.55,.14,.11,1.12,0xffebac);
      box(x,3.69,z-.55,.097,2.56,.91,0xb23330);
      for(let i=0;i<3;i++)for(let a of [-1,1])box(x,4.32-i*.38,z+a*.54,.115,.13,.32,0xffebc2);
    }
  }
  function bench(x,z,rot=0){
    const F=local(x,z,rot);
    for(let i=-1;i<=1;i++)F.b(0,.59,i*.213,2.73,.14,.17,0xb96834);
    for(let j=0;j<3;j++)F.b(0,.82+j*.2,-.33,2.71,.17,.12,0xc1773a);
    for(let s of [-1,1]){
      F.b(s*1.07,.35,0,.16,.6,.5,0x2e4847);F.b(s*1.07,.92,-.37,.11,.88,.12,0x3a5352);
    }
    F.block(0,0,2.7,.67,false);
  }
  // Main boulevard, consecutive rows of plane trees, clipped hedges and beds
  for(let s of [-1,1]){
    for(let x=-153;x<285;x+=7.94){
      if([26,66,106,139,191,270,-133,-26].some(v=>Math.abs(x-v)<5.1))continue;
      tree(x,s*(10.25+rand()*1.02),9.8+rand()*3.86,'normal',rand()<.095?gold:pick(leaf.slice(0,4)));
      if(rand()<.49)tree(x+.74,16.4*s,6.7+rand()*4,'normal',rand()<.26?pink:null);
    }
    for(let x=-149;x<=289;x+=16){
      if(bank(x,s*7.5)>1&&!blocks.some(r=>overlap(x,s*7.5,r,.8)))pathLight(x,s*7.62,true);
    }
    for(const x of [-86,-62,43,82,167,240])bench(x,s*9.3,s<0?0:PI);
    for(let i=0;i<6;i++){
      tree(229+s*32,-18-i*8.76,8+rand()*1.4,'normal',i%3===0?pink:leaf[1]);
      tree(229+s*40,-18-i*8.76,11+rand()*1.54,'pine',leaf[3]);
    }
    for(let i=0;i<7;i++)tree(229+s*(9.1+i*3.7),-67,5.8+rand()*2.55,'normal',pink);
    if(s<0)hedge(201,-31.2,1.34,29,.75);
    else hedge(257,-36,1.34,39,.75);
    hedge(229+s*17,-13,20,1.33,.74);
    hedge(66+s*14.36,-26,1.2,18,.81);
    for(let i=0;i<6;i++)tree(66+s*16,-18-i*3.4,6+rand()*3,'pine');
    for(let i=0;i<7;i++)tree(57+s*18,-65-i*3.6,6+rand()*2.7,'pine');
    for(const x of [-106,-75,-41,40,87,170,242,253,282]){
      if(bank(x,s*9.37)<1||x===40&&s===1)continue;
      hedge(x,s*9.4,9,1.48,.72);
      for(let i=0;i<23;i++)ball(x+rand()*8.7-4.35,1.33,s*9.4+rand()-.5,.49,.4,.55,pick([0xff5b3b,0xff8762,0xffdf6a,0xfff0cf]));
    }
  }
  for(let s of [-1,1]){
    for(let j=0;j<6;j++) tree(-25+s*4.7,-246-j*3.61,4.35+rand()*3.65,'normal',j%2?leaf[3]:leaf[1],true);
    for(let j=0;j<4;j++) tree(290+s*5.23,18+j*4,6.3+rand()*1.58,'pine',leaf[3]);
  }
  for(let i=0;i<163;i++){
    const z=-288+i*3.25;
    if(Math.abs(z)<9.1||Math.abs(z+264)<4.3)continue;
    const j=river.findIndex(v=>v[1]<z);
    if(j<1)continue;
    const a=river[j-1],b=river[j],u=(z-a[1])/(b[1]-a[1]);
    for(let s of [-1,1]){
      const X=a[0]+(b[0]-a[0])*u+s*(a[2]+(b[2]-a[2])*u+1.72);
      if(i%2===0&&Math.hypot(X-17.6,z+34)>5.66){
        const pine=rand()<.61;
        tree(X,z,pine?10+rand()*5.45:7.65+rand()*4.3,pine?'pine':'normal',pine?pick([leaf[1],leaf[3],leaf[4]]):(rand()<.3?pink:null));
      }
      if(i%5===0)pathLight(X+s*1.71,z);
      if(i%8===0&&z<85&&z>-240)bench(X+s*2.2,z+1,-half*s);
      if(i%4===1||i%4===2){
        const foliage=pick(leaf);
        for(let q=0;q<=4;q++){
          ball(X-s*(1.25+rand()),.56+rand()*.51,z+rand()*3-1.5,1.61+rand(),1.84+rand(),1.64,foliage[q%3]);
        }
      }
    }
  }
  for(let i=0;i<7800;i++){
    let x=rand()*635-305,z=rand()*681-375;
    if(!inside(x,z)||Math.abs(z)<12||bank(x,z)<3.5||closeTree(x,z,5.23))continue;
    if((x>-128&&x<-33&&z<-77&&z>-306)||(x>-296&&x<-222&&z>197&&z<320)||
       (x>132&&x<176&&z<-110&&z>-141)||(x>-204&&x<-161&&z<-150&&z>-183)||
       (x>190&&x<268&&z<-9&&z>-83)||(x>30&&x<91&&z<-63&&z>-136)||
       (x>279&&z>-33&&z<38)||(x<-136&&x>-172&&Math.abs(z)<30)||
       (x>117&&x<144&&z<-158&&z>-220)) continue;
    if(roads.some(([width,pts])=>nearest(x,z,pts)<width*.5+2.16))continue;
    if(footprints.some(r=>overlap(x,z,r,2.45)))continue;
    const special=rand(),pal=special<.044?pink:special<.081?gold:null;
    tree(x,z,6.46+rand()*5.78,special>.79?'pine':'normal',pal);
  }
  for(let j=0;j<960;j++){
    const x=rand()*877-438,z=rand()*851-438;
    if(inside(x,z)||roads.some(([w,l])=>nearest(x,z,l)<w/2+1.68)||Math.abs(x-309)<16) continue;
    const h=10+rand()*12;
    cyl(x,h*.16,z,.86,h*.34,bark);
    ball(x,h*.57,z,h,h*.91,h,pick(leaf)[1]);
  }
  // A few passers-by along the main walks to keep a clear human scale.
  // Dusk halos. All fixtures share two draws, with no additional real-time lights.
  const halo=painting(96,96,(ctx,w,h)=>{
    const gr=ctx.createRadialGradient(48,48,0,48,48,48);
    gr.addColorStop(0,'#fff3ba');gr.addColorStop(.16,'#ffbd6294');gr.addColorStop(.55,'#ffbb5336');gr.addColorStop(1,'#ffbd4400');
    ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);
  });
  const glow=new T.Points(new T.BufferGeometry().setFromPoints(fixture.map(([x,h,z])=>new T.Vector3(x,h+.14,z))),
    new T.PointsMaterial({size:7.6,map:halo,transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending}));
  const pools=new T.InstancedMesh(new T.PlaneGeometry(12,12),new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,opacity:.34,blending:T.AdditiveBlending}),fixture.length);
  const tile=new T.Object3D();
  fixture.forEach(([x,h,z],i)=>{tile.position.set(x,.06,z);tile.rotation.x=-half;tile.updateMatrix();pools.setMatrixAt(i,tile.matrix)});
  scene.add(glow,pools);K.wind.push(glow,pools);
  const shadowTex=painting(64,64,(c)=>{
    let a=c.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'#291f1cc0');a.addColorStop(1,'#172e2400');c.fillStyle=a;c.fillRect(0,0,64,64);
  });
  const footprint=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
  const outfit=[0xc94637,0xf7e3d9,0x2e769e,0xe29d3f,0x506650,0x6e6fc4,0xf4f0dc];
  const materials=new Map();
  function part(group,geom,col,x,y,z,w,h,d){
    if(!materials.has(col))materials.set(col,new T.MeshLambertMaterial({color:col}));
    const m=new T.Mesh(geom,materials.get(col));m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m;
  }
  for(let i=0;i<23;i++){
    const walker=new T.Group();
    const blob=new T.Mesh(new T.PlaneGeometry(1.45,1.84),footprint);blob.rotation.x=-half;blob.position.set(-.18,.01,-.08);walker.add(blob);
    const top=pick(outfit),pants=pick([0x374251,0x486475,0x5f4d4a]);
    part(walker,poleG,top,0,1.13,0,.49,.69,.41);
    part(walker,roundG,0xe7b990,0,1.64,0,.391,.48,.41);
    part(walker,roundG,0x443a35,0,1.75,-.031,.42,.35,.41);
    part(walker,boxG,0x5b5353,0,1.16,-.22,.33,.45,.14);
    let limbs=[];
    for(let s of [-1,1]) {
      const limb=new T.Group();limb.position.set(.117*s,.83,0);walker.add(limb);
      part(limb,boxG,pants,0,-.36,0,.17,.78,.19);part(limb,boxG,0xfdf9f2,0,-.72,.037,.17,.12,.29);
      const arm=new T.Group();arm.position.set(.272*s,1.38,0);walker.add(arm);part(arm,poleG,top,0,-.26,0,.125,.61,.15);
      limbs.push([limb,arm,s]);
    }
    walker.scale.setScalar(.91+rand()*.18);scene.add(walker);
    const dir=i%2===0?1:-1,start=rand(),vel=.89+rand()*.45,col=i%5;
    const path=i<15?[-137,4.2*dir+.35*col,420,0]:i<19?[190+(col-2)*.75,-91,0,145]:[226+(col-2)*2.25,-61,0,42];
    motion.push(t=>{
      const [x,z,dx,dz]=path;
      const pos=(start+t*vel/Math.max(dx,dz))%2,k=Math.min(pos,2-pos);
      let X=x+k*dx,Z=z+k*dz;
      walker.position.set(X,EC.floorY(X,Z)+.04,Z);walker.rotation.y=Math.atan2(dx,dz)+(pos<1?0:PI);
      for(const [leg,arm,s] of limbs){leg.rotation.x=Math.sin(t*5.75+start*10)*.51*s;arm.rotation.x=-leg.rotation.x*.88}
    });
  }
}
