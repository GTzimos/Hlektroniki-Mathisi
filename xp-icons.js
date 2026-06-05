/* ═══════════════════════════════════════════════════════════════
   XP Icons  —  Windows XP–style SVG icon set
   Glossy highlights · 3-D depth · Luna colour palette
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── Helper: wrap content in an <svg> ── */
  function svg(body, vb) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb||'0 0 24 24'}" width="100%" height="100%">${body}</svg>`;
  }

  /* ═══════════════════════════════════════
     ICON DEFINITIONS
  ═══════════════════════════════════════ */
  const XP = {

    /* ── Home / Dashboard ── */
    home: svg(`
      <rect x="14.5" y="3.5" width="2.5" height="4.5" fill="#886644"/>
      <polygon points="12,1.5 23,11.5 1,11.5" fill="#CC3300"/>
      <polygon points="12,2.5 21,10.5 3,10.5" fill="#EE5522" opacity=".45"/>
      <rect x="3" y="11" width="18" height="11.5" fill="#DDCC99"/>
      <rect x="3" y="11" width="18" height="3" fill="#EEE0BB"/>
      <rect x="10" y="16.5" width="4" height="6" rx=".5" fill="#5588AA"/>
      <rect x="10.4" y="16.5" width="1.4" height="6" fill="rgba(255,255,255,.18)"/>
      <circle cx="13.3" cy="19.7" r=".55" fill="#FFDD77"/>
      <rect x="4.5" y="13.5" width="3.5" height="2.8" rx=".4" fill="#AADDFF"/>
      <line x1="6.2" y1="13.5" x2="6.2" y2="16.3" stroke="rgba(0,0,0,.15)" stroke-width=".5"/>
      <line x1="4.5" y1="14.9" x2="8" y2="14.9" stroke="rgba(0,0,0,.15)" stroke-width=".5"/>
      <rect x="16" y="13.5" width="3.5" height="2.8" rx=".4" fill="#AADDFF"/>
      <line x1="17.7" y1="13.5" x2="17.7" y2="16.3" stroke="rgba(0,0,0,.15)" stroke-width=".5"/>
      <line x1="16" y1="14.9" x2="19.5" y2="14.9" stroke="rgba(0,0,0,.15)" stroke-width=".5"/>
    `),

    /* ── Yellow Folder ── */
    folder: svg(`
      <rect x="1" y="10" width="22" height="13" rx="2" fill="#AA6A00"/>
      <path d="M2,10 L2,6.8 Q2,5.8 3.2,5.8 L10.2,5.8 L12.5,10 Z" fill="#FFCC22"/>
      <rect x="1" y="9" width="22" height="13.5" rx="2" fill="#FFCC00"/>
      <rect x="1" y="9" width="22" height="6" rx="2 2 0 0" fill="#FFE455"/>
      <ellipse cx="12" cy="12.5" rx="8.5" ry="2.3" fill="rgba(255,255,255,.52)"/>
      <rect x="1" y="20" width="22" height="2.5" rx="0 0 2 2" fill="rgba(0,0,0,.13)"/>
    `),

    /* ── Notepad + Pencil (Reflection) ── */
    notepad: svg(`
      <rect x="3" y="1" width="14.5" height="21" rx="1.2" fill="#F5F5EF"/>
      <rect x="3" y="1" width="14.5" height="5" rx="1.2 1.2 0 0" fill="#4488DD"/>
      <rect x="3" y="1" width="14.5" height="2.5" rx="1.2 1.2 0 0" fill="rgba(255,255,255,.3)"/>
      <rect x="5.5" y="8.5"  width="9.5" height=".9" rx=".4" fill="#BBCCEE"/>
      <rect x="5.5" y="11"   width="11"  height=".9" rx=".4" fill="#BBCCEE"/>
      <rect x="5.5" y="13.5" width="8.5" height=".9" rx=".4" fill="#BBCCEE"/>
      <rect x="5.5" y="16"   width="10"  height=".9" rx=".4" fill="#BBCCEE"/>
      <rect x="5.5" y="18.5" width="7"   height=".9" rx=".4" fill="#BBCCEE"/>
      <g transform="translate(17.5,0) rotate(30)">
        <rect x="0" y="1" width="3" height="10" rx=".5" fill="#FFDD00"/>
        <rect x="0" y="1" width="1.2" height="10" fill="#FFE866"/>
        <polygon points="0,11 1.5,14.5 3,11" fill="#FFAA33"/>
        <polygon points="0,11 1.5,12.8 1.5,11" fill="#CC7700"/>
        <rect x="0" y="0" width="3" height="1.5" fill="#DDAAAA"/>
        <rect x=".3" y="-1.5" width="2.4" height="1.8" fill="#AAAAAA"/>
      </g>
    `),

    /* ── Bar Chart (Assessment) ── */
    barchart: svg(`
      <rect x="1.5" y="1.5" width="21" height="21" rx="1.5" fill="#EEF3FF"/>
      <rect x="1.5" y="1.5" width="21" height="5" rx="1.5 1.5 0 0" fill="#DDEBFF"/>
      <line x1="4" y1="20" x2="23" y2="20" stroke="#8899BB" stroke-width=".9"/>
      <line x1="4" y1="3"  x2="4"  y2="20" stroke="#8899BB" stroke-width=".9"/>
      <rect x="6"  y="11" width="4" height="9" rx=".5 .5 0 0" fill="#3366FF"/>
      <rect x="6"  y="11" width="4" height="2.5" rx=".5 .5 0 0" fill="rgba(255,255,255,.38)"/>
      <rect x="11.5" y="6.5" width="4" height="13.5" rx=".5 .5 0 0" fill="#22BB44"/>
      <rect x="11.5" y="6.5" width="4" height="2.5" rx=".5 .5 0 0" fill="rgba(255,255,255,.38)"/>
      <rect x="17" y="14" width="4" height="6" rx=".5 .5 0 0" fill="#FF9900"/>
      <rect x="17" y="14" width="4" height="2.5" rx=".5 .5 0 0" fill="rgba(255,255,255,.38)"/>
    `),

    /* ── Bullseye Target (Goals) ── */
    target: svg(`
      <circle cx="12" cy="12" r="10.5" fill="#CC2200"/>
      <circle cx="12" cy="12" r="7.8" fill="white"/>
      <circle cx="12" cy="12" r="5"   fill="#CC2200"/>
      <circle cx="12" cy="12" r="2.4" fill="white"/>
      <circle cx="12" cy="12" r="1"   fill="#CC2200"/>
      <ellipse cx="9.5" cy="8.5" rx="3.5" ry="1.8" fill="rgba(255,255,255,.22)"/>
      <line x1="19.5" y1="4.5" x2="13.5" y2="11" stroke="#BB6600" stroke-width="1.8" stroke-linecap="round"/>
      <polygon points="12.2,12.4 11.4,9.2 14.8,10.5" fill="#BB6600"/>
      <line x1="13.5" y1="11" x2="12.5" y2="12" stroke="#BB6600" stroke-width="1.8" stroke-linecap="round"/>
    `),

    /* ── Calendar (Timeline) ── */
    calendar: svg(`
      <rect x="1.5" y="3.5" width="21" height="19" rx="2" fill="white"/>
      <rect x="1.5" y="3.5" width="21" height="6.5" rx="2 2 0 0" fill="#3355CC"/>
      <rect x="1.5" y="3.5" width="21" height="2.5" rx="2 2 0 0" fill="rgba(255,255,255,.3)"/>
      <rect x="1.5" y="9.5" width="21" height=".8" fill="#AABBDD"/>
      <circle cx="7"  cy="3.5" r="2" fill="#FFFFFF" stroke="#BBCCDD" stroke-width=".7"/>
      <circle cx="17" cy="3.5" r="2" fill="#FFFFFF" stroke="#BBCCDD" stroke-width=".7"/>
      <rect x="6.5" cy="3" width="1" height="3.5" fill="none"/>
      <text x="12" y="19" text-anchor="middle" font-size="7.5" font-weight="bold" fill="#3355CC" font-family="Arial,sans-serif">1</text>
      <rect x="4"  y="12" width="3" height="2.2" rx=".4" fill="#CCDDEE"/>
      <rect x="9"  y="12" width="3" height="2.2" rx=".4" fill="#3355CC"/>
      <rect x="14" y="12" width="3" height="2.2" rx=".4" fill="#CCDDEE"/>
      <rect x="19" y="12" width="2" height="2.2" rx=".4" fill="#CCDDEE"/>
      <rect x="4"  y="15.5" width="3" height="2.2" rx=".4" fill="#CCDDEE"/>
      <rect x="9"  y="15.5" width="3" height="2.2" rx=".4" fill="#CCDDEE"/>
      <rect x="14" y="15.5" width="3" height="2.2" rx=".4" fill="#CCDDEE"/>
      <rect x="19" y="15.5" width="2" height="2.2" rx=".4" fill="#CCDDEE"/>
    `),

    /* ── User / Person (Profile) ── */
    person: svg(`
      <path d="M3,24 Q3,15.5 12,15.5 Q21,15.5 21,24 Z" fill="#3366CC"/>
      <path d="M6.5,15.5 Q9,20 12,21 Q15,20 17.5,15.5" fill="rgba(255,255,255,.2)"/>
      <circle cx="12" cy="9.5" r="6" fill="#FFCC99"/>
      <ellipse cx="10.2" cy="7" rx="2.8" ry="1.8" fill="rgba(255,255,255,.42)"/>
      <path d="M6,8.5 Q6.5,3.5 12,3.5 Q17.5,3.5 18,8.5 Q15.5,5.5 12,5.5 Q8.5,5.5 6,8.5 Z" fill="#664422"/>
    `),

    /* ══ FILE TYPE ICONS ══════════════════════ */

    /* ── PDF Document ── */
    pdf: svg(`
      <rect x="3" y="1" width="14" height="19.5" rx="1.2" fill="#F9F9F9" stroke="#DDD" stroke-width=".5"/>
      <polygon points="13.5,1 17,5 13.5,5" fill="#DDDDDD"/>
      <polygon points="13.5,1 17,5 13.5,1" fill="#F0F0F0"/>
      <rect x="1.5" y="13.5" width="21" height="7.5" rx=".8" fill="#CC2200"/>
      <rect x="1.5" y="13.5" width="21" height="2.5" rx=".8 .8 0 0" fill="rgba(255,255,255,.25)"/>
      <text x="12" y="19.5" text-anchor="middle" font-size="5.8" font-weight="bold" fill="white" font-family="Arial,sans-serif">PDF</text>
      <rect x="5" y="5"   width="7.5" height=".9" rx=".4" fill="#CCDDEE"/>
      <rect x="5" y="7.5" width="9"   height=".9" rx=".4" fill="#CCDDEE"/>
      <rect x="5" y="10"  width="6.5" height=".9" rx=".4" fill="#CCDDEE"/>
    `),

    /* ── Word Document ── */
    doc: svg(`
      <rect x="3" y="1" width="14" height="22" rx="1.2" fill="#F9F9F9" stroke="#DDD" stroke-width=".5"/>
      <polygon points="13.5,1 17,4.5 13.5,4.5" fill="#BBCCEE"/>
      <polygon points="13.5,1 17,4.5 13.5,1" fill="#EEF3FF"/>
      <rect x="3" y="1" width="10.5" height="4" rx="1.2 0 0 0" fill="#3366CC"/>
      <rect x="3" y="1" width="10.5" height="1.8" rx="1.2 0 0 0" fill="rgba(255,255,255,.3)"/>
      <rect x="5" y="7"    width="9.5" height=".9" rx=".4" fill="#AABBDD"/>
      <rect x="5" y="9.5"  width="11"  height=".9" rx=".4" fill="#AABBDD"/>
      <rect x="5" y="12"   width="8.5" height=".9" rx=".4" fill="#AABBDD"/>
      <rect x="5" y="14.5" width="10"  height=".9" rx=".4" fill="#AABBDD"/>
      <rect x="5" y="17"   width="7"   height=".9" rx=".4" fill="#AABBDD"/>
      <rect x="5" y="19.5" width="9"   height=".9" rx=".4" fill="#AABBDD"/>
    `),

    /* ── Video / Film ── */
    vid: svg(`
      <rect x="1" y="4" width="22" height="16" rx="2" fill="#1C1C3A"/>
      <rect x="1" y="4" width="22" height="4" rx="2 2 0 0" fill="rgba(255,255,255,.12)"/>
      <rect x="3"  y="5.5" width="2.5" height="1.8" rx=".3" fill="#111133"/>
      <rect x="7"  y="5.5" width="2.5" height="1.8" rx=".3" fill="#111133"/>
      <rect x="11" y="5.5" width="2.5" height="1.8" rx=".3" fill="#111133"/>
      <rect x="15" y="5.5" width="2.5" height="1.8" rx=".3" fill="#111133"/>
      <rect x="19" y="5.5" width="2"   height="1.8" rx=".3" fill="#111133"/>
      <rect x="3"  y="16.7" width="2.5" height="1.8" rx=".3" fill="#111133"/>
      <rect x="7"  y="16.7" width="2.5" height="1.8" rx=".3" fill="#111133"/>
      <rect x="11" y="16.7" width="2.5" height="1.8" rx=".3" fill="#111133"/>
      <rect x="15" y="16.7" width="2.5" height="1.8" rx=".3" fill="#111133"/>
      <rect x="19" y="16.7" width="2"   height="1.8" rx=".3" fill="#111133"/>
      <circle cx="12" cy="12" r="5" fill="#FF7722"/>
      <circle cx="12" cy="12" r="5" fill="url(#xp-vid-shine)" opacity=".5"/>
      <ellipse cx="11" cy="9.5" rx="2.5" ry="1.5" fill="rgba(255,255,255,.3)"/>
      <polygon points="10.5,9.5 15.8,12 10.5,14.5" fill="white"/>
    `),

    /* ── Image / Photo ── */
    img: svg(`
      <rect x="1" y="2" width="22" height="20" rx="1.5" fill="#DDDDCC" stroke="#BBBBA8" stroke-width=".5"/>
      <rect x="3" y="4" width="18" height="16" rx=".5" fill="#66AAEE"/>
      <rect x="3" y="4" width="18" height="7.5" fill="#88BBFF"/>
      <ellipse cx="8"  cy="7.5" rx="3.5" ry="1.8" fill="rgba(255,255,255,.75)"/>
      <ellipse cx="16" cy="6.5" rx="2.5" ry="1.4" fill="rgba(255,255,255,.75)"/>
      <circle cx="19" cy="7"   r="2.2"  fill="#FFEE44"/>
      <rect x="3" y="11.5" width="18" height="8.5" fill="#44AA44"/>
      <polygon points="5,11.5 11,5.5 17,11.5" fill="#5577AA"/>
      <polygon points="9.5,11.5 13.5,7 17.5,11.5" fill="#7799CC"/>
      <polygon points="11,5.5 10,8.5 12,8.5" fill="#EEEEFF"/>
      <ellipse cx="12" cy="4.5" rx="5" ry="1.2" fill="rgba(255,255,255,.3)"/>
    `),

    /* ── Hyperlink / Chain ── */
    lnk: svg(`
      <g transform="rotate(-45,12,12)">
        <rect x="12.5" y="3"  width="6" height="9"  rx="3" fill="#6688CC" stroke="#4466AA" stroke-width=".5"/>
        <rect x="14.5" y="5"  width="2" height="5"  rx="1" fill="white"/>
        <rect x="14.7" y="5.2" width="1.6" height="4.6" rx=".8" fill="#6688CC"/>
        <ellipse cx="15.5" cy="5.5" rx="1.5" ry=".8" fill="rgba(255,255,255,.45)"/>
        <rect x="5.5"  y="12" width="6" height="9"  rx="3" fill="#8899BB" stroke="#6677AA" stroke-width=".5"/>
        <rect x="7.5"  y="14" width="2" height="5"  rx="1" fill="white"/>
        <rect x="7.7"  y="14.2" width="1.6" height="4.6" rx=".8" fill="#8899BB"/>
        <ellipse cx="8.5" cy="14.5" rx="1.5" ry=".8" fill="rgba(255,255,255,.4)"/>
      </g>
    `),

    /* ── Edit Pencil ── */
    edit: svg(`
      <g transform="rotate(-45,12,12)">
        <rect x="9" y="2" width="6" height="14" rx="1" fill="#FFDD00"/>
        <rect x="9" y="2" width="2.5" height="14" fill="#FFE866"/>
        <polygon points="9,16 12,21 15,16" fill="#FFAA33"/>
        <polygon points="9,16 12,18.5 12,16" fill="#CC7700"/>
        <rect x="9" y="1" width="6" height="2.2" fill="#DDAAAA"/>
        <rect x="9.5" y="-1.2" width="5" height="2.5" rx=".5" fill="#AAAAAA"/>
        <rect x="10" y="-1" width="1.8" height="2.2" rx=".3" fill="#CCCCCC"/>
      </g>
    `),

    /* ── Red X Delete ── */
    del: svg(`
      <circle cx="12" cy="12" r="10.5" fill="#CC2200"/>
      <circle cx="12" cy="12" r="10.5" fill="url(#xp-del-shine)" opacity=".5"/>
      <ellipse cx="10" cy="7" rx="5" ry="2.5" fill="rgba(255,255,255,.3)"/>
      <line x1="7.5" y1="7.5" x2="16.5" y2="16.5" stroke="white" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="16.5" y1="7.5" x2="7.5" y2="16.5" stroke="white" stroke-width="2.8" stroke-linecap="round"/>
    `),

    /* ── Green Plus Add ── */
    add: svg(`
      <circle cx="12" cy="12" r="10.5" fill="#22AA44"/>
      <ellipse cx="10" cy="7" rx="5" ry="2.5" fill="rgba(255,255,255,.3)"/>
      <rect x="10.8" y="5.5" width="2.4" height="13" rx="1.2" fill="white"/>
      <rect x="5.5" y="10.8" width="13" height="2.4" rx="1.2" fill="white"/>
    `),

    /* ── Upload / Attach ── */
    attach: svg(`
      <rect x="4" y="3" width="16" height="20" rx="1.5" fill="#F8F8F4" stroke="#CCCCBB" stroke-width=".5"/>
      <rect x="4" y="3" width="16" height="5" rx="1.5 1.5 0 0" fill="#5588CC"/>
      <rect x="4" y="3" width="16" height="2.2" rx="1.5 1.5 0 0" fill="rgba(255,255,255,.3)"/>
      <polygon points="12,8.5 8,13.5 10.5,13.5 10.5,18.5 13.5,18.5 13.5,13.5 16,13.5" fill="#3366AA"/>
      <polygon points="12,8.5 10,12 10.5,12 10.5,10" fill="rgba(255,255,255,.25)"/>
    `),

  };

  /* ═══════════════════════════════════════
     PUBLIC API
  ═══════════════════════════════════════ */

  /**
   * Returns an inline SVG wrapped in a span for use inside HTML.
   * @param {string} name  — key from XP object
   * @param {number} size  — px size (default 20)
   */
  window.xpIcon = function (name, size) {
    const sz  = size || 20;
    const src = XP[name] || XP.folder;
    return `<span class="xp-icon-wrap" style="width:${sz}px;height:${sz}px">${src}</span>`;
  };

  /** Replaces nav emoji text nodes with XP SVG icons */
  function injectNavIcons() {
    const map = {
      'Αρχική':      { key:'home',      sz:18 },
      'Τεκμήρια':    { key:'folder',    sz:18 },
      'Αναστοχασμός':{ key:'notepad',   sz:18 },
      'Αξιολόγηση':  { key:'barchart',  sz:18 },
      'Στόχοι':      { key:'target',    sz:18 },
      'Χρονολόγιο':  { key:'calendar',  sz:18 },
      'Προφίλ':      { key:'person',    sz:18 },
    };

    document.querySelectorAll('.nav-item').forEach(btn => {
      const iconSpan = btn.querySelector('.nav-icon');
      if (!iconSpan) return;
      // determine which page this button controls
      const text = btn.textContent.trim().split('\n')[0].trim();
      for (const [label, conf] of Object.entries(map)) {
        if (text.includes(label)) {
          iconSpan.innerHTML = XP[conf.key] || '';
          iconSpan.style.width  = conf.sz + 'px';
          iconSpan.style.height = conf.sz + 'px';
          iconSpan.style.display = 'inline-flex';
          iconSpan.style.alignItems = 'center';
          iconSpan.style.flexShrink = '0';
          break;
        }
      }
    });
  }

  /** Replace emoji in artifact type icon boxes */
  function injectArtifactTypeIcons() {
    const typeMap = { '📄':'pdf','📝':'doc','🎥':'vid','🖼':'img','🔗':'lnk' };
    document.querySelectorAll('.artifact-icon').forEach(el => {
      const emoji = el.textContent.trim();
      const key   = typeMap[emoji];
      if (key && XP[key]) {
        el.innerHTML = XP[key];
        el.style.padding = '0';
      }
    });
  }

  /** Expose individual icons for script.js to use */
  window.XPIcons = XP;

  /** Wire typeIcons to XP SVG strings (read by script.js renderArtifacts) */
  if (window.typeIcons !== undefined) {
    window.typeIcons.pdf = XP.pdf;
    window.typeIcons.doc = XP.doc;
    window.typeIcons.vid = XP.vid;
    window.typeIcons.img = XP.img;
    window.typeIcons.lnk = XP.lnk;
  }

  /* Run after DOM ready */
  function init() {
    injectNavIcons();
    injectArtifactTypeIcons();

    // Re-run after dynamic renders (observe mutations on .artifact-grid children)
    const observer = new MutationObserver(() => injectArtifactTypeIcons());
    document.querySelectorAll('.artifact-grid').forEach(g => {
      observer.observe(g, { childList: true });
    });

    // Also patch quick-action icons
    document.querySelectorAll('.quick-action').forEach(btn => {
      const icon = btn.querySelector('.qa-icon');
      if (!icon) return;
      const em  = icon.textContent.trim();
      const map2 = { '📁':'folder','✍':'notepad','🎯':'target','📊':'barchart' };
      if (map2[em] && XP[map2[em]]) {
        icon.innerHTML = XP[map2[em]];
        icon.style.width  = '26px';
        icon.style.height = '26px';
        icon.style.display = 'inline-flex';
        icon.style.alignItems = 'center';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
