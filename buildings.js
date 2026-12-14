'use strict';
function campusArchitecture(g){
  const {quad,tri,floor,tube,frame,segment,shade,layer,wall,rim}=g;
  const pi=Math.PI,deg=pi/180;
  // Rectangular and hipped roofs with pitched, tiled faces and a ridgeline.
  function roof(f,w,d,y,rise,style=1,color='615f5a',k=9,ornate=false){
    const {P}=f;
    const l=-w/2,r=w/2,b=-d/2,a=d/2,h=y+rise;
    const cut=style===2?0:Math.min(w*.42,d*.44);
    const A=P(l,y,a),B=P(r,y,a),C=P(r,y,b),D=P(l,y,b),L=P(l+cut,h,0),R=P(r-cut,h,0);
    const n=4.6,U=w/n,V=Math.hypot(a,rise)/n;
    if(style===3){
      for(let i=0;i<12;i++){
        const z0=-1+i/6,z1=z0+1/6,p=y+rise*(1-z0*z0),q=y+rise*(1-z1*z1);
        quad(P(l,p,z0*a),P(r,p,z0*a),P(r,q,z1*a),P(l,q,z1*a),color,16,[0,z0*d/4,U,d/24]);
      }
      return;
    }
    if(style===4){
      quad(A,B,P(r,h,b),P(l,h,b),color,k);
      return;
    }
    tri(A,B,R,color,k,[[0,V],[U,V],[U-cut/n,0]]);
    tri(R,L,A,color,k,[[U-cut/n,0],[cut/n,0],[0,V]]);
    tri(C,D,L,color,k,[[0,V],[U,V],[U-cut/n,0]]);
    tri(L,R,C,color,k,[[U-cut/n,0],[cut/n,0],[0,V]]);
    if(cut>.01){
      tri(B,C,R,color,k,[[0,V],[d/n,V],[a/n,0]]);
      tri(D,A,L,color,k,[[0,V],[d/n,V],[a/n,0]]);
    }else{
      tri(B,C,R,'c6b7a2',7,[[0,0],[d/4,0],[a/4,rise/4]]);
      tri(D,A,L,'c6b7a2',7,[[0,0],[d/4,0],[a/4,rise/4]]);
    }
    layer(1);
    f.box(0,h+.058,0,w-cut*2+.24,.167,.23,shade(color,.86),12);
    for(const sign of [-1,1])f.box(0,y-.08,sign*(a-.021),w,.178,.13,shade(color,.79),12);
    if(ornate){
      for(let x of [-1,1]){
        for(let z of [-1,1])tube(P(x*(w/2-cut),h+.09,0),P(x*w/2,y+.05,z*a),.12,.075,'535456',12,7);
        f.box(x*(w/2-cut),h+.18,0,.28,.37,.32,'505353',12);
      }
    }
    layer(0);
  }
  const solids=['d7caba','cfc1ae','ddd4c6','c8b2a2','c6b5a6','ddd3bd'];
  const roofing=['696968','676864','64645e','6b6763'];
  // Footprint profiles retain the component's base height as well as its top.
  function volume(v,city){
    const [id,p,H,b,n,k,hh,color,rc,[x,z,w,d,ang],glass]=v;
    if(id===375346946)return; // Granite base with the documented monument height
    if(id===377338599)return; // Open riverside colonnade, detailed in water.js
    const a=(w*d),library=x>=33&&x<118&&z<-108&&z>-166;
    const gym=x>=261&&x<=368&&z>15&&z<100;
    const office=x>36&&x<139&&z>-65&&z<-33;
    const sci=x>-263&&x< -169&&((z<-48&&z>-72)||(z>39&&z<66));
    const radial=id===113655509;
    const height=sci&&b===0?13.8:H;
    const hip=k&&hh>.135&&d>1.2&&w>1.45;
    const rise=sci?2.82:hip?Math.min(hh,height-b):0;
    const e=Math.max(b+.03,height-rise);
    if(e<=b||p.length<3)return;
    const translucent=!!glass||['85b3de','88b2cc','87b4e7'].includes(color);
    const masonry=office||library||color==='e1997b'||color==='cdaa9d'||id<0;
    const col=office?'aa6952':sci?'dfdace':library?b>=9?'8d998f':'c28065':gym?'d2ccbe':masonry?'bb856e':color||solids[Math.abs(id)%solids.length];
    const terracotta=['cdaa9d','d58c7c','e1997b'].includes(rc);
    const trim=sci?'dadbcd':masonry?'d2c6b3':'c3b9ad',roofC=rc&&rc!=='ffffff'?rc:roofing[id%4]||'7e7770';
    const mk=masonry?8:city?0:gym?16:7;
    const occupied=e-b>2.43&&w>4&&d>2.1&&a>23&&b<height-2.2;
    const levels=Math.max(1,Math.min(n,Math.round((e-b)/2.87)));
    const spacing=(e-b)/levels;
    layer(0);
    floor([p],e,hip?'857c71':roofC,city?0:12);
    if(b>.07)floor([p],b,'998d80');
    for(let i=0;i<p.length;i++){
      const a=p[(i+1)%p.length],c=p[i],len=Math.hypot(c[0]-a[0],c[1]-a[1]);
      if(len<.02)continue;
      wall(a,c,b,e,col,translucent?19:mk,translucent?[0,0,len/1.62,(e-b)/2.5]:null);
      if(!occupied||len<1.52||translucent)continue;
      const f=segment(a,c),l=-len*.5,r=len*.5;
      const bays=Math.max(1,Math.round(len/(sci?3.68:office?2.81:gym?3.91:library?2.12:city?3.48:3.16)));
      const step=len/bays;
      const ribbon=radial||library||gym||levels>=9||id<0;
      const ww=step*(ribbon?.90:sci?.584:office?.63:.605);
      const wh=Math.min(spacing*.68,spacing-(sci?1.42:1.16));
      const frameC=sci?'65645e':library?'6c7d7d':gym?'859196':office?'746656':id%2===0?'a0988c':'b4ab9b';
      if(city||radial){
        for(let j=0;j<levels;j++)
          f.panel(0,b+spacing*(j+.55),.085,len*.952,wh,frameC,radial?19:18,[0,.0,bays,1]);
        continue;
      }
      if(!hip&&len>3.3&&a&&height>2.8)f.panel(0,e-.14,.05,len,.22,shade(trim,.85),12);
      if(len<2.25&&i%2)continue;
      if(b<.53)f.panel(0,b+.28,.054,len,.58,shade(col,.65),12);
      // Glazing and recessed reveals. A full band is used for curtain walls.
      for(let j=0;j<levels;j++){
        const y=b+spacing*(j+.56);
        const hero=(library||office||sci||gym);
        if(ribbon){
          f.panel(0,y,.069,len*.966,wh,frameC,library?21:18,[0,0,bays,1]);
          if(len>12&&hero){
            layer(1);
            f.box(0,y-wh*.5-.065,.099,len,.134,.21,trim,12);
            layer(0);
          }
          continue;
        }
        for(let m=0;m<bays;m++){
          const u=l+(m+.5)*step;
          const door=j===0&&m===Math.floor(bays/2)&&b<.2&&bays>3&&len>12;
          const y1=door?b+.12:y-wh*.5,y2=y+wh*.5;
          const width=door?Math.min(step*.87,2.94):ww;
          f.panel(u,(y1+y2)*.5,.045,width,y2-y1,door?'484a44':frameC,door?19:18,[0,0,door?2:1,1]);
          if(len<3||city)continue;
          layer(1);
          f.panel(u,(y1+y2)*.5,.023,width+.183,y2-y1+.21,shade(trim,.69),12);
          if(door){f.box(u,y2+.14,.695,width+.64,.25,1.48,trim,12)}
          else if(hero||j<3){
            layer(2);
            f.box(u,y1-.066,.099,width+.235,.105,.259,trim,12);
          }
          layer(0);
        }
      }
    }
    if(hip){
      const f=frame(x,z,-ang*deg);
      roof(f,w+.57,d+.54,e,rise,k,sci?'575a5a':roofC,terracotta?14:9,sci);
    }
  }
  for(const v of SURVEY.context)volume(v,true);
  for(const v of SURVEY.buildings)volume(v,false);

  // The 2021 east gate. +local z is the street side, +local x faces north.
  // 22 m overall, 12 m clear opening, 15 m at the twin piers. Joints at .90 × .60 m.
  function gate(){
    const f=frame(369.0,-.062,pi/2+.0248),{P,box,sign,panel}=f;
    const stone='e1d8ca',cool='dad2c7',edge='b0a397',bronze='39352e';
    layer(0);
    for(let s of [-1,1]){
      // Solid pier with a pair of stepped offsets on the street front.
      box(8.5*s,7.5,-.175,5,15,8.8,stone,17);
      box(9.46*s,7.5,4.95,3.08,15,1.45,stone,17);
      box(7.448*s,7.5,4.573,1.07,15,.69,stone,17);
      box(8.488*s,.165,.04,5.08,.33,9.26,'988a7e',6);
      box(12.52*s,2,.29,3.03,4,6.31,cool,17);
      box(12.514*s,4.04,.29,3.1,.128,6.45,'afa699',6);
      box(12.57*s,1.28,3.456,1.05,2.53,.082,'393532',0);
      box(13.29*s,1.28,3.459,.285,2.53,.082,'555751',18);
      box(12.75*s,2.74,4.045,2.2,.085,1.3,'3e403c',20);
      // Two deep slots beside three short stone fins.
      for(let i=0;i<2;i++){
        const u=(7.486+i*.837)*s;
        box(u,13.64,i?5.72:4.97,.196,2.71,.211,'afa395',17);
        box(u+.145*s,14.19,i?5.765:5.016,.274,1.62,.238,'eee5d9',17);
      }
      for(let j=0;j<3;j++){
        const y=1.56+j*3.24;
        // Recessed portholes visible from below the arch.
        tube(P(s*5.96,y,-3.36),P(s*5.805,y,-3.36),.445,.443,'564e45',20,32,true);
        tube(P(s*5.81,y,-3.36),P(s*5.785,y,-3.36),.377,.379,'19222a',0,32,true);
      }
      const q=frame(...f.X(11.014*s,.05),f.a+s*pi/2);
      q.panel(0,8.46,0,.824,8.9,'433c36');
      q.box(-.4,8.46,.073,.046,8.9,.151,'b4a793',12);
      q.box(.4,8.46,.073,.046,8.9,.151,'91887e',12);
      q.box(0,4.08,.106,.82,.184,.206,'76695d',12);
    }
    const cut=x=>7.84+2.63*Math.max(0,1-(x/5.29)**2);
    const apex=12.78,num=72;
    for(let i=0;i<num;i++){
      const u=-6.013+i*12.026/num,v=-6.013+(i+1)*12.026/num;
      const lo=cut(u),hi=cut(v);
      for(const z of [-1.476,1.476]){
        const a=P(u,lo,z),b=P(v,hi,z),c=P(v,apex,z),d=P(u,apex,z);
        tri(a,b,c,stone,17,[[u/.9,lo/.6],[v/.9,hi/.6],[v/.9,apex/.6]]);
        tri(c,d,a,stone,17,[[v/.9,apex/.6],[u/.9,apex/.6],[u/.9,lo/.6]]);
      }
      quad(P(u,lo,1.476),P(v,hi,1.476),P(v,hi,-1.476),P(u,lo,-1.476),'c6b293',17,[u/.9,0,(v-u)/.9,4.1]);
      for(const z of [-1.405,1.405]){
        quad(P(u,lo-.038,z-.065),P(v,hi-.038,z-.065),P(v,hi-.038,z+.065),P(u,lo-.038,z+.065),'675d4b');
      }
    }
    box(0,apex+.018,0,12.12,.05,3.021,'cec0b0',6);
    // Cast lettering, backing shadow and flagstaff. Approximate brush face.
    for(const rot of [0,pi]){
      const q=frame(f.x,f.z,f.a+rot);
      q.sign(0,.027,11.542,1.503,18.58,1.286,'6f461d');
      q.sign(0,0,11.579,1.55,18.58,1.286,'dda240');
    }
    f.pole(0,12.52,0,.055,3.79,'aea290',20,13,.035);
    box(0,12.814,0,.224,.35,.223,'a79887',6);
    // Cloth is tessellated on a curled profile, with a static breeze.
    function flagPt(t,y,extra=0){return P(-t*2.176,16.227-y*1.447-.295*t+.108*Math.sin(t*5)*y,.18*Math.sin(t*9-.38*y)+.215*t+extra)}
    for(let j=0;j<5;j++)for(let i=0;i<24;i++){
      const a=i/24,b=(i+1)/24,c=j/5,d=(j+1)/5;
      quad(flagPt(a,c),flagPt(b,c),flagPt(b,d),flagPt(a,d),'ce1220');
    }
    function star(x,y,r,a){
      for(let i=0;i<10;i++){
        const p=k=>flagPt(x+Math.cos(a+k*.62831853)*r*(k%2?.39:1)*.667,y+Math.sin(a+k*.62831853)*r*(k%2?.39:1),.024);
        tri(flagPt(x,y,.024),p(i),p(i+1),'ffdb52');
      }
    }
    star(1/6,.25,.15,-pi/2);
    for(const [x,y]of [[10,2],[12,4],[12,7],[10,9]])star(x/30,y/20,.05,Math.atan2(5-y,5-x));
    layer(2);
    for(let s of [-1,1]){
      for(let j=0;j<2;j++){
        const u=9.135*s,y=1.65+.58*j;
        box(u,y,5.711,.731,.421,.061,j?'bc8738':'928f86',20);
        for(let i=-1;i<=1;i++)panel(u,y+i*.064,5.747,i===-1?.37:.49,.014,'544935');
      }
      // Leave the middle clear for virtual passage. Folded steel gates on the side.
      for(let i=0;i<14;i++){
        const u=s*(5.73-.141*i);
        box(u,1.045,-.589,.064,2.042,.38,'363530',20);
        if(i>0){
          for(const a of [-1,1])tube(P(u,.128,-.59+a*.187),P(u+s*.141,1.9,-.59+a*.187),.018,.017,'4a4842',0,5);
        }
      }
      for(let j=0;j<3;j++){
        const u=s*(4.27+.682*j);
        box(u,.051,-.612,.285,.101,.62,'393738');
      }
      for(let i=0;i<43;i++){
        const u=s*(14.07+.182*i);
        box(u,.99,1.236,.052,1.96,.047,bronze,20);
      }
      for(let y of [.215,1.84])box(s*17.9,y,1.236,7.8,.077,.082,bronze,20);
    }
    for(let i=-6;i<=6;i++){
      if(Math.abs(i)<2)continue;
      const u=i*1.41;
      f.pole(u,.018,9.2,.089,.807,'696966',20,12);
      f.pole(u,.61,9.2,.092,.079,'a83624',0,12);
    }
    layer(0);
  }
  gate();

  function windowSet(f,x,y,z,w,h,c='4b4740',m=18,count=1){
    f.panel(x,y,z+.011,w+.235,h+.24,'877f74',7);
    f.panel(x,y,z+.038,w,h,c,m,[0,0,count,1]);
    layer(1);
    if(m===19){
      const foot=y-h*.5,bay=w/count,doorHeight=Math.min(2.52,h-.17);
      const color='56473b';
      f.box(x,foot+.09,z+.065,w,.176,.091,color,20);
      f.box(x,foot+doorHeight,z+.093,w,.086,.141,color,20);
      for(let j=0;j<=count;j++){
        const u=x+(j-count*.5)*bay;
        f.box(u,y,z+.073,.065,h,.114,color,20);
        if(j<count){
          f.box(u+bay/2,foot+.359,z+.083,bay,.286,.078,color,20);
          if(h>4)f.box(u+bay/2,foot+doorHeight+1.56,z+.081,bay,.078,.106,color,20);
          layer(2);
          const a=j%2?u+.133:u+bay-.133;
          for(let y of [.917,1.392])f.box(a,foot+y,z+.166,.037,.042,.166,'b39464',20);
          f.pole(a,foot+.895,z+.245,.019,.522,'d7b579',20,8);
          layer(1);
        }
      }
    }else{
      f.box(x,y-h/2-.103,z+.092,w+.36,.109,.24,'c9bda9',12);
      layer(2);
      f.box(x,y+h/2+.059,z+.071,w+.25,.114,.145,'b6ab95',12);
      if(m===18)f.box(x,y+.264*h,z+.072,w,.045,.064,c);
      if(m===21)for(const s of [-1,1])f.box(x+s*w/6,y,z+.067,.05,h,.048,c);
      layer(1);
    }
    for(let s of [-1,1])f.box(x+s*(w*.5+.048),y,z+.059,.094,h+.18,.127,'b1a591',12);
    layer(0);
  }
  function steps(f,w,z,h,n){
    for(let i=0;i<n;i++){
      const e=h*(i+1)/n;
      f.box(0,e*.5,z-.159-i*.328,w-.14*i,e,.336,'aaa297',6);
      f.box(0,e-.025,z-.008-i*.328,w-.143*i,.051,.026,'8b8172',6);
    }
  }
  function pillar(f,x,v,y,h,rad,style=1){
    const stone='e7e1d6';
    f.box(x,y+.079,v,rad*2.87,.158,rad*2.87,'c5bbab',7);
    f.pole(x,y+.15,v,rad*1.32,.098,'d1cabb',7,16);
    f.pole(x,y+.239,v,rad*1.12,.11,stone,7,16,rad);
    f.pole(x,y+.31,v,rad,h-.818,stone,7,20,rad*.865);
    f.pole(x,y+h-.52,v,rad*.91,.15,'e7e0d3',7,16);
    f.pole(x,y+h-.38,v,rad,.16,'d7cfc1',7,20,rad*1.295);
    f.box(x,y+h-.153,v,rad*2.82,.274,rad*2.82,stone,7);
    if(style){
      layer(2);
      for(const s of [-1,1]){
        const x0=x+s*rad*1.2,y0=y+h-.26;
        tube(f.P(x0,y0,v-rad*1.19),f.P(x0,y0,v+rad*1.24),rad*.57,rad*.57,'ede6d9',7,12,true);
        for(let j=0;j<2;j++)tube(f.P(x0,y0,v+rad*1.239+j*.02),f.P(x0,y0,v+rad*1.26+j*.02),rad*(.388-j*.218),rad*(.388-j*.218),j?'fff4e5':'aca390',7,14,true);
      }
      layer(0);
    }
  }
  function entablature(f,w,y,z,d,h,c='e9e1d5'){
    f.box(0,y+h*.5,z,w,h,d,c,7);
    for(const [v,a,b] of [[.07,.132,.11],[.21,.044,.09],[.78,.071,.13],[.879,.083,.18],[.977,.12,.32]]){
      f.box(0,y+v*h,z,w+b*2,a,d+b,c,7);
    }
    layer(2);
    for(let x=-w*.48;x<w*.49;x+=.236)f.box(x,y+h*.814,z+d*.5+.074,.114,.095,.072,'e8dfcf',7);
    layer(0);
  }
  // Qunxian Hall. The historical three-storey wings are set forward of its portico.
  function qunxian(){
    const f=frame(287.56,-115.68,.071),{box,panel,sign}=f;
    const chalk='eeeae2',cool='e6e3db';
    box(0,6.06,-.88,61.14,12.12,16.82,chalk,17);
    const back=frame(f.x,f.z,f.a+pi);
    for(let i=-9;i<=9;i++)for(let j=0;j<3;j++)windowSet(back,3.14*i,2.32+3.788*j,9.29,1.78,2.27);
    for(let s of [-1,1]){
      box(s*25.14,6.15,9.295,10.82,12.3,3.60,cool,17);
      box(s*25.14,12.294,9.291,11.04,.353,3.85,'d5d1c8',7);
      box(s*25.14,4.075,11.07,10.87,8.05,.363,'f0ede7',17);
      for(let k=0;k<3;k++){
        for(let j=0;j<3;j++)windowSet(f,(21.94+k*3.22)*s,2.28+3.78*j,j<2?11.266:11.108,1.74,2.28);
        box((21.18+k*3.97)*s,4.16,11.42,.402,7.51,.368,chalk,7);
      }
      for(let k=0;k<4;k++){
        for(let j=0;j<3;j++)windowSet(f,(7.495+k*3.31)*s,2.28+3.78*j,7.55,1.924,2.37);
        const u=(9+k*3.31)*s;
        box(u,4,7.739,.354,7.85,.377,cool,17);
        box(u,7.703,7.82,.591,.212,.521,chalk,7);
      }
      const side=frame(...f.X(s*30.585,-.428),f.a+s*pi/2);
      for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)windowSet(side,i*3.36,2.28+3.78*j,0,1.77,2.28);
      box(s*25.12,8.26,11.211,10.96,.4,.519,chalk,7);
      box(s*25.12,.397,11.278,11,.795,.262,'c4b9a9',6);
    }
    for(let x of [-4.1,0,4.1]){
      for(let j of [1,2])windowSet(f,x,2.28+3.78*j,7.55,2.06,2.35,'5a544c',18);
      windowSet(f,x,1.798,7.568,2.108,2.89,'604a38',19,3);
    }
    box(0,11.947,-.81,61.35,.42,17.19,'dedace',7);
    box(0,12.232,-.826,61.026,.259,17.005,'bbb7ad',12);
    box(0,8.187,7.72,39.73,.446,.539,'e6dfd5',7);
    box(0,8.421,7.84,39.95,.137,.538,'f8f3ec',7);
    box(0,11.68,7.713,39.86,.199,.565,'e1dbd2',7);
    box(0,12.347,7.801,39.97,.164,.313,'f5ece1',7);
    box(0,.304,9.447,11.78,.607,4.109,'b8afa3',6);
    steps(f,12.46,12.54,.602,4);
    for(const x of [-5.177,-1.724,1.724,5.177])pillar(f,x,11.012,.61,7.31,.404);
    entablature(f,12,7.92,9.702,4.32,1.17);
    box(0,3.766,7.657,1.92,.546,.115,'7c4925',12);
    sign(1,0,3.767,7.734,6.944,.441,'e5b568');
    for(let u of [-5.74,5.74])box(u,4.13,7.68,.548,7.349,.28,'e8e3db',17);
    for(let i=0;i<=9;i++)box((i-4.5)*4.229,12.558,7.47,.443,.71,.68,chalk,7);
  }
  qunxian();
  function siqun(){
    const f=frame(236.47,-76.117,pi/2+.054),{box,P,sign}=f;
    const stone='eee2cd',brick='bc684b';
    box(0,4.869,-21.65,19.95,9.738,43.43,brick,13);
    box(0,.44,-21.61,20.128,.86,43.6,'b1a691',12);
    const peak=13.4;
    for(let z of [.086,-43.427]){
      tri(P(-9.97,9.7,z),P(9.97,9.7,z),P(0,peak,z),brick,13,[[0,0],[12,0],[6,2.69]]);
    }
    for(let s of [-1,1]){
      quad(P(s*10.32,9.87,1),P(0,13.659,1),P(0,13.659,-44),P(s*10.32,9.87,-44),'595650',9,[0,0,2.65,10.4]);
      for(let z of [.75,-43.785]){
        for(let i=0;i<3;i++)quad(P(0,13.66-i*.167,z+.043*i),P(s*10.31,9.868-i*.167,z+.043*i),P(s*10.31,9.707-i*.167,z+.043*i),P(0,13.49-i*.167,z+.043*i),stone,7);
      }
      const side=frame(...f.X(s*9.986,-21.62),f.a+s*pi/2);
      for(let i=-4;i<=4;i++){
        windowSet(side,i*4.42,4.755,0,2.074,6.266,'393c38',21);
        side.box(i*4.42-1.798,4.98,.095,.676,9.337,.383,'a95c40',13);
      }
      side.box(0,9.476,.284,44,.45,.863,stone,7);
      box(s*7.938,4.88,.44,3.925,9.34,.741,'ae5c3e',13);
      windowSet(f,s*7.869,3.597,.847,1.59,4.103,'383637',21);
      windowSet(f,s*7.869,8.09,.848,1.59,1.798,'4c463e',18);
      box(s*7.938,9.409,.537,4.671,.668,1.171,stone,7);
    }
    // The glazed fanlight has a circular segment and radial mullions.
    const up=x=>7.885+2.61*Math.sqrt(Math.max(0,1-(x/4.821)**2));
    for(let i=0;i<42;i++){
      const x=-4.821+i*9.642/42,q=x+9.642/42;
      quad(P(x,7.787,.256),P(q,7.787,.256),P(q,up(q),.256),P(x,up(x),.256),'706e65',20);
      quad(P(x,up(x),.322),P(q,up(q),.322),P(q,up(q)+.343,.322),P(x,up(x)+.343,.322),stone,7);
      if(i%4===1)tube(P(0,7.657,.332),P(x,up(x),.331),.04,.04,'48453d',0,6);
    }
    box(0,7.725,.31,9.72,.233,.327,stone,7);
    for(let i of [-1,0,1])windowSet(f,i*3.265,3.53,.354,3.14,5.746,'48362f',19,4);
    box(0,.254,3.067,11.235,.51,5.85,'9a9082',6);
    steps(f,12.05,6.798,.516,3);
    for(let x of [-4.803,-1.601,1.601,4.803])pillar(f,x,5.166,.52,5.749,.298,0);
    entablature(f,10.998,6.263,3.046,5.499,1.434,stone);
    sign(2,0,6.949,5.812,17.806,.776,'74251e');
  }
  siqun();

  function science(){
    const f=frame(-218.59,-4.83,pi/2-.014);
    const {P,box,sign}=f;
    box(0,6.14,-.8,84.08,12.28,16.73,'dad6c9',17);
    box(0,7.97,0,20.52,15.94,20.94,'e1dcd0',17);
    for(let side of [-1,1]){
      const q=frame(f.x,f.z,f.a+(side<0?pi:0));
      for(let i=-1;i<=1;i++){
        const y=i*3.793+9.736;
        for(let x of [-7.544,-3.16,0,3.16,7.544])windowSet(q,x,y,10.491,x===0?2.407:1.55,2.361,'464940',21);
      }
      for(let s of [-1,1]){
        const z=side<0?9.196:7.594;
        for(let i=0;i<8;i++){
          const x=(12.296+i*3.842)*s;
          for(let j=0;j<3;j++){
            windowSet(q,x,2.558+j*3.55,z,2.183,2.333,'57594e',21);
            if(j<2)q.panel(x,4.27+j*3.55,z+.056,1.956,.837,'c0bbae',7);
          }
          q.box(x+s*1.679,6.32,z+.166,.481,11.243,.47,'c6c2b7',17);
        }
        q.box(s*26.078,11.981,z+.335,32.31,.379,.877,'b6ad9b',7);
        q.box(s*26.144,.503,z+.169,32,.99,.394,'99917f',12);
        windowSet(q,s*7.49,2.104,10.492,1.608,2.24,'444944',21);
      }
      for(const yy of [7.82,11.615])for(const x of [-3.08,0,3.08]){
        const w=x===0?2.64:2.263;
        q.box(x,yy,10.527,w,1.158,.17,'d4cfc1',7);
        q.panel(x,yy,10.62,w-.194,.936,'ddd8ce',7);
        for(const k of [-1,1])q.box(x,yy+.496*k,10.628,w-.099,.059,.048,'c9c4b4',7);
      }
      for(let x of [-4.447,-1.585,1.585,4.447])q.box(x,9.779,10.741,.548,11.148,.603,'c9c5b7',17);
      for(let x of [-3.32,0,3.32])windowSet(q,x,1.825,10.588,2.356,2.865,'413931',19,2);
      for(let x of [-4.797,-1.639,1.639,4.797])q.box(x,1.958,12.706,.442,3.911,.463,'bfb7a6',17);
      q.box(0,3.941,11.83,11.936,.463,3.13,'70695e',12);
      q.box(0,4.446,13.34,11.502,.112,.08,'544d3b',20);
      for(let i=-16;i<=16;i++)q.box(.347*i,4.298,13.334,.054,.343,.051,'514b3b');
      q.box(0,15.484,10.737,21.19,.596,.791,'c6bca6',7);
      q.box(0,.266,11.79,12.172,.536,3.566,'a6a18e',6);
      steps(q,13.274,14.627,.543,4);
      if(side>0)q.sign(5,0,3.895,13.42,10.45,.406,'eadfc6');
    }
    for(let s of [-1,1]){
      const q=frame(...f.X(s*26.09,-.8),f.a);
      roof(q,32.61,18.48,12.27,2.498,2,'505253',9);
    }
    // The lower hip encloses a steeper transverse gable. The two footprints
    // correspond to the mapped central 4-storey block and its smaller roof part.
    const tile='53575a',edge='494c4c',peak=20.24;
    for(let face=0;face<4;face++){
      const front=face%2===0;
      const q=frame(f.x,f.z,f.a+face*pi/2);
      const point=(u,v,dh=0)=>{
        const a=11.52-4.20*v,b=11.79-5.53*v;
        const curl=Math.pow(Math.abs(u),9)*.688*Math.pow(1-v,2);
        return q.P(u*(front?a:b),15.94+.426*v+.528*v*v+curl+dh,front?b:a);
      };
      for(let i=-10;i<10;i++){
        const a=i*.1,b=a+.1;
        for(let j=0;j<3;j++){
          const c=j/3,d=(j+1)/3;
          quad(point(a,c),point(b,c),point(b,d),point(a,d),tile,9,[a*3.3,c*1.52,.33,.507]);
        }
        quad(point(a,0,-.255),point(b,0,-.255),point(b,0),point(a,0),edge,12);
        quad(point(a,.36,-.5),point(b,.36,-.5),point(b,0,-.255),point(a,0,-.255),'746153',10);
      }
      if(front){
        for(let j=0;j<7;j++){
          const top=v=>q.P(7.32,16.894+3.346*(.635*v+.365*v*v),6.26*(1-v));
          const a=top(j/7),b=top((j+1)/7);
          const left=t=>q.P(-7.32,16.894+3.346*(.635*t+.365*t*t),6.26*(1-t));
          quad(left(j/7),a,b,left((j+1)/7),tile,9,[0,j*.26,4.216,.26]);
        }
      }else{
        tri(q.P(-6.26,16.894,7.292),q.P(6.26,16.894,7.292),q.P(0,peak,7.292),'a79984',7);
      }
      q.box(0,15.737,10.71,21.6,.26,.66,'795548',10);
      if(face===0)q.box(0,15.995,0,20.82,.238,21.46,'726757',10);
      layer(1);
      for(let i=0;i<6;i++)tube(point(1,i/6,.082),point(1,(i+1)/6,.082),.138,.134,'515457',12,8);
      for(let i=-3;i<=3;i++)q.box(i*3.044,15.542,10.935,.39,.456,.741,'c1b79f',7);
      layer(0);
    }
    box(0,peak+.089,0,14.88,.313,.356,'414646',12);
    layer(1);
    for(const s of [-1,1]){
      const x=s*7.29;
      for(const t of [-1,1]){
        const rim=u=>P(x,16.991+3.346*(.635*u+.365*u*u),t*6.26*(1-u));
        for(let i=0;i<7;i++)tube(rim(i/7),rim((i+1)/7),.142,.146,edge,12,9);
      }
      box(x,peak+.327,0,.486,.718,.466,'52565a',12);
      box(x-s*.28,peak+.46,0,.406,.415,.482,'505558',12);
      box(x,peak+.698,0,.634,.131,.544,'585b5a',12);
      for(const t of [-1,1]){
        box(x,peak+.427,t*.254,.293,.274,.064,'a39d8c',7);
        box(x,peak+.427,t*.294,.135,.145,.043,edge);
      }
      f.pole(x,peak+.75,0,.027,1.22,'737467',20,7);
    }
    layer(0);
  }
  science();
  function library(){
    const f=frame(87.1,-110.84,.0332);
    const {box,panel,sign}=f;
    // Glazed entrance behind a pale granite beam.
    box(0,4.001,2.063,19.25,8.058,.379,'766f60',19);
    panel(0,4.21,2.294,19.15,7.845,'746e61',19,[0,0,9,5]);
    for(let i=-4;i<=4;i++)box(i*2.149,4.2,2.358,.085,7.862,.134,'aba696',20);
    for(let j=0;j<=5;j++)box(1.498,.742+j*1.445,2.371,15.67,.058,.135,'817a6d',20);
    for(const x of [-2.89,-.74,3.552,5.69]){
      box(x,3.099,2.433,2.14,.113,.118,'a49b87',20);
      box(x,1.829,2.439,.061,2.358,.118,'887d6f',20);
      for(const s of [-1,1]){
        f.pole(x+s*.126,1.453,2.61,.024,.89,'c4a779',20,7);
        for(const y of [1.48,2.31])box(x+s*.126,y,2.526,.033,.04,.184,'ab967a',20);
      }
    }
    box(-8.21,4.965,3.364,4.227,9.96,2.35,'ece9df',17);
    box(9.76,4.89,3.647,1.242,9.81,1.739,'f3ede1',17);
    box(.34,9.281,3.451,23.74,2.65,3.409,'f5eee2',17);
    sign(3,2.4,9.316,5.181,27.62,1.459,'23354a');
    f.pole(2.21,.12,4.445,.338,7.99,'eae5d7',17,16);
    for(let i=0;i<3;i++){
      panel(-8.124,7.419-i*1.316,4.562,.743,.737,'233747',23,[.5+(i-1)*352/2048-.033,.87495,.066,-.1249],'sign');
    }
    for(let i=0;i<36;i++){
      const a=i*pi/18,b=(i+1)*pi/18;
      tube(f.P(-8.175+.681*Math.sin(a),9.286+.681*Math.cos(a),5.2),f.P(-8.175+.681*Math.sin(b),9.286+.681*Math.cos(b),5.2),.057,.055,'213343',0,4);
    }
    for(let s of [-1,1])tube(f.P(-8.175,9.806,5.18),f.P(-8.175+s*.396,8.947,5.18),.067,.067,'1c3046',0,6);
    for(const s of [-1,1]){
      tube(f.P(-8.17,8.951,5.2),f.P(-8.175+s*.39,8.951,5.2),.042,.041,'172b40',0,6);
      tube(f.P(-8.17,9.047,5.2),f.P(-8.175+s*.315,9.078,5.2),.032,.032,'172b40',0,6);
      tube(f.P(-8.17,9.589,5.2),f.P(-8.175+s*.014,9.166,5.2),.04,.032,'1c3046',0,6);
    }
    box(0,.348,4.067,22.787,.7,3.38,'aca493',6);
    steps(f,23.699,7.224,.707,5);
    const tower=frame(85.37,-144.71,.031);
    tower.box(0,15.381,0,27.239,29.99,1.28,'bd7252',13);
    for(let j=0;j<9;j++){
      const y=2.43+j*3.229;
      tower.panel(0,y,.682,26,1.367,'697f89',18,[0,0,16,1]);
      tower.box(0,y+.723,.783,26.29,.165,.316,'727e82',12);
    }
    for(let i=-3;i<=3;i++)tower.box(i*4.349,15.5,.828,.423,30.782,.658,'98a1a0',16);
    tower.box(0,30.787,.661,27.675,1.168,1.061,'afa999',12);
    for(let i=0;i<2;i++){
      const x=14.287+i*.338;
      tower.box(x,16.989,.264,1.019,33.071,1.788,'808991',16);
    }
    const office=frame(87.142,-35.107,.016);
    office.box(0,3.72,0,11,7.235,.3,'b98366',8);
    for(let i=-1;i<=1;i++){
      windowSet(office,i*2.78,1.74,.212,2.073,2.876,'493b31',19,2);
      windowSet(office,i*2.78,5.183,.212,1.701,2.205,'837968',21);
    }
    office.box(0,3.594,1.229,9.837,.343,2.933,'d7cbb4',12);
    for(let x of [-4.45,4.45])office.box(x,1.803,2.402,.427,3.637,.499,'d9c8b1',17);
    office.box(0,6.97,.297,11.424,.344,.861,'c6b9a5',12);
    steps(office,10.628,3.997,.364,3);
  }
  library();
  forecourtMonument(g);
  layer(0);
}
