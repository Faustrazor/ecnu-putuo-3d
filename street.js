'use strict';
// Scale references on the pedestrian routes. Parking bays and the analogue
// clock use mapped locations. The parked vehicles are illustrative.
function streetscape(g,collision){
  const {frame,layer,tube,quad,surface,shade}=g;
  const pi=Math.PI,{sin,cos}=Math;
  function occupy(f,w,d,pad=.08){
    const poly=[[-w,-d],[-w,d],[w,d],[w,-d]].map(([u,v])=>f.X(u*.5,v*.5));
    collision.add(poly,pad);
  }
  // Ground-supported clock on the east end of the planted traffic island.
  const clock=frame(100.56,1.63,pi/2-.016);
  clock.box(0,.134,0,1.04,.227,1.024,'9e998f',12);
  clock.box(0,1.208,0,.604,2.087,.564,'7d807d',6);
  clock.box(0,2.261,0,.726,.125,.653,'8e8981',6);
  occupy(clock,.91,.91);
  layer(1);
  for(const sign of [-1,1]){
    const q=frame(clock.x,clock.z,clock.a+(sign>0?0:pi));
    tube(q.P(0,2.807,0),q.P(0,2.807,.18),.629,.632,'343936',20,44,true);
    tube(q.P(0,2.807,.182),q.P(0,2.807,.195),.559,.559,'eee9d8',0,44,true);
    function bar(a,r1,r2,w,z,c){
      tube(q.P(sin(a)*r1,2.807+cos(a)*r1,z),q.P(sin(a)*r2,2.807+cos(a)*r2,z),w,w,c,0,5);
    }
    for(let i=0;i<60;i++)bar(i*pi/30,i%5?.456:.401,.489,i%5?.008:.019,.209,'24211f');
    bar(-pi*.32,-.061,.294,.026,.238,'1a2020');
    bar(pi*.33,-.042,.414,.018,.247,'171d1d');
  }
  // Parked city bicycles. Build stationary forks, cranksets, spokes, racks
  // and baskets, retaining clearance through the centre of each footway.
  function bicycle(x,z,a,tint){
    const f=frame(x,z,a,.056),p=f.P;
    const metal='444849',steel='a6a49a',rubber='232726';
    const rod=(a,b,r,c=metal)=>tube(p(...a),p(...b),r,r,c,0,5);
    occupy(f,1.68,.41);
    for(const u of [-.512,.512]){
      surface(24,5,(i,j)=>{
        const b=i*2*pi,c=j*2*pi,r=.311+.024*cos(c);
        return p(u+sin(b)*r,.342+cos(b)*r,.024*sin(c));
      },rubber);
      for(let k=0;k<16;k++){
        const b=k*2*pi/16;
        rod([u,.342,0],[u+.298*sin(b),.342+.298*cos(b),0],.0036,steel);
      }
      rod([u,.342,-.066],[u,.342,.066],.036,steel);
    }
    const crank=[-.072,.319,0],head=[.354,.789,0],seat=[-.188,.741,0],front=[.512,.342,0],back=[-.512,.342,0];
    rod(back,crank,.019,tint);rod(back,seat,.017,tint);rod(seat,crank,.03,tint);
    rod(crank,[.298,.592,0],.032,tint);rod([.298,.592,0],head,.03,tint);
    rod([-.152,.566,0],head,.019,tint);rod([-.152,.566,0],[.245,.557,0],.013,tint);
    rod(seat,[-.22,.934,0],.022,metal);
    f.box(-.225,.945,0,.234,.051,.166,'252529');
    for(let s of [-1,1]){
      rod([front[0],front[1],s*.044],[.372,.746,s*.029],.017,tint);
      rod([.336,1.035,0],[.242,1.063,s*.268],.014,steel);
      rod([.276,1.053,s*.153],[.236,1.061,s*.294],.024,rubber);
      rod([crank[0],crank[1],s*.072],[crank[0]-.106*s,crank[1]-.117*s,s*.081],.014,metal);
      f.box(crank[0]-.106*s,crank[1]-.117*s,s*.14,.065,.023,.112,rubber);
      rod([-.59,.711,s*.083],[-.51,.353,s*.053],.009,metal);
      rod([.51,.343,s*.055],[.554,.75,s*.118],.008,metal);
      for(let k=0;k<3;k++)rod([.414,.71+k*.101,s*.127],[.699,.71+k*.101,s*.127],.008,metal);
      for(let i=0;i<5;i++)rod([.422+i*.067,.711,s*.127],[.422+i*.067,.915,s*.127],.006,metal);
    }
    f.box(.558,.706,0,.274,.025,.253,metal);f.box(-.48,.713,0,.326,.029,.174,metal);
    for(let k=0;k<3;k++)rod([.698,.71+k*.101,-.128],[.698,.71+k*.101,.128],.008,metal);
    rod([.36,.752,0],[.335,1.046,0],.022,metal);
    rod([-.14,.307,0],[-.198,.01,.137],.016,metal);
  }
  layer(2);
  const bikes=['be862e','468698','85898a','416f83','be9136','3d4545'];
  for(const [x,z,n,a] of [[316.4,10.62,5,1.26],[277.9,10.05,4,1.38],[224.5,9,3,1.43],[248.32,-90.44,4,3.39],[62.6,-97,4,1.37],[302.5,-97.24,4,1.31]]){
    for(let j=0;j<n;j++){
      const k=j*(j===n-1?.943:.813);
      bicycle(x+k*sin(a),z+cos(a)*k,a+.136*sin(x+j*7.84),bikes[(j+Math.floor(x))%bikes.length]);
    }
  }
  layer(1);
  function saloon(x,z,a,paint){
    const f=frame(x,z,a,.064),P=f.P;
    const dark='2e302e',rubber='202224',bright='b1afa6';
    const norm=(v,k)=>Math.sign(v)*Math.abs(v)**k;
    const window='425057';
    function panel(points,c,k=0){quad(...points.map(p=>P(...p)),c,k)}
    function trim(a,b,r,col=dark,k=0){tube(P(...a),P(...b),r,r,col,k,5)}
    function section(data,u){
      const j=Math.min(data.length-2,Math.floor(u*(data.length-1))),t=u*(data.length-1)-j;
      return data[j].map((v,k)=>v+t*(data[j+1][k]-v));
    }
    // Front points to +x. Lower painted shell and sloping glasshouse.
    surface(18,11,(v,u)=>{
      const [x,w,top,base]=section([[-2.22,.014,.672,.428],[-2.212,.689,.836,.305],[-2.13,.835,.901,.25],
        [-1.87,.887,.932,.218],[-1.62,.91,.968,.239],[-1.1,.909,.967,.187],[-.1,.902,.914,.171],
        [1.021,.903,.852,.18],[1.43,.914,.841,.236],[1.947,.841,.756,.227],[2.19,.695,.634,.277],[2.2,.034,.537,.326]],u);
      const t=v*2*pi;
      return P(x,(top+base)*.5+(top-base)*.5*norm(cos(t),.324),w*norm(sin(t),.3));
    },paint,28);
    const windshield=[[1.049,.868,.809],[1.049,.868,-.809],[.267,1.439,-.643],[.267,1.439,.643]];
    const rear=[[-1.72,.968,-.794],[-1.72,.968,.794],[-.976,1.413,.632],[-.976,1.413,-.632]];
    panel(windshield,window,29);
    panel(rear,window,29);
    // The roof ends at the glazing. Do not place an opaque shell behind
    // an almost coplanar windshield, especially when viewed from the lot.
    surface(10,9,(u,v)=>{
      const x=1.99*(u-.5),t=Math.sin(v*pi);
      return P(-.976+1.243*v,1.413+.026*v+.048*t+.026*(1.-x*x),x*(.636+.007*v+.029*t));
    },paint,28,false);
    for(const points of [windshield,rear]){
      for(let i=0;i<4;i++)trim(points[i],points[(i+1)%4],i%2?.045:.026,paint,28);
      const [p1,p2]=points;
      trim([p1[0],p1[1]-.024,p1[2]],[p2[0],p2[1]-.024,p2[2]],.028,dark);
    }
    for(const s of [-1,1]){
      const wheel=(u,z1,z2,r,c,n=17)=>tube(P(u,.326,z1*s),P(u,.326,z2*s),r,r,c,0,n,true);
      for(const u of [-1.366,1.367]){
        wheel(u,.794,.943,.348,'262725',22);
        wheel(u,.945,.95,.301,rubber);
        wheel(u,.95,.958,.219,'6b6b66');
        wheel(u,.958,.967,.188,'303238');
        wheel(u,.97,.98,.075,bright,12);
        for(let i=0;i<6;i++){
          const a=2*pi*i/6;
          trim([u,.326,.969*s],[u+.209*sin(a),.326+.209*cos(a),.969*s],.023,bright,20);
        }
      }
      const side=(x,y,d)=>[x,y,d*s];
      const A=side(-1.72,.968,.794),B=side(-.976,1.413,.632),C=side(.267,1.439,.643),D=side(1.049,.868,.809);
      const E=side(-.415,.916,.835),F=side(-.392,1.44,.661);
      panel([A,B,F,E],window,29);panel([E,F,C,D],window,29);
      trim(A,E,.043,paint,28);trim(E,D,.046,paint,28);
      trim(B,F,.047,paint,28);trim(F,C,.043,paint,28);
      trim(E,F,.052,'242929');
      trim(A,B,.065,paint,28);trim(C,D,.046,paint,28);
      trim(side(-1.415,.983,.817),side(-1.142,1.32,.703),.026,dark);
      trim(side(-1.663,.988,.814),side(.977,.893,.821),.014,bright,20);
      trim(side(-.36,.954,.897),side(-.36,.236,.911),.007,dark);
      for(const u of [-1.04,.128])f.box(u,.811,s*.909,.171,.042,.039,bright,20);
      f.box(.684,1.029,s*.905,.18,.127,.218,paint,28);
      f.box(1.98,.63,s*.783,.369,.093,.088,'d7dbd7',20);
      f.box(-2.139,.76,s*.718,.107,.105,.224,'ad3d35');
      f.box(0,.217,s*.897,2.007,.065,.046,dark);
    }
    f.box(2.2,.433,0,.066,.241,.918,dark);
    for(const s of [-1,1]){
      f.box(s*2.236,.49,0,.034,.133,.421,'31538a');
      f.box(2.147,.626,s*.536,.104,.104,.361,'d9dfdc',20);
      f.box(-2.212,.698,s*.553,.041,.113,.327,'ad292a');
    }
    f.flat(0,0,.012,4.07,1.729,'59564e',3);
    occupy(f,4.41,1.887,.16);
  }
  const paints=['e8e7df','454749','767f84','dcdcd8','4b5b72','b9b8b2'];
  const areas=[
    [81.91,-96.932,.028,8,[0,1,6,7]],
    [71.948,30.466,-pi/2,7,[0,2,4]],
    [340.7,-64,-pi/2+.031,17,[0,1,2,5,6,8,10,11,12,15]],
    [354,-66,-pi/2+.034,18,[2,5,8,9,14,15]],
    [19.949,-83.66,-pi/2+.012,4,[0,2]],
    [-106.185,-31.95,pi+.012,4,[0,3]]
  ];
  let color=1;
  for(const [x,z,a,n,occupied] of areas){
    const lane=frame(x,z,a);
    for(let j=0;j<=n;j++)lane.flat((j-n*.5)*2.408,0,.076,.074,4.68,'d8d4bf',12);
    for(const i of occupied){
      const loc=lane.X((i+.5-n*.5)*2.408,.034*sin(i));
      saloon(...loc,a+(color%3?1:-1)*pi/2+.025*sin(i+z),paints[(color++)%paints.length]);
    }
  }
  layer(0);
}
