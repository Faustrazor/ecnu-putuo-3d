'use strict';
// Metre-scaled surfaces, shadow maps, contact occlusion, view-dependent glass and water.
// All images are local. Offline builds provide the same files as embedded URLs.
const assetPath=loadingCampus.assetPath;
async function loadMaterials(){
  const T=THREE;
  const texture=(img,repeat=false)=>{
    const map=new T.Texture(img);map.flipY=false;
    map.anisotropy=4;
    if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping;
    map.needsUpdate=true;return map;
  };
  const [tiles,heaven,signs,leaves]=await loadingCampus.images;
  if(!tiles||!heaven||!signs||!leaves)throw new Error('缺少校园纹理');
  await Promise.all([tiles,heaven,signs,leaves].map(i=>i.decode()));
  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d',{willReadFrequently:true}),pixels=new Uint8Array(512*512*16*4);
  for(let i=0;i<16;i++){
    g.drawImage(tiles,i%4*512,Math.floor(i/4)*512,512,512,0,0,512,512);
    pixels.set(g.getImageData(0,0,512,512).data,i*512*512*4);
  }
  const maps=new T.DataArrayTexture(pixels,512,512,16);
  maps.wrapS=maps.wrapT=T.RepeatWrapping;maps.generateMipmaps=true;
  maps.minFilter=T.LinearMipmapLinearFilter;maps.magFilter=T.LinearFilter;maps.anisotropy=6;maps.needsUpdate=true;
  return {maps,sky:texture(heaven,true),signs:texture(signs),leaves:texture(leaves)};
}
function daylight(images,projection,mirror,ao){
  const T=THREE;
  const common={
    surfaces:{value:images.maps},leafMap:{value:images.leaves},writing:{value:images.signs},
    skyMap:{value:images.sky},darkMap:{value:projection.depthTexture},depthView:{value:new T.Matrix4()},
    facadeView:{value:new T.Matrix4()},facadePlane:{value:new T.Vector4()},
    facadeMap:{value:null},facadePass:{value:0},facadeOn:{value:0},
    mirrorMap:{value:mirror.texture},mirrorView:{value:new T.Matrix4()},aoMap:{value:ao},
    portraitLight:{value:0},shadowMetric:{value:.1},pixel:{value:1/projection.width},sunDir:{value:new T.Vector3()},sunColor:{value:new T.Vector3()},
    skylight:{value:new T.Vector3()},mist:{value:new T.Vector3()},shadeBias:{value:0.0005},
    dusk:{value:0},night:{value:0},time:{value:0},air:{value:1},reflectionOn:{value:0},mirrorPass:{value:0}
  };
  function set(key){
    const warm=key==='sunset',late=key==='night';
    const portrait=key==='stone'||key==='compare';
    common.portraitLight.value=portrait?1:0;
    common.sunDir.value.set(...(key==='compare'?[.583,.873,.997]:portrait?[.762,.859,.353]:warm?[.73,.43,-.61]:late?[.31,.72,.59]:[.584,.805,.765])).normalize();
    common.sunColor.value.set(...(portrait?[.862,.822,.786]:warm?[.89,.49,.26]:late?[.105,.15,.19]:[.962,.865,.714]));
    common.skylight.value.set(...(portrait?[.397,.437,.521]:warm?[.308,.319,.404]:late?[.097,.15,.25]:[.348,.43,.54]));
    common.mist.value.set(...(warm?[.945,.773,.684]:late?[.121,.16,.224]:[.848,.892,.937]));
    common.dusk.value=warm?1:0;common.night.value=late?1:0;
  }
  set('day');
  const vertexShader=`
    attribute vec3 pigment;
    attribute float surface;
    varying vec3 wp, nor, paint;
    varying vec2 tex;
    varying float kind;
    void main(){
      wp=position;
      nor=normal;
      paint=pigment;
      #ifdef USE_INSTANCING
        wp=(instanceMatrix*vec4(position,1.)).xyz;
        nor=normalize(mat3(instanceMatrix)*normal);
      #endif
      #ifdef USE_INSTANCING_COLOR
        paint*=instanceColor;
      #endif
      kind=surface;
      tex=uv;
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`;
  const shared=`
    varying vec3 wp,nor,paint;
    varying vec2 tex;
    varying float kind;
    uniform sampler2D skyMap,leafMap,writing,darkMap,aoMap;
    uniform highp sampler2DArray surfaces;
    uniform vec3 sunDir,sunColor,skylight,mist;
    uniform float night,dusk,time,air,pixel,shadeBias,mirrorPass,shadowMetric,portraitLight;
    uniform mat4 depthView,facadeView;
    uniform vec4 facadePlane;
    uniform float facadePass,facadeOn;
    uniform sampler2D facadeMap;
    void clipFacade(){if(facadePass>.5&&dot(facadePlane,vec4(wp,1.))<.1)discard;}

    float hash12(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
      p3+=dot(p3,p3.yzx+19.19);
      return fract((p3.x+p3.y)*p3.z);
    }
    float noise(vec2 p){
      vec2 a=floor(p),b=fract(p);
      b=b*b*(3.-2.*b);
      return mix(mix(hash12(a),hash12(a+vec2(1,0)),b.x),
       mix(hash12(a+vec2(0,1)),hash12(a+1.),b.x),b.y);
    }
    vec3 heavens(vec3 dir){
      float alt=asin(clamp(dir.y,-1.,1.));
      float az=atan(dir.x,dir.z);
      vec2 t=vec2(az*.159154943+.44,.5-alt*.318309886);
      vec3 s=textureLod(skyMap,t,.42).rgb;
      s=mix(s,vec3(.718,.817,.912),.195);
      s=mix(mist,s,smoothstep(-.06,.28,dir.y)*.84+.1);
      float solar=max(0.,dot(dir,sunDir));
      vec3 warm=mix(vec3(1.,.777,.56),vec3(.303,.39,.57),smoothstep(-.18,1.,dir.y));
      warm+=.25*(s-.5)+vec3(.31,.15,.04)*pow(solar,11.);
      s=mix(s,warm,dusk);
      vec3 deep=mix(vec3(.135,.178,.254),vec3(.029,.057,.115),smoothstep(0.,.67,dir.y));
      s=mix(s,deep+.105*(s-.46),night);
      return s+mix(vec3(1,.91,.72),vec3(.36,.48,.65),night)*(.12*pow(solar,16.)+.65*pow(solar,3650.));
    }
    float visibility(vec3 n){
      vec4 s=depthView*vec4(wp+n*mix(.012,.0006,portraitLight),1.);
      vec3 p=s.xyz/s.w*.5+.5;
      float bound=max(abs(p.x-.5),abs(p.y-.5));
      if(bound>.5||p.z<0.||p.z>1.)return 1.;
      // Evaluate the receiver plane at the centre of each shadow texel.
      // Otherwise coplanar sunlit paving picks up stripes from adjacent texels.
      vec3 d=(depthView*vec4(n,0.)).xyz;
      vec2 slope=abs(d.z)>.000001?clamp(-d.xy*shadowMetric/d.z,-2.3,2.3):vec2(0.);
      float z=p.z-shadeBias*(.713-.34*abs(dot(n,sunDir)));
      vec2 origin=floor(p.xy/pixel)+.5;
      vec2 shift=origin-p.xy/pixel;
      float sum=0.,weight=0.;
      for(int i=0;i<3;i++)for(int j=0;j<3;j++){
        vec2 q=vec2(i,j)-1.;
        vec2 w=1.5-abs(q+shift);
        float k=w.x*w.y;weight+=k;
        float localDepth=z+dot(slope,(q+shift)*pixel);
        sum+=k*step(localDepth,textureLod(darkMap,(origin+q)*pixel,0.).x);
      }
      return mix(.045+.955*sum/weight,1.,smoothstep(.413,.497,bound));
    }
    vec3 airPerspective(vec3 rgb,float d){
      float a=max(0.,d-17.)*.00204*air;
      float f=1.-exp(-a*(.51+.47*a));
      return mix(rgb,mist,f);
    }
    vec3 grade(vec3 c){
      c=max(vec3(0.),c);
      return min(c,vec3(.854))+vec3(.146)*(1.-exp(-max(c-vec3(.854),vec3(0.))*6.8));
    }
    float occl(){
      vec2 t=(wp.xz+vec2(576.,576.))/1152.;
      float o=texture2D(aoMap,t).r;
      return mix(o,1.,smoothstep(.13,5.3,wp.y));
    }
    vec3 irradiance(vec3 n,float vis,float ao){
      float lam=max(0.,dot(n,sunDir));
      vec3 ambient=skylight*(.74+.22*n.y);
      vec3 bounce=vec3(.089,.068,.047)*(1.-night)*(1.-abs(n.y));
      return (ambient+bounce)*ao+sunColor*lam*vis*(.86+.14*ao);
    }`;
  function material(fragment,extra={},params={}){
    return new T.ShaderMaterial({vertexShader,fragmentShader:shared+fragment,uniforms:{...common,...extra},side:T.DoubleSide,...params});
  }
  const solid=material(`
    vec3 sampleLayer(int k,vec2 p){
      return texture(surfaces,vec3(p,float(k-1))).rgb;
    }
    const vec3 means[16]=vec3[16](
      vec3(110,96,62),vec3(69,70,70),vec3(89,80,70),vec3(134,123,111),
      vec3(114,96,80),vec3(99,90,81),vec3(142,135,122),vec3(106,83,75),
      vec3(87,86,82),vec3(86,71,60),vec3(122,122,114),vec3(124,107,86),
      vec3(142,103,80),vec3(145,80,43),vec3(151,131,89),vec3(118,115,99));
    vec3 surfaceColor(int k,vec2 p){
      vec3 s=sampleLayer(k,p)*255./means[k-1];
      return paint*max(vec3(.14),s);
    }
    float lines(vec2 uv,float w){
      vec2 fx=min(fract(uv),1.-fract(uv)),px=fwidth(uv);
      vec2 a=1.-smoothstep(w-px*.52,w+px*.65,fx);
      return max(a.x,a.y)*(1.-smoothstep(.12,.5,max(px.x,px.y)));
    }
    vec3 stone(vec2 p){
      float r=hash12(floor(p));
      vec3 a=sampleLayer(6,p*vec2(.17,.13))*255./means[5];
      vec3 b=sampleLayer(7,p*.31)*255./means[6];
      a=paint*mix(mix(a,b,.33),vec3(1.),.84)*(.978+.035*r);
      float seam=lines(p,.0041);
      return a*(1.-seam*.296);
    }
    vec3 glass(vec3 n,vec3 eye,vec2 p,float vis,float ao,int k){
      vec3 ref=reflect(-eye,n);
      float seed=floor(fract(kind)*16384.+.5);
      float hash=hash12(floor(p)+vec2(mod(seed,64.),floor(seed/64.)));
      vec2 uv=fract(p);
      vec2 m=abs(uv-.5);
      float edge=max(m.y,m.x);
      float f=1.-smoothstep(.0,.15,dot(n,eye));
      float bars=lines(p,.036);
      vec2 panes=p*vec2(2.,1.);
      float mullion=lines(panes,.018);
      float spandrel=1.-smoothstep(.012,.03,abs(uv.y-.76));
      float curtain=step(uv.y,hash*.97)*step(.59,hash);
      vec3 env=heavens(ref);
      float foliage=noise(ref.xz*12.+wp.xz*.071)+.35*noise(ref.xz*47.+wp.xz*.38);
      float treeline=smoothstep(.17,.31,ref.y+.019*wp.y+(foliage-.7)*.51);
      vec3 reflected=mix(vec3(.169,.222,.186)*(.73+foliage*.53),env,treeline);
      vec3 interior=mix(vec3(.092,.118,.13),vec3(.28,.31,.31),hash);
      interior=mix(interior,vec3(.53,.51,.47)*(.85+.12*cos(uv.x*55.)),curtain*.75);
      float fres=pow(1.-max(0.,dot(n,eye)),3.);
      vec3 g=mix(interior,reflected*vec3(.78,.91,.986),.42+.42*fres);
      g*=.84+.16*vis;
      float shade=mix(.24,1.,smoothstep(.01,.125,.5-m.y)*smoothstep(.025,.08,.5-m.x));
      vec3 framing=paint*sqrt(irradiance(n,vis,ao))*.78;
      if(k==19){
        mullion=0.;spandrel=0.;shade=.92;bars=lines(p,.018);
        g=mix(vec3(.107,.136,.14),reflected*vec3(.86,.94,1.),.555+.352*fres);
        g+=vec3(.048,.051,.042)*smoothstep(.039,.16,ref.y+.102);
      }
      if(k==21){mullion=lines(p*vec2(3.,2.),.027);spandrel=0.;}
      if(facadeOn>.5){
        float offset=dot(facadePlane,vec4(wp,1.));
        float alignment=smoothstep(.926,.999,abs(dot(n,facadePlane.xyz)));
        vec4 proj=facadeView*vec4(wp-facadePlane.xyz*offset,1.);
        vec2 t=proj.xy/proj.w*.5+.5;
        float weight=(1.-smoothstep(.12,3.75,abs(offset)))*alignment;
        weight*=smoothstep(.01,.071,min(min(t.x,t.y),min(1.-t.x,1.-t.y)));
        vec3 surroundings=textureLod(facadeMap,clamp(t,.001,.999),0.).rgb;
        float reflectance=k==19?.65:.45;
        vec3 filterTint=vec3(.839,.924,.984);
        vec3 room=k==19?vec3(.108,.126,.136):interior;
        vec3 glaze=mix(room,surroundings*filterTint,reflectance+.23*fres);
        g=mix(g,glaze,weight*.953);
      }
      g=mix(g,vec3(1.,.805,.502)*(.77+.21*hash),night*step(k==19?.847:.68,hash)*(.59+.28*uv.y));
      g=mix(g*shade,framing,max(bars,max(mullion,spandrel))*.96);
      return mix(g,mist*.55,f*.15);
    }
    void main(){
      clipFacade();
      if(mirrorPass>.5&&wp.y<-.9)discard;
      int k=int(kind+.5);
      vec3 eye=cameraPosition-wp;float dist=length(eye);eye/=max(.001,dist);
      vec3 n=normalize(nor);
      if(dot(n,eye)<0.)n=-n;
      float ao=occl();
      float vis=visibility(n);
      vec3 c=paint;
      float polish=.015;
      if(k>=1&&k<=16){
        c=surfaceColor(k,tex);
        if(k==1){
          vec3 g2=surfaceColor(1,tex*.262+vec2(.18,.73));
          float regionTone=noise(wp.xz*.094);
          c=mix(c,g2,.28)*(.8+.29*regionTone+.053*noise(wp.xz*.61));
          c*=mix(vec3(.94,1.,.943),vec3(1.18,1.,.89),smoothstep(.43,1.,regionTone));
        }
        if(k==2||k==3){
          float weather=sampleLayer(3,tex*.269).r*2.9;
          c*=.77+.24*weather+.033*(noise(wp.xz*.7)-.6);
        }
        if(k==10&&wp.x>18.&&wp.x<365.&&abs(wp.z)<12.7){
          vec2 p=wp.xy+vec2(wp.z*.96,wp.z*.35);
          float bark=noise(p*vec2(5.5,3.71))+.32*noise(p*vec2(22.,13.73));
          vec3 wood=mix(vec3(.471,.462,.371),vec3(.753,.734,.661),smoothstep(.47,.54,bark));
          c=mix(c,wood,.78);
        }
        if(k==6)polish=.075;
        if(k==7||k==12||k==16)c*=.965+.048*noise(wp.xz*.24);
      }
      if(k==17){c=stone(tex);polish=.064;}
      if(k==26){
        vec2 stoneUV=vec2(wp.z-wp.x*.544,wp.y+wp.x*.217);
        float mineral=sampleLayer(7,stoneUV*.57).r*1.78;
        float rain=noise(stoneUV*vec2(12.,1.4));
        float patina=noise(stoneUV*vec2(3.5,1.3));
        c*=.831+.075*min(1.73,mineral)+.077*rain+.087*patina;
        c*=1.-.083*max(0.,-n.y);polish=.033;
        if(portraitLight>.5){
          // Fine mottling in object units, shared by the face, neck and coat.
          vec2 p=wp.zy+wp.x*vec2(.718,-.412);
          float grain=noise(p*298.)-.5;
          float stain=noise(p*43.)-.5;
          c*=1.013+.061*grain+.039*stain+.025*(noise(p*16.)-.5);
          vis=mix(vis,1.,.61);
          polish=.049;
        }
      }
      if(k==27){
        vec3 s=sampleLayer(6,tex*.245)*255./means[5];
        float seam=lines(tex,.0027);
        c*=mix(vec3(1.),s,.159)*(.965+.064*hash12(floor(tex)))*(1.-.258*seam);
        polish=.046;
      }
      if(k==28||k==29){
        vec3 r=reflect(-eye,n);
        float grazing=pow(1.-max(0.,dot(eye,n)),3.);
        float env=smoothstep(-.11,.19,r.y+.157*noise(r.xz*14.)-.17);
        vec3 outside=mix(vec3(.109,.152,.122),heavens(r),env);
        c=mix(c,outside*(k==29?vec3(.47,.56,.64):vec3(1.)),k==29?.57+.25*grazing:.13+.47*grazing);
        polish=k==29?.147:.215;
      }
      if(k==20||k==22){
        vec3 r=reflect(-eye,n);
        c=mix(c,heavens(r),k==20?.36:.14);
        polish=.24;
      }
      vec3 diffuse=irradiance(n,vis,ao);
      vec3 color=c*sqrt(max(vec3(.005),diffuse));
      if(night>.01){
        vec2 loc=vec2((wp.x-369.)*.9997-(wp.z+.062)*.0248,(wp.x-369.)*.0248+(wp.z+.062)*.9997);
        float wash=smoothstep(0.,1.,1.-max(abs(loc.x)/8.15,abs(loc.y)/17.));
        float lamp=exp(-.016*wp.y*wp.y)*exp(-abs(abs(loc.y)-9.)*.36)*exp(-.032*loc.x*loc.x);
        if(wp.y<16.1)color+=vec3(1.,.78,.446)*(wash*.596+lamp*.51)*night*c;
        float path=abs(abs(wp.z-.005*(369.-wp.x))-5.32);
        float radial=length(vec2(path,mod(wp.x-21.,30.)-15.));
        if(wp.x<362.&&wp.x>28.&&wp.y<5.1)color+=vec3(.9,.748,.375)*exp(-radial*.285)*.741*night*c;
      }
      color+=polish*pow(max(0.,dot(n,normalize(eye+sunDir))),34.)*vis*sunColor;
      if(k==18||k==19||k==21)color=glass(n,eye,tex,vis,ao,k);
      if(k==24)color=mix(color,paint*1.27,.2+.8*night);
      if(k==25)color=mix(color,vec3(1.,.8,.5),night);
      gl_FragColor=vec4(airPerspective(grade(color),dist),1.);
    }`);
  const sign=material(`
    void main(){
      clipFacade();
      float a=texture2D(writing,tex).a;
      if(a<.34)discard;
      vec3 n=normalize(nor);
      vec3 eye=normalize(cameraPosition-wp);
      float vis=visibility(n);
      vec3 color=paint*sqrt(irradiance(n,vis,1.))*(.9+.19*fract(tex.y*8.));
      color+=vec3(.67,.385,.119)*pow(max(0.,dot(normalize(eye+sunDir),n)),16.)*vis;
      if(wp.x>365.0&&wp.x<373.0&&wp.y>10.)color+=vec3(.97,.836,.519)*night;
      gl_FragColor=vec4(airPerspective(grade(color),distance(cameraPosition,wp)),1.);
    }`);
  const leaves=material(`
    void main(){
      clipFacade();
      vec4 s=texture2D(leafMap,tex);
      float dist=distance(cameraPosition,wp);
      if(s.a<.39-.17*smoothstep(34.,250.,dist))discard;
      vec3 n=normalize(nor);
      float vis=visibility(vec3(0.,1.,0.));
      float facing=dot(n,sunDir);
      vec3 shade=skylight*(.77+.11*n.y)+sunColor*(.56+.24*facing)*vis;
      vec3 c=s.rgb*paint*sqrt(shade);
      float trans=pow(max(0.,dot(normalize(wp-cameraPosition),sunDir)),4.);
      c+=s.rgb*vec3(.66,.62,.176)*trans*vis*(1.-night);
      gl_FragColor=vec4(airPerspective(grade(c),dist),1.);
    }`);
  const water=material(`
    uniform sampler2D mirrorMap;
    uniform mat4 mirrorView;
    uniform float reflectionOn;
    void main(){
      vec3 eye=cameraPosition-wp;
      float d=length(eye);eye=normalize(eye);
      vec2 t=wp.xz;
      float part=sin(t.y*29.+1.8*time+2.*noise(t*2.))+cos(t.x*16.-time+noise(t*3.));
      float b=noise(vec2(t.x*.74+time*.16,t.y*6.3-time*.37));
      float a=noise(vec2(t.x*2.7-time*.23,t.y*1.6+time*.56));
      float wave=(a-.5)*.068+(b-.5)*.086+.0063*part;
      vec3 n=normalize(vec3((b-.5)*.046,1.,wave));
      vec3 r=reflect(-eye,n);
      float edge=clamp(1.-eye.y,0.,1.);
      float fresnel=.21+.68*pow(edge,2.14);
      vec3 q=heavens(r);
      vec4 samplePoint=mirrorView*vec4(wp,1.);
      vec2 uv=samplePoint.xy/samplePoint.w*.5+.5;
      uv+=vec2(n.x,wave)*(.238+.33*eye.y);
      float w=smoothstep(.0,.048,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
      q=mix(q,texture2D(mirrorMap,clamp(uv,.003,.997)).rgb,reflectionOn*w);
      float vis=visibility(vec3(0.,1.,0.));
      vec3 base=vec3(.165,.296,.25)*sqrt(skylight*.72+sunColor*.43*vis)*(.904+.18*noise(t*.11));
      vec3 c=mix(base,q,fresnel);
      c+=sunColor*pow(max(0.,dot(r,sunDir)),330.)*vis*1.8;
      gl_FragColor=vec4(airPerspective(grade(c),d),1.);
    }`);
  const sky=new T.ShaderMaterial({
    uniforms:common,side:T.BackSide,depthWrite:false,depthTest:true,
    vertexShader:`varying vec3 wp;
      void main(){wp=position; vec4 a=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);gl_Position=a.xyww;}`,
    fragmentShader:shared+`void main(){gl_FragColor=vec4(heavens(normalize(wp)),1.);}`
  });
  const shadow=material(`
    void main(){
      if(kind>29.5&&texture2D(leafMap,tex).a<.45)discard;
      if(kind>22.5&&kind<23.5&&texture2D(writing,tex).a<.45)discard;
      gl_FragColor=vec4(1.);
    }`,{},{colorWrite:false});
  return {solid,leaves,water,sign,sky,shadow,set,common};
}
