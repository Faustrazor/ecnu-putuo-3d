'use strict';
function campusMap(world,go,closeMap){
  const {outline,places,roads,bridges}=EC;
  const $=id=>document.getElementById(id);
  const mini=$('mini'),plan=$('plan'),view=$('atlasView'),base=document.createElement('canvas');
  const size=2400;
  base.width=base.height=size;
  const g=base.getContext('2d');
  const W=1460,px=size/W;
  g.scale(px,px);g.translate(W/2,W/2);
  g.fillStyle='#ebebe2';g.fillRect(-W/2,-W/2,W,W);
  const stroke=(a,w,c)=>{
    g.lineJoin=g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.beginPath();a.forEach(([x,z])=>g.lineTo(x,z));g.stroke();
  };
  const poly=(p,c)=>{g.beginPath();for(let q of p)g.lineTo(...q);g.closePath();g.fillStyle=c;g.fill()};
  for(const [w,p]of SURVEY.outer)stroke(p,w,'#f8f5ec');
  for(const [,p]of SURVEY.context)poly(p,'#d2d1c3');
  poly(outline,'#d4dfc8');stroke(outline,1.8,'#9ca78f');
  for(const [p]of SURVEY.layers.grass)poly(p,'#b6cda4');
  for(const [p,...holes]of SURVEY.layers.banks){
    poly(p,'#89b6c7');for(const q of holes)poly(q,'#adc397');
  }
  for(const [w,p,foot]of roads)stroke(p,w+1,foot?'#f4ecdb':'#fffef7');
  for(const [id,k,[x,z,w,d,a]]of SURVEY.pitches){
    if(k!=='soccer')continue;
    g.save();g.translate(x,z);g.rotate(a*Math.PI/180);
    g.fillStyle='#cb9481';g.beginPath();g.roundRect(-88.4,-44.1,176.8,88.2,44);g.fill();
    g.fillStyle='#9dbc84';g.beginPath();g.roundRect(-79,-36.4,158,72.8,36);g.fill();
    g.strokeStyle='#f7f6f1';g.lineWidth=1.6;g.strokeRect(-w/2,-d/2,w,d);g.restore();
  }
  for(const [,p]of SURVEY.footprints){poly(p,'#c5b9aa');stroke(p,1.1,'#a39687')}
  for(const [,p,h,b,,k,hh,color]of SURVEY.buildings)if(h>2)poly(p,k?'#ac9889':color==='cdaa9d'?'#bf9381':'#b9aea3');
  for(const [x,z,h]of [...SURVEY.trees,...SURVEY.infill]){
    g.fillStyle='#74996087';g.beginPath();g.arc(x,z,.27*h,0,Math.PI*2);g.fill();
  }
  const frame=[-554,-578,1072,1125.6];
  const atlasButtons={};
  const callout={gate:[.88,.493],qunxian:[.831,.279],siqun:[.717,.383],river:[.389,.442],library:[.55,.309],field:[.246,.305],science:[.168,.491],monument:[.235,.628],island:[.454,.142],office:[.475,.603],chishui:[.687,.58]};

  for(const p of places.slice(1)){
    const b=document.createElement('button');
    b.innerHTML=icon(p.icon)+p.name;
    b.style.left=callout[p.id][0]*100+'%';b.style.top=callout[p.id][1]*100+'%';
    b.onclick=()=>{closeMap();go(p.id)};
    view.append(b);atlasButtons[p.id]=b;
  }
  const mapPos=(x,z)=>[(x+W/2)*px,(z+W/2)*px];
  plan.onclick=e=>{
    const r=plan.getBoundingClientRect();closeMap();
    go(null,frame[0]+(e.clientX-r.left)/r.width*frame[2],frame[1]+(e.clientY-r.top)/r.height*frame[3]);
  };
  let last='';
  function draw(out,F,x,z,yaw,inAtlas=false){
    const c=out.getContext('2d'),[u,v]=mapPos(F[0],F[1]),k=out.width/F[2];
    c.fillStyle='#e6e8da';c.fillRect(0,0,out.width,out.height);
    c.drawImage(base,u,v,F[2]*px,F[3]*px,0,0,out.width,out.height);
    if(document.body.dataset.trail==='true'){
      c.beginPath();c.lineJoin=c.lineCap='round';
      for(const p of EC.avenuePath.points)c.lineTo((p[0]-F[0])*k,(p[1]-F[1])*k);
      c.lineWidth=8;c.strokeStyle='#fffaf0dc';c.stroke();
      c.lineWidth=4.6;c.strokeStyle='#ad3940';c.stroke();
    }
    const sx=(x-F[0])*k,sy=(z-F[1])*k;
    if(!inAtlas)for(const p of places.slice(1)){
      const a=(p.xyz[0]-F[0])*k,b=(p.xyz[2]-F[1])*k;
      if(Math.hypot(a-sx,b-sy)<16)continue;
      c.beginPath();c.arc(a,b,5.7,0,Math.PI*2);c.fillStyle='#fffefa';c.fill();
      c.beginPath();c.arc(a,b,3.8,0,Math.PI*2);c.fillStyle='#566f67';c.fill();
    }
    if(inAtlas)for(const p of places.slice(1)){
      const a=(p.xyz[0]-F[0])*k,b=(p.xyz[2]-F[1])*k;
      const [ox,oy]=callout[p.id];
      c.lineCap='round';c.beginPath();c.moveTo(ox*out.width,oy*out.height);c.lineTo(a,b);
      c.lineWidth=7;c.strokeStyle='#fffff6cc';c.stroke();
      c.lineWidth=3;c.strokeStyle='#57756c';c.stroke();
      c.beginPath();c.arc(a,b,7,0,Math.PI*2);c.fillStyle='#405e54';c.fill();c.lineWidth=3;c.strokeStyle='white';c.stroke();
    }
    c.save();c.translate(sx,sy);c.rotate(-yaw);
    let r=inAtlas?25:16;
    const grad=c.createRadialGradient(0,0,0,0,0,r*4);grad.addColorStop(0,'#c93141a6');grad.addColorStop(1,'#c0414122');
    c.beginPath();c.moveTo(0,0);c.arc(0,0,r*4,-2.19,-.95);c.closePath();c.fillStyle=grad;c.fill();
    c.lineJoin='round';c.strokeStyle='#fff';c.lineWidth=4;c.fillStyle='#ba2734';c.beginPath();
    c.moveTo(0,-r*1.17);c.lineTo(r*.81,r*.76);c.lineTo(0,r*.47);c.lineTo(-r*.81,r*.76);c.closePath();c.stroke();c.fill();c.restore();
    const len=100*k;
    c.save();c.lineWidth=inAtlas?4:3;c.fillStyle=c.strokeStyle='#35463f';
    c.translate(inAtlas?52:17,out.height-(inAtlas?46:16));c.beginPath();c.moveTo(0,-8);c.lineTo(0,0);c.lineTo(len,0);c.lineTo(len,-8);c.stroke();
    c.font='bold '+(inAtlas?22:17)+'px sans-serif';c.fillText('100 m',1,-12);c.restore();
    if(inAtlas){c.save();c.translate(86,74);c.rotate(EC.angle*Math.PI/180);c.fillStyle='#415d54';c.font='bold 28px sans-serif';c.textAlign='center';c.fillText('N',0,0);c.beginPath();c.moveTo(0,7);c.lineTo(14,47);c.lineTo(0,38);c.lineTo(-14,47);c.fill();c.restore()}
  }
  function update(x,z,yaw,selected){
    const key=[Math.round(x),Math.round(z),Math.round(yaw*70),selected,document.body.dataset.trail,$('atlas').open].join('|');
    if(last===key)return;last=key;
    const f=document.body.dataset.mode==='walk'?278:705;
    const w=EC.clamp(x*.85,-720+f/2,720-f/2),h=EC.clamp(z*.89,-720+f*.39,720-f*.39);
    const cx=f<300?x:w,cz=f<300?z:h;
    draw(mini,[cx-f/2,cz-f*.39,f,f*.78],x,z,yaw);
    if($('atlas').open){
      draw(plan,frame,x,z,yaw,true);
      for(let id in atlasButtons)atlasButtons[id].classList.toggle('active',id===selected);
    }
  }
  update.base=base;
  return update;
}
