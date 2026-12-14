'use strict';
function icon(name) {
  const d={
    layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
    walk:'<circle cx="14" cy="4" r="1.7" fill="currentColor"/><path d="m6 13 1.4-4L12 7l4 5 3.5.5M12 7l-1.7 7 4 2.5 1 5M10.5 13 8 18l-3 3"/>',
    route:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H17a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h8.5"/>',
    sun:'<circle cx="12" cy="12" r="4.1" fill="currentColor"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    sunset:'<path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v3M3 7l2 2m14 0 2-2"/>',
    moon:'<path d="M20.8 13.8A9 9 0 0 1 10 3.2a9 9 0 1 0 10.8 10.6Z"/>',
    mute:'<path d="M11 4 6 9H3v6h3l5 5zM16 10l5 5m0-5-5 5"/>',
    volume:'<path d="M11 4 6 9H3v6h3l5 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    expand:'<path d="M3 9V4h5M16 4h5v5M3 15v5h5m8 0h5v-5"/>',
    shrink:'<path d="M3 9h6V3M15 3v6h6M3 15h6v6m6 0v-6h6"/>',
    help:'<circle cx="12" cy="12" r="9.4"/><path d="M9.3 9a2.85 2.85 0 1 1 4 2.5c-1 .6-1.3 1-1.3 2M12 17h.01"/>',
    down:'<path d="m6 9 6 6 6-6"/>',plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
    focus:'<circle cx="12" cy="12" r="7.2"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
    pin:'<path d="M20 10c0 5.2-8 12-8 12S4 15.2 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
    prev:'<path d="M5 5v14m14-14L8 12l11 7z" fill="currentColor"/>',next:'<path d="M19 5v14M5 5l11 7-11 7z" fill="currentColor"/>',
    pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
    openMap:'<path d="M3 10V4h6m6 0h6v6M3 14v6h6m6 0h6v-6"/>',
    gate:'<path d="M3 21V4h5v17M16 21V4h5v17M8 6h8m-8 6q4-5 8 0M2 21h20"/>',
    hall:'<path d="M2 10 12 3l10 7H2zM5 11v8m5-8v8m4-8v8m5-8v8M2 21h20"/>',
    columns:'<path d="M3 6h18v4H3zM5 11v8m5-8v8m4-8v8m5-8v8M2 21h20M7 3h10"/>',
    brick:'<path d="M3 21V5h12v16M15 10h6v11M7 9h1m3 0h1m-5 4h1m3 0h1m-5 4h1m3 0h1M2 21h20"/>',
    wave:'<path d="M2 7q2-3 5 0t5 0 5 0 5 0M2 12q2-3 5 0t5 0 5 0 5 0M2 17q2-3 5 0t5 0 5 0 5 0"/>',
    tree:'<path d="M12 21v-6m-8 0 4-5H6l6-8 6 8h-2l4 5H4Z"/>',
    book:'<path d="M12 6C8 3 5 4 2 4v15c3-1 6-1 10 1 4-2 7-2 10-1V4c-3 0-6-1-10 2v14"/>',
    ball:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M12 5v4m0 6v4M2 10h3v4H2m20-4h-3v4h3"/>',
    bridge:'<path d="M2 10q10-8 20 0M2 13q10-8 20 0M5 5v12m14-12v12M2 20h20"/>',
    drag:'<path d="M8 12V4a1.5 1.5 0 1 1 3 0v7-4a1.5 1.5 0 1 1 3 0v4-2a1.5 1.5 0 1 1 3 0v3-1a1.5 1.5 0 0 1 3 0v4a7 7 0 0 1-7 7h-1q-4 0-6-4l-3-5q1-2 3-1l2 2z"/>',
    mouse:'<rect x="5.7" y="2" width="12.6" height="20" rx="6.3"/><path d="M12 6v4"/>',
    key:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1m4 0h.1m4 0h.1m4 0h.1M6 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8"/>'
  };
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85">'+(d[name]||d.hall)+'</svg>';
}
// Small, original illustrated landmark keys in the quick-travel strip.
function drawing(id){
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const tree=(x,y,s=1,shade='#478462')=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0-12V0" stroke="#875136" stroke-width="1.6"/><path fill="'+shade+'" d="M-1-24Q-10-6-1-5Q8-6-1-24"/><path fill="#95b951" d="M-1-24Q-9-7-1-6"/></g>';
  const windows=(x,y,w,h,n,step,fill='#465d66')=>repeat(n,i=>'<rect x="'+(x+i*step)+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>');
  const t=tree(9,40,.9)+tree(69,40,1.2)+tree(74,40,.76,'#347053');
  const garden='<path fill="#9ebf6f" d="m2 39 31-5 43 4-36 6z"/>'+t;
  let art={
    home:'<path fill="#80b658" d="M1 31 32 16l47 11-33 18z"/><path fill="#59baba" d="M19 42q27-12 20-23l7 2q4 9-17 22z"/><path fill="none" stroke="#fcefd8" stroke-width="3" d="M11 26 61 37M23 21l46 12"/><path fill="#e9c6a0" d="M18 15h17v14H18zM47 19h17v13H47z"/><path fill="#c45f3d" d="M13 17 24 11l12 3 2 6zm31 5 6-5 15 1 3 5z"/>'+windows(21,20,2,6,3,5)+windows(50,25,2,5,3,5)+tree(10,35,1)+tree(43,27,1.12)+tree(68,34,.97)+tree(52,40,.82),
    gate:garden+'<path fill="#b89c7a" d="M18 9h13v30H18zM48 9h13v30H48zM31 14h17v15Q40 19 31 29Z"/><path fill="#f3dfb9" d="M15 9h12v30H15zm34 0h10v30H49zM27 12h22v13Q38 15 27 25z"/><path stroke="#ae7644" stroke-width="1.5" d="M16 9h12m20 0h11M13 39h16m18 0h15"/>'+windows(30,15,2,2.5,6,2.9,'#ac4d33')+windows(18,10,1,8,3,2.5,'#bf9c77')+windows(51,10,1,8,3,2.5,'#bf9c77')+'<path d="M38 12V4" stroke="#805f4a"/><path d="M38 4h8l-1 4h-7Z" fill="#d5392c"/>',
    qunxian:garden+'<path fill="#eacfaa" d="M10 17h58v22H10z"/><path fill="#aa6a46" d="M8 17 16 12h46l8 5z"/>'+repeat(3,i=>windows(14,19+i*6,3,4,11,4.85))+'<path fill="#f7ecd0" d="M25 22h28v3H25zM23 38h32v2H23z"/>'+windows(27,23,3,15,4,7.2,'#fff8dc')+'<path stroke="#b68d65" stroke-width="1" d="M8 17h62m-47 4h32m-34 20h36"/>',
    siqun:garden+'<path fill="#b44932" d="M16 39V18l23-9 23 9v21z"/><path stroke="#713e30" stroke-width="2.5" d="m12 18 27-11 27 11" fill="none"/><path fill="#334b56" d="M29 22v-4q10-8 20 0v4Zm-1 2h22v15H28z"/>'+windows(20,21,4,14,2,34)+'<path fill="#fff0c9" d="M24 22h30v4H24zM22 38h34v2H22z"/>'+windows(26,25,2.5,13,4,7.64,'#fff5dc'),
    river:'<path d="M1 35Q16 28 40 30t37 6Q52 46 5 40Z" fill="#58b6bb"/>'+tree(12,34,1.28)+tree(21,32,.89)+tree(66,35,1.12)+tree(71,35,.71)+'<path d="M9 35q30-21 59 0v4q-29-18-59 0Z" fill="#9a7157"/><path d="M9 33q30-21 59 0v4q-29-19-59 0Z" fill="#ffebbc"/><path d="M8 29q30-21 61 0M13 26v6m49-6v6M23 21v6m31-6v6M38 17v6" fill="none" stroke="#ad5137" stroke-width="2"/><path d="M13 39h10m12 3h7m5-4h9" stroke="#dcf3e9" stroke-width="1.7"/>',
    library:garden+'<path fill="#d09269" d="M21 8h36v31H21z"/><path fill="#d9d4be" d="M18 7h41v3H18zm-6 18h52v14H12Z"/>'+repeat(3,i=>windows(24,12+i*4,6,2.6,4,8)) + windows(13,28,4,9,9,5.7)+'<path d="M26 26h24v13H26Z" fill="#354d59"/><path stroke="#fff3ca" d="M25 39V26h26v13" stroke-width="4" fill="none"/>'+windows(31,25,3,2,3,6,'#865749'),
    field:t+'<g transform="rotate(-10 39 28)"><ellipse cx="39" cy="30" rx="35" ry="13" fill="#ce6142"/><ellipse cx="39" cy="29" rx="31" ry="10" fill="none" stroke="#ffdeb7"/><ellipse cx="39" cy="29" rx="28" ry="8.7" fill="#81b44d"/><path d="M19 24h40v10H19Zm20 0v10" stroke="#fff8e4" stroke-width="1.2" fill="none"/><ellipse cx="39" cy="29" rx="5" ry="3" stroke="#fff4df" fill="none"/></g>',
    science:garden+'<path d="M12 20h54v19H12z" fill="#ebdabe"/><path fill="#445461" d="m8 21 6-6h49l6 6z"/>'+repeat(2,i=>windows(15,24+7*i,3,5,10,5))+'<path d="M29 13h20v26H29Z" fill="#fcf2d9"/><path d="M25 16q5-2 8-8l12 1 8 7Z" fill="#4c5d69"/>'+repeat(3,i=>windows(32,18+7*i,3,5,3,5.5))
  }[id];
  return '<svg viewBox="0 0 78 48" focusable="false" aria-hidden="true"><ellipse cx="39" cy="40" rx="35" ry="4" fill="#395229" opacity=".13"/>'+art+'</svg>';
}
