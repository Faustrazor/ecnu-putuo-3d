'use strict';
// Branch skeletons in local units shared by the near meshes and the distant canopy atlas.
// The vertical range is normalized to [0, 1] before placement at each mapped height.
function treeSkeleton(key) {
  let seed=29107+key*75864;
  const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*r();
  const tau=2*Math.PI,limbs=[],crowns=[];
  const conifer=key===4||key===5,willow=key===6;
  function split(a,b,w,t){limbs.push([a,b,w,t])}
  function move(a,l,y,theta){return [a[0]+Math.cos(theta)*l,y,a[2]+Math.sin(theta)*l]}
  if(conifer){
    const s=key===4?.117:.145;
    const ax=[range(-.024,.024),.98,range(-.024,.024)];
    split([0,0,0],ax,.016,.0016);
    for(let i=0;i<46;i++){
      const u=i/45,y=.138+.806*u;
      const p=[ax[0]*y,y,ax[2]*y];
      const a=i*2.399+range(-.25,.25),k=s*Math.pow(1.045-u,.6);
      const q=move(p,k*range(.25,.79),y+range(.006,.061),a);
      split(p,q,.0041*(1.08-u),.0009);
      crowns.push([q,k*range(1.4,2.12),k*1.53+.037,5]);
    }
  }else{
    const mid=range(.208,.341),tilt=[range(-.033,.033),mid,range(-.05,.05)];
    const joint=move([0,0,0],range(.001,.021),mid*.61,range(0,tau));
    const width=range(.017,.023);
    split([0,-.01,0],joint,width*1.26,width);split(joint,tilt,width,width*.91);
    const spread=[.403,.448,.312,.461,.2,.2,.31][key];
    for(let i=0;i<5;i++){
      const u=i*2.399+range(-.2,.2),ds=range(.23,.44)*spread;
      const off=move(tilt,ds,mid+range(.111,.21),u);
      split(tilt,off,width*range(.49,.71),.0067);
      for(let j=0;j<3;j++){
        const v=u+(j-1)*range(.57,.89),extent=range(.21,.54)*spread;
        const q=move(off,extent,range(.49,.68),v);
        split(off,q,.00675,.0032);
        const cx=Math.hypot(q[0],q[2]);
        const high=willow?.73:.917-.268*(cx/spread)**1.57;
        for(let k=0;k<2;k++){
          const theta=v+range(-1.07,1.12)+(k?2.2:0);
          const y=Math.max(q[1]+.016,high+range(-.111,.049));
          const p=move(q,spread*range(.138,.365),y,theta);
          split(q,p,.0037,.00102);
          const len=range(.171,.401);
          if(willow)crowns.push([[p[0],p[1]-.118,p[2]],len*.84,len*1.39,6]);
          crowns.push([p,len,len*range(.74,1.1),Math.floor(4*r())]);
        }
        if(j===1)crowns.push([q,.274,.287,Math.floor(4*r())]);
      }
    }
    const a=move(tilt,range(.016,.085),.67,range(0,tau));
    split(tilt,a,.009,.0041);
    for(let i=0;i<7;i++){
      const q=move(a,range(.007,.17),range(.737,.873),2.399*i);
      split(a,q,.004,.0014);
      crowns.push([q,range(.227,.34),range(.244,.29),i%4]);
    }
  }
  const ymax=Math.max(...crowns.map(([p,w,h])=>p[1]+h/2));
  for(const p of new Set([...limbs.flatMap(x=>[x[0],x[1]]),...crowns.map(c=>c[0])]))p[1]/=ymax;
  for(const c of crowns)c[2]/=ymax;
  return {limbs,crowns};
}
