'use strict';
// Near-surface contact shading from the metric view-space depth. Sample pairs
// on each side of the pixel to cancel gradients from large coplanar surfaces.
function optics(renderer,camera,compact){
  const T=THREE;
  const target=new T.WebGLRenderTarget(8,8,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  target.depthTexture=new T.DepthTexture(8,8,T.UnsignedIntType);
  target.depthTexture.minFilter=target.depthTexture.magFilter=T.NearestFilter;
  target.samples=compact?0:Math.min(4,renderer.capabilities.maxSamples);
  const scene=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const u={
    colorBuffer:{value:target.texture},depthBuffer:{value:target.depthTexture},
    size:{value:new T.Vector2(8,8)},clip:{value:new T.Vector2()},halfFov:{value:1},
    focusDistance:{value:0},strength:{value:1}
  };
  const shader=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 q;
      void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      varying vec2 q;
      uniform sampler2D colorBuffer,depthBuffer;
      uniform vec2 size,clip;
      uniform float halfFov,focusDistance,strength;
      float linearZ(vec2 u){
        float d=textureLod(depthBuffer,u,0.).x;
        return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
      }
      vec3 xyz(vec2 u,float z){
        vec2 coord=(2.*u-1.)*vec2(size.x/size.y,1.);
        return vec3(coord*halfFov,-1.)*z;
      }
      vec3 neighbor(vec2 d,vec3 center){
        vec2 a=q+d,b=q-d;
        vec3 p=xyz(a,linearZ(a))-center;
        vec3 n=center-xyz(b,linearZ(b));
        return abs(p.z)<abs(n.z)?p:n;
      }
      float occlusion(float depth){
        if(depth>260.)return 0.;
        vec3 pt=xyz(q,depth);
        vec3 dx=neighbor(vec2(1./size.x,0.),pt),dy=neighbor(vec2(0.,1./size.y),pt);
        vec3 normal=normalize(cross(dx,dy));
        float radius=focusDistance>0.?.105:mix(.48,2.31,smoothstep(1.,48.,depth));
        float px=clamp(radius*size.y/(2.*halfFov*depth),4.,56.);
        float sum=0.;
        float ang=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005836))));
        vec2 ray=vec2(cos(ang),sin(ang));
        mat2 r=mat2(-.73737,.67549,-.67549,-.73737);
        const int count=${compact?8:14};
        for(int i=0;i<count;i++){
          float j=(float(i)+.6)/float(count);
          vec2 uv=q+ray*max(1.57,j*j*px)/size;
          vec3 delta=xyz(uv,linearZ(uv))-pt;
          float len=length(delta)+.0001;
          float facing=max(0.,dot(normal,delta)/len-.086);
          float weight=1.-smoothstep(.07*radius,1.56*radius,len);
          sum+=weight*facing;
          ray=r*ray;
        }
        return min(.39,(2.15/float(count))*sum)*(1.-smoothstep(95.,260.,depth));
      }
      void main(){
        float d=linearZ(q);
        float occ=strength>0.?occlusion(d)*strength:0.;
        vec3 c=texture2D(colorBuffer,q).rgb;
        if(strength>0.&&focusDistance>0.&&d>focusDistance+1.6){
          // A long lens focuses on the statue. Keep the distant buildings and
          // canopy out of focus without sampling across the stone silhouette.
          float radius=min(11.,size.y*.012)*(1.-focusDistance/d);
          vec2 ray=vec2(.84,.535);
          mat2 spin=mat2(-.73737,.67549,-.67549,-.73737);
          const int samples=${compact?12:24};
          float n=1.;
          for(int i=0;i<samples;i++){
            ray=spin*ray;
            vec2 uv=q+ray*sqrt((float(i)+.67)/float(samples))*radius/size;
            float ok=step(focusDistance+1.6,linearZ(uv));
            c+=textureLod(colorBuffer,uv,0.).rgb*ok;n+=ok;
          }
          c/=n;occ*=.28;
        }
        c*=1.-occ;
        float v=1.-pow(length((q-.5)*vec2(1.,.88)),2.)*.121;
        float l=dot(c,vec3(.216,.715,.069));
        vec3 balance=mix(vec3(.989,.998,1.022),vec3(1.018,1.003,.978),smoothstep(.33,.82,l));
        c=mix(vec3(l),c,1.02)*balance;
        c=(c-.46)*1.076+.463;
        c=c*v+.012;
        gl_FragColor=vec4(c,1.);
      }`
  });
  // During a gesture the same scene can be drawn in a smaller target.
  // The high resolution pass is restored on release.
  const quick=new T.WebGLRenderTarget(8,8);
  quick.depthTexture=new T.DepthTexture(8,8,T.UnsignedIntType);
  quick.depthTexture.minFilter=quick.depthTexture.magFilter=T.NearestFilter;
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),shader);
  plane.frustumCulled=false;scene.add(plane);
  return {
    resize(){
      renderer.getDrawingBufferSize(u.size.value);
      target.setSize(u.size.value.x,u.size.value.y);
      const k=Math.min(.72,Math.sqrt(420000/(target.width*target.height)));
      quick.setSize(Math.max(2,Math.ceil(target.width*k)),Math.max(2,Math.ceil(target.height*k)));
    },
    paint(world){
      u.clip.value.set(camera.near,camera.far);
      u.halfFov.value=Math.tan(camera.fov*Math.PI/360);
      u.focusDistance.value=camera.userData.focusDistance||0;
      u.strength.value=camera.userData.interacting?0:camera.userData.monument?.67:compact?.8:1;
      const buffer=camera.userData.interacting?quick:target;
      u.colorBuffer.value=buffer.texture;u.depthBuffer.value=buffer.depthTexture;
      u.size.value.set(buffer.width,buffer.height);
      renderer.setRenderTarget(buffer);renderer.clear();renderer.render(world,camera);
      renderer.setRenderTarget(null);renderer.render(scene,screen);
    }
  };
}
