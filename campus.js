/* East and south in a local metric plane rotated to the main axis of the campus. */
'use strict';
const EC = (() => {
  const C = (id,name,aka,icon,type,xyz,view,foot,desc,url) => ({id,name,aka,icon,type,xyz,view,foot,desc,url});
  // view = focus x,z,y / distance / azimuth / elevation, foot = x,z / look-at x,z
  const places = [
    C('home','校园全景','普陀校区','map','sky',null,[7,-52,5,695,9,49],[1,0,0,-100],
      '沿华夏路向西，穿过赤水桥与丽虹桥，走到理科三馆。','https://geo.ecnu.edu.cn/2c/a6/c43032a601254/page.htm'),
    C('gate','东大门','中山北路 3663 号','gate','hall',[370,15,0],[370,0,6.9,43,108,16],[397,-6,370,0],
      '抬头看，暖白色门楣上是金色校名。拱门高耸，两侧门柱相距 12 米。沿华夏路向西走，就进了校园。','https://www.ecnu.edu.cn/info/1094/54917.htm'),
    C('qunxian','群贤堂','文史楼 · 爱之坪','columns','hall',[287,13,-116],[287,-115,5.8,79,11,17],[288,-68,288,-111],
      '走过爱之坪，四根白色立柱托起门廊。1930 年落成的群贤堂，师生们也叫它文史楼。','https://www.ecnu.edu.cn/info/1095/58394.htm'),
    C('siqun','思群堂','大礼堂','hall','hall',[219,11,-76],[225,-76,4,56,69,17],[265,-72.18,241.5,-76.55],
      '红砖山墙下，四根白柱立在门前。1951 年 10 月 16 日，华东师大在这里举行成立暨开学典礼。','https://www.ecnu.edu.cn/info/1426/70396.htm'),
    C('river','丽娃河','丽虹桥 · 夏雨路','wave','river',[0,3,-33],[0,-57,1,152,12,27],[0.3,-2.63,-4,-126],
      '站在丽虹桥上向北望，水杉沿着两岸延伸。顺着河西的夏雨路走，可以一直逛到共青场。','https://ieeic.ecnu.edu.cn/e1/48/c4179a516424/page.htm'),
    C('library','图书馆','逸夫楼','book','hall',[84,37,-150],[79,-136,12,118,-9,22],[85,-83,86,-135],
      '逸夫楼于 1989 年落成。白色门廊朝向开阔的广场，往西走几步就是丽娃河畔。','https://www.ecnu.edu.cn/info/1095/8210.htm'),
    C('field','共青场','河西运动场','ball','sport',[-101,3,-207],[-101,-207,1,213,43,41],[-71,-148,-105,-211],
      '沿河西一路向北，树梢间露出环绕绿茵场的跑道。顺着看台往北走，还能找到篮球场。','https://jjc.ecnu.edu.cn/e0/d4/c46160a712916/page.htm'),
    C('science','理科三馆','华夏路西端','museum','hall',[-217,18,-4],[-218,-4,7,123,104,25],[-135,2.05,-179,-3.64],
      '华夏路的西端，灰瓦屋顶层层错落。建于 1954 年的三座馆从空中看，连成了一个「工」字。','https://www.ecnu.edu.cn/info/1095/1633.htm'),
    C('monument','毛泽东像','理科三馆前广场','statue','hall',[-157.8,12.26,-2.64],[-157.8,-2.64,5.92,32,104,10],[-139.53,-1.93,-157.8,-2.64],
      '塑像立在三馆前的广场上，面向华夏路。1967 年落成，像身高 7.1 米，连同基座总高 12.26 米。','https://www.ecnu.edu.cn/info/1095/1633.htm'),
    C('island','夏雨岛','丽娃河北段','tree','garden',[-35,7,-322],[-38,-327,2,109,15,42],[-55.19,-339.2,-47.64,-339.72],
      '走过月洞门，沿小径抵达水边的长廊。夏雨诗社的学子们曾在这里写诗、读诗。','https://foundation.ecnu.edu.cn/1f/dd/c30552a335837/page.htm'),
    C('office','办公楼','老校舍','brick','hall',[87,12,-43],[87,-47,4,89,7,28],[87,-14,87,-43],
      '三栋红砖灰瓦的楼房围出一方小院。早在 1934 年，东西两栋楼就迎来了第一批学生。','https://jjc.ecnu.edu.cn/5f/2e/c19424a220974/page.htm'),
    C('chishui','赤水桥','赤水河 · 荷塘','bridge','river',[177,2,1.4],[180,9,1,97,156,32],[177,1.4,199,28],
      '从东门往西，先遇见的这座小桥叫赤水桥。桥名纪念大夏大学在战时迁往贵州赤水的历史。','https://www.shobserver.cn/wx/detail.do?id=84227')
  ];
  const find = id => places.find(p=>p.id===id);
  const course = ['gate','qunxian','siqun','chishui','office','library','river','island','field','monument','science'];
  const {roads,outline,bridges,angle}=SURVEY;
  let seed=313688;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)], clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function insidePoly(x,z,poly) {
    let c=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++) {
      const a=poly[i],b=poly[j];
      if ((a[1]>z)!=(b[1]>z) && x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) c=!c;
    }
    return c;
  }
  function distance(x,z,a,b,interpolate=false){
    const dx=b[0]-a[0],dz=b[1]-a[1],u=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
    return Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u)-(interpolate?a[2]+u*(b[2]-a[2]):0);
  }
  function nearest(x,z,line,radii=false){
    let d=Infinity;
    for(let i=1;i<line.length;i++) d=Math.min(d,distance(x,z,line[i-1],line[i],radii));
    return d;
  }
  const inside=(x,z)=>insidePoly(x,z,outline)||insidePoly(x,z,SURVEY.entry);
  const wet=(x,z)=>SURVEY.layers.banks.some(([p,...holes])=>insidePoly(x,z,p)&&!holes.some(h=>insidePoly(x,z,h)));
  function deck(x,z,margin=.32){
    for(const [id,x1,z1,x2,z2,width,rise] of bridges) {
      const dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz),u=((x-x1)*dx+(z-z1)*dz)/l;
      if(u<-.85||u>l+.85||Math.abs((x-x1)*dz-(z-z1)*dx)>(width/2-margin)*l)continue;
      return .1+rise*Math.max(0,1-(2*u/l-1)**2);
    }
    return 0;
  }
  const floorY=(x,z)=>deck(x,z,-.08)||.06;
  // Measured chainage along the public road centre lines. Round the corners
  // with short quadratic arcs and sample by distance, independently of FPS.
  function avenue(){
    const line=[
      [397,-6,'东大门'],[379,-2],[369,-.05],[363,.06],[333.26,.29],
      [255.87,.87,'华夏路'],[194.32,1.34],[186.15,1.4],[176.85,1.47,'赤水桥'],
      [167.56,1.54],[140.59,1.75],[127.73,1.8],[106.84,2.07],[106.8,7.3],
      [100,13.8],[86,13.78,'办公楼前'],[68.7,14.2],[65.5,7.6],[65.43,1.59],
      [51.41,1.44],[19.88,1.21],[17.7,1.18],[0,0,'丽虹桥'],[-18.75,-1.25],
      [-25.41,-1.5],[-43.24,-2.69],[-59.46,16.66],[-102,16.12,'三馆前草坪'],
      [-142.62,15.61],[-142.55,5.4],[-142.52,-2.14,'毛泽东像']
    ];
    const points=[],stops=[];
    let total=0;
    const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
    function append(x,z,name){
      const p=[x,z];
      if(points.length)total+=dist(points.at(-1),p);
      points.push([x,z,total]);
      if(name)stops.push({distance:total,name});
    }
    for(let i=0;i<line.length;i++){
      const p=line[i];
      if(!i||i===line.length-1){append(...p);continue}
      const a=line[i-1],b=line[i+1],r=Math.min(5.6,.43*dist(p,a),.43*dist(p,b));
      const side=q=>[p[0]+(q[0]-p[0])*r/dist(p,q),p[1]+(q[1]-p[1])*r/dist(p,q)];
      const start=side(a),end=side(b);
      for(let j=0;j<=16;j++){
        const t=j/16,u=1-t;
        const at=k=>u*u*start[k]+2*t*u*p[k]+t*t*end[k];
        append(at(0),at(1),j===8?p[2]:'');
      }
    }
    function location(m){
      let i=1,k=points.length-1;
      while(i<k){
        const j=(i+k)>>1;
        if(points[j][2]<m)i=j+1;else k=j;
      }
      const a=points[i-1],b=points[i],t=clamp((m-a[2])/(b[2]-a[2]),0,1);
      return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
    }
    function pose(m){
      const [x,z]=location(m),[x1,z1]=location(m-2.1),[x2,z2]=location(m+5.9);
      const late=clamp((m-total+10)/10,0,1),w=late*late*(3-2*late);
      const aim=Math.atan2(x1-x2,z1-z2);
      const target=Math.atan2(x+157.8,z+2.64);
      const angle=aim+w*Math.atan2(Math.sin(target-aim),Math.cos(target-aim));
      const early=clamp((m-13)/20,0,1);
      const pitch=-.226+.247*early*early*(3-2*early)-.304*w;
      return {x,z,angle,pitch};
    }
    return {points,stops,total,pose};
  }
  function collider(){
    const regions=new Map(),size=20;
    function key(x,z){return Math.floor(x/size)*4096+Math.floor(z/size)}
    function add(p,extra=.26){
      const a=p.map(point=>point[0]),b=p.map(point=>point[1]);
      const x0=Math.min(...a)-extra,x1=Math.max(...a)+extra,z0=Math.min(...b)-extra,z1=Math.max(...b)+extra;
      const item={p,x0,x1,z0,z1,extra};
      for(let x=x0;x<=x1+size;x+=size)for(let z=z0;z<=z1+size;z+=size){
        const k=key(x,z);if(!regions.has(k))regions.set(k,[]);regions.get(k).push(item);
      }
    }
    for(const [id,p,h,b] of SURVEY.buildings)if(b<1.98&&h>.66)add(p);
    for(const [id,p] of SURVEY.footprints)if([113655498,375944085,114518346,375346947].includes(id))add(p);
    for(const sign of [-1,1]){
      add([[364.55,sign*6],[376,sign*6],[376,sign*11.05],[364.55,sign*11.05]]);
      add([[367.15,sign*11],[374,sign*11],[374,sign*14.1],[367.15,sign*14.1]]);
    }
    for(const [a,b] of [[-2.916,-.93],[.93,5.42]])add([[a,-.146],[b,-.146],[b,.146],[a,.146]].map(([u,v])=>[-47.64+.061*u-v*.998,-339.72+.998*u+.061*v]),.13);
    for(const [x,z,h] of [...SURVEY.trees,...SURVEY.infill])add([[x,z]],.15+Math.min(.31,h*.017));
    function clear(x,z){
      if(!inside(x,z)||wet(x,z)&&!deck(x,z))return false;
      for(const {p,x0,x1,z0,z1,extra} of regions.get(key(x,z))||[]){
        if(x<x0||x>x1||z<z0||z>z1)continue;
        if(p.length===1){if(Math.hypot(p[0][0]-x,p[0][1]-z)<extra)return false}
        else if(insidePoly(x,z,p)||nearest(x,z,p)<extra||distance(x,z,p[0],p[p.length-1])<extra)return false;
      }
      return true;
    }
    function safe(x,z){
      if(clear(x,z))return [x,z];
      for(let r=.55;r<120;r+=.86){
        const n=Math.max(14,Math.ceil(4*r));
        for(let i=0;i<n;i++){
          const X=x+r*Math.cos(Math.PI*2*i/n),Z=z+r*Math.sin(Math.PI*2*i/n);
          if(clear(X,Z))return [X,Z];
        }
      }
      return [1,0];
    }
    return {add,clear,safe};
  }
  return {places,find,course,avenuePath:avenue(),outline,roads,bridges,rand,pick,clamp,inside,insidePoly,nearest,deck,floorY,wet,collider,angle};
})();
