function escapeSvg(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}

export function sceneArtwork(locationId) {
  const scenes = {
    police: `<svg viewBox="0 0 640 220" class="scene-svg" aria-hidden="true">
      <rect width="640" height="220" fill="#0d1117"/>
      <g stroke="#92afc0" stroke-opacity="0.18" stroke-width="1">
        <line x1="0" y1="36" x2="640" y2="36"/><line x1="0" y1="72" x2="640" y2="72"/><line x1="0" y1="108" x2="640" y2="108"/>
      </g>
      <rect x="44" y="28" width="160" height="118" fill="#171d24" stroke="#92afc0" stroke-opacity="0.4"/>
      <rect x="58" y="42" width="52" height="68" fill="#1f2730" stroke="#c3a978" stroke-opacity="0.55"/>
      <rect x="122" y="42" width="68" height="40" fill="#1f2730" stroke="#92afc0" stroke-opacity="0.45"/>
      <line x1="110" y1="74" x2="122" y2="62" stroke="#7d3439" stroke-width="2"/>
      <rect x="250" y="138" width="330" height="14" fill="#232a33"/>
      <rect x="280" y="108" width="90" height="30" fill="#181e25" stroke="#e8e0d3" stroke-opacity="0.25"/>
      <circle cx="485" cy="112" r="24" fill="#c3a978" fill-opacity="0.14"/>
      <path d="M460 138 L475 94 L495 94 L510 138 Z" fill="#1b2026" stroke="#c3a978" stroke-opacity="0.5"/>
    </svg>`,
    office: `<svg viewBox="0 0 640 220" class="scene-svg" aria-hidden="true">
      <rect width="640" height="220" fill="#0b0e12"/>
      <g fill="#92afc0" fill-opacity="0.09">
        <polygon points="90,0 140,0 260,220 190,220"/>
        <polygon points="160,0 210,0 330,220 260,220"/>
        <polygon points="230,0 280,0 400,220 330,220"/>
      </g>
      <rect x="170" y="132" width="300" height="18" fill="#1d2229" stroke="#e8e0d3" stroke-opacity="0.2"/>
      <rect x="210" y="150" width="22" height="58" fill="#14181d"/>
      <rect x="408" y="150" width="22" height="58" fill="#14181d"/>
      <polygon points="310,118 334,118 340,132 304,132" fill="#c3a978" fill-opacity="0.75"/>
      <rect x="224" y="114" width="54" height="18" fill="#262c34" stroke="#92afc0" stroke-opacity="0.4"/>
      <circle cx="322" cy="124" r="28" fill="#7d3439" fill-opacity="0.22"/>
    </svg>`,
    lab: `<svg viewBox="0 0 640 220" class="scene-svg" aria-hidden="true">
      <rect width="640" height="220" fill="#090d12"/>
      <rect x="70" y="42" width="190" height="110" rx="4" fill="#131922" stroke="#92afc0" stroke-opacity="0.5"/>
      <polyline points="86,104 114,104 128,74 146,126 164,86 182,104 242,104" fill="none" stroke="#92afc0" stroke-width="2"/>
      <rect x="330" y="54" width="220" height="104" fill="#141920" stroke="#e8e0d3" stroke-opacity="0.18"/>
      <rect x="352" y="72" width="44" height="68" fill="#1b222c" stroke="#c3a978" stroke-opacity="0.55"/>
      <circle cx="480" cy="104" r="26" fill="none" stroke="#92afc0" stroke-opacity="0.45" stroke-width="2"/>
      <line x1="480" y1="104" x2="496" y2="90" stroke="#c3a978" stroke-width="2"/>
      <rect x="40" y="168" width="560" height="12" fill="#1b2026"/>
    </svg>`,
    archive: `<svg viewBox="0 0 640 220" class="scene-svg" aria-hidden="true">
      <rect width="640" height="220" fill="#0b0e12"/>
      <g fill="#161b22" stroke="#e8e0d3" stroke-opacity="0.16">
        <rect x="52" y="24" width="110" height="170"/><rect x="182" y="24" width="110" height="170"/>
        <rect x="348" y="24" width="110" height="170"/><rect x="478" y="24" width="110" height="170"/>
      </g>
      <g stroke="#c3a978" stroke-opacity="0.35">
        <line x1="68" y1="54" x2="146" y2="54"/><line x1="68" y1="90" x2="146" y2="90"/><line x1="68" y1="126" x2="146" y2="126"/>
        <line x1="198" y1="54" x2="276" y2="54"/><line x1="198" y1="90" x2="276" y2="90"/>
        <line x1="364" y1="54" x2="442" y2="54"/><line x1="494" y1="54" x2="572" y2="54"/>
      </g>
      <rect x="278" y="150" width="84" height="44" fill="#1e242d" stroke="#92afc0" stroke-opacity="0.5"/>
    </svg>`,
    audio: `<svg viewBox="0 0 640 220" class="scene-svg" aria-hidden="true">
      <rect width="640" height="220" fill="#0a0d11"/>
      <rect x="64" y="34" width="512" height="120" fill="#12171e" stroke="#92afc0" stroke-opacity="0.35"/>
      <polyline points="84,94 114,94 128,58 142,130 158,72 174,118 190,94 260,94 274,60 288,128 304,94 356,94" fill="none" stroke="#92afc0" stroke-width="2.2"/>
      <line x1="360" y1="46" x2="360" y2="142" stroke="#7d3439" stroke-width="2" stroke-dasharray="5 4"/>
      <polyline points="366,94 404,94 418,76 432,114 448,66 466,120 482,94 556,94" fill="none" stroke="#c3a978" stroke-width="2"/>
      <circle cx="140" cy="182" r="14" fill="#1b2026" stroke="#92afc0" stroke-opacity="0.5"/>
      <circle cx="210" cy="182" r="14" fill="#1b2026" stroke="#92afc0" stroke-opacity="0.5"/>
      <line x1="140" y1="182" x2="210" y2="182" stroke="#e8e0d3" stroke-opacity="0.25"/>
    </svg>`,
    clinic: `<svg viewBox="0 0 640 220" class="scene-svg" aria-hidden="true">
      <rect width="640" height="220" fill="#0d1117"/>
      <rect x="80" y="32" width="210" height="148" fill="#151b22" stroke="#92afc0" stroke-opacity="0.28"/>
      <rect x="350" y="48" width="210" height="132" fill="#151b22" stroke="#c3a978" stroke-opacity="0.28"/>
      <path d="M130 148 Q185 88 240 148" fill="none" stroke="#92afc0" stroke-opacity="0.55" stroke-width="2"/>
      <line x1="382" y1="88" x2="528" y2="88" stroke="#e8e0d3" stroke-opacity="0.25" stroke-width="2"/>
      <line x1="382" y1="112" x2="498" y2="112" stroke="#e8e0d3" stroke-opacity="0.2" stroke-width="2"/>
      <line x1="382" y1="136" x2="512" y2="136" stroke="#c3a978" stroke-opacity="0.4" stroke-width="2"/>
    </svg>`,
    forensics: `<svg viewBox="0 0 640 220" class="scene-svg" aria-hidden="true">
      <rect width="640" height="220" fill="#090c10"/>
      <rect x="50" y="138" width="540" height="16" fill="#1c222b"/>
      <circle cx="210" cy="96" r="42" fill="none" stroke="#92afc0" stroke-opacity="0.6" stroke-width="2"/>
      <circle cx="210" cy="96" r="22" fill="none" stroke="#7d3439" stroke-opacity="0.7" stroke-width="1.5"/>
      <line x1="240" y1="126" x2="274" y2="158" stroke="#92afc0" stroke-width="4"/>
      <rect x="340" y="54" width="190" height="84" fill="#131920" stroke="#e8e0d3" stroke-opacity="0.22"/>
      <path d="M362 118 L398 76 L432 104 L468 68 L508 118" fill="none" stroke="#c3a978" stroke-width="2"/>
    </svg>`,
    "interview-room": `<svg viewBox="0 0 640 220" class="scene-svg" aria-hidden="true">
      <rect width="640" height="220" fill="#090b0f"/>
      <polygon points="240,0 400,0 480,220 160,220" fill="#e8e0d3" fill-opacity="0.06"/>
      <rect x="190" y="148" width="260" height="16" fill="#1d2229" stroke="#e8e0d3" stroke-opacity="0.24"/>
      <circle cx="320" cy="76" r="22" fill="#161b22" stroke="#92afc0" stroke-opacity="0.5"/>
      <path d="M280 148 C280 112 360 112 360 148" fill="#161b22" stroke="#92afc0" stroke-opacity="0.4"/>
      <rect x="296" y="136" width="48" height="12" fill="#232a33" stroke="#c3a978" stroke-opacity="0.6"/>
    </svg>`
  };
  return scenes[locationId] || scenes.police;
}

export function characterPortrait(characterId) {
  const colors = {
    noah: { ring: "#92afc0", accent: "#c3a978", tag: "NR" },
    claire: { ring: "#c3a978", accent: "#92afc0", tag: "CB" },
    carter: { ring: "#e8e0d3", accent: "#92afc0", tag: "JC" },
    evelyn: { ring: "#92afc0", accent: "#a4abb0", tag: "ES" },
    voss: { ring: "#7d3439", accent: "#c3a978", tag: "EV" }
  };
  const cfg = colors[characterId] || colors.noah;
  return `<svg viewBox="0 0 72 72" class="portrait-svg" aria-hidden="true">
    <circle cx="36" cy="36" r="33" fill="#131820" stroke="${cfg.ring}" stroke-width="2"/>
    <circle cx="36" cy="27" r="10" fill="#1e252e" stroke="${cfg.accent}" stroke-width="1.5"/>
    <path d="M18 58 C18 43 54 43 54 58" fill="#1e252e" stroke="${cfg.accent}" stroke-width="1.5"/>
    <text x="36" y="66" text-anchor="middle" fill="${cfg.ring}" font-size="9" font-family="monospace" letter-spacing="1">${escapeSvg(cfg.tag)}</text>
  </svg>`;
}

export function boardGraphSvg(board, labelFn) {
  const nodes = board.nodes || [];
  const edges = board.edges || [];
  if (!nodes.length) return "";
  const w = 680;
  const h = 280;
  const cx = w / 2;
  const cy = h / 2;
  const rx = 250;
  const ry = 98;
  const pos = new Map();
  nodes.forEach((node, idx) => {
    const angle = (Math.PI * 2 * idx) / nodes.length - Math.PI / 2;
    pos.set(node.id, {
      x: nodes.length === 1 ? cx : Math.round(cx + rx * Math.cos(angle)),
      y: nodes.length === 1 ? cy : Math.round(cy + ry * Math.sin(angle))
    });
  });
  const edgeSvg = edges.map(edge => {
    const a = pos.get(edge.from);
    const b = pos.get(edge.to);
    if (!a || !b) return "";
    const color = edge.relation === "CORROBORATES"
      ? "#92afc0"
      : edge.relation === "CONTRADICTS"
        ? "#cf7a80"
        : edge.relation === "EXCLUDES"
          ? "#c3a978"
          : "#a4abb0";
    const dash = edge.relation === "CORROBORATES" ? "" : edge.relation === "CONTEXTUALIZES" ? "stroke-dasharray='3 4'" : "stroke-dasharray='6 4'";
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}" stroke-width="2" stroke-opacity="0.85" ${dash}><title>${escapeSvg(edge.relation + ": " + edge.note)}</title></line>`;
  }).join("");
  const nodeSvg = nodes.map(node => {
    const p = pos.get(node.id);
    const fill = node.type === "evidence" ? "#1b2834" : node.type === "character" ? "#2a2318" : "#1c2026";
    const stroke = node.type === "evidence" ? "#92afc0" : node.type === "character" ? "#c3a978" : "#e8e0d3";
    const shortLabel = String(node.ref || labelFn(node)).slice(0, 14);
    return `<g>
      <circle cx="${p.x}" cy="${p.y}" r="18" fill="${fill}" stroke="${stroke}" stroke-width="2"><title>${escapeSvg(labelFn(node))}</title></circle>
      <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" fill="#e8e0d3" font-size="9" font-family="monospace">${escapeSvg(shortLabel)}</text>
    </g>`;
  }).join("");
  return `<svg viewBox="0 0 ${w} ${h}" class="board-graph-svg" role="img" aria-label="Deduction board connection graph">
    <rect width="${w}" height="${h}" rx="6" fill="#0d1117" stroke="rgba(232,224,211,0.16)"/>
    ${edgeSvg}
    ${nodeSvg}
  </svg>`;
}

export function endingEmblem(endingId) {
  if (endingId === "final-verdict") {
    return `<svg viewBox="0 0 80 80" class="ending-emblem" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#131c24" stroke="#92afc0" stroke-width="2"/>
      <line x1="40" y1="18" x2="40" y2="58" stroke="#c3a978" stroke-width="2.5"/>
      <line x1="20" y1="28" x2="60" y2="28" stroke="#c3a978" stroke-width="2"/>
      <polygon points="20,28 14,44 26,44" fill="none" stroke="#92afc0" stroke-width="1.5"/>
      <polygon points="60,28 54,44 66,44" fill="none" stroke="#92afc0" stroke-width="1.5"/>
      <line x1="28" y1="58" x2="52" y2="58" stroke="#c3a978" stroke-width="2.5"/>
    </svg>`;
  }
  if (endingId === "lost-truth") {
    return `<svg viewBox="0 0 80 80" class="ending-emblem" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#1a1714" stroke="#c3a978" stroke-width="2"/>
      <polyline points="42,16 34,34 46,44 36,64" fill="none" stroke="#cf7a80" stroke-width="2.5"/>
    </svg>`;
  }
  if (endingId === "silent-ward") {
    return `<svg viewBox="0 0 80 80" class="ending-emblem" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#121820" stroke="#92afc0" stroke-width="2" stroke-dasharray="4 3"/>
      <polyline points="14,40 28,40 34,24 42,56 48,40 66,40" fill="none" stroke="#92afc0" stroke-width="2"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 80 80" class="ending-emblem" aria-hidden="true">
    <circle cx="40" cy="40" r="36" fill="#1a1113" stroke="#cf7a80" stroke-width="2"/>
    <circle cx="29" cy="40" r="8" fill="none" stroke="#e8e0d3" stroke-width="1.8"/>
    <circle cx="51" cy="40" r="8" fill="none" stroke="#e8e0d3" stroke-width="1.8"/>
    <line x1="29" y1="48" x2="51" y2="48" stroke="#cf7a80" stroke-width="1.8"/>
  </svg>`;
}
