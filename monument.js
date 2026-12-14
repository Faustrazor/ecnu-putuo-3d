'use strict';
// Fixed landmark at the western end of Huaxia Road. The OSM position is used
// with ECNU's documented heights. The surfaces are modelled from photographs.
function forecourtMonument(g){
  const {layer,quad,surface,tube,shade}=g;
  const {sin,cos,PI:pi,sqrt,abs,pow,exp,min,max}=Math,tau=2*pi;
  const f=g.frame(-157.8,-2.64,pi*.5-.032);
  const stone='deded8',shadow='a5a29b',white='eceae4',rose='ca9d87';
  const {P,box}=f;
  const origin=5.16;
  // Stepped apron, rose granite plinth and blank recessed panels.
  for(let i=0;i<6;i++){
    const w=14.03-i*.58,d=13.56-i*.58,y=.063+(i+1)*.127;
    box(0,y-.093,0,w,.175,d,'a59e92',6);
    box(0,y-.021,0,w+.071,.042,d+.071,'c3baac',12);
  }
  box(0,.995,0,3.78,.342,3.217,'b79079',6);
  box(0,1.249,0,3.323,.187,2.829,'b99179',6);
  box(0,1.552,0,2.997,.471,2.676,'c79780',6);
  const width=2.681,depth=2.573;
  function stoneCourse(top,bottom,w,d,color){
    for(const side of [-1,1]){
      const front=g.frame(f.x,f.z,f.a+(side<0?pi:0)),end=g.frame(f.x,f.z,f.a+side*pi/2);
      front.panel(0,(top+bottom)/2,d/2,w,top-bottom,color,27,[0,0,3,4]);
      end.panel(0,(top+bottom)/2,w/2,d,top-bottom,color,27,[0,0,3,4]);
    }
    f.flat(0,0,top,w,d,color,6);
  }
  stoneCourse(4.796,1.777,width,depth,rose);
  box(0,3.371,1.307,1.993,1.481,.068,'ab836f',12);
  box(0,3.371,1.348,1.95,1.433,.058,'c5a591',6);
  box(0,2.284,-1.307,1.563,.716,.06,'aa8069',12);
  box(0,2.284,-1.346,1.522,.676,.057,'c8a68c',6);
  box(0,4.978,0,2.195,.365,1.947,'dedbd1',26);
  const Pm=(x,y,z,tone=1)=>[...P(x,y+origin,z),tone];
  const soft=(x,w)=>exp(-(x*x)/(w*w));
  const sp=(x,k)=>Math.sign(x)*pow(abs(x),k);
  const interp=(a,b,x)=>a+(b-a)*x;
  // Smooth cubic interpolation through measurements in each section.
  function catmull(table,v){
    const n=table.length-1,s=min(.999999,max(0,v))*n,i=Math.floor(s),t=s-i;
    const a=table[Math.max(0,i-1)],b=table[i],c=table[i+1],d=table[min(n,i+2)];
    return b.map((value,k)=>value+.5*t*((c[k]-a[k])+t*((2*a[k]-5*value+4*c[k]-d[k])+t*(3*(value-c[k])-a[k]+d[k]))));
  }
  function rings(lines,N=24,inc=3,tint=stone,perturb=null){
    surface(N,(lines.length-1)*inc,(u,v)=>{
      const [y,x,z,w,d,s=.95]=catmull(lines,v),a=(u-.5)*tau;
      const dx=sp(sin(a),s),dz=sp(cos(a),s);
      return Pm(...(perturb?perturb(x+w*dx,y,z+d*dz,a,v):[x+w*dx,y,z+d*dz]));
    },tint,26);
  }
  function oval(x,y,z,w,h,d,tint=stone,a=0,n=14,rx=0){
    surface(n,Math.max(6,Math.floor(n*.61)),(u,v)=>{
      const b=(v-.5)*(pi-.003),theta=tau*u;
      const px=w*sin(theta)*cos(b),py=h*sin(b),pz=d*cos(theta)*cos(b);
      const Y=y+py*cos(rx)-pz*sin(rx),Z=pz*cos(rx)+py*sin(rx);
      return Pm(x+px*cos(a)-Z*sin(a),Y,z+px*sin(a)+Z*cos(a));
    },tint,26);
  }
  function curve(line,tint=stone,N=9,steps=3){
    // Swept cross-sections follow the centre of each bent sleeve, finger or seam.
    surface(N,(line.length-1)*steps,(u,v)=>{
      const [x,y,z,r,d]=catmull(line,v),prev=catmull(line,v-.005),next=catmull(line,v+.005);
      const dy=next[1]-prev[1],dz=next[2]-prev[2],a=Math.atan2(dz,dy);
      const h=(d||r)*cos(tau*u);
      return Pm(x+r*sin(tau*u),y-h*sin(a),z+h*cos(a));
    },tint,26);
  }
  function trim(poly,r=.015,col=white){
    for(let i=1;i<poly.length;i++)tube(Pm(...poly[i-1]),Pm(...poly[i]),r,r,col,26,7);
  }
  // Shoes and the solid stone bridge between the two trouser legs.
  box(0,origin+.437,-.191,1.312,.871,.564,'d2d0c8',26);
  for(const side of [-1,1]){
    const x=side*.421;
    oval(side*.459,.105,.164,.332,.116,.637,shadow,-side*.134,22);
    oval(side*.464,.149,.163,.318,.178,.634,stone,side*.163,22);
    rings([[.105,x,.036,.366,.454],[.281,x,.008,.382,.418],[.349,x,-.007,.363,.424],
      [.554,x,-.012,.377,.401],[.86,x,-.021,.38,.405],[1.22,x,-.044,.355,.37]],28,2,stone,(x,y,z,a)=>{
        return [x+.018*sin(7*a+y),y+.026*cos(a*4),z+.025*cos(a*6+y)];
      });
  }
  // Asymmetric flared overcoat. Negative local x is the raised-hand side.
  const coat=[
    [.851,-.101,-.054,1.12,.714,.87],[1.06,-.091,-.04,1.11,.725,.874],
    [1.89,-.067,-.024,1.01,.672,.893],[2.72,-.03,-.008,.909,.586,.875],
    [3.206,-.009,-.008,.846,.549,.85],[3.715,0,-.008,.793,.501,.857],
    [4.1,-.021,-.001,.806,.537,.934],[4.46,-.017,.012,.837,.557,.951],
    [4.725,-.036,.001,.884,.505,.983],[4.858,-.083,-.035,.91,.418,.88],
    [4.979,-.152,-.035,.704,.382,.914],[5.087,-.036,-.014,.354,.302,1],
    [5.119,-.006,-.009,.206,.18,1]
  ];
  const coatSurface=(x,y,z,a,v)=>{
    const hem=max(0,(3.55-y)/2.73);
    const fold=.024*sin(12*a-.57*y)+.013*sin(21*a+.63*y)+.029*sin(7*a+y);
    const seam=soft(x+.354,.02)*max(0,cos(a));
    const back=soft(x,.015)*max(0,-cos(a));
    return [x+sin(a)*fold*hem,y+hem*hem*(-x*.064+.028*sin(8*a)),z+cos(a)*fold*(.16+hem)-.012*seam+.007*back,1-.139*seam-.1*back];
  };
  rings(coat,72,3,stone,coatSurface);
  oval(-.081,.899,-.059,1.094,.074,.701,'b8b8b0',0,26);
  // Front edge, collar, lapels, two rows of buttons and pocket flaps.
  layer(1);
  trim([[-.354,.906,.668],[-.38,1.92,.63],[-.365,2.76,.55],[-.35,3.717,.464],[-.346,4.519,.539],[-.293,4.628,.582],[.399,4.613,.513]],.018,'d3d2c9');
  rings([[4.94,0,.041,.331,.335],[5.024,0,.02,.329,.319],[5.105,.005,.024,.316,.322],[5.17,0,.023,.292,.29]],36,2,'d2d1c9');
  for(const s of [-1,1]){
    const fold=(x,y,z)=>Pm(s*x,y,z);
    quad(fold(.026,5.15,.371),fold(.302,5.146,.207),fold(.533,4.968,.331),fold(.295,4.987,.457),white,26);
    quad(fold(.026,5.155,.37),fold(.269,5.008,.451),fold(.499,4.845,.463),fold(.288,4.634,.563),stone,26);
    trim([[.029*s,5.132,.375],[.299*s,4.993,.456],[.496*s,4.852,.456],[.279*s,4.656,.562]],.014);
    for(let i=0;i<3;i++){
      const x=s*(.292+.018*i),y=3.571+i*.425,z=[.468,.491,.531][i];
      oval(x,y,z,.068,.074,.054,'bebfb7',0,14);
      oval(x,y+.008,z+.023,.061,.059,.047,stone,0,12);
    }
    quad(fold(.491,3.318,.471),fold(.831,3.272,.198),fold(.862,3.053,.19),fold(.519,3.081,.482),stone,26);
    trim([[.518*s,3.08,.485],[.719*s,3.062,.353],[.862*s,3.052,.194]],.014,'b4b3ad');
  }
  for(const h of [3.463,3.693]){
    for(let i=0;i<23;i++){
      const point=j=>[.79*cos(j*pi/23),h,-.49*sin(j*pi/23)-.029];
      trim([point(i),point(i+1)],.017,'cbc9bf');
    }
  }
  layer(0);
  // Right sleeve, cuff and the open palm above the brow.
  curve([[-.415,4.567,-.072,.298,.331],[-.711,4.659,.073,.382,.453],
    [-.951,4.925,.29,.351,.399],[-1.121,5.188,.551,.297,.341],
    [-1.128,5.42,.793,.286,.327],[-1.119,5.628,1.016,.259,.302],
    [-1.112,5.964,1.273,.235,.26]],stone,32,4);
  curve([[-1.114,5.921,1.229,.253,.277],[-1.115,5.985,1.295,.259,.279],
    [-1.112,6.016,1.314,.193,.194],[-1.108,6.083,1.365,.157,.17]],'cccac2',24,2);
  curve([[-1.107,6.01,1.302,.155,.16],[-1.088,6.173,1.414,.167,.143],
    [-1.077,6.336,1.459,.204,.118],[-1.086,6.475,1.476,.196,.101],
    [-1.091,6.559,1.488,.178,.074],[-1.1,6.605,1.484,.138,.049]],stone,24,3);
  for(let [j,end] of [6.906,7.036,7.099,7.046].entries()){
    const root=-1.252+j*.097,t=(j-1.65)*.015;
    const q=j>0?.054:.048;
    curve([[root,6.448,1.461,q+.022,.076],[root,6.552,1.478,q+.004,.075],
      [root+t,interp(6.55,end,.535),1.501,q,.058],[root+t+.007,end-.073,1.548,q*.913,.056],
      [root+t+.013,end-.024,1.559,q*.759,.037],[root+t+.013,end,1.56,.002,.002]],white,12,3);
  }
  curve([[-1.034,6.213,1.415,.139,.095],[-.932,6.301,1.47,.116,.095],
    [-.833,6.43,1.505,.084,.067],[-.787,6.584,1.517,.056,.058],
    [-.763,6.636,1.524,.047,.049],[-.751,6.669,1.525,.004,.007]],stone,14,3);
  // Lowered left sleeve and hand holding a folded cap.
  curve([[.469,4.797,-.031,.267,.297],[.71,4.707,-.053,.262,.324],
    [.804,4.476,-.04,.228,.307],[.876,3.966,-.063,.202,.267],
    [.956,3.476,.028,.211,.257],[1.011,2.79,.137,.181,.222]],stone,24,4);
  oval(.664,4.696,-.034,.263,.209,.321,stone,.139,18);
  oval(1.017,2.782,.143,.193,.065,.232,'d0cec6',0,16);
  rings([[2.324,1.033,.155,.107,.149],[2.431,1.062,.153,.135,.192],
    [2.634,1.058,.133,.156,.196],[2.76,1.02,.133,.148,.16],[2.847,.999,.125,.142,.171]],18,2);
  oval(1.033,2.323,.104,.17,.394,.368,'d0cec6',.012,24,-.21);
  oval(1.133,2.387,.051,.098,.278,.312,'dddad0',.014,22,-.28);
  layer(1);
  for(let j=0;j<4;j++)oval(1.184,2.521-.013*j,.261-j*.072,.057,.121,.047,stone,.014,11,-.24);
  oval(1.032,2.553,.325,.093,.122,.048,stone,.06,12,.44);
  trim([[.965,2.286,.493],[1.074,2.2,.456],[1.113,2.059,.345],[1.112,1.978,.084]],.018);
  layer(0);
  // Broad brow, recessed eyes and a sculpted profile. Keep the monument static.
  rings([[4.989,0,.026,.295,.26],[5.149,0,.028,.262,.256],
    [5.292,0,.047,.26,.271],[5.429,0,.043,.273,.269]],26,2,'d2d1ca');
  const head=[
    [5.157,0,.113,.117,.238,.894],[5.218,.006,.096,.222,.286,.871],
    [5.326,.009,.063,.283,.324,.877],[5.434,.012,.048,.303,.34,.936],
    [5.548,.015,.045,.306,.358,.965],[5.644,.015,.035,.311,.364,.933],
    [5.747,.012,.022,.323,.374,.973],[5.834,.009,.013,.32,.362,1],
    [5.923,.006,.019,.278,.302,1],[6.002,.004,.02,.16,.171,1],[6.026,.004,.026,.002,.003,1]
  ];
  rings(head,86,6,stone,(x,y,z,a)=>{
    const dx=abs(x-.011);
    if(cos(a)<0)return [x,y,z];
    const socket=soft(dx-.133,.09)*soft(y-5.589,.053);
    const eye=soft(dx-.136,.065)*soft(y-5.582,.025);
    const brow=soft(dx-.125,.101)*soft(y-5.646-.015*sin(dx*22),.034);
    const chin=soft(dx,.122)*soft(y-5.227,.059);
    const nose=soft(dx,.047)*soft(y-5.532,.107);
    const cheek=soft(dx-.187,.103)*soft(y-5.453,.078);
    const smile=soft(dx-.114-(5.43-y)*.41,.016)*soft(y-5.409,.081);
    const lip=soft(dx,.104)*soft(y-5.344-.016*cos(dx*18),.014);
    const mouth=soft(dx,.116)*soft(y-5.379-.009*sin(dx*39),.0061);
    z+=.037*brow-.057*socket+.021*eye+.041*chin+.074*nose+.038*cheek-.021*smile+.029*lip-.019*mouth;
    return [x,y,z,1-.134*socket-.053*smile-.234*mouth];
  });
  // Receding hairline and combed waves at the temples, carved in the same stone.
  surface(84,21,(u,v)=>{
    const a=(u-.5)*tau;
    const line=5.528+.391*cos(a)+.046*cos(4*a);
    const ang=interp(Math.asin(EC.clamp((line-5.548)/.513,-.976,.939)),pi*.4997,v);
    const r=cos(ang)*(1+.014*cos(31*a+3*v)+.011*cos(17*a-4*v));
    return Pm(.008+.365*r*sin(a),5.548+.51*sin(ang),-.023+.411*r*cos(a));
  },'cdcdc7',26);
  for(let s of [-1,1]){
    oval(.012+s*.303,5.494,.036,.06,.126,.078,stone,s*.12,15);
    oval(.012+s*.322,5.761,.121,.075,.153,.164,'d2d1cd',s*.16,14,.237);
    oval(.012+s*.281,5.815,.182,.073,.121,.178,'d5d5d0',s*.14,18,.262);
  }
  layer(1);
  rings([[5.424,.009,.423,.04,.021],[5.45,.01,.439,.074,.062],
    [5.488,.012,.445,.055,.078],[5.536,.012,.429,.042,.065],[5.64,.013,.393,.033,.043]],24,2);
  for(const s of [-1,1]){
    oval(.01+.059*s,5.458,.436,.041,.033,.045,stone,0,14);
    oval(.01+.046*s,5.442,.464,.021,.012,.01,'acaea9',0,9);
    oval(.012+.131*s,5.583,.338,.066,.022,.019,stone,-.286*s,15);
    oval(.012+.131*s,5.585,.359,.017,.013,.006,'a7a7a3',0,10);
    const line=k=>[.012+s*(.061+k*.15),5.582+sin(k*pi)*.021,.385-.071*k];
    for(let i=0;i<7;i++)trim([line(i/7),line((i+1)/7)],.008,'bebdb7');
    const mouth=i=>[.009+s*i*.113,5.378+.009*sin(i*4),.402-.03*i*i];
    for(let i=0;i<5;i++)trim([mouth(i/5),mouth((i+1)/5)],.006,'a1a09a');
  }
  oval(.014,5.357,.391,.082,.018,.018,stone,0,16);
  layer(0);
}
