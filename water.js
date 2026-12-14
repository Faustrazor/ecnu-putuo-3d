'use strict';
function makeWater(K) {
  const {T,scene,rand,pick,PI,half,boxG,poleG,coneG,solid,glass,lamp,put,box,cyl,ball,beam,local,obstruct,g,patch,stroke,shade,pavement,painting,pondMats,motion,river,canal,bridges}=K;
  // Draw a continuous depth mask for the main channel and the winding stream.
  const mask=painting(1536,3072,(m,w,h)=>{
    m.fillStyle='#000';m.fillRect(0,0,w,h);m.scale(3072/600,3072/600);m.translate(80,310);
    for(let band=0;band<=16;band++) {
      const a=band/16;
      m.fillStyle='rgb('+(128+Math.floor(127*a))+',0,0)';
      for(const pts of [river,canal]) for(let j=1;j<pts.length;j++){
        const p=pts[j-1],q=pts[j],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.78);
        for(let i=0;i<=n;i++) {
          const t=i/n, r=(p[2]+t*(q[2]-p[2]))*(1-a*.94);
          m.beginPath();m.arc(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,r,0,PI*2);m.fill();
        }
      }
    }
  });
  mask.colorSpace='';
  const water=new T.ShaderMaterial({
    uniforms:{depthMap:{value:mask},air:{value:new T.Color()},water:{value:new T.Color()},dark:{value:0},time:{value:0},start:{value:180},end:{value:630}},
    vertexShader:`varying vec3 world; varying vec2 coords;
    void main(){coords=uv;world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader:`uniform sampler2D depthMap;uniform vec3 water,air;uniform float dark,time,start,end;
    varying vec3 world; varying vec2 coords;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43657.453);}
    float noise(vec2 p) {
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    void main(){
      float dep=texture2D(depthMap,coords).r;if(dep<.29)discard;
      float d=clamp((dep-.5)*2.,0.,1.);
      vec2 p=world.xz;
      vec3 v=cameraPosition-world;float len=length(v);float fres=pow(1.-abs(normalize(v).y),2.);
      float n=noise(p*vec2(.65,3.4)+vec2(time*.31,time*.63));
      float n2=noise(p*vec2(.18,1.15)+vec2(time*.12,-time*.46)+n*.28);
      float rough=noise(p*.17+n*.13);
      vec3 col=mix(water*vec3(.47,.65,.56),water*vec3(1.,1.,1.11),smoothstep(.04,.53,d+rough*.35-.13));
      col+=water*(n*.11+.15*n2+rough*.15-.16);
      col=mix(col,air,fres*.68+.13*rough);
      float wave=smoothstep(.78,.89,(n*.5+n2*.5))*smoothstep(.05,.25,d);
      col+=vec3(.62,.78,.72)*wave*(1.-dark);
      if(dep<.535)col=mix(col,air,.28);
      if(abs(p.y)<6.8)col*=.67;
      gl_FragColor=vec4(mix(col,air,smoothstep(start,end,len)),1.);
      #include <colorspace_fragment>
    }`
  });
  pondMats.push(water);
  const surface=new T.Mesh(new T.PlaneGeometry(300,600),water);
  surface.rotation.x=-half;surface.position.set(70,.085,-10);scene.add(surface);
  const chalk=0xfff7df,granite=0xd8ccb8,metal=0x446166;
  for(const [x,z,w,d,h] of bridges){
    const n=Math.ceil(w/2.29);
    const Y=a=>.23+h*(1-(2*a/w)**2);
    const rail=d>8?chalk:metal;
    for(let j=0;j<=n;j++){
      const a=-w/2+w*j/n,b=a+w/n;
      if(j<n){
        const r=Math.atan2(Y(b)-Y(a),b-a);
        put(boxG,x+(a+b)/2,(Y(b)+Y(a))/2-.17,z,(b-a)/Math.cos(r)+.025,.34,d,d>8?0xd3cbb9:0xa78261,0,r);
      }
      for(const s of [-1,1]){
        const Z=z+s*d/2;
        if(z===-264&&s>0&&Math.abs(x+a+w/n*.5+25)<2.7)continue;
        box(x+a,Y(a)+.51,Z,.33,1.28,.37,rail);
        box(x+a,Y(a)+1.24,Z,.44,.14,.47,rail);
        if(j===n)continue;
        for(let k of [.29,1.07])beam([x+a,Y(a)+k,Z],[x+b,Y(b)+k,Z],.155,rail,true);
        for(let k=1;k<5;k++)box(x+a+(b-a)*k/5,Y(a+(b-a)*k/5)+.66,Z,.11,.78,.14,rail);
        beam([x+a,Y(a)-.13,Z],[x+b,Y(b)-.13,Z],.37,granite,true);
        if(j%4===1)box(x+a,Y(a)*.48,Z-s*.6,.68,Y(a)*.98,.66,granite);
      }
    }
    if(z===0){
      const F=local(x,z);
      for(let s of [-1,1]){
        F.b(0,h+.78,s*(d/2+.1),4.1,1.18,.24,chalk);
        F.plaque(x===0?'丽虹桥':'赤水桥',0,h+.78,s*(d/2+.245),2.96,.78,null,'#954436',s<0);
      }
    }
  }
  // Long waterside pavilion and moon gate, Xia Yu island
  const F=local(-25,-246);
  put(poleG,-25,.17,-254,15.4,.41,34,0x9ac55d);
  F.b(0,.41,-7,2.84,.14,21.6,0xe6d7bb);
  F.polygon([[-4,.4],[4,.4],[4,5.05],[-4,5.05]],-8,.44,chalk,[[0,2.38,1.98]]);
  for(let s of [-1,1]) F.block(s*3,-8,2,.48,false);
  F.b(0,5.2,-8,8.66,.3,.98,0x455666);
  function pavilion(x,z,w,d,height,rot=0){
    const f=local(x,z,rot);
    f.b(0,.35,0,w,.67,d,granite);
    for(let i=-1;i<=1;i++)for(let s of [-1,1]){
      f.p(i*(w/2-.47),height/2,s*(d/2-.5),.28,height,0x944832);
      f.b(0,height,s*(d/2-.5),w,.36,.32,0x823b2d);
      f.b(s*(w/2-.47),1,0,.51,.28,d,0x903625);
    }
    for(let s of [-1,1]){
      put(boxG,x,height+.82,z+s*d*.28,w+1.54,.4,d*.66,0x3f5363,0,0,s*.46);
      f.b(0,height+.14,s*d*.58,w+1.72,.25,.23,0x2e495c);
    }
    f.b(0,height+1.48,0,w+1.72,.47,.42,0x465768);
  }
  pavilion(-25,-240,10.2,5.2,4.35);pavilion(17.6,-34,7.4,5.1,4.2);
  for(let i=0;i<198;i++){
    const [cx,cz,w,d]=pick([[-12,-26,7,22],[13,-50,7,19],[6,-221,5,26],[158,24,16,8],[-2,24,7,14],[-41,-228,6,16]]);
    const x=cx+rand()*w-w/2,z=cz+rand()*d-d/2;
    if(EC.bank(x,z)>-.58||EC.deck(x,z))continue;
    const size=.46+rand()*.75;
    put(poleG,x,.13+rand()*.026,z,size,.057,size,pick([0x4b9560,0x419265,0x7fb968,0x7cba5b]));
    if(i%6===0)ball(x,.38,z,.53,.47,.51,0xff9893);
  }
  // White waterfowl with two offset families
  for(let i=0;i<7;i++){
    const swan=new T.Group();
    function part(x,y,z,w,h,d,col){
      const s=new T.Mesh(K.roundG,new T.MeshLambertMaterial({color:col}));
      s.position.set(x,y,z);s.scale.set(w,h,d);swan.add(s)
    }
    part(0,0,0,.72,.47,1.11,chalk);part(0,.28,.34,.21,.61,.21,chalk);
    part(0,.58,.35,.31,.26,.36,chalk);part(0,.56,.57,.22,.15,.24,0xf08225);
    const x=i<4?-8+i*1.54:2+i*.73,z=(i<4?-55:3)+i*2;scene.add(swan);
    motion.push(t=>{swan.position.set(x+Math.cos(i+t*.14)*2,.19+Math.sin(i+t*2)*.025,z+Math.sin(i+t*.14)*4);swan.rotation.y=Math.atan2(-Math.sin(i+t*.14),2*Math.cos(i+t*.14))});
  }
}
