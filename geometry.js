'use strict';
// Draw static meshes in local metre coordinates. A batch shares one shader, with a
// texture-array layer and UV scale per surface. Cells are culled independently.
function masonry(scene, materials) {
  const T=THREE, batches=new Map(), cells=[], cache=new Map();
  const tau=Math.PI*2;
  const scale=[1,3.9,3.25,2.5,2.4,2.2,1.8,4,1.32,4.3,1.5,2.3,4,1.7,2.5,2.8,3,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1];
  let lod=0;
  const layer=v=>lod=v;
  function rgb(c){
    if(Array.isArray(c))return c;
    if(cache.has(c))return cache.get(c);
    const k=typeof c==='number'?c:parseInt(c.replace('#',''),16);
    const a=[(k>>16)/255,(k>>8&255)/255,(k&255)/255];
    cache.set(c,a);return a;
  }
  const shade=(c,v)=>rgb(c).map(k=>k*v);
  // Stream the 12-float vertices into small fixed pages. This avoids millions
  // of transient boxed numbers and repeated copying of whole neighbourhoods.
  class VertexPages {
    constructor(){this.length=0;this.pages=[];this.pending=null;this.offset=0}
    append(p,n,u,v,c,k){
      if(!this.pending||this.offset===this.pending.length){
        this.pending=new Float32Array(this.length?12288:768);
        this.pages.push(this.pending);this.offset=0;
      }
      const target=this.pending;
      let i=this.offset;
      target[i++]=p[0];target[i++]=p[1];target[i++]=p[2];
      target[i++]=n[0];target[i++]=n[1];target[i++]=n[2];
      target[i++]=u;target[i++]=v;
      target[i++]=c[0];target[i++]=c[1];target[i++]=c[2];target[i++]=k;
      this.length+=12;this.offset=i;
    }
    compact(){
      if(this.pages.length===1)return this.pending.subarray(0,this.length);
      const out=new Float32Array(this.length);
      let i=0;
      for(const a of this.pages){out.set(a.subarray(0,this.length-i),i);i+=a.length}
      this.pages.length=0;this.pending=null;return out;
    }
  }
  function batch(x,z,m){
    const sz=lod===0?128:lod===1?95:lod===2?64:lod===3||lod===4?50:144;
    const a=Math.floor(x/sz),b=Math.floor(z/sz),name=[m,lod,a,b].join('/');
    let q=batches.get(name);
    if(!q)batches.set(name,q={v:new VertexPages(),idx:[],a:(a+.5)*sz,b:(b+.5)*sz,sz,l:lod,m});
    return q;
  }
  const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const point=(p,t)=>[p[0],t,p[1]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const add=(a,b,v=1)=>[a[0]+b[0]*v,a[1]+b[1]*v,a[2]+b[2]*v];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>{let l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
  function vert(q,p,n,u,v,c,k){
    q.v.append(p,n,u,v,c,k);
  }
  // UV arguments are lower left, then span, in texture repeats.
  function quad(a,b,c,d,col,k=0,uv=null,mat='solid',nn=null){
    const q=batch((a[0]+c[0])*.5,(a[2]+c[2])*.5,mat),i=q.v.length/12;
    const n=nn||unit(cross(sub(b,a),sub(d,a))),t=rgb(col);
    // The fractional part encodes a stable facade seed per window strip.
    if(k===18||k===19||k===21){
      const key=Math.abs(Math.sin(a[0]*5.29+a[1]*17.91+a[2]*3.761)*104729);
      k+=Math.floor((key%1)*4096)/16384;
    }
    const u=uv?uv[0]:0,v=uv?uv[1]:0,w=uv?uv[2]:length(a,b)/scale[Math.floor(k)],h=uv?uv[3]:length(a,d)/scale[Math.floor(k)];
    vert(q,a,n,u,v,t,k);vert(q,b,n,u+w,v,t,k);vert(q,c,n,u+w,v+h,t,k);vert(q,d,n,u,v+h,t,k);
    q.idx.push(i,i+1,i+2,i+2,i+3,i);
  }
  function tri(a,b,c,col,k=0,uv=null,mat='solid'){
    const q=batch((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3,mat),i=q.v.length/12;
    const n=unit(cross(sub(b,a),sub(c,a))),t=rgb(col),s=scale[k];
    for(let j=0;j<3;j++){const p=[a,b,c][j];vert(q,p,n,uv?uv[j][0]:p[0]/s,uv?uv[j][1]:p[2]/s,t,k)}
    q.idx.push(i,i+1,i+2);
  }
  function floor(rings,y,col,k=0,mat='solid',s=scale[k],nx=0,nz=0){
    if(rings[0].length<3)return;
    const parts=rings.filter(r=>r.length>=3).map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
    const idx=T.ShapeUtils.triangulateShape(parts[0],parts.slice(1)),v=parts.flat();
    const q=batch(v[0].x,v[0].y,mat),i=q.v.length/12,t=rgb(col);
    for(const p of v)vert(q,[p.x,y,p.y],[0,1,0],(p.x+nx)/s,(p.y+nz)/s,t,k);
    for(const r of idx)q.idx.push(i+r[0],i+r[2],i+r[1]);
  }
  function wall(a,b,y,h,col,k=0,uv=null){
    quad(point(a,y),point(b,y),point(b,h),point(a,h),col,k,uv);
  }
  function rim(p,y,h,col,k=0,close=true){
    for(let i=1;i<p.length+(close?1:0);i++)wall(p[i-1],p[i%p.length],y,h,col,k);
  }
  function tube(a,b,ra,rb,col,k=0,n=7,cap=false){
    const ax=unit(sub(b,a)),r=unit(cross(ax,Math.abs(ax[1])<.88?[0,1,0]:[1,0,0])),s=cross(ax,r);
    const l=length(a,b),w=(ra+rb)*Math.PI/scale[k],h=l/scale[k];
    const q=batch(a[0],a[2],'solid'),t=rgb(col),j=q.v.length/12;
    for(let i=0;i<=n;i++){
      const u=i/n,angle=tau*u,dir=add(add([0,0,0],r,Math.cos(angle)),s,Math.sin(angle));
      vert(q,add(a,dir,ra),dir,u*w,0,t,k);vert(q,add(b,dir,rb),dir,u*w,h,t,k);
      if(i<n){let e=j+2*i;q.idx.push(e,e+2,e+1,e+2,e+3,e+1)}
    }
    if(cap){
      for(let i=1;i<n-1;i++)q.idx.push(j+1,j+i*2+1,j+i*2+3,j,j+i*2+2,j+i*2);
    }
  }
  // Indexed continuous surface with averaged tangents for carved stone,
  // compound curves and turned profiles. 'wrap' joins the radial seam.
  function surface(cols,rows,at,col,k=0,wrap=true){
    const a=at(.5,.5),q=batch(a[0],a[2],'solid'),j=q.v.length/12,base=rgb(col);
    const table=[];
    for(let y=0;y<=rows;y++){
      const row=[];
      for(let x=0;x<=cols;x++)row.push(at(x/cols,y/rows));
      table.push(row);
    }
    for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
      const row=table[y],p=row[x];
      const dx=sub(row[x+1]||row[wrap?1:cols],row[x-1]||row[wrap?cols-1:0]);
      const dy=sub(table[Math.min(rows,y+1)][x],table[Math.max(0,y-1)][x]);
      const v=unit(cross(dx,dy));
      const n=v[0]||v[1]||v[2]?v:[0,y?1:-1,0];
      vert(q,p,n,x/cols,y/rows,p[3]===undefined?base:shade(base,p[3]),k);
      if(x<cols&&y<rows){
        const l=j+y*(cols+1)+x;
        q.idx.push(l,l+1,l+cols+2,l+cols+2,l+cols+1,l);
      }
    }
  }
  function frame(x,z,a=0,offset=0){
    const ca=Math.cos(a),sa=Math.sin(a);
    const P=(u,y,v)=>[x+ca*u+sa*v,offset+y,z-sa*u+ca*v];
    const X=(u,v)=>[x+ca*u+sa*v,z-sa*u+ca*v];
    function box(u,y,v,w,h,d,col,k=0,side=0){
      const l=u-w/2,r=u+w/2,b=v-d/2,f=v+d/2,t=y+h/2,s=y-h/2;
      const A=P(l,s,f),B=P(r,s,f),C=P(r,t,f),D=P(l,t,f);
      const E=P(l,s,b),F=P(r,s,b),G=P(r,t,b),H=P(l,t,b);
      const stone=k===17;
      const uv=stone?[l/.9,s/.6,w/.9,h/.6]:null;
      quad(A,B,C,D,col,k,uv);
      if(side===1)return;
      quad(B,F,G,C,col,k,stone?[b/.9,s/.6,d/.9,h/.6]:null);
      quad(F,E,H,G,col,k,uv);
      quad(E,A,D,H,col,k,stone?[b/.9,s/.6,d/.9,h/.6]:null);
      if(side!==2)quad(D,C,G,H,col,k);
      if(s>.02&&side!==2)quad(E,F,B,A,col,k);
    }
    function pole(u,y,v,r,h,col,k=0,n=12,r2=r){
      tube(P(u,y,v),P(u,y+h,v),r,r2,col,k,n,true);
    }
    function panel(u,y,v,w,h,col,k=0,uv=null,m='solid'){
      quad(P(u-w/2,y-h/2,v),P(u+w/2,y-h/2,v),P(u+w/2,y+h/2,v),P(u-w/2,y+h/2,v),col,k,uv,m);
    }
    function flat(u,v,y,w,d,col,k=0,uv=null,m='solid'){
      quad(P(u-w/2,y,v+d/2),P(u+w/2,y,v+d/2),P(u+w/2,y,v-d/2),P(u-w/2,y,v-d/2),col,k,uv,m);
    }
    function sign(i,u,y,v,w,h,col){
      panel(u,y,v,w,h,col,23,[0,i/8+.1249,1,-.1248],'sign');
    }
    return {P,X,box,pole,panel,flat,sign,a,ca,sa,x,z};
  }
  function segment(a,b){return frame((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(a[1]-b[1],b[0]-a[0]))}
  function beam(a,b,y,w,h,col,k=0){
    segment(a,b).box(0,y,0,Math.hypot(b[0]-a[0],b[1]-a[1]),h,w,col,k);
  }
  // A small surface in the normal campus view can fill the screen through
  // a long lens. Layer 5 is its walking mesh. Layer 6 is built once on demand.
  const inspections=[];
  function inspection(make){
    const previous=lod;
    lod=5;make(false);lod=previous;
    inspections.push(make);
  }
  function refine(){
    if(!inspections.length)return;
    const previous=lod;
    lod=6;
    for(const make of inspections)make(true);
    inspections.length=0;lod=previous;
    flush();
  }
  function flush(){
    let faces=0,vertices=0;
    for(const [name,q] of batches){
      if(!q.idx.length)continue;
      const g=new T.BufferGeometry(),ib=new T.InterleavedBuffer(q.v.compact(),12);
      for(const [key,num,off] of [['position',3,0],['normal',3,3],['uv',2,6],['pigment',3,8],['surface',1,11]]){
        g.setAttribute(key,new T.InterleavedBufferAttribute(ib,num,off));
      }
      g.setIndex(q.idx);faces+=q.idx.length/3;vertices+=q.v.length/12;g.computeBoundingSphere();
      const mesh=new T.Mesh(g,materials[q.m]);mesh.name=name;mesh.matrixAutoUpdate=false;
      mesh.updateMatrix();mesh.renderOrder=q.m==='water'?3:q.m==='leaves'?2:0;
      cells.push({mesh,l:q.l,a:q.a,b:q.b,r:q.sz*.71,m:q.m});scene.add(mesh);
      q.v=null;q.idx=null;
    }
    batches.clear();cache.clear();
    return {cells,faces,vertices};
  }
  return {quad,tri,wall,rim,floor,point,tube,surface,frame,segment,beam,layer,flush,inspection,refine,shade,rgb,length};
}
