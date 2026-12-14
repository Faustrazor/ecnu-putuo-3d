'use strict';
function icon(name) {
  const d={
    statue:'<path d="M4 21h16M6 18h12v3M8 18v-6h8v6M7 12h10M9 9c0-2 1-2 1.4-2.7a2.2 2.2 0 1 1 3.2 0C14 7 15 7 15 9Z"/>',
    camera:'<path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>',
    external:'<path d="M9 5H4v15h15v-5M12 12l8-8m0 7V4h-7"/>',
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
