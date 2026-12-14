'use strict';
function campusMap(world,go,closeMap){
  const {outline,places,roads,river,canal,bridges}=EC;
  const $=id=>document.getElementById(id);
  const mini=$('mini'),plan=$('plan'),view=$('atlasView'),base=document.createElement('canvas');
  const size=1450;
  base.width=base.height=size;
  const g=base.getContext('2d');
  const W=940,px=size/W,origin=[0,0];
  g.scale(px,px);g.translate(W/2,W/2);
  g.fillStyle='#e4e6d7';g.fillRect(-W/2,-W/2,W,W);
  const stroke=(a,w,c)=>{
    g.lineJoin=g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.beginPath();a.forEach(([x,z])=>g.lineTo(x,z));g.stroke();
  };
  for(let i=-500;i<500;i+=49){
    stroke([[i,-500],[i+33,500]],4,'#faf8ed');stroke([[-500,i],[500,i-33]],4,'#fbf9ee')
  }
  stroke([...outline,outline[0]],2,'#b9c6a2');
  g.fillStyle='#bad899';g.fill();
  for(const [w,a] of roads)stroke(a,w+3,'#fff7df');
  function colorRect(x,z,w,d,c,r=0,a=0){
    g.save();g.translate(x,z);g.rotate(-a);g.fillStyle=c;g.beginPath();g.roundRect(-w/2,-d/2,w,d,r);g.fill();g.restore()
  }
  for(const l of [canal,river]){
    for(let i=1;i<l.length;i++){
      const p=l[i-1],q=l[i];
      for(let j=0;j<=40;j++){
        const t=j/40;g.fillStyle='#6bc4cf';g.beginPath();g.arc(p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),p[2]+t*(q[2]-p[2]),0,Math.PI*2);g.fill();
      }
    }
  }
  colorRect(-25,-254,15,34,'#9abd6c',9);
  for(const [x,z,w,d] of bridges)colorRect(x,z,w,d,'#fffaed');
  for(const [x,z,w,d] of [[-85,-154,79,146],[-260,260,62,112]]){
    colorRect(x,z,w,d,'#d99475',48);colorRect(x,z,w-15,d-15,'#8fbe77',48);
    g.strokeStyle='#fff';g.strokeRect(x-w*.28,z-d*.28,w*.56,d*.56)
  }
  colorRect(126,-192,30,46,'#67bace',2);colorRect(229,-36,60,47,'#8dc16a',3);
  for(const {x,z,w,d,ang} of world.footprints){
    colorRect(x+1,z+2,w+1,d+1,'#899778',1,ang);colorRect(x,z,w,d,'#f9f2de',1,ang);
    colorRect(x,z,w*.86,d*.72,'#dcaf89',.6,ang);
  }

  const frame=[-367,-382,756,794];
  const atlasButtons={};
  const callout={gate:[.878,.495],qunxian:[.836,.267],siqun:[.735,.388],river:[.402,.442],library:[.575,.287],field:[.298,.302],science:[.192,.52],island:[.452,.123],office:[.437,.607],chishui:[.669,.582]};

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
    if(inAtlas){c.save();c.translate(86,74);c.rotate(Math.PI/12);c.fillStyle='#415d54';c.font='bold 28px sans-serif';c.textAlign='center';c.fillText('N',0,0);c.beginPath();c.moveTo(0,7);c.lineTo(14,47);c.lineTo(0,38);c.lineTo(-14,47);c.fill();c.restore()}
  }
  function update(x,z,yaw,selected){
    const key=[Math.round(x),Math.round(z),Math.round(yaw*70),selected,$('atlas').open].join('|');
    if(last===key)return;last=key;
    const f=document.body.dataset.mode==='walk'?253:600;
    const w=EC.clamp(x*.58,-450+f/2,450-f/2),h=EC.clamp(z*.78,-450+f*.39,450-f*.39);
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
