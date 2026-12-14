'use strict';
function terrain(g) {
  const {floor,frame,layer,segment,quad,tube,beam,rim}=g,D=SURVEY,pi=Math.PI,R=pi/180;
  const dry=[[-1960,-1960],[1960,-1960],[1960,1960],[-1960,1960]];
  floor([dry,D.outline],-.121,'858975',1);
  floor([D.outline,...D.layers.banks.map(b=>b[0])],-.054,'9a9c76',1);
  for(const [a,...holes] of D.layers.banks){
    floor([a,...holes],-.84,'477261',0,'water');
    for(const island of holes)floor([island],-.03,'84975c',1);
    for(const ring of [a,...holes]){
      rim(ring,-.98,.088,'766c5d',11);
      for(let j=0;j<ring.length;j++){
        const p=ring[j],q=ring[(j+1)%ring.length],f=segment(p,q);
        const w=Math.hypot(q[0]-p[0],q[1]-p[1]);
        const x=f.x,z=f.z,river=x<21;
        layer(1);
        f.box(0,.074,0,w+.048,.118,.43,'ada393',12);
        if((river&&Math.abs(z)<281||!river&&z>-63&&z<79&&x<244)&&w>.5){
          const nearBridge=D.bridges.some(([,x0,z0,x1,z1,wd])=>EC.nearest(x,z,[[x0,z0],[x1,z1]])<wd/2+.5);
          if(!nearBridge){
            const n=Math.max(1,Math.round(w/3.3));
            for(let k=0;k<=n;k++) {
              const x=k*w/n-w/2;
              f.box(x,.47,0,.219,.77,.216,'bbb5a6',12);
              f.box(x,.874,0,.25,.087,.255,'dfd3c1',12);
            }
            f.box(0,.784,0,w,.086,.181,'ccc4b6',12);
            f.box(0,.423,0,w,.51,.113,'b6ae9e',12);
          }
        }
        layer(0);
      }
    }
  }
  for(const a of D.layers.pave)floor(a,.054,'b4aa9e',4);
  for(const a of D.layers.grass)floor(a,.047,'7a904e',1);
  for(const a of D.layers.asphalt){
    floor(a,.021,'716f6b',2);
    for(const ring of a)rim(ring,-.047,.023,'68665f',12);
  }
  for(const [w,p]of D.outer){
    for(let j=1;j<p.length;j++){
      const a=p[j-1],b=p[j],f=segment(a,b);
      const l=Math.hypot(a[0]-b[0],a[1]-b[1]);
      f.flat(0,0,-.011,l+.3,w,'7d7970',3);
      if(w>6)f.flat(0,0,.031,l,.182,'dbcb9d');
    }
  }
  // Warm granite entry plaza and joints across the road corridor.
  const gate=frame(369.08,-.04,pi/2+.025);
  gate.flat(0,15.793,.068,33.9,30.55,'bfb5a8',4,[0,0,10.43,9.28]);
  gate.flat(0,-2.21,.07,11.955,8.37,'a69c90',4,[0,0,3.319,2.32]);
  for(let s of [-1,1]){
    for(let x of [5.96,11.94,14.98])
      gate.flat(s*x,15.725,.075,.248,30.496,'746d62',6);
    for(let i=0;i<4;i++)
      gate.flat(s*3.923,13.71+i*.28,.077,4.11,.129,'e4d8b7',12);
  }
  for(let z of [6.55,10.99,19.963,25.13])gate.flat(0,z,.076,33.43,.133,'877e73',6);
  // Road edges, granite curbs, lane markings and tree pits along the main axis.
  // Follow the merged asphalt footprint, so kerbs do not span junctions.
  layer(1);
  for(const area of D.layers.asphalt)for(const edge of area){
    for(let i=0;i<edge.length;i++){
      const p=edge[i],q=edge[(i+1)%edge.length],f=segment(p,q);
      const len=Math.hypot(p[0]-q[0],p[1]-q[1]);
      if(len<.32||EC.deck(f.x,f.z,-.5)||f.x>365&&Math.abs(f.z)<18)continue;
      const main=f.x>184&&f.x<366&&Math.abs(f.z)<8.13;
      // Low granite kerb with worn yellow paint along the tree-lined stretch.
      f.box(0,.052,0,len+.028,.092,.151,main?'d3a23f':'b6ad9e',12);
      if(main&&len>5.5)f.flat(0,0,.102,len-.06,.14,'e2b02e',12);
    }
  }
  layer(0);
  for(const [w,p,foot]of D.roads){
    if(foot||w<8.62)continue;
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],f=segment(a,b),l=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(l<6.6||EC.wet(f.x,f.z)||f.x>371||f.x<180)continue;
      for(let s of [-1,1]){
        layer(1);
        f.flat(0,s*(w*.5+1.385),.051,l-6.4,2.47,'b6aa96',4);
        layer(0);
      }
    }
  }
  // Two segmented traffic-calming strips on the long approach.
  layer(1);
  for(const x of [346.1,226.5]){
    const f=frame(x,(367-x)*.00752,pi/2+.0075);
    for(let k=-8;k<=8;k++){
      const u=k*.497;
      const c=k%2?'d9aa3c':'48443c';
      f.box(u,.048,0,.487,.051,.284,c,3);
      for(const s of [-1,1]){
        quad(f.P(u-.243,.074,s*.142),f.P(u+.243,.074,s*.142),f.P(u+.243,.023,s*.211),f.P(u-.243,.023,s*.211),c,3);
      }
    }
  }
  layer(0);
  for(const [x,z] of D.trees){
    const bridgeRow=(x>21&&x<57&&Math.abs(z-1.3)<3.32)||(x>122&&x<163&&Math.abs(z-1.76)<3.11);
    if(bridgeRow){
      const f=frame(x,z,x<70?-.008:.009);
      layer(1);
      f.flat(0,0,.075,1.112,.934,'514438',12);
      for(const s of [-1,1]){
        f.box(s*.568,.092,0,.093,.079,1.014,'988f7e',12);
        f.box(0,.092,s*.463,1.149,.079,.082,'a99d8a',12);
      }
      layer(2);
      for(const s of [-1,1])for(let k=-5;k<=5;k++){
        const extent=Math.max(0,Math.sqrt(Math.max(0,.125-(k*.092)**2)));
        const d=.412-extent;
        if(d>.025)f.box(k*.092,.082,s*(extent+d*.5),.067,.019,d,'57544c',12);
      }
    }else if(x>189&&x<366&&Math.abs(z)<9.5){
      layer(1);
      const f=frame(x,z,.006);
      f.flat(0,0,.092,1.295,1.272,'655746',12);
      for(let s of [-1,1]){
        f.box(s*.662,.095,0,.101,.129,1.404,'938978',12);
        f.box(0,.095,s*.65,1.36,.129,.113,'978975',12);
      }
    }
  }
  layer(0);
  // Elevated inner ring road just beyond the east gate.
  const overhead=frame(431,0,.137);
  overhead.box(0,10.96,0,24.6,1.77,412,'8b887d',16);
  for(let k=-5;k<=5;k++){
    overhead.box(0,5.01,34*k,2.81,10.15,2.107,'9d9c90',7);
    overhead.box(0,9.146,34*k,12.59,1.34,2.16,'a9a799',16);
  }
  for(let s of [-1,1])overhead.box(12.16*s,12.24,0,.36,1.29,412,'aba89a',16);
  // A pedestrian bridge is always generated on its own measured centreline.
  for(const [id,x0,z0,x1,z1,w,h] of D.bridges){
    const f=segment([x0,z0],[x1,z1]),len=Math.hypot(x1-x0,z1-z0);
    const lihong=id===97673851,small=w<4,N=small?10:18;
    const y=x=>.098+h*(1-4*(x/len)**2);
    const pt=(x,z,high=0)=>f.P(x,y(x)+high,z);
    for(let i=0;i<N;i++){
      const a=len*(i/N-.5),b=len*((i+1)/N-.5);
      quad(pt(a,w/2),pt(b,w/2),pt(b,-w/2),pt(a,-w/2),small?'a3947b':'7d7973',small?4:2,[a/3,0,(b-a)/3,w/3]);
      for(let s of [-1,1]){
        const e=s*w*.5;
        quad(pt(a,e,-.51),pt(b,e,-.51),pt(b,e),pt(a,e),'a79b89',12);
        const inZ=s*(w/2-.155),c=small?'877d6a':'ddd7c9';
        const width=small?.13:.22;
        const d=lihong?1.049:.94;
        if(!small){
          const z=s*(w/2-.932);
          quad(pt(a,e,.097),pt(b,e,.097),pt(b,z,.097),pt(a,z,.097),'b0aa9e',4);
          quad(pt(a,z),pt(b,z),pt(b,z,.098),pt(a,z,.098),'93897b',12);
        }
        layer(1);
        for(let u of [a,...(i===N-1?[b]:[])]){
          f.box(u,y(u)+.56,inZ,width,d,width,c,12);
          f.box(u,y(u)+d+.085,inZ,width+.109,.148,width+.109,c,6);
          f.box(u,y(u)+d+.192,inZ,width+.028,.084,width+.028,c,6);
        }
        for(let v of [.214,d-.074]){
          for(let side of [-1,1]){
            const k=inZ+side*width*.35;
            quad(pt(a,k,v-.063),pt(b,k,v-.063),pt(b,k,v+.062),pt(a,k,v+.062),c,7);
          }
          quad(pt(a,inZ-.101,v+.062),pt(b,inZ-.101,v+.062),pt(b,inZ+.101,v+.062),pt(a,inZ+.101,v+.062),c,7);
        }
        if(lihong){
          quad(pt(a,inZ,.21),pt(b,inZ,.21),pt(b,inZ,.94),pt(a,inZ,.94),'c3bcad',7);
          const v=(a+b)/2;
          for(let j=-2;j<3;j++)f.box(v+.281*j,y(v)+.592,inZ,.082,.597,.132,'d6d1c5',7);
        }else{
          for(let j=1;j<4;j++){
            const u=a+(b-a)*j/4;
            f.box(u,y(u)+.565,inZ,.09,.851,.09,c,7);
          }
        }
        layer(0);
      }
    }
  }

  // Two playing fields and their running tracks. The other sport courts keep their own axes.
  for(const [id,k,[x,z,w,d,deg]] of D.pitches){
    if(k==='athletics')continue;
    const f=frame(x,z,-deg*R),white='ebe6d5';
    if(k==='soccer'){
      function oval(r){
        const pts=[];
        for(let j of [-1,1])for(let i=0;i<=36;i++){
          const a=(i/36-.5)*pi+(j<0?pi:0);
          pts.push(f.X(j*42.19+Math.cos(a)*r,Math.sin(a)*r));
        }
        return pts;
      }
      floor([oval(45.062)],.084,'ac5949',3);
      floor([oval(36.44)],.115,'7a984c',1);
      for(let i=0;i<7;i++)floor([oval(36.53+1.213*i),oval(36.46+1.213*i)],.137,white);
      for(let i=0;i<12;i++)f.flat((i-5.5)*w/12,0,.145,w/12+.014,d,i%2?'789048':'7d974b',1);
      const stripe=(a,b,w,d)=>f.flat(a,b,.165,w,d,white);
      const ring=(x,z,r,a,b)=>{
        const n=48;
        for(let j=0;j<n;j++){
          const pt=(i,t)=>{const ang=a+i*(b-a)/n;return f.P(x+(r+t)*Math.cos(ang),.165,z+(r+t)*Math.sin(ang))};
          quad(pt(j,-.058),pt(j+1,-.058),pt(j+1,.058),pt(j,.058),white);
        }
      };
      stripe(0,0,.117,d);ring(0,0,9.15,0,pi*2);ring(0,0,.163,0,pi*2);
      for(const s of [-1,1]){
        stripe(0,s*d/2,w,.121);stripe(s*w/2,0,.122,d);
        for(const [dx,dz] of [[16.5,20.16],[5.5,9.16]]){
          stripe((w/2-dx)*s,0,.117,2*dz);
          for(const a of [-1,1])stripe(s*(w/2-dx*.5),a*dz,dx,.12);
        }
        ring((w/2-11)*s,0,9.15,(s>0?pi:0)-.918,(s>0?pi:0)+.918);
        for(const a of [-1,1])f.pole(s*w/2,.136,3.66*a,.079,2.44,white,0,7);
        f.box(s*w/2,2.601,0,.145,.144,7.471,white);
      }
    }else{
      const c=k==='basketball'?'9c6052':k==='tennis'?'557c62':'759289';
      f.flat(0,0,.102,w,d,c,3);
      for(let s of [-1,1]){
        f.flat(s*(w/2-.35),0,.113,.106,d-.636,white);
        f.flat(0,s*(d/2-.35),.113,w-.63,.105,white);
      }
      f.flat(0,0,.115,.116,d-.67,white);
      if(k==='basketball'){
        layer(1);
        for(const side of [-1,1]){
          f.box(side*(w/2-1.831),1.777,0,.138,3.5,.137,'325844',20);
          f.box(side*(w/2-2.193),3.414,0,.11,1.107,1.763,'c6d2c0',19);
          f.box(side*(w/2-2.4),3.125,0,.496,.077,.44,'9a3929');
        }
        layer(0);
      }
    }
  }
  // The little hexagonal terrace has an open colonnade in riverside photos.
  const gazebo=SURVEY.buildings.find(v=>v[0]===377338599)[1];
  for(const [x,z] of gazebo){
    const f=frame(x,z);
    f.pole(0,1.5,0,.178,2.23,'e0dbce',7,12);
    f.pole(0,1.495,0,.245,.168,'a99d8b',12,12);
    f.pole(0,3.555,0,.207,.147,'e5dbd1',12,12);
  }
  layer(1);
  for(let i=0;i<gazebo.length;i++){
    const p=gazebo[i],q=gazebo[(i+1)%gazebo.length];
    beam(p,q,3.58,.241,.265,'e1d5bf',7);
    if(i!==2&&i!==4){
      beam(p,q,2.08,.133,.081,'7c7061',12);
      for(let j=1;j<11;j++){
        const f=frame(p[0]+(q[0]-p[0])*j/11,p[1]+(q[1]-p[1])*j/11);
        f.box(0,1.78,0,.058,.56,.056,'aba294',12);
      }
    }
  }
  layer(0);
  // Metal manifolds across the Liwa River. OSM nodes 3833925377 to 3833925392.
  for(const [i,x,z] of D.jets){
    const f=frame(x,z);
    f.pole(0,-.97,0,.052,.46,'63625b',20,6);
    if(i!==3833925384&&i!==3833925392)f.box(.43,-.624,0,.87,.092,.104,'695f51',20);
    if(i===3833925377||i===3833925384)f.box(0,-.697,-1.26,.097,.087,2.52,'5c594e',20);
  }
  // Low clusters of floating leaves. Independent shapes at the water line
  // keep patches in perspective from either shore. Keep the bridge clear.
  layer(1);
  let state=69022;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const pads=[[-14.5,-15.2,4.7,5,122],[12,-13.8,4,7,134],[12,-28.7,3.9,6.5,178],
    [-14.2,-75,4.1,14.5,214],[-12,14,5.7,6.1,129],[10.5,14.8,5.9,6.9,216],
    [-33,-314,4.5,6.3,170],[-23,-300,5.6,5.3,154],[183,18.4,5.5,10.6,311],
    [167.6,14.9,6,7.1,188],[177.2,-23.3,4,8.9,160]];
  for(const [u,v,rx,rz,count] of pads)for(let j=0;j<count;j++){
    const b=rand()*6.283,r=Math.sqrt(rand());
    const x=u+rx*r*Math.cos(b),z=v+rz*r*Math.sin(b);
    if(!EC.wet(x,z)||EC.deck(x,z,-.35))continue;
    const rad=.096+.194*rand(),phase=rand()*6.283;
    const lift=rand()**8*.46,tilt=(rand()-.5)*.71;
    const y=-.811+rand()*.065+lift;
    const tint=rand();
    const c=[.26+.21*tint,.417+.202*tint,.156+.129*tint];
    const center=[x,y,z];
    if(lift>.081)tube([x-.06,-.859,z+.08],center,.009,.006,'6c8140',0,3);
    const pad=k=>{
      const t=phase+.123+(6.03/7)*k,dx=rad*Math.cos(t),dz=rad*Math.sin(t);
      return [x+dx,y+.032+tilt*dx+.017*Math.sin(3*t),z+dz];
    };
    for(let k=0;k<7;k++)g.tri(center,pad(k+1),pad(k),g.shade(c,.9+rand()*.15),15);
  }
  layer(0);

  // Summer Rain Island. The white wall, moon door and octagonal window
  // follow the west-entrance design published by ECNU's Foundation.
  const a=frame(-47.64,-339.72,-pi/2+.061);
  const arc=(k,m,lo,hi)=>lo+(hi-lo)*k/m;
  const crown=[],opening=[],windowCut=[];
  for(let j=0;j<=32;j++){
    const v=arc(j,32,.562,pi-.562);
    crown.push([2.29*Math.cos(v),1.583+2.29*Math.sin(v)]);
  }
  for(let j=0;j<=62;j++){
    const v=arc(j,62,pi+.935,-.935);
    opening.push([1.484*Math.cos(v),1.583+1.484*Math.sin(v)]);
  }
  opening.unshift([opening[0][0],.041]);opening.push([opening.at(-1)[0],.041]);
  const capY=crown[0][1],cap=[[5.423,capY],...crown,[-2.916,capY]];
  const boundary=[[-2.916,.041],...opening,[5.423,.041],...cap];
  for(let i=0;i<8;i++){
    const t=(i+.5)*pi/4;
    windowCut.push([3.871+.702*Math.cos(t),1.553+.495*Math.sin(t)]);
  }
  const convert=p=>p.map(([u,v])=>new THREE.Vector2(u,v));
  const idx=THREE.ShapeUtils.triangulateShape(convert(boundary),[convert(windowCut)]);
  const vertices=boundary.concat(windowCut);
  for(const s of [-1,1]){
    const to=i=>a.P(...vertices[i],s*.144);
    for(const [i,j,k]of idx)g.tri(to(i),to(j),to(k),'eae7df',7,[i,j,k].map(n=>vertices[n].map(v=>v*.28)));
  }
  for(const [p,col] of [[opening,'524f4a'],[cap,'686258'],[[...windowCut,windowCut[0]],'4e4941']]){
    for(let i=1;i<p.length;i++){
      const u=p[i-1],v=p[i];
      quad(a.P(...u,-.144),a.P(...u,.144),a.P(...v,.144),a.P(...v,-.144),col,12);
      for(const s of [-1,1]){
        const d=p===cap?.066:p===opening?.039:.033;
        tube(a.P(...u,s*.147),a.P(...v,s*.147),d,d,col,12,8);
      }
      if(p===cap){
        const up=w=>[w[0],w[1]+.107];
        quad(a.P(...up(u),-.19),a.P(...up(v),-.19),a.P(...up(v),.19),a.P(...up(u),.19),col,6);
        for(const s of [-1,1])quad(a.P(...u,s*.19),a.P(...v,s*.19),a.P(...up(v),s*.19),a.P(...up(u),s*.19),col,12);
      }
    }
  }
  for(const [x,s] of [[-2.916,-1],[5.423,1]])a.box(x+s*.003,capY/2,0,.031,capY,.289,'d8d6cf',7);
  a.sign(4,0,3.429,.171,6.18,.443,'66402c');
  a.flat(0,0,.09,1.736,4.625,'8b8479',5);
  layer(1);
  // Sculpted granite edging around the doorway and planting beds.
  for(const [dx,dz,r] of [[-1.734,.526,.454],[-1.294,.445,.257],[1.762,.633,.457],[1.386,.553,.291],[2.25,.473,.309],[3.037,.568,.51]]){
    const phase=dx*3.7;
    g.surface(13,8,(u,v)=>{
      const t=u*2*pi,b=(v-.5)*3.133,k=1+.13*Math.sin(5*t+b+phase)+.11*Math.cos(4*b+t);
      return a.P(dx+Math.sin(t)*Math.cos(b)*r*k,.148+.61*r*k*Math.sin(b),dz+Math.cos(t)*Math.cos(b)*r*k*.689);
    },'858580',12);
  }
  layer(0);
}

// Each spray follows a ballistic arc, h(t)=v*t-g*t²/2 above the mapped nozzles.
// Perturb the velocities to widen the jets before they meet the water.
function fountain(T,scene,U,compact){
  const pos=[],params=[],fan=[];
  let state=62133;
  const r=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  for(const [id,x,z,h] of SURVEY.jets){
    const count=compact?186:407,dir=z<-50?-1:1;
    for(let k=0;k<count;k++){
      const mist=r()>.71;
      const spread=(mist?.235:.045)*r();
      const phase=6.283*r(),vy=Math.sqrt(2*9.81*(h-.31))*(.988+.024*r()-spread*r());
      const flight=(vy+Math.sqrt(vy*vy+2*9.81*.31))/9.81;
      const vx=(x-.35)*.33+spread*2.74*Math.cos(phase);
      const vz=dir*3.31+spread*3.3*Math.sin(phase);
      pos.push(x,-.53,z);
      fan.push(vx,vy,vz);
      params.push(r(),flight,mist?.11:.19,.056+r()*(mist?.202:.095));
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('stream',new T.Float32BufferAttribute(fan,3));
  geo.setAttribute('variation',new T.Float32BufferAttribute(params,4));
  geo.boundingSphere=new T.Sphere(new T.Vector3(.33,1,-49.71),12.5);
  const mat=new T.ShaderMaterial({uniforms:{time:U.time,night:U.night,dusk:U.dusk,viewportHeight:{value:720}},
    transparent:true,depthWrite:false,
    vertexShader:`
      uniform float time,viewportHeight;
      attribute vec3 stream;
      attribute vec4 variation;
      varying float alpha;
      void main(){
        float age=fract(variation.x+time/variation.y)*variation.y;
        vec3 pt=position+age*stream;
        pt.y-=4.905*age*age;
        vec4 p=modelViewMatrix*vec4(pt,1.);
        gl_Position=projectionMatrix*p;
        float diameter=viewportHeight*.5*projectionMatrix[1][1]*variation.w/max(.3,-p.z);
        gl_PointSize=clamp(diameter,.95,13.);
        alpha=variation.z*smoothstep(.18,.92,diameter)*(1.-smoothstep(80.,160.,-p.z));
      }`,
    fragmentShader:`
      uniform float night,dusk;
      varying float alpha;
      void main(){
        float fade=1.-smoothstep(.025,.5,length(gl_PointCoord-.5));
        vec3 colour=mix(vec3(.91,.964,.956),vec3(.995,.87,.736),dusk);
        gl_FragColor=vec4(mix(colour,vec3(.53,.636,.74),night),fade*alpha);
      }`
  });
  const jets=new T.Points(geo,mat);
  jets.visible=false;jets.renderOrder=12;
  scene.add(jets);
  return jets;
}
