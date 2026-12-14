'use strict';
function buildArchitecture(K) {
  const {T,scene,rand,pick,PI,half,boxG,poleG,coneG,solid,glass,lamp,lightWindows,put,box,cyl,ball,beam,local,obstruct,overlap,blocks,footprints,g,patch,stroke,shade,pavement,motion}=K;
  const milk=0xfff2d7,ivory=0xfffbeb,sand=0xdecead,stone=0xb1aca0,brick=0xbb5340,ruby=0xae4738,
    green=0x30675e,ink=0x263d4a,tile=0x53606c,roofRed=0xc45432,slate=0x677281;
  function roof(F,y,w,d,H,col,hip=0,u=0,v=0){
    w+=1.5;d+=1.5;const a=w/2,b=d/2,t=a-hip;
    const verts=[];
    const corners=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[-t,H,0],[t,H,0]];
    for(const face of [[0,4,1],[4,5,1],[2,5,3],[3,5,4],[0,3,4],[1,5,2]])
      for(const n of face)verts.push(...corners[n]);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:col,side:T.DoubleSide}));
    const [x,z]=F.at(u,v),edge=F.at(u+1,v);
    m.position.set(x,y,z);m.rotation.y=Math.atan2(z-edge[1],edge[0]-x);m.castShadow=m.receiveShadow=true;scene.add(m);
    const ridge=new T.Color(col).multiplyScalar(.69);
    F.b(u,y-.12,v,w,.25,d,ridge);F.b(u,y+H+.075,v,2*t+.56,.32,.38,ridge);
    for(const s of [-1,1]){
      F.b(u,y-.34,v+s*(b-.14),w,.19,.27,ivory);
      for(const k of [-1,1])F.l([u+s*a,y+.04,v+k*b],[u+s*t,y+H+.1,v],.26,ridge);
      if(w>17){
        for(let r=1;r<=7;r++){
          const f=r/8;
          F.b(u,y+f*H+.02,v+s*b*(1-f),w-2*hip*f,.046,.066,ridge,solid,false);
        }
      }
    }
  }
  function stairs(F,x,v,w,n=5){
    for(let j=0;j<n;j++) F.b(x,.08+(n-j)*.068,v+.35*j,w,.136*(n-j)+.02,.73,j%2?0xd1c9b7:0xded4bf,solid,false);
  }
  function column(F,u,v,y,h,d){
    F.p(u,y+h/2,v,d,h,ivory);
    for(const off of [.03,.97]){F.b(u,y+off*h,v,d*1.44,.35,d*1.44,milk);F.p(u,y+off*h+(off>.5?-.22:.22),v,d*1.26,.18,ivory)}
  }
  function windowUnit(F,u,y,v,w,h,front,detail,modern=false){
    let pane=pick([0x355160,0x425e6a,0x385463,0x517481,0x457080]);
    const glassMat=rand()<.24?lightWindows:glass;
    const sill=modern?0xc1ccd1:0xf5e5c9;
    if(detail)F.b(u,y,v,w+.34,h+.32,.18,sill,solid,false);
    F.b(u,y,v+front*.108,w,h,.115,pane,glassMat,false);
    if(detail){
      F.b(u,y-h*.5-.09,v+front*.16,w+.45,.16,.34,sill,solid,false);
      F.b(u,y+h*.2,v+front*.19,w,.09,.055,ink,solid,false);
      F.b(u,y,v+front*.19,.082,h,.052,ink,solid,false);
    }
  }
  function facade(x,z,w,d,n,wall,top,rot=0,opts={}){
    const F=local(x,z,rot);
    const {floor=3.68,rh=3.2,detail=true,spacing=3.55,modern=false,door=true,hip=3,base=.54,vertical=false,balcony=false}=opts;
    const H=n*floor+base;
    F.block(0,0,w,d);
    shade(x,z,Math.max(w,d)*.94,Math.max(w,d)*.83,.24);
    for(let a=4;a>=1;a--)patch(x,z,w+a*2,d+a*2,'#273d3710',a,rot);
    patch(x,z,w+1.4,d+1.4,'#c2b6a0',.4,rot);
    F.b(0,H/2,0,w,H,d,wall);
    F.b(0,base/2,0,w+.42,base+.1,d+.42,stone);
    F.b(0,H-.24,0,w+.53,.46,d+.53,modern?0xdcd9d1:milk);
    if(top)roof(F,H,w,d,rh,top,hip);
    else {
      F.b(0,H+.14,0,w+.4,.32,d+.4,0x9fa39f);
      for(const s of [-1,1]){
        F.b(0,H+.38,s*(d/2),w+.26,.58,.26,milk);
        F.b(s*w/2,H+.38,0,.3,.58,d,ivory);
      }
      if(modern||n>=5){
        F.b(w*.16,H+1,0,w*.22,2,d*.33,0xd0cfc6);
        F.b(w*.16,H+2,0,w*.23,.13,d*.35,slate);
        for(let i=0;i<3;i++)F.b(-w*.32+i*1.9,H+.65,-d*.12,1.5,.96,1.45,0xd7d8d3);
      }
    }
    const count=Math.max(2,Math.floor((w-1.2)/spacing));
    const step=(w-1.2)/count;
    for(const s of [-1,1]){
      for(let a=0;a<n;a++){
        const y=base+(a+.5)*floor;
        if(a!==0&&(detail||modern||balcony))F.b(0,y-floor/2,s*d/2,w+.35,modern?.29:.2,balcony?1.8:.48,milk,solid,false);
        if(balcony&&a>0)F.b(0,y-floor/2+.65,s*(d/2+.84),w,.85,.16,0xe8d5b7,solid,false);
        for(let i=0;i<count;i++){
          const u=(i-(count-1)/2)*step;
          if(a===0&&door&&Math.abs(u)<2.69&&s===1)continue;
          windowUnit(F,u,y,d/2*s,step*(modern?.89:.59),floor*(modern?.59:.58),s,detail&&s===1,modern);
        }
        const sides=Math.max(1,Math.floor((d-1.4)/4));
        for(let i=0;i<sides;i++)F.b(s*(w/2+.06),y,(i-(sides-1)/2)*(d-1.7)/sides,.14,floor*.55,Math.min(2.5,(d-1.7)/sides*.59),0x466675,rand()<.22?lightWindows:glass,false);
      }
      if(vertical)for(let i=0;i<=count;i++)F.b((i-count/2)*step,H/2,s*(d/2+.22),.39,H,.38,milk);
      for(const u of [-1,1])F.b(u*(w/2-.23),H*.5,s*(d/2),.62,H-.2,.48,modern?0xf6f0df:milk);
    }
    if(door){
      F.b(0,1.92,d/2+.18,4.68,3.53,.38,modern?0x375468:0x5d3d30,glass);
      for(const a of [-1,0,1])F.b(a*1.38,2,d/2+.39,.13,3.1,.09,sand);
      F.b(0,3.8,d/2+.83,6.3,.25,2.2,milk);
      stairs(F,0,d/2+.56,6.65,4);
    }
    return F;
  }

  // Zhongshan North Road gate. Recessed lintel, two granite pylons and gold inscription.
  {
    const F=local(290,0,half);
    for(let s of [-1,1]){
      F.b(s*8.5,7.5,0,5,15,7,0xf1e8dc);F.block(s*8.5,0,5,7);
      F.b(s*8.5,.35,0,5.07,.69,7.12,stone);
      for(let j=1;j<16;j++){
        F.b(s*8.5,j*.91,0,5.033,.023,7.022,0xc0b8ad,solid,false);
      }
      for(const d of [-1,1]){
        for(let j=-1;j<2;j++)F.b(s*8.5+j*.58,13.64,d*3.55,.32,2.74,.42,ivory);
        for(let j=0;j<3;j++){
          const [x,z]=F.at(s*6.04,d*2.34);
          put(poleG,x,2.1+j*3.55,z,1.01,.15,1.01,0x30434a,half,half,0,glass);
        }
      }
      F.b(s*11.04,8.85,0,.1,9.34,.88,ink,glass);
      F.b(s*11.06,1.75,0,.13,3.5,2.12,ink,glass);
      for(let j=0;j<16;j++){
        const u=s*(11.4+j*.95);
        F.b(u,1.22,0,.086,2.44,.11,ink);
      }
      F.b(s*19,2.21,0,15.6,.11,.11,ink);
      F.b(s*19,.39,0,15.6,.13,.14,ink);
      F.block(s*19,0,15.6,.22,false);
      for(let a=0;a<4;a++)F.b(s*(14+a*3.7),1.63,0,.62,3.24,.78,milk);
    }
    const arch=[[-6.07,14.73],[6.07,14.73]];
    for(let i=0;i<=36;i++){const u=6.07-i*12.14/36;arch.push([u,12.45-2.86*(u/6.07)**2])}
    F.polygon(arch,0,2.37,0xeee4d6);
    for(let d of [-1,1]){
      F.plaque('华东师范大学',0,13.61,d*1.22,10.36,1.61,null,'#b77b19',d<0);
      for(let i=0;i<26;i++){
        const a=i*12/26-6,b=(i+1)*12/26-6;
        F.l([a,12.49-2.86*(a/6.07)**2,d*1.175],[b,12.49-2.86*(b/6.07)**2,d*1.175],.13,0xcdac72);
      }
    }
    F.p(0,16.12,0,.1,3.4,stone);
    F.b(1.12,17,0,2.23,1.49,.05,0xe21f18);
    for (const [x,y,r] of [[.38,17.38,.224],[.75,17.60,.075],[.9,17.45,.075],[.9,17.23,.075],[.75,17.08,.075]]){
      const pts=Array.from({length:10},(_,i)=>{
        const start=x<.45?half:Math.atan2(17.38-y,.38-x);
        const a=start+i*PI/5,s=i%2?r*.382:r;
        return [x+Math.cos(a)*s,y+Math.sin(a)*s];
      });
      F.polygon(pts,0,.072,0xffdd29);
    }
  }
  // 群贤堂 | wide, three floors and two-storey portico, with projecting end bays.
  {
    const F=facade(229,-89,62,15,3,0xf7f2e6,0x8e8275,0,{floor:4.28,rh:2.65,hip:5,vertical:true,spacing:3.8});
    for(let s of [-1,1]){
      const u=s*26;
      F.b(u,6.62,9,10.5,13.2,4.6,ivory);F.block(u,9,10.5,4.6);
      F.b(u,13.29,9,11.3,.56,5.3,milk);
      F.b(u,13.77,9,10.9,.48,5.2,ivory);
      for(let j=0;j<3;j++)for(let k=-1;k<=1;k++)windowUnit(F,u+k*2.98,2.63+j*4.28,11.34,1.7,2.78,1,true);
    }
    for(const u of [-7.2,-2.4,2.4,7.2])column(F,u,11.75,.78,8.1,1.03);
    for(let j=0;j<3;j++)F.b(0,8.95+j*.4,9.94,16.84+j*.47,.42,5.68+j*.24,j===1?0xe0dace:ivory);
    F.b(0,.49,10.11,17.2,.91,5.56,sand);
    stairs(F,0,13,18.6,7);F.block(0,10,17.2,5.4);
    F.plaque('群贤堂',0,4.99,7.99,4.83,1.42,'#64371e','#ffdf96');
    for(let j=0;j<51;j++)F.b((j-25)*1.19,13.94,7.57,.32,1.04,.32,milk,solid,false);
    F.b(0,14.49,7.57,61.55,.25,.48,ivory);
  }
  // 思群堂 | auditorium and tall fanlight above the four columns
  {
    const F=local(166,-52,half), w=23.4,d=36,h=10.54;
    F.b(0,h/2,0,w,h,d,brick);F.block(0,0,w,d);
    pavement(167,-52,41,27);
    roof(local(166,-52),h,d-1.69,w,4.58,tile,0);
    // The hall ridge follows depth, so the front masonry has its own gable.
    for(const s of [-1,1]){
      F.b(s*8.46,4.3,18.12,2.25,6.9,.28,ink,glass);
      F.b(s*8.46,9.04,18.12,2.25,1.86,.28,ink,glass);
      for(let i=-6;i<=6;i++)F.b(s*8.46,4.29+.5*i,18.28,2.23,.068,.07,0x718185,solid,false);
      for(let i=0;i<8;i++){
        F.b(s*11.76,5,-15+i*4.29,.23,6.77,2.14,ink,glass);
        F.b(s*11.84,5,-13.25+i*4.29,.41,9.92,.63,ruby);
      }
      F.b(s*9.13,10.31,18.12,5.31,.48,1.3,milk);
      F.b(0,.38,s*18.1,w+.18,.66,.24,stone);
    }
    const front=[[-11.7,h-.2],[0,h+4.4],[11.7,h-.2]];F.polygon(front,17.91,.52,brick);
    for(let s of [-1,1])F.l([0,14.98,18.34],[s*12.23,10.3,18.34],.47,ivory);
    F.b(0,4.51,18.21,12.7,8.5,.36,0x293945,glass);
    let curve=[[-6.31,8.66],[6.31,8.66]];
    for(let i=0;i<=30;i++) {let u=6.3-i*.42;curve.push([u,12.56-(u/6.31)**2*2.31])}
    F.polygon(curve,18.44,.2,ink);
    for(let j=3;j<curve.length;j++)F.l([...curve[j-1],18.57],[...curve[j],18.57],.28,ivory);
    for(let s of [-1,1])F.b(s*6.3,9.46,18.56,.27,1.87,.25,ivory);
    for(let j=-4;j<=4;j++)F.b(j*1.48,5,18.63,.11,9.7,.2,0x596061);
    F.b(0,9.74,18.6,12.8,.25,.22,milk);
    for(const u of [-6,-2,2,6])column(F,u,20.83,.64,6.72,.68);
    F.b(0,8.02,19.86,13.9,1.54,3.98,ivory);F.b(0,8.83,19.86,14.6,.28,4.48,milk);F.b(0,7.37,19.86,14.25,.3,4.19,sand);
    F.plaque('思群堂',0,8.11,21.91,5.7,1.15,null,'#8d2730');
    F.b(0,.41,19.64,14.34,.74,4.42,stone);stairs(F,0,22.11,16,5);
    F.block(0,19.68,14.3,4.42);
  }
  // 逸夫楼
  {
    const F=facade(57,-112,48,23,8,0xc56c4b,null,0,{vertical:true,modern:true,door:false,floor:3.58});
    for(const s of [-1,1]){
      F.b(s*21.8,15.47,0,5.38,30.9,25.8,0x65808a);
      F.b(s*21.8,15.4,13.12,4.9,29.2,.64,0x2a5468,glass);
      for(let i=0;i<9;i++)F.b(s*21.8,i*3.3+1.66,13.4,5,.12,.33,0x9aadb1);
    }
    F.b(0,29.98,-1,28,3.64,16,0xd5cfbc);
    F.b(0,30.54,7.19,25,1.67,.4,ink,glass);
    F.b(0,32.03,-1,29,.57,17,ivory);
    facade(39,-97,18,20,4,0xb76546,null,0,{modern:true,door:false});
    facade(75,-97,18,20,3,0xf3ede0,null,0,{vertical:true,modern:true,door:false});
    F.b(0,5.5,18.24,17.8,10.84,9.25,0x304251,glass);
    F.block(0,18.2,18,9.3);
    for(let a=-5;a<=5;a++)F.b(a*1.59,5.51,22.93,.13,10.96,.18,0x86a1a0);
    for(let a=0;a<4;a++)F.b(0,a*2.59+1,22.9,17.8,.14,.17,0x91a2a4);
    for(let a of [-10,-7,7,10])column(F,a,25.1,1.22,9.36,1.13);
    F.b(0,11.55,24,24,2.59,5,ivory);F.b(0,12.94,24,24.6,.27,5.53,milk);
    F.plaque('图书馆',0,11.55,26.54,11,2.11,null,'#202833');
    F.b(0,.74,24.18,25,1.49,5.5,sand);stairs(F,0,27.08,27.29,10);
    F.block(0,24,24.2,5);
  }
  // Office courtyard & H-shaped Science Halls
  facade(66,-46,33,12,3,brick,0x4d5966,0,{rh:3.65,spacing:3.3,hip:1});
  for(const s of [-1,1]){
    facade(66+s*23,-32,14,29,3,0xb95c41,tile,0,{hip:2.7});
    facade(-174,s*37,51,17,3,0xf3ecdc,0x536373,half,{vertical:true,hip:4.5,rh:3.84});
  }
  facade(-175,0,68,17,3,0xf1e6d4,0x566776,half,{vertical:true,hip:4.5,rh:3.9});
  const science=facade(-173,0,22,23,4,0xfdf6e7,0x4c5a69,half,{vertical:true,hip:2.65,rh:4.9,floor:3.91});
  science.plaque('理科三馆',0,4.96,11.98,4.76,1.29,'#554031','#ffe1a3');
  for(let u of [-8,-3,3,8])column(science,u,12.41,.6,14.01,.92);
  // Gymnasium, arts, science, dormitory and teaching buildings.
  const gym=facade(242,41,67,43,3,0xc16b50,null,PI,{modern:true,vertical:true,floor:4.02});
  gym.b(0,13,0,63,2.25,37,0xdcd8c9);
  for(let i=-5;i<=5;i++)gym.b(i*5.5,14.18,0,2.45,.36,32,0x97b2af);
  gym.plaque('体育馆',0,8.02,22.02,9.2,2.72,'#73302e','#ffedb4');
  facade(148,53,65,17,6,0xeccdb1,null,PI,{modern:true,vertical:true});
  for(const [x,z,r] of [[121,34,9.3],[166,44,7.1]]){
    cyl(x,11,z,r*2,22,0xeadabe);obstruct(x,z,1.85*r,1.85*r);
    for(let i=0;i<6;i++){cyl(x,1.6+i*3.52,z,r*2+.25,1.83,0x4e7681,glass);cyl(x,2.8+i*3.52,z,r*2+.44,.22,ivory)}
    cyl(x,22,z,r*2+.8,.6,sand);
  }
  const red=[roofRed,0xb44934,0xdf673f,0xc54b33,0xbd543b];
  const roofs=[tile,0x5f6674,0xb65539,0xd06440,0xb9523e];
  const walls=[0xffe5b9,0xf5d5af,0xf4e1c9,0xd37654,0xedd5b1,0xebceaa];
  const halls=[
    [-68,-36,67,17,4],[-89,-55,27,10,3],[-62,-55,16,10,3],
    [-169,-94,51,28,10,0,1],[-175,-123,61,14,6],[-209,-97,12,49,6],
    [40,-164,48,15,4],[40,-203,34,23,5],[38,-236,40,14,4],
    [25,-283,45,22,4],[49,-262,21,14,3],[96,-240,29,23,5],
    [146,-246,49,15,5],[136,-280,66,15,7,0,1],[94,-280,16,36,5],
    [41,-327,44,15,5],[119,-335,40,15,6],[-33,-321,43,12,4],
    [170,-189,12,41,4],[157,-160,30,12,5],[225,-124,43,18,3],
    [286,-64,12,76,6],[278,-103,22,10,5],
    [40,37,25,23,3],[83,28,30,14,4],[83,52,31,14,4],
    [45,91,21,29,5],[81,86,30,13,4],[148,94,65,13,4],
    [235,92,61,14,5],[185,144,54,15,5],[250,140,35,14,4],
    [-69,31,62,16,4],[-45,50,22,10,3],[-114,41,14,31,4],
    [-77,91,72,18,4],[-52,114,14,31,4],[-101,115,17,28,4],
    [-168,72,53,14,4],[-165,115,46,16,4],
    [-107,160,41,12,5],[-143,203,46,12,5],[-100,217,25,17,5],
    [-149,229,48,13,4],[-110,252,42,14,5],[-280,363,69,13,4],
    [-312,289,13,54,4],[-308,235,18,35,5],[-240,351,21,16,4]
  ];
  for(const [x,z,w,d,n,ang=0,modern] of halls){
    const high=n>6||modern;
    facade(x,z,w,d,n,pick(walls),high?null:pick(roofs),ang,{detail:false,modern:high,spacing:4,hip:Math.min(3.5,w/4),vertical:!!high});
  }
  for(let z of [-315,-283,-249,-205,-180,-121,-93])for(const x of [-171,-200]){
    if(z>-145 || (z<-225&&x===-171&&z!==-283)||z===-205&&x===-171)continue;
    facade(x,z,25,12,5,pick(walls),pick(red),0,{detail:false,balcony:true,spacing:3.2,floor:3.13});
  }
  for(let i=0;i<4;i++){
    if(i<3)facade(47+37*i,143,28,12,5,0xe3cba4,pick(red),0,{detail:false,balcony:true,spacing:4,floor:3.16});
    facade(44+37*i,170,28,12,5,0xebdabb,pick(red),0,{detail:false,balcony:true,spacing:4,floor:3.16});
  }
  // Covered spectator stand and running track entrance.
  for(let j=0;j<7;j++)box(-45+j*1.18,.26+j*.34,-153,1.22,.45+j*.68,55,j%2?0x8ca4be:0xe5e5d6);
  box(-40.3,7.24,-153,11.5,.42,58,milk);
  for(let i=-4;i<=4;i++){cyl(-36,3.59,-153+i*6.54,.33,7.2,stone);box(-40.1,7.5,-153+i*6.54,11.6,.25,.19,0x95b7bc)}
  obstruct(-40.5,-153,8.6,55);
  // Simple skyline beyond the campus boundary; lower contrast than the campus model.
  for(let x=-540;x<560;x+=41)for(let z=-550;z<570;z+=42){
    const tx=x+rand()*11,tz=z+rand()*12;
    if(EC.inside(tx,tz)||EC.nearest(tx,tz,[...EC.outline,EC.outline[0]])<43||rand()<.32) continue;
    const H=14+rand()**1.9*77,w=14+rand()*16,d=14+rand()*12;
    const col=pick([0xc6d7d9,0xd9dbd4,0xbdc9d0,0xe8e4d5,0xe2dbd0]);
    box(tx,H/2,tz,w,H,d,col,0,solid,false);box(tx,H+.61,tz,w*.61,1.3,d*.51,col,0,solid,false);
    for(let j=3;j<H;j+=4.3)box(tx,j,tz,w+.13,1.77,d+.13,0x97b2be,0,solid,false);
  }
}
