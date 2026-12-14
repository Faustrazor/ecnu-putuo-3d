'use strict';
function leafUV(id){
  const ax=id%4*.25,ay=Math.floor(id/4)*.25;
  return [ax+.0008,ay+.2492,.2484,-.2484];
}
function greenery(T,scene,materials) {
  // Construct seven actual branching topologies. Only use their prebaked projections
  // at distance. Every placement is independent of the position of the observer.
  const rng=EC.rand,sets=[];
  for(let key=0;key<7;key++){
    const s=treeSkeleton(key);
    const models=[];
    for(let lod=0;lod<=1;lod++){
      const local=new T.Scene(),buf=masonry(local,materials),tr=(p)=>p.map(x=>x*10);
      if(!lod){
        // Join the lower trunk in a continuous sweep. The root flare, main
        // fork and branch collars share the same skeleton as the far views.
        const deciduous=key!==4&&key!==5;
        const tau=Math.PI*2;
        if(deciduous){
          const [bottom,mid,base,waist]=s.limbs[0],top=s.limbs[1][1];
          const at=(mid[1]-bottom[1])/(top[1]-bottom[1]);
          const ctrl=mid.map((x,j)=>(x-(1-at)**2*bottom[j]-at*at*top[j])/(2*at*(1-at)));
          buf.surface(13,15,(u,v)=>{
            const t=Math.min(1,v*15/13),a=u*tau,tip=Math.max(0,v*15-13);
            const p=bottom.map((x,j)=>x*(1-t)**2+2*t*(1-t)*ctrl[j]+top[j]*t*t);
            const foot=Math.exp(-t*11.5),fork=Math.exp(-((1-t)**2)*76);
            const bark=1+.035*Math.cos(a*5+t+key)+.019*Math.sin(8*a+.71*t);
            const radius=waist*(1.02-.096*t+.166*fork+foot*(base/waist-.78+.176*Math.sin(a*5+key)));
            const w=radius*bark*(tip>1.5?.045:tip>.5?.79:1);
            return [10*(p[0]+Math.sin(a)*w),10*(p[1]+waist*tip*.435),10*(p[2]+Math.cos(a)*w),.94+.055*t-.18*foot];
          },'90816e',10);
        }
        for(let i=deciduous?2:0;i<s.limbs.length;i++){
          const [a,b,r1,r2]=s.limbs[i];
          const col=r1>.012&&key<4?'938573':key<4?'756653':'5c5745';
          if(deciduous&&r1>=.0085){
            const line=new T.Vector3(...b).sub(new T.Vector3(...a)),distance=line.length();
            line.normalize();
            const nx=new T.Vector3(1,0,0).cross(line).normalize(),nz=nx.clone().cross(line);
            const bend=.077*distance*Math.sin(i*.4+2*key);
            buf.surface(8,5,(u,v)=>{
              const theta=tau*u,t=v*1.075-.029;
              const w=(r1+(r2-r1)*v)*(1+.129*Math.cos(v*6.28)+.035*Math.cos(3*theta+v));
              const off=Math.sin(theta)*w+bend*t*(1-t)*4;
              const p=new T.Vector3(...a).addScaledVector(line,distance*t).addScaledVector(nx,off).addScaledVector(nz,Math.cos(theta)*w);
              return [p.x*10,p.y*10,p.z*10];
            },col,10);
          }else{
            const d=buf.length(a,b)||1,dir=b.map((x,j)=>(x-a[j])/d);
            const start=tr(a.map((x,j)=>x-dir[j]*.47*r1)),end=tr(b.map((x,j)=>x+dir[j]*.76*r2));
            buf.tube(start,end,r1*10,r2*10,col,10,r1>.009?8:4,false);
          }
        }
        for(const [a,w,h,i] of s.crowns){
          const [x,y,z]=tr(a);
          const angle=rng()*Math.PI,scale=.72+.19*a[1]+rng()*.18;
          const shade=[scale*.982,scale,scale*1.025];
          for(let j=0;j<3;j++){
            const u=angle+j*1.0472;
            const f=buf.frame(x,z,u);
            const t=j===2?-.815:j===1?.4:-.16;
            const dy=.5*h*Math.cos(t)*10,dz=.5*h*Math.sin(t)*10,dx=5*w;
            buf.quad(f.P(-dx,y-dy,-dz),f.P(dx,y-dy,-dz),f.P(dx,y+dy,dz),f.P(-dx,y+dy,dz),shade,30,leafUV(i),'leaves',[Math.sin(u)*.53,.85,Math.cos(u)*.53]);
          }
        }
      }else{
        const d=key===4||key===5?6.8:13.4;
        for(let j=0;j<3;j++){
          const f=buf.frame(0,0,Math.PI*j/3);
          f.panel(0,4.976,0,d*1.033,10.33,'f2f3fa',30,leafUV(8+key),'leaves');
        }
        const f=buf.frame(0,0);
        f.flat(0,0,6.55,d*.76,d*.748,'f4f8f8',30,leafUV(key>3?5:2),'leaves');
        f.flat(.45,.64,7.91,d*.52,d*.52,'ffffff',30,leafUV(key>3?5:0),'leaves');
      }
      const chunks=buf.flush().cells;
      // A prototype can straddle the cell boundary at the origin. Coalesce its
      // buffers per material once, then draw all its instances in one call.
      const groups=[];
      for(const m of ['solid','leaves']){
        const items=chunks.filter(c=>c.m===m);
        if(!items.length)continue;
        const indices=[],data=[];
        for(const {mesh} of items){
          const geo=mesh.geometry;
          const start=data.length/12;
          for(const n of geo.index.array)indices.push(start+n);
          for(const v of geo.attributes.position.data.array)data.push(v);
        }
        const g=new T.BufferGeometry(),ib=new T.InterleavedBuffer(new Float32Array(data),12);
        for(const [key,num,off] of [['position',3,0],['normal',3,3],['uv',2,6],['pigment',3,8],['surface',1,11]])
          g.setAttribute(key,new T.InterleavedBufferAttribute(ib,num,off));
        g.setIndex(indices);groups.push({m,g});
      }
      models.push(groups);
    }
    sets.push({models,list:[]});
  }
  const approach=[[389,-15.8,13.5,0],[388.3,17,13.7,0],[398,-16.5,13,0],[399,16.8,13,0],[378,-16.6,10,0],[379,17.7,10,0],[358,-14.8,9.7,0],[349,-14.6,9.7,0],[359,13.3,9.1,0],[361,-54,12,0]];
  const trees=[...SURVEY.trees,...SURVEY.infill,...approach];
  const axis=new T.Vector3(0,1,0),from=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3();
  for(const [x,z,h,k] of trees) {
    const key=k===1?4+Math.floor(rng()*2):k===2?6:Math.floor(rng()*4);
    const shade=.76+rng()*.25,s=shade*(k===1?.98:1);
    const color=new T.Color().setRGB(s*(.88+rng()*.18),s*(.975+rng()*.092),s*(1.04+rng()*.12));
    const planeTree=k===0&&x>18&&x<365&&Math.abs(z)<9.64&&h>=8;
    const aspect=(planeTree?1.468:.71)+rng()*.26;
    const mat=new T.Matrix4().compose(from.set(x,.02,z),rot.setFromAxisAngle(axis,rng()*6.28),scale.set(h*.1*aspect,h*.1,h*.1*aspect));
    sets[key].list.push({x,z,h,mat,color});
  }
  for(const {models,list} of sets){
    for(const groups of models)for(const item of groups){
      const mesh=item.mesh=new T.InstancedMesh(item.g,materials[item.m],list.length);
      mesh.frustumCulled=false;mesh.count=0;mesh.renderOrder=item.m==='leaves'?2:0;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      scene.add(mesh);
    }
  }
  let prevX=Infinity,prevZ=0,prevH=0;
  function update(x,y,z,near){
    if(Math.hypot(x-prevX,z-prevZ,y-prevH)<2.25)return;
    prevX=x;prevZ=z;prevH=y;
    for(const {models,list} of sets){
      const count=[0,0];
      for(const it of list){
        const d=(it.x-x)**2+(it.z-z)**2;
        if(y<36&&d>470*470)continue;
        const level=(d+(y-it.h*.7)**2<(near+it.h*.48)**2)?0:1;
        for(const {mesh} of models[level]){
          mesh.setMatrixAt(count[level],it.mat);mesh.setColorAt(count[level],it.color);
        }
        count[level]++;
      }
      for(let i=0;i<2;i++)for(const {mesh} of models[i]){
        mesh.count=count[i];mesh.visible=!!mesh.count;
        if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
      }
    }
  }
  return {update,trees};
}

function gardenDetails(g) {
  const {frame,segment,tube,layer}=g,r=EC.rand;
  function shrub(x,z,w,h,slot=7){
    const angle=r()*Math.PI*.5;
    const c=.68+r()*.29;
    for(let i=0;i<3;i++){
      const f=frame(x,z,angle+Math.PI*i/3);
      const d=w*.61,y=.43*h,t=.18*h;
      g.quad(f.P(-d,y-h*.67,-t),f.P(d,y-h*.67,-t),f.P(d,y+h*.53,t),f.P(-d,y+h*.53,t),[c*.89,c,c*.93],30,leafUV(slot),'leaves',[Math.sin(f.a)*.44,.9,Math.cos(f.a)*.44]);
    }
  }
  for(const [k,h,p]of SURVEY.barriers){
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],l=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(l<.02)continue;
      const f=segment(a,b);
      if(k===1&&Math.abs(f.x+48.76)<.5&&Math.abs(f.z+340.9)<.6)continue;
      if(k===0){
        layer(1);
        const n=Math.max(1,Math.ceil(l/1.07));
        for(let j=0;j<n;j++){
          const [x,z]=f.X(l*((j+.5)/n-.5),r()*.13-.07);
          shrub(x,z,1.48+r()*.24,Math.max(.48,h)*(.92+.15*r()),7);
        }
      }else if(k===2){
        layer(0);f.box(0,h/2,0,l,h,.18,'baafa0',7);
        layer(1);f.box(0,h,0,l,.09,.24,'857d72',12);
      }else{
        layer(1);f.box(0,h,0,l,.055,.058,'4b5450');
        f.box(0,.12,0,l,.06,.058,'424942');
        const count=Math.ceil(l/2.75);
        for(let j=0;j<count;j++)f.box(l*(j/count-.5),h/2,0,.07,h,.07,'474c49');
        layer(2);
        if(l>.6)for(let a=-l/2;a<l/2;a+=.32)f.panel(a,h/2,0,.028,h,'373b37');
      }
    }
  }
  function bench(x,z,a){
    const f=frame(x,z,a);
    for(let i=-2;i<=2;i++)f.box(0,.476,i*.106,1.83,.05,.094,'9d6b47',10);
    for(let i=0;i<4;i++)f.box(0,.595+i*.109,-.247-.012*i,1.84,.094,.045,'916245',10);
    for(const dx of [-.717,.717]){
      for(const dz of [-.189,.189])f.box(dx,.24,dz,.075,.44,.08,'343a35');
      f.box(dx,.438,0,.073,.07,.49,'454943');
      f.box(dx,.691,-.284,.064,.54,.074,'3c423c');
    }
  }
  layer(2);
  for(const [x,z]of SURVEY.benches)bench(x,z,x<0?1.5:-1.4);
  for(const [x,z,a]of [[23,-47,-1.6],[-24,-65,1.5],[320,-31,-1.6],[320,-72,-1.6],[264,-37,1.57],[128,-5,0],[304,12,-3.14],[92,-23,1.5]])bench(x,z,a);
  function light(x,z,a){
    const f=frame(x,z,a);
    f.pole(0,.01,0,.165,.36,'46463f',20,8,.13);
    f.pole(0,.34,0,.092,5.08,'565853',20,7,.059);
    f.box(0,5.39,.416,.08,.093,.93,'3b403c');
    f.box(0,5.387,.906,.32,.113,.706,'353d3d');
    f.box(0,5.317,.924,.26,.04,.53,'f5eed9',25);
  }
  layer(1);
  for(let i=0;i<11;i++){
    const x=36+i*30.2;
    if(x<112&&x>57||Math.abs(x-177)<13)continue;
    light(x,-5.3+(369-x)*.005,0);light(x,5.53+(369-x)*.005,Math.PI);
  }
  for(let i=0;i<12;i++) light(-24-Math.max(0,i-3)*2.95,-17-23.8*i,-1.57);
  for(let x=258;x<325;x+=1.95)if(x<281.2||x>295.1)shrub(x,-98-(x-258)*.051,2.88,.9+r()*.24,7);
  for(let x=324;x<366;x+=1.55){shrub(x,16.65,2.04,1+r()*.31,7)}
  for(let x=202;x<247;x+=2.2)shrub(x,-53,2.69,1.27,2);
  for(let i=0;i<14;i++){
    const a=i*2.4;shrub(86+Math.sin(a)*10,1.6+Math.cos(a)*4,2.7,1.04,7);
  }
  layer(0);
}
