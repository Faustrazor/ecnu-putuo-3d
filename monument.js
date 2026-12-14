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
  rings([[4.862,0,.034,.344,.354],[4.983,0,.011,.337,.327],
    [5.049,.004,.009,.319,.291],[5.099,.002,-.025,.309,.246]],48,3,'d9d8cf',
    (x,y,z,a)=>[x,y-.072*max(0,cos(a)),z]);
  // The collar sits below the chin and wraps around both sides of the neck.
  // Rounded edges are part of the folded stone surfaces.
  function lapel(side,sections,depth,tint){
    surface(40,24,(u,v)=>{
      const [x0,y0,z0,x1,y1,z1,bow]=catmull(sections,1-v);
      const angle=side*tau*u,ac=cos(angle),t=.5+.5*sp(sin(angle),.516);
      const round=sp(ac,.544);
      const x=interp(x0,x1,t),y=interp(y0,y1,t);
      const end=max(0,1-v*11,1-(1-v)*12);
      const z=interp(z0,z1,t)+depth*round+4*t*(1-t)*bow-.042*end-.064*max(0,-ac);
      return Pm(x*side,y-(1-ac)*.012+.014*max(0,-ac),z,1-.119*(1-round));
    },tint,26);
  }
  for(const s of [-1,1]){
    const fold=(x,y,z)=>Pm(s*x,y,z);
    lapel(s,[
      [.068,4.992,.368,.098,4.992,.366,0],
      [.021,4.979,.373,.228,4.963,.373,.012],
      [.017,4.932,.414,.306,4.92,.404,.023],
      [.022,4.826,.474,.411,4.852,.446,.019],
      [.067,4.732,.515,.494,4.783,.466,.017],
      [.145,4.685,.536,.353,4.679,.514,.019],
      [.228,4.63,.523,.295,4.627,.53,.008],
      [.267,4.612,.517,.287,4.61,.514,0]
    ],.026,stone);
    lapel(s,[
      [.198,5.106,.118,.219,5.105,.112,0],
      [.093,5.079,.228,.297,5.067,.125,.043],
      [.013,5.031,.318,.339,5.033,.171,.054],
      [.009,5.002,.364,.412,4.987,.261,.039],
      [.026,4.966,.392,.434,4.953,.313,.038],
      [.113,4.928,.431,.412,4.924,.356,.044],
      [.234,4.891,.441,.347,4.886,.42,.019],
      [.276,4.888,.464,.313,4.883,.449,0]
    ],.021,'e4e2da');
    lapel(s,[
      [.003,5.008,.342,.015,5.008,.334,0],
      [.001,4.934,.416,.098,4.933,.425,.005],
      [.001,4.819,.498,.171,4.822,.487,.003],
      [.001,4.714,.554,.268,4.701,.527,.008],
      [.002,4.661,.577,.34,4.655,.537,.013],
      [.004,4.622,.567,.374,4.622,.541,.014],
      [.003,4.599,.538,.362,4.596,.503,.008]
    ],.016,'dcdad4');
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
    [-.951,4.925,.29,.351,.399],[-1.01,5.188,.608,.288,.337],
    [-1.005,5.42,.847,.275,.307],[-1.047,5.628,1.059,.253,.291],
    [-1.09,5.964,1.273,.235,.26]],stone,32,4);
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
  // Static portrait. The two photographs have different elevations. The shared
  // landmarks are in a local millimetre frame centred 5.60 m above the plinth.
  const ease=(a,b,t)=>{const q=min(1,max(0,(t-a)/(b-a)));return q*q*(3-2*q)};
  // Normalized cubic Hermite sections. Non-uniform heights concentrate samples
  // on eyelids, the base of the nose and the contour between the lips.
  function sections(data){
    const slope=data.map((p,i)=>{
      const a=data[max(0,i-1)],b=data[min(data.length-1,i+1)];
      return p.map((x,k)=>(b[k]-a[k])/(b[0]-a[0]));
    });
    return (t)=>{
      let i=0;
      while(i+2<data.length&&data[i+1][0]<t)i++;
      const p=data[i],q=data[i+1],d=q[0]-p[0],u=min(1,max(0,(t-p[0])/d)),v=1-u;
      return p.slice(1).map((x,j)=>x+(q[j+1]-x)*u*u*(3-2*u)+u*v*d*(slope[i][j+1]*v-slope[i+1][j+1]*u));
    };
  }
  // Height, half breadth, cheek plane, z at greatest breadth, occiput, curvature.
  const skull=sections([
    [-654,306,304,14,-255,.104],[-588,291,301,15,-241,.112],
    [-535,280,287,16,-225,.133],[-488,272,284,17,-219,.14],
    [-461,266,297,18,-220,.118],[-428,263,346,20,-227,.079],
    [-391,265,379,20,-232,.114],[-347,272,397,19,-241,.182],
    [-277,291,396,16,-264,.227],
    [-211,301,387,13,-314,.27],[-143,309,385,6,-355,.27],
    [-72,317,388,-4,-389,.26],[-2,314,386,-9,-402,.257],
    [64,313,393,-13,-405,.23],[123,315,392,-13,-399,.173],
    [192,314,377,-14,-373,.14],[257,303,346,-13,-342,.11],
    [314,276,297,-15,-301,.092],[363,227,233,-15,-252,.08],
    [406,164,158,-16,-185,.064],[434,105,92,-17,-131,.052],
    [446,58,42,-18,-78,.03],[451,.01,-17.99,-18,-18.01,0]
  ]);
  const nasal=sections([
    [-226,0,28],[-201,5,23],[-192,15,23],[-184,48,26],[-169,82,33],
    [-149,93,43],[-133,99,46],[-110,95,48],[-74,76,45],[-38,52,42],
    [-5,32,41],[18,24,45],[61,15,58],[109,6,60],[156,0,71]
  ]);
  function features(x,y,z){
    const d=sqrt(x*x+44),side=x/sqrt(x*x+144);
    let tone=1;
    const G=(u,v,w,h)=>soft(u,w)*soft(v,h);
    // Frontal eminence, temples, orbital ridges and glabella.
    z+=6*G(d,y-184,163,131)-7*G(d-253,y-66,54,95);
    const brow=109-16*((d-89)/111)**2+side*(3.5-2.1*soft(d-51,44));
    const arc=G(d-98,y-brow,79,31);
    const orbit=G(d-126,y-33,88,52);
    const innerPlane=G(d-62,y-63,19,30);
    z+=22.5*arc+6.2*G(d-116,y-brow-14,89,36)-32*orbit+5*G(d,y-65,36,61);
    z-=4.3*G(d-91,y-brow+19,71,16)+4*innerPlane;
    const frontalis=G(d-121,y-167+7*cos(.032*d),102,6);
    z-=.64*frontalis+.39*G(d-106,y-197-6*sin(.031*d),119,6.7);
    tone-=.056*arc+.079*orbit+.057*innerPlane;
    // Rounded malar plane with a soft hollow under the eyelid.
    z+=32*G(d-176,y+109,103,88)+20*G(d-86,y+101,58,81);
    z+=15*G(d-218,y+189,86,116)-4*G(d-261,y+162,54,73);
    const tear=-45+12*((d-135)/90)**2-8*(d-137)/90;
    z+=3*G(d-121,y-tear-11,75,22)-2.9*G(d-134,y-tear+8,66,12);
    z-=2.5*G(d-205,y+14+(d-208)*.3,22,5.4)+1.8*G(d-209,y+8-(d-225)*.28,26,5.6);
    z-=3.5*G(d-88+(y+42)*.42,y+56,23,43);
    // The upper lid covers part of the iris. The lower margin sits almost
    // flush with the cheek. All tonal changes represent recesses in pale stone.
    if(d>13&&d<274&&y>-91&&y<113){
      const k=ease(36,76,d)*ease(247,209,d)*ease(103,63,y)*ease(-86,-55,y);
      const a=(d-133)/67;
      const h=-1.2-2.1*a-6.4*a*a+side*(1.5+1.14*a);
      const n=1-a*a,mask=ease(-.26,.38,n);
      const U=h+(13.5-4.4*a)*max(-.34,n),D=h-6.1*n,Y=y-h;
      const globe=G(d-123,Y+5,59,35);
      const field=ease(D-6,D+2.5,y)*ease(U+8,U-3,y)*mask;
      const r=Math.hypot(d-123.7-side*1.35,y-2.3-side*2.1);
      const iris=ease(27,13,r)*field;
      const edge=G(d-130,y-U,66,10.7);
      const rim=G(d-125,y-D+3,66,5.8);
      const hood=G(d-139,y-U-20,74,21.3);
      const crease=G(d-116,y-U-38,69,8.4);
      const inner=G(d-71,y+6,12,10),outer=G(d-201,y+11,23,9);
      const pad=G(d-139,y-D+20,81,29);
      z+=k*(23*globe+21*G(d-144,Y-25,79,34)+.6*field+
        13.1*hood-8.6*edge-6.4*crease+11.4*pad-1.3*rim
        -2.4*iris-1.4*soft(r-18,4.4)*field-2.6*soft(r,11)*field-3.2*inner-3.1*outer);
      tone-=k*(.214*iris+.147*soft(r,11)*field+.121*field+.214*edge+.061*rim+.063*crease+.054*(inner+outer));
    }
    // Bridge and alae. The tip projects in front of the narrow columella.
    if(y>-226&&y<156){
      const [length,width]=nasal(y-7*ease(-61,-150,y));
      const alar=G(d-66,y+146-.18*(d-59),28.4,32.5);
      z+=length*soft(x,width)+45*alar;
      z+=13*G(d-43,y+104,29,69)-6*G(d-91,y+153,12,27);
      const groove=G(d-70,y+177-(d-66)*.27,24,8);
      const nostril=G(d-49,y+170+1.05*side-(d-49)*.24,20,9.8);
      z+=4.7*G(d-48,y+155-(d-50)*.27,17,10)-18.1*nostril-4.2*groove;
      tone-=.404*nostril+.07*groove+.064*G(d-50,y+178,54,18);
    }
    // Graduated cheek folds, opening out toward the jaw.
    const k=(-y-144)/184,fold=82+124*k-44*k*k-3*side;
    const cheek=G(d-fold-56,y+227,62,107);
    const sulcus=G(d-fold,y+221,15,81);
    z+=19*cheek-3.8*sulcus+17*G(d-187,y+339,60,77)+10*G(d-142,y+161,49,62);
    z-=3.7*G(d-136+.30*(y+261),y+292,10,50);
    tone-=.016*sulcus;
    // Lips, philtrum and the shallow recess above the chin.
    z+=26*G(d,y+233,105,75)+3*G(d-22,y+213,16,22)-2.5*G(d,y+215,11,23);
    const u=d/126,mask=soft(d,87)*ease(1.14,.72,u);
    const line=-265+2.4*soft(d-27,27)-.64*soft(d,23)-2.1*u*u-2.2*soft(d-84,26)+2*side*u;
    const dy=y-line;
    const cleft=soft(dy,7.9)*ease(1.15,.52,u);
    z+=14*soft(dy-14,19)*mask+23*soft(dy+20,16.3)*soft(d-9,63)*ease(1.016,.53,u)-3.7*cleft;
    z-=5.7*G(d-112,y+269-2*side,20,15)+7.8*G(d-5,y+310,71,16);
    tone-=.101*cleft+.039*G(d-111,y+265-2*side,16,11)+.021*G(d,y+305,72,15);
    // Full chin with the small raised mark on the sitter's left.
    z+=28*G(d,y+370,112,58)-5.6*G(d-136,y+358,23,48);
    z+=12.1*G(x-39,y+378,13.3,13.2);
    return [z+reliefGrid(x,y),tone];
  }
  // Sculpted locks, with a few broader sweeps above the temple. Each row
  // records one continuous crest from the hairline to the back of the head.
  const locks=[
    [ 15, 26,[-81,-39,-21,-38,-87,-147,-197]],
    [ 11, 24,[-42,  5, 15,  0,-57, -95,-126]],
    [ 15, 31,[-16, 42, 65, 53, 14, -37, -77]],
    [ 13, 31,[ 26, 88,116,108, 51,  17, -25]],
    [ 20, 38,[ 62,140,174,160,115,  65,  33]],
    [ 17, 31,[108,187,222,206,164, 136, 108]],
    [ 16, 44,[171,228,268,274,239, 196, 159]],
    [ 18, 34,[228,276,310,317,291, 262, 234]],
    [ 14, 32,[268,319,368,368,347, 313, 291]],
    [  8, 30,[357,378,397,410,389, 357, 333]]
  ];
  const hairline=sections([[-336,2.28],[-225,1.91],[-123,1.62],[-57,1.33],
    [5,1.206],[104,1.07],[170,.932],[247,.919],[317,.934],
    [382,.94],[423,1.19],[451,1.55]]);
  function hair(a,y){
    const A=abs(a),line=hairline(y)[0]+.023*sin(4*a+2)+.013*cos(.031*y+2*a);
    const margin=A-line;
    if(margin<-.14||y< -350)return [0,1];
    const side=(a<0?-1:1)*ease(3.12,2.45,A);
    const lateral=ease(.78,1.18,A)*ease(2.94,1.65,A);
    const sweep=soft(y-149+108*(A-1.46),118)*soft(A-1.49,.797);
    const tuft=soft(y-241+43*(A-1.24),87)*soft(A-1.298,.71);
    const top=ease(451,370,y);
    const cap=ease(-.094,.125,margin)*ease(-350,-209,y)*top;
    const height=(14+38*sweep+31*tuft)*(1+.037*side);
    const j=EC.clamp((A-.928)*3.12+.098*sin(5.23*a+.021*y),0,5.999);
    let relief=0,occlusion=0;
    for(let i=0;i<locks.length;i++){
      const [h,w,data]=locks[i],a=Math.floor(j),s=j-a;
      const lo=data[max(0,a-1)],b=data[a],c=data[a+1],hi=data[min(6,a+2)];
      const centre=b+.5*s*((c-lo)+s*((2*lo-5*b+4*c-hi)+s*(3*(b-c)-lo+hi)));
      const wave=y-centre+side*(10.5*sin(i*2+j)+6.9*cos(j*3.65+i));
      if(abs(wave)>w*2.5)continue;
      const lock=soft(wave,w),flute=soft(wave+w*.79,w*.327);
      const strand=soft(wave-.25*w-4.5*cos(j*3.5+i),w*.218);
      const strength=(.383+.617*lateral)*(.79+.21*cos(2.3*j+i));
      relief+=h*strength*(.54*lock-.093*flute-.097*strand);
      occlusion+=strength*(.041*flute+.014*strand-.013*lock);
    }
    const lip=soft(margin-.013,.051);
    const delta=cap*(height+relief-6.8*lip+6.7*soft(margin-.19,.146)*soft(y-224,70));
    return [delta,1-cap*(.047+occlusion)-top*.067*lip];
  }
  const levels=sections([[0,-654],[.08,-467],[.159,-355],[.257,-261],[.408,-154],[.563,-34],
    [.669,39],[.739,116],[.866,300],[.95,413],[1,451]]);
  function position(u,v){
    const t=u*2-1,a=t*(1.36+.44*t*t+(pi-1.8)*t**10),s=sin(a),c=cos(a),A=abs(a);
    let y=levels(v)[0];
    const [width,front,mid,back,round]=skull(y);
    let x=width*s,z=mid+(c>0?(front-mid)*(1+round*s*s):mid-back)*c,tone=1;
    if(A<1.45&&y>-489){
      const [depth,light]=features(x,y,z),r=ease(1.45,.78,A)*ease(-489,-410,y);
      z+=(depth-z)*r;tone+=(light-1)*r;
    }
    if(A>.66){
      const [relief,shade]=hair(a,y);
      const crown=ease(149,450,y);
      const hoz=sqrt(max(0,1-crown*crown));
      x+=s*relief*hoz;z+=c*relief*hoz;
      y+=relief*crown*.45;
      tone*=shade;
    }
    y-=36*ease(184,456,y);
    // Keep the neck on the same continuous surface as the underside of the
    // jaw. The mandibular angle rises towards the lower attachment of the ear.
    if(y< -190){
      const jaw=ease(-628,-452,y)*ease(-187,-433,y);
      const hinge=ease(354,65,z);
      const muscle=soft(abs(x)-143-(y+451)*.49,46)*max(0,c);
      const crease=soft(y+474-27*(x/235)**2,18)*max(0,c);
      const hollow=soft(y+452,37)*ease(360,143,z)*max(0,c);
      z+=ease(-225,-444,y)*(10*muscle-4.8*crease+11*soft(x,68)*max(0,c));
      x+=s*(7*soft(y+349,57)-5*soft(y+431,45));
      y+=jaw*(11+63*hinge+14*ease(75,233,abs(x)));
      tone*=1-.046*crease-.081*hollow;
    }
    x-=s*11.5*soft(y+137,106)*soft(z-34,84);
    x+=s*11.3*soft(y+243,71)*soft(z-15,72);
    return Pm(.007+x*.001,5.6+y*.001,z*.001,tone);
  }
  g.inspection(fine=>{
    surface(fine?352:108,fine?256:90,position,stone,26);
    // The outer ear curves forward from the mastoid. Polar cross sections include
    // the rim, the inner ridge, the concha and the earlobe.
    for(const side of [-1,1]){
      surface(fine?86:25,fine?43:16,(u,v)=>{
        const a=(u-.5)*tau*side,phi=(v-.5)*(pi-.002);
        const r=cos(phi),q=r*sin(a),t=r*cos(a),p=sin(phi);
        const w=q*(65+7*t)+6*t+8*t*t;
        const y=-155+126*t+2*side;
        const bowl=soft(w-14,20)*soft(t+.119,.306);
        const helix=soft(r-.789,.106)*(.91-.64*soft(t+.799,.3));
        const ridge=soft(r-.457+.081*cos(a),.126)*ease(-.51,.28,t-q*.52);
        const relief=ease(-.13,.21,p);
        const anti=soft(w-16-29*t,8)*soft(t-.28,.33);
        const tragus=soft(w-32,13)*soft(t+.205,.158);
        const d=p*26+relief*(13.9*helix-21*bowl+10*ridge+11*tragus+4*anti+9*soft(t+.72,.225));
        const x=292-6*t-.307*w+.952*d-19*ease(-.06,.83,q)+9*soft(t-.46,.43);
        const z=37+.952*w+.307*d;
        return Pm(.007+side*x*.001,5.6+y*.001,z*.001,1-relief*(.147*bowl+.084*soft(r-.642,.101)));
      },stone,26);
    }
  });
  layer(0);
}

// Height adjustments derived from the licensed ECNU statue photographs.
// Jpbowen (2013), CC BY-SA 4.0 and Peter Potrowl (2010), CC BY 3.0.
// This numerical relief is shared under CC BY-SA 4.0. See SOURCES.md.
const reliefGrid=(()=>{
  // 97 x 121 control points at 6 mm intervals. Read as a C2-continuous
  // tensor product spline. Samples represent depth, never texture colour.
  const data=atob(
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGAgICAgYGBgYGB' +
    'gYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGB' +
    'gYGBgYCAgYGBgYGBgYGBgYGBgYGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIB/f39/gICBgYGBgICAgYGBgYGB' +
    'gYGAgICBgYGCgoKCgoGBgYCAgICBgYGBgYGBgICAgIGBgICAf39/f4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH9/f35+fn9/' +
    'gICAgICAgICAgICBgYCAgH9/gICAgICAgYGBgYB/f4CAgIGBgYCAgICAgICAgIB/f39+fn9/f3+AgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAf39/fn17e3t8fX1+fn19fX19fX5/f39/fn19fX1+fn19fX5+fn5+fX19fn9/f39+fX19fX19fn59fXx7e3x9fn9/f3+AgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgIB/gH9+fXt6eHZ2d3h6enp5eXh4eHl6e3x8e3t5eXl5enp4d3d4eXp7e3l5eXt7fHx7enl4eHh5eXp6enl3dnZ4ent9fn+A' +
    'f4CAgICAgICAgICAgICAgICAgICAgICAgICAf359fHt4dXNwb3FzdHV1dHNycnJzdHV2d3d2dXV1dnZ0c3FxcXN1dnd2dXV2d3d3dXRycnFyc3R1' +
    'dXVzcXBwc3V4e3x9fn+AgICAgICAgICAgICAgICAgICAgICAgICAf399e3p4dXFtamlqbG5vb29tbGxsbW9wcXJycnFxcXJxb21ra2xtb3FycnFx' +
    'cXJycXBubGtra2xub29ubWtpam1wdHh6e31+f4CAgICAgICAgICAgICAgICAgICAgICAgH9+e3p3dXFsaGVjZGZoamppaGdnZ2hqbG1ubm5ubm5u' +
    'bGpoZ2dnaGpsbm5ubW1tbWxqaWdmZmZnaWlqaWdkY2Vna3B0d3p7fn+AgICAgICAgICAgICAgICAgICAgICAgH9/fXt4dXJtaWVhX19hY2VmZmVk' +
    'ZGVmaGlrbG1tbW1tbGpoZmVkZWZoamxtbWxsa2tqaGdlY2JjZGRlZWNhX19gY2dscXV4e31/f4CAgICAgICAgICAgICAgICAgICAgIB/fnx6d3Rv' +
    'a2djYF1cXV9iY2NjY2NlZmhqbG5vcHFxcW9ubGppaWlqbG5vcHBwbm5sa2lnZWNiYWJiYmFgXlxcXmBkaW5ydnp8fn+AgICAgICAgICAgICAgICA' +
    'gICAgIB/f357eXZybmplYl9dW1tdYGJjZGVlZ2lrbnFzdXd5enp6eHd2dXV1dnd5eXp5eHZ0cm9tamhmZGNiYWFgXlxbXF1fY2dscXV5e35/f4CA' +
    'gICAgICAgICAgICAgICAgICAf399e3h1cW5pZWJgXVxbXF9hY2VmaGttcHR4e3+ChYeIiYmIiIeHh4eIiYiIhoSBfnp3c3BsaWdlY2JgXlxbW11d' +
    'XmJmbHB0eHt9f3+AgICAgICAgICAgICAgICAgICAgH9/fXp3dHFtaWVjYWBdW1xeYWRmaGtucnZ7f4WJjpOWmZqbm5ubm5ubm5qamJaSjomEfnp2' +
    'cm5rZ2ViYF5cXF1eXl9hZmtwdHd6fX9/gICAgICAgICAgICAgICAgICAgIB/f316d3RxbWlmY2NiYF1dXmBjZmptcnZ7gYaNk5qfpKepqqurq6ur' +
    'q6uqqaajn5mTjYaAe3ZxbWlmY2FeXV1fYF9gYmZrcHN3en1/f4CAgICAgICAgICAgICAgICAgICAf358end0cW1pZmRkZGNfXV1gY2ZqbnJ3fYOK' +
    'kZmfpquvsrS0tLW0tLS0s7Kvq6afmZKLhH54c25qZ2NgXl5fYmJhYWNnbHB0d3p9fn+AgICAgICAgICAgICAgICAgICAgH9+fHp3dHFtamZkZWZm' +
    'Yl5dXmFlaW1xdnyCiZCXnqSqrrGys7Ozs7Ozs7Kxrqqln5iRioR+eHNuamZjYF9gYmRkYmFjaG1xdHd6fX5/gICAgICAgICAgICAgICAgICAgIB/' +
    'fnx6dnRxbWlmZGVnaGVhXl5gY2drb3N4foOKkJaboKSmqKioqKioqKiop6WhnZeSjIaAenZxbWllYmBfYmZnZWJhY2htcXR3enx+f4CAgICAgICA' +
    'gICAgICAgICAgICAf358eXZzcG1pZWNlaGppZGBfYGJmam1xdXh9gYaLj5OWmJmamZmZmZmamZmXlZGNiYR/e3dzcGxoZWJhYmVoaWZiYWNobXF0' +
    'd3p8fn+AgICAgICAgICAgICAgICAgICAgH9+fHl2cm9saGRjZGhsbGlkYmJkaGtucXN2eHt/goWHiYqLjIuLi4uLjIuLiomHhYF+e3h1c3Fuamdk' +
    'ZGVpa2pmYmFjaGxxdHd5fH5/gICAgICAgICAgICAgICAgICAgIB/fnt4dXJua2djY2RpbnBua2lpa25xc3V2d3h6fH1/gIGBgoKCgoKCgoKCgoGC' +
    'gYB+fHp5eHd1c3BsamprbW5sZmJhY2dscHN2eXt+f4CAgICAgICAgICAgICAgICAgICAf317eHRxbWpmY2Jkam90dXNycnV3ent8fX19fH19fn5+' +
    'f4CBgYKBgYCAf39/f4B/f35+fX59fXt5dXNycnNxbGZiYGNna29ydXh7fX+AgICAgICAgICAgICAgICAgICAf399e3d0cG1pZWJhY2lwd3x8fH1+' +
    'gIKChISEg4GAgICAgYKDhYaHh4aFhIKCgYGBgYKCg4SEhIOCgX58e3p4dGxlYF9iZmtucXR4e31/gICAgICAgICAgICAgICAgICAgH9/fXp3dHBs' +
    'aWVhX2FncHqAg4SEhIWFhoiJiYiHhoSEhYaIioyOkJCPjYuJiIeFhYWGh4iIh4aGhYWEg4KAfHVrY19eYWVqbXF0eHt9f4CAgICAgICAgICAgICA' +
    'gICAgIB/f317eHRwbGlkYF1fZG55goeIiIeHh4iJi4yNjIuJiYqMjpCSlZeYl5SSkI6Mi4qKi4uMi4mIh4aGhoaGg350amFdXGBkaW1wdHh7fX+A' +
    'gICAgICAgICAgICAgICAgICAf39+e3h0cGxoY19cXWJseIKIi4uKioqLjY6RkpKRkI+QkZOVl5ueoJ6al5WTkpCQkJCRkI+MioiHh4iIh4R+c2hf' +
    'W1peY2htcHR4e35/gICAgICAgICAgICAgICAgICAgIB/fnt5dXFtaGNeWltgaXWAiIyNjY2OkJKUl5qbm5qZmZqbnaCjp6mno6CenJuamZmZmZeV' +
    'ko+Ni4qJiYiEfHFmXVlZXWNnbHB0eXt+f4CAgICAgICAgICAgICAgICAgICAf358eXZzbmljXlpZXWZyfoeNj5CRk5aYnJ+ho6WlpaWmp6msr7O0' +
    's7CtqqinpqWko6Gem5iVko+Ni4qIgnpuZFxZWl1jaG1ydXl8fn+AgICAgICAgICAgICAgICAgICAgH9/fXp4c29qZF9bWVxjbnuGjZCSlZeanqGl' +
    'p6uusLGytLS2uLu9v768ube1tLKxrqyppaGempaTkI2LiIF3a2JbWVteY2lucnd6fH5/gICAgICAgICAgICAgICAgICAgIB/f318eXZxbGZhXVpb' +
    'YWp3goqPk5aanaGlqayws7a5u72/wMHDxcbFxMLBwL+8ubaxramloZ2ZlZGOioZ+dGlhXFtdYGVqcHR4e31/f4CAgICAgICAgICAgICAgICAgICA' +
    'f39+fXt4dG9qZWBeXF9ocn6IjpKWmp+jp6qusbS5vcDDxMTExsjJyMfGxsbEwb25tK+rp6OfmpaSjYmDe3FnYV5eYGRobXJ2enx+f3+AgICAgICA' +
    'gICAgICAgICAgICAgIB/f359endzb2plYmBgZW55hIuQlJmeoqaqrLCzt7zAwsPExMbJysnGxcXGxcG9t7Ouqqejn5qWkIyHgHhuZmJiY2ZpbXJ2' +
    'eXx9fn+AgICAgICAgICAgICAgICAgICAgICAgICAf357eHRwa2dkYmNqdH6HjZOXnKGkp6msrrK3vL/AwMLExsjGxMPCwsG+ubOuq6eloZ6ZlI+K' +
    'hHx0bGZlZ2psb3N2enx+f3+AgICAgICAgICAgICAgICAgICAgICAgICBgoKCgH16d3JuaWVkZ295goqQlZmdoKKjpKersLW5vL2+wMPEw8C/v768' +
    'uLKtqKSjop+bl5OOh4B5cGpnaWxwdHd5fH+AgYGBgICAgICAgICAgICAgICAgICAgICAgICBg4OFhoWDgX16dXBqZ2ZrdH2GjZKXmpycnJudoqiu' +
    's7a4ubu8vr28u7q5t7GrpaCenZ2dmpaRi4V9dW9qa25yd3t+gYKEhISDgoGAgICAgICAgICAgICAgICAgICAgICBgoSGiIqKiYiFgHt1b2poanB5' +
    'goqQlJeYl5aVlpqgp6yvsbGxsbKysrOzs7CrpZ+amJmZmZiVkIqCenNubW9zeH2ChoiJiomHhoOCgYCAgICAgICAgICAgICAgICAgICAgYKFiIyO' +
    'j4+Oi4eBenRvbGtvdn+HjpOVlpWUlJSWm6CkpqWjoqGioqOlqKmopaGcmZiYmJiXlI+IgHhzcHBzeH2DiI2PkI+Ni4iEgoGAgICAgICAgICAgICA' +
    'gICAgICAgIGDhoqOkZSUlJGMhX94dHBucHR9hY2SlZWWlpaVlpeampmXlJGQkJGTlpmcnp6dm5uamZmYl5SOh394dHN0d3yCiI6TlZWUkY2KhoOB' +
    'gICAgICAgICAgICAgICAgICAgIGChIeMkJSXmJiVkImCfHdzcXF1e4OMkpWWlpaWlZOSkpGOjIiFgoKDhoqOkZOVlpiZmZiYmJeUjoZ/eXZ2eHt/' +
    'hYyTmJqamJWQi4eDgYCAgICAgICAgICAgICAgICAgICBgoSIjZKXmpybmJOMhH55dnRzdnuCipCTlJSTkpCNi4qKiIaCfXl4en6Dh4mLjI2Qk5SU' +
    'lZWUkYyFfnp4eHp8gYeOlZuenpuXko2IhIKBgICAgICAgICAgICAgICAgICAgYKEiI2TmJyenpqUjYaAe3d1dXd7gIeLjpCQjYuJh4aGh4aEf3t2' +
    'dHZ7gISHh4eHiIqNjo+PjYyIgn57eXl6fYKIj5acoKCemZSOiISCgYCAgICAgICAgICAgICAgICAgIGChYmOlJmdn56alI2GgHt4dnZ4e36ChYeJ' +
    'ioiGg4KDhYeHhoF9eHZ4fIGGiIeFg4GDhYiIh4WEgn98enl4en2BiI6WnaGhn5qVjomFgoGAgICAgICAgICAgICAgICAgICBgoWJj5WanZ+empOM' +
    'hX96d3Z2d3l7fX6AgYODgX+Ag4eKi4qHg399fYGGiYuKhoF+foCBgX99fHx7enl4eHl8gIaNlZygoZ+blo+JhYKBgICAgICAgICAgICAgICAgICA' +
    'gYKFiY+VmZ2enZiSioN+eXZ1dXZ3d3d3eHp8fX19f4SKjpCPjImGhYWIjI6QjomDfXt7e3p3dXR1dnZ3dnZ3en6Fi5Oan6Cfm5aPiYWCgYCAgICA' +
    'gICAgICAgICAgICAgIGChYmOlJmbnZuWj4iBe3d0c3N0c3JxcHF0d3p8foGGjJGUk5KPjIuLjZGTlJGMhoB7eXh0cW5tb3FzdHNzdHd8goiQl5yf' +
    'npqVj4mFgoGAgICAgICAgICAgICAgICAgICBgoWJjpOYmpqYkoyFfnh0cXBwcXBvbGxsb3R4fICEio+UlpeVk4+OjpGUlpaUj4qDfnp2cWxpaGpu' +
    'cHBwcXJ1eX+FjZSanJyZlI+JhYKBgICAgICAgICAgICAgICAgICAgYKEiI2SlpiXlY+IgXt1cW9ubW1tbGpoaW1yd32DiI2SlpiZmJWSkJCTlpmZ' +
    'l5KNhoB7dW9qZWVnamxtbW5vcXV7gYmQl5qal5OOiISCgYCAgICAgICAgICAgICAgICAgIGBhIeMkZSVlJGLhH13cW5rampqamloZ2drcXd9g4mP' +
    'lJiam5mWk5GRlJiampiUjoiCe3RuaGRjZWhpaWlqa25yd36FjJOXl5aSjYiEgYGAgICAgICAgICAgICAgICAgICBgYSGi4+Rk5GNh4B5c25qaGdm' +
    'Z2dnZ2Zna3B2fIOJjpOYmpqYlZKQkZOXmpqXk46Ignt0bWhkZGVmZmZmZmdqbnN6gYiPk5WUkIyHhIGBgICAgICAgICAgICAgICAgICAgYGDhoqN' +
    'kJCOioR9dm9qZ2VjZGVmZ2doaWxxdnuBiI2SlpmYlpOPjo+RlZiYlpKNh4B7dG5pZ2ZmZWVkY2JkZmpvdn2Ei5CSko+Lh4OBgYCAgICAgICAgICA' +
    'gICAgICAgIGBg4WJjI6Ni4aAeXJsaGRhYWJjZWdpamtucXZ7gIaLkJOVlZOQjYyNj5KVlZOPioR/enRwbGppaGdlY2FgYGNnbHJ5gIeNkJCOioaD' +
    'gYGAgICAgICAgICAgICAgICAgICBgYOFiIuMi4iDfXZxa2ZiYWBhZGZoa25wcXR3en+DiIyPkZGQjYuKi42PkZGPi4eDfnl1cnBubWtpZmRhX19h' +
    'ZWlvdn2Eio2OjImGg4GBgICAgICAgICAgICAgICAgICAgIGChYeJi4qGgXt1cGpnZGJiZGZoa25xc3V2eHp9gYSIi42NjIqJiImLjI6Ni4iEgHx4' +
    'dnV0c3JvbGlmY2FhYmRpbnR7gYeLjIuIhYKBgYCAgICAgICAgICAgICAgICAgICBgoSGiImIhIB6dXBtamhmZmhqbG9ydXh5eXl6e36BhYeJiomI' +
    'hoaHiIqKiYeEgX16eHd4eXh3dHBtamhmZWZnam5zeX+FiYqKh4WCgYGAgICAgICAgICAgICAgICAgICAgYKEhYiIh4N/e3ZzcW5ubWxtb3Bzdnl8' +
    'fXx6enp8f4GEhoaGhoWEhYaHh4aEgX56eHh5fH59e3h1cm9tbGtrbG5xdXl+g4eJiYeFgoGBgICAgICAgICAgICAgICAgICAgIGCg4WHh4WDf3x5' +
    'd3V0c3JycnN1d3l8f4B+fHp5en1/gYOEhISDg4SFhoWDgX57eXd4en6BgX98eXZ0cnFxcnJzdHd6foOGiIiGhIKBgICAgICAgICAgICAgICAgICA' +
    'gICBgoOFhYWDgn99e3p5eXh3dnZ2eHp8f4CBgH16eXl6fX+Bg4ODg4KDhISDgn98eXd2eHyAg4OCf3x5d3V1dXZ3eHh6fH6BhIaGhoSCgYCAgICA' +
    'gICAgICAgICAgICAgICAgYGCg4SDgYB+fXx7e3p5eXh3eHl7fX+BgoF9enh4eXx+gIGCgoKCgoOEg4F+e3h2dnh9gYSEgn98enh3d3d4eXp6e3x+' +
    'gIKEhYSDgYGAgICAgICAgICAgICAgICAgICAgICBgYGBgH99fHt6eXl5eXh3d3d5enx/gIGAfXp4eHl8foCCgoKCgoKDhIOBfnt4dXZ4fYGDgoF+' +
    'e3h3dXZ3d3h4eXl6fH1/gYGCgYGBgICAgICAgICAgICAgICAgICAgICAgIB/fnx7eXh2dnZ2dnZ2dXR1dXZ4enx+fnx5eHh6fYCCg4ODgoKDhISE' +
    'gn98eHZ2eHx+gH98eXd1dHNzdXV1dXV1dnh5e31+gIGBgICAgICAgICAgICAgICAgICAgICAgH9+fHt4d3VzcnJyc3R0c3Fwb29vcHN1eHp5eHh6' +
    'fYCChISEhIOCg4WFhYSCf3t4dnd5enp4dXJwb29vcXJzc3JycnJzdXd4e31/gICAgICAgICAgICAgICAgICAgICAgIB/fHp3dXRycXBxcnJzcnBv' +
    'bGtpaGdoa3BzdXZ4fIGEhoeHhoWDg4SGh4iIhoN/enZ0dHNxbmtpaWlrbG5wcnNzcnFwcHJ0dXh7fX+AgICAgICAgICAgICAgICAgICAgIB/fnt4' +
    'dnRycXFxcnNzcnFubGpoZmNgYGJnbHB0eYCGiouLi4iGhISFh4qMjIyKhn94cm9saGVjY2RmZ2lrbnBydHRycXBxcnR2eHx+f4CAgICAgICAgICA' +
    'gICAgICAgICAf316d3RzcXBxcXJzc3JwbWtpaGZiXVtcYWdudn6GjJCRkI6MiIWFhoqNkJKSkY2GfXVtaGJeXV9iZWZoamxwcnN0c3FwcHFydHd7' +
    'fX+AgICAgICAgICAgICAgICAgICAgH99enZzcXBwcHFycnJxcG5sa2poY15aWl9ocnyEi5CUlpaTjoqHhoiMkZWYmZaSjIR7cmlgXFteYmVoaWpt' +
    'cHFzcnJxcG9wcXN2en1/gICAgICAgICAgICAgICAgICAgIB/fXp2cnBvb29wcXFycnFwbmxraGRgXFxibXmDiY2SmJybl5KMiIeJjpSbn5+ak46J' +
    'g3puZF1cX2JmaWptb3FycnFwcG9ub3Bydnp9f4CAgICAgICAgICAgICAgICAgICAf317eHRwb25ub3Bxc3RzcW9ua2hkYV9gaHN/homMk5qgoJuU' +
    'joqIi5GXn6SknZSMiIaAdWphX19iZmltb3J0dHJxcG9tbW5wdHd7fX+AgICAgICAgICAgICAgICAgICAgH9/fXx5dnNwcHFydHV1dXNxbmxpZmNi' +
    'ZW13f4KEipOcoqOelo+KiYuSmqKop6CViYOCgHlvZ2JiZGdqb3J1d3Z1c3Fwb29xdHh7fH5/gICAgICAgICAgICAgICAgICAgICAf3+AgH58eXd3' +
    'eHp6enl3dHFtamhoaGtwdnl7f4iTnKOjn5iQi4qMk5yjqaiglYh9enp5c2xoZmZobHF2eXt7enl3dnV3enx+fn9/f4CAgICAgICAgICAgICAgICA' +
    'gICAgICCg4WGhYWEg4OEhIKAfXl0b21tbm9wcnNzdn2Hkpuhop6XkIqJjJOco6inn5SHfHRzdHRyb21ra251e3+Cg4ODgYCBgoODgoKBgICAgICA' +
    'gICAgICAgICAgICAgICAgICBg4WIi42Oj4+Pj4+NioWAenZzdHV2dHJwcXV8hpCZn6Cdlo+KiIuSmqKmpJ2Sh3x0cXFzdnZ1c3J1e4GGi42OjY2M' +
    'jIuKiYaEgoGAgICAgICAgICAgICAgICAgICAgICAgoSHi46RlZeZmpubmZaRi4aCf39/fXl1cnJ1fISNlZqdmpSNiIeJkJigop+Yj4V8dHJzdnp+' +
    'f39/gYaLkZaYmZiXlpSSj4yJhoOBgICAgICAgICAgICAgICAgICAgICAgIKEiIyPlJebn6KjpaSjn5uXk5CNioWAenZ0dnuCipGWmpiSi4eFiI6W' +
    'nZ+blIyDe3Z0d3yBh4yOkZOXm5+io6Ohn5yZlJGNioaDgoCAgICAgICAgICAgICAgICAgICAgICChYiMj5SZnqKmqaytrqyqp6SgmpSOhn95dnZ6' +
    'gIaOk5aVj4mEg4aLlJqal5CIgHp2dXmAiI+WnaGlqKusra2qqKSfm5eSjoqGg4KAgICAgICAgICAgICAgICAgICAgICAgoSHi4+UmZ6jqK2xtLa2' +
    'tbKvqqObkoqCenV1eH6Fi5CTko2Hg4GEipGWl5SNhX53dHV6gouUnaWrsLO1trazsKynopyXko6KhoOBgICAgICAgICAgICAgICAgICAgICAgIKD' +
    'hoqOk5mepKqwtLi6u7m3tK6mnpSKgHhzc3d9hIqOkZCLhoKBg4iQlJWRjIR9dnFyd4CLlZ+or7W5u7y7ubWvqaOdl5GNiIWCgYCAgICAgICAgICA' +
    'gICAgICAgICAgICBgoSIjJGXnaOpr7W5u7u5trKspJqPg3lxcHJ5f4WKjpCPi4aCgYOJj5OTkIuFfndwbW94g4+apK2zuLu9vbu3saqjnZeQjIeE' +
    'goCAgICAgICAgICAgICAgICAgICAgICAgIGDhYqOk5mgpquws7S0sa2ooZmOg3lwbW90e4KIjI+RkIyHg4KEiY+Uk5GNh4F6cmtpbXeCjpmiqa+0' +
    't7i3tK+oopyVj4uGg4GAgICAgICAgICAgICAgICAgICAgICAgICAgYOHio+Ump6jpqinpaKdmJCJgHdwbG1xeICGi4+Sk5KOiYWFhouQlZaUkIuF' +
    'fnVuaWdsdH6HkZifpKmrrKuoo56Yko2JhYKBgICAgICAgICAgICAgICAgICAgICAgIB/f4CBg4WJjJCUlpiYlpSPi4aBenRwbm5xdn2Eio+TlZaU' +
    'j4uIh4iMkpaYl5OPiYJ7c21oZ2pwd36FjJGWmpydnJmVkIyJh4SBgH+AgICAgICAgICAgICAgICAgICAgICAf39+f3+AgYKEhoeHh4WCfnt3dXFv' +
    'b3Bzd3yCiI6SlpiYlJCMiYmKjpKXmpmWkoyGf3hybmpoaWxwdXp/g4eKjIyLiYeFhIOBgH9/gICAgICAgICAgICAgICAgICAgICAgH9+fn19e3t7' +
    'enp6enh1c3Fwbm1tb3F0d3uAhYqPk5eYlpKOi4mJioyQlZmamJSOiYJ9d3JuamhnaGpscHN3enx9fn5+fn5/f39/f4CAgICAgICAgICAgICAgICA' +
    'gICAgIB/fn18e3l3dnVzcnFvbWppaGlqbW9ydXl9gYWKjpKUlJGNiYiHh4eJi4+Tl5eUj4mEf3p1cG1pZ2VlZWdpbXBydHV2eHl6fH1+f3+AgICA' +
    'gICAgICAgICAgICAgICAgICAf359fXt5eHZ0cW9tamhmZWVlaGptcHR4e3+Dh4uOjoyJhoWEhISEhIWHi4+RkY2JhH96dXFtaWZkYmJjZWhrbnBz' +
    'dHZ4eXx9fn9/gICAgICAgICAgICAgICAgICAgICAgIB/fn59e3p4dnNwbWtoZmRkZGZnam1wc3d7f4OGhoWDgX9/gIGBgYGAgYOFiYqJh4J+eXRw' +
    'a2lmZGJiY2VpbG9xdHZ4ent9fn5/gICAgICAgICAgICAgICAgICAgICAgICAgIB/f359e3l3dHFvbGpnZmZmZ2lrbXB0d3t9fX19fHt7fH1+f399' +
    'fHx8fX+AgYF/e3dzb2xpZ2ZlZWdpbHBydXd5e319fn+AgICAgICAgICAgICAgICAgICAgICAgICAgICBgYGBf359e3l3dXJwbWtqampqa21vcXN1' +
    'dnd3eHh4eXp8fX59fHt5eXl5enp6eXh1c3BubWxsa2ttb3J1eHp8fX5/gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgYKCgoKBgH9+fXp4' +
    'dnRycXBvbm5ub3BxcnN0dXZ2d3h5e319fXt6eXh3d3d2dnV0c3JycXFxcnJydHZ4en1/gICBgYGBgYGBgICAgICAgICAgICAgICAgICAgICAgICB' +
    'gYKCg4ODg4OCgoB/fHt4d3V0c3JwcHBxcnNzdHZ2d3h5ent8fXx7enl4d3d2dnV0c3Nzc3N0dXZ3d3l7fX+BgoODg4ODg4KBgYGAgICAgICAgICA' +
    'gICAgICAgICAgICAgYGCg4OEhISEhISDgX9+fHt5d3Z1c3NzdHR1dnd3eHl5ent8fH18fHt6enl5eHh3dnV1dHV1dnd5ent9f4CBg4SFhYSEhIOD' +
    'goGBgICAgICAgICAgICAgICAgICAgICAgIGBgoODhISEhISEg4OCgH99fHp5eHd3d3d4eHl5enp6ent7fHx9fHx8e3t7enp6eXl4eHd3eHh6e3x+' +
    'f4CCg4SFhYWEhISDg4KBgYCAgICAgICAgICAgICAgICAgICAgICBgYKCg4ODg4SEhIODgoGAf358e3t6enp7e3t8fHx8fHx8fH19fX19fXx8fHx8' +
    'fHx8e3t7ent7fH1+f4CCg4OEhISEhIODg4KCgYGAgICAgICAgICAgICAgICAgICAgICAgYGBgoKCgoKDg4ODg4KCgYB/fn19fX19fX5+fn5+fn5+' +
    'fn19fX19fX5+fn5+fn5+fn5+fX19fX5+f4CBgoODg4ODg4OCgoKCgoGBgICAgICAgICAgICAgICAgICAgICAgIGBgYGBgYGBgYKCgoKCgoGAf39/' +
    'f39/f39/f39/f39/fn5+fn5+fn5+fn9/f39/f39/f39/f39/f4CAgYKCgoKCgoGBgYGCgoGBgYCAgICAgICAgICAgICAgICAgICAgICAgYGBgYGA' +
    'gICBgYGBgYGAgICAf39/f4CAgICAf39/f39/fn5+fn5+fn9/f39/gICAgICAgIB/f4CAgICBgYGBgYGBgYGBgYGBgYCAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIB/f39/f39+fn5+fn9/f39/gICAgICAgICAgICAgICAgIGBgICAgICAgIGBgYCAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH9/f39/f39/f39/f39/f4CAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH9/f39/f39/f39/f4CAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH9/f39/' +
    'f39/gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA' +
    'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==');
  function row(a,b,c,d,t){
    const s=1-t;
    return (a*s*s*s+b*(4-6*t*t+3*t*t*t)+c*(4-6*s*s+3*s*s*s)+d*t*t*t)/6;
  }
  return (x,y)=>{
    if(x<=-276||x>=276||y<=-438||y>=258)return 0;
    const a=x/6+48,b=y/6+75,i=Math.floor(a),j=Math.floor(b);
    const u=a-i,k=i+j*97;
    const along=m=>row(data.charCodeAt(m-1),data.charCodeAt(m),data.charCodeAt(m+1),data.charCodeAt(m+2),u);
    return (row(along(k-97),along(k),along(k+97),along(k+194),b-j)-128)/6;
  };
})();
