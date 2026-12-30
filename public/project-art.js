// Coordinates are in the 192 × 44 illustration. The SVG is also the still
// frame for reduced motion, side cards, printing and the end of each scene.
const pixels = [
  [108,21,5], [116,13,5], [116,30,4], [122,3,4], [125,20,3], [127,35,3],
  [131,23,4], [132,10,3], [143,29,3], [145,9,3], [151,17,2], [160,34,2], [171,11,2],
];

export const PROJECT_ART = {
  casualty: `
    <path opacity=".2" stroke-dasharray="2 3" stroke-width=".8" d="M1 9h190M1 23h190M1 37h190"/>
    <g class="volume" stroke="none" fill="currentColor" opacity=".16">
      ${[9, 15, 11, 19, 13, 8, 16, 12, 8, 5, 10, 8, 7, 6, 4, 10, 7, 14, 9, 5, 3, 7, 6, 3]
        .map((h, i) => `<rect style="transform-origin:0 42px" x="${2 + i * 8}" y="${42 - h}" width="5" height="${h}"/>`).join("")}
    </g>
    <g stroke-width="2.2">
      <path class="quotes" pathLength="1" stroke-dasharray="1"
        d="M1 12h8l6-6 9 9 5-5 12 12 8-8 6 6 10-10 9 9 6-6 32 14 9-9 10 10 9-9 12 12 6-6 9 9 8-8 14 14"/>
      <path class="plunge" d="M178 40h11V29"/>
    </g>
    <g transform="translate(34 0)" fill="currentColor" stroke="none" shape-rendering="crispEdges">
      <path fill="var(--bg)" d="M44 13h36v9H44z"/>
      <path d="M49 33h12v6h-4v4H46v-4h3zM65 34h10v5h4v4H68v-4h-3z"/>
      <path fill="var(--bg)" d="M50 39h5v2h-5zM70 39h5v2h-5z"/>
      <g class="bot">
        <path d="M50 28h24v8h-3v2H53v-2h-3zM55 25h14v4H55z"/>
        <path fill="var(--bg)" d="M56 29h2v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-2v-2h1v-1h1v-2h-1v-1h-1zM62 35h6v2h-6z"/>
        <path class="claw" style="transform-origin:46px 30px" d="M49 28v7h-9v-2h-5v-2h-3v-8h-3v-3h-2v-6h2v-2h3v5h5v-5h3v2h2v6h-2v3h-3v5z"/>
        <path class="press" style="transform-origin:78px 28px" d="M75 28h8v2h4v4h3v3h2v5h-4v-4h-5v4h-4v-6h2v-2h-2v-1h-4z"/>
        <path d="M46 12h32v4h3v7h-3v1h-1v2h-2v1h-2v1H51v-1h-2v-1h-2v-2h-1v-1h-3v-7h3z"/>
        <path fill="var(--bg)" d="M48 13h28v10h-1v2h-2v1H51v-1h-2v-2h-1zM44 17h2v5h-2zM78 17h2v5h-2z"/>
        <path opacity=".14" d="M48 13h2v10h1v2h-2v-2h-1zM74 13h2v10h-1v2h-2v-2h1z"/>
        <path d="M58 22h2v1h4v-1h2v2h-1v1h-6v-1h-1z"/>
        <g class="eyes" style="transform-origin:62px 18.5px">
          <path d="M54 15h3v1h1v1h1v3h-1v1h-1v1h-3v-1h-1v-1h-1v-3h1v-1h1zM67 15h3v1h1v1h1v3h-1v1h-1v1h-3v-1h-1v-1h-1v-3h1v-1h1z"/>
          <path fill="var(--bg)" d="M56 16h1v2h-1zM69 16h1v2h-1z"/>
        </g>
        <path d="M44 10h3V7h2V5h2V3h3V2h4V0h8v2h4v1h3v2h2v2h2v3h3v1h1v2H43v-2h1z"/>
        <path fill="#fff" d="M49 11V8h2V6h2V5h2V4h2v4h2V2h6v6h2V4h2v1h2v1h2v2h2v3z"/>
        <path fill="#ccc" d="M63 2h2v6h2V4h2v1h2v1h2v2h2v3H63z"/>
        <path fill="#e2e2e2" d="M52 8h2V6h2v2h-2v1h-2z"/>
        <path fill="#000" d="M57 3h2v5h-2zM65 3h2v5h-2zM55 9h14v1H55z"/>
      </g>
    </g>
    <path class="impact" opacity="0" d="M128 39l4-4m-2 7h6M113 39l-3-4"/>
    <path opacity=".6" stroke-width="1" d="M39 5h6m-3-3v6M59 29h4m-2-2v4M125 7h6m-3-3v6M166 13h5m-2.5-2.5v5"/>`,
  morpho: `
    <path class="flight" opacity=".45" stroke-dasharray="2 3" d="M0 35Q12 13 30 24C46 36 23 44 24 31S40 14 53 21"/>
    <g stroke-width=".9" opacity=".55">
      <path d="M10 9h6m-3-3v6M35 8h4m-2-2v4M46 35h5m-2.5-2.5v5M166 24h5m-2.5-2.5v5"/>
      <circle cx="20" cy="17" r="1"/><circle cx="183" cy="15" r="1"/>
    </g>
    <g class="butterfly">
      <g class="wings" style="transform-origin:87.5px 23px">
        <path fill="currentColor" fill-opacity=".09" d="M86 23C81 12 51-6 58 10Q60 22 70 24C56 32 70 50 81 35L86 25M88 23Q99 6 114 4v7h-5v6h-6v6H89l13 4v6h5v6q-9 4-18-14"/>
        <path d="M70 24l17-1M59 7Q76 11 85 22M69 38l15-14M90 22l18-12M90 26l11 8"/>
        <path stroke-width=".8" d="M62 9q4 11 22 13M63 14l4-4M69 19l5-5M74 21l4-4M67 33l14-9M76 39l5-10M99 21v-6M94 19v-4"/>
        <path fill="currentColor" stroke="none" d="M57 7Q55-5 73 9 60 3 57 7M58 9q6 11 15 14Q61 23 58 9M65 31q0 11 13 7-12 9-13-7"/>
        <g fill="var(--bg)" stroke="none"><circle cx="60" cy="4" r="1"/><circle cx="63" cy="5" r=".75"/><circle cx="70" cy="39" r=".8"/></g>
      </g>
      <path d="M88 18q-1-7-6-10m6 10q1-7 6-10"/>
      <ellipse cx="87.5" cy="25" rx="1.5" ry="8" fill="currentColor"/>
    </g>
    <g class="pixels">
      ${pixels.map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="${w}"
        ${i < 3 || i === 6 || i === 9 ? "" : 'fill="currentColor" stroke="none"'}/>`).join("")}
    </g>`,
  document: `
    <g opacity=".6">
      <path stroke-width="1" d="M8 8H3v28h5M37 8h5v28h-5M48 22h13m-4-4 4 4-4 4M138 22h12m-4-4 4 4-4 4"/>
      <g class="input-lines">
        <path d="M10 12h7m3 0h15"/><path d="M13 17h9m3 0h6"/><path d="M13 22h4m3 0h11"/>
        <path d="M13 27h9m3 0h4"/><path d="M10 32h10"/>
      </g>
      <path d="M72 7h-4v35h29v-4"/>
    </g>
    <path fill="var(--bg)" d="M73 2h21l8 8v27H73z"/>
    <path fill="currentColor" fill-opacity=".2" d="M94 2v8h8z"/>
    <g class="typeset">
      <path stroke-width="2" d="M78 9h11"/><path d="M78 14h19"/>
      <path d="M78 19h19v13H78zM78 24h19M85 19v13"/>
      <path stroke-width="1" d="M80 28h3m4 0h7M78 21.5h19"/>
    </g>
    <g class="review" style="transform-origin:113px 36px">
      <path d="M108 13h25v17h-14l-6 6v-6h-5z"/>
      <path class="tick" pathLength="1" stroke-dasharray="1" stroke-width="1.9" d="M115 21l4 4 7-8"/>
    </g>
    <g class="comment" style="transform-origin:162px 36px">
      <path d="M155 10h27v19h-14l-6 6v-6h-7zM160 16h12m-12 5h9"/>
      <path fill="var(--bg)" d="M173 25l1-6 12-13 4 4-12 13zM183 9l4 4m-13 6 4 4"/>
    </g>
    <g class="pen" opacity="0">
      <path fill="var(--bg)" d="M0 0l2-5 10-5 2 4-10 5zM10-9l2 4M2-5l2 4"/>
    </g>`,
  bellwater: `
    <g opacity=".35">
      <svg width="192" height="29" overflow="hidden">
        <circle class="sun" cx="136" cy="16" r="11"/>
      </svg>
      <path d="M0 29h192M0 33h25m93 0h38m8 0h28M130 37h16m8 0h26M121 41h9m23 0h15"/>
      <path d="M122 29v-5l14-4 13 3 15-6 28 6" stroke-width=".8"/>
      <path class="gulls" d="M15 10q3-2 6 1 2-4 6-3M109 9q3-2 5 1 2-3 5-2"/>
      <path d="M112 29v-7h8v-5h5v12m22 0v-5h7v-4h8v9m8 0V8l18 7h-18m12 0v6"/>
    </g>
    <g fill="var(--bg)">
      <path d="M16 32V21l10-6 10 6v11m0 0V19h14v13m14 0V17h12l7 6v9"/>
      <path d="M50 32V11L57 2l7 9v21M48 11h18"/>
      <circle cx="57" cy="17" r="4.5"/>
      <path d="M79 34V21q0-3 3-3h25q3 0 3 3v13zM79 21h31M79 29h31M87 21v13m6-13v8m6-8v8m6-8v8M91 18l4-4 4 4"/>
    </g>
    <path class="clock" style="transform-origin:57px 17px" d="M58.8 19.4L57 17l1.6 1.3"/>
    <path stroke-width=".8" opacity=".7" d="M50 23h14M54 10h6m-3-8V0M18 21h18m1 0h12M40 32v-9h6v9M65 20h11M80 31h29m-29-8h7M170 15l5-5 5 5 4-3M182 21v3h2"/>
    <path class="sail" stroke-width=".9" fill="var(--bg)" d="M139 29h16l-3 3h-10zM147 28V14l-7 13h7m2-10v10h5z"/>
    <path stroke-width=".9" opacity=".5" d="M12 41l3 2m4-5 4 4m6-5 4 4m7-6 3 6m7-6 3 5m9-5 3 4m8-4 2 4"/>
    <path d="M0 32h79m-58-9v5m5-5v5m5-5v5m12-6v6m14-3v7m13-11v7M8 43q25-7 71-7h33M43 43q16-5 36-5h33"/>
    <g class="tree" style="transform-origin:8px 32px">
      <path d="M8 32V22m0 5-4-4m4 2 4-5M3 24a5 5 0 0 1 0-8 6 6 0 0 1 11 1 5 5 0 0 1-1 8"/>
    </g>
    <g class="tree" style="transform-origin:116px 36px">
      <path d="M116 36v-8m0 6-4-4m4 1 5-6M111 27a5 5 0 0 1 1-7 5 5 0 0 1 9 2 5 5 0 0 1 0 7"/>
    </g>
    <g class="meadow" opacity="0" style="transform-origin:0 43px">
      <path d="M27 43l-4-6m4 6 1-9m0 8 4-6m6 6-2-9m3 9 4-6m23 6-4-6m5 5 1-10m0 10 5-7m10 7-2-8m2 9 4-5M124 42l-3-8m4 8 4-6"/>
    </g>
    <g opacity="0" class="ivy" fill="currentColor" stroke-linejoin="round" style="transform-origin:114px 35px">
      <path fill="none" d="M114 35Q108 32 108 24T99 17T86 13M100 17Q100 11 105 8"/>
      <path d="M106 20q-6 0-6 5 5 0 6-5M98 17q-3-6-8-5 2 5 8 5M101 12q0-6 6-6 0 5-6 6M91 17q-5-1-7 3 6 2 7-3"/>
    </g>`,
  audit: `
    <g opacity=".35">
      <path d="M0 31l18-10 12 4 11-2 16 8m86 0 17-10 9 2 10-7 13 5M0 37h192M27 41h33m17 0h40m22 0h25"/>
      <circle cx="111" cy="13" r="9"/>
    </g>
    <g opacity=".45" stroke-width=".85">
      <path d="M4 30v-5h5v-3h6v8m3 0V17h4v13m1 0V14h5v16m3 0V20h4v10M150 30v-7h6v7m2 0V18h4v12m2 0 4-19 4 19m3 0v-8h6v8"/>
      <path d="M53 40h12m6 0h22m-59-3h12m85 3h22m5-3h12M9 34h32m126 0h21"/>
    </g>
    <g class="bars">
      ${[[42,9],[50,7],[67,13],[75,18],[83,11],[91,7],[101,5],[109,7],[117,11],[125,16],[142,9]]
        .map(([x, h]) => `<path opacity=".35" d="M${x} 31v-${h}"/>`).join("")}
    </g>
    <path stroke-width=".9" d="M34 32h124m-105 5h11m64 0h11M56 20l5 5m-5 0 5-5m70 0 5 5m-5 0 5-5"/>
    <path d="M0 31h192M56 36V2h5v34m70 0V2h5v34M54 36h9m66 0h9M56 10h5m-5 8h5m-5 8h5m70-16h5m-5 8h5m-5 8h5"/>
    <path d="M0 30Q42 30 58.5 4Q96 49 133.5 4Q150 30 192 30"/>
    <g class="lens" opacity="0" stroke-width="1.7">
      <circle r="10" fill="var(--bg)"/>
      <path class="ledger" stroke-width="2.5" d="M-4 4v-5m4 5v-10m4 10v-7"/>
      <path d="M7 7l8 8" stroke-width="3" stroke-linecap="round"/>
      <path class="tick" pathLength="1" stroke-dasharray="1" d="M-5 0l3 3 7-7"/>
    </g>`,
  voyager: `
    <g opacity=".45" stroke-width=".85">
      <path class="trajectory" d="M1 40Q52 19 191 6" stroke-dasharray="2 4"/>
      <g class="stars">
        <path d="M94 7h6m-3-3v6"/><path d="M163 34h6m-3-3v6"/><path d="M8 9h6m-3-3v6"/>
        <path d="M27 40h4m-2-2v4"/><path d="M179 18h4m-2-2v4"/>
      </g>
      <path d="M5 23h1m13-6h1m17-9h1m23-3h1m12 4h1m6 20h1m-13 8h1m21-15h1m8 11h1m13 7h1m18-34h1m-8 24h1m25-23h1m-7 18h1m30 15h1"/>
      <circle cx="78" cy="35" r="2.3"/>
      <ellipse cx="49" cy="23" rx="34" ry="9" transform="rotate(-14 49 23)"/>
    </g>
    <g class="probe" style="transform-origin:120px 16px">
      <g transform="translate(120 16) rotate(-9)" stroke-linejoin="round">
        <path d="M-6-3H7v6H-6zM7 0h15m-4-2v4M2 3l10 9-4 2-8-11M1-3l6-7 3 2-4 5"/>
        <path fill="var(--bg)" d="M-9-10Q7-2-9 10Q-14 0-9-10"/>
        <path d="M-9-10Q-5 0-9 10M-10-8l-6 8 6 8m-8-8h10M1-2v4m4-4v4M7 9l3-2m2-1 2 3"/>
        <path fill="currentColor" d="M-17-1h2v2h-2zM21-1h2v2h-2z"/>
        <path class="signal" opacity="0" d="M-22-5q-5 5 0 10M-27-8q-8 8 0 16M-32-11q-10 11 0 22"/>
      </g>
    </g>
    <circle cx="49" cy="23" r="14" fill="var(--bg)"/>
    <path d="M45 10q17 9 9 26Q66 31 62 18 56 7 45 10" fill="currentColor" stroke="none" opacity=".13"/>
    <path transform="rotate(-14 49 23)" stroke-width=".8" opacity=".55" d="M39 14q10 5 20 0M36 18q13 5 26 0M35 21q12 4 27 0M37 30q10 4 24 0"/>
    <path d="M16 30q3 7 37 0t29-16m-66 16q5 12 42 1 24-7 24-16"/>`,
  novum: `
    <g opacity=".28" stroke-width=".9">
      <path d="M0 19H15M49 24h16l12-14h13m12 24h14l10-14h13m38 3h15"/>
      <path d="M16 3v38m45-38v38m70-38v38m43-38v38" stroke-dasharray="1 4"/>
    </g>
    <svg x="8" y="6" width="64" height="30" overflow="hidden">
      <g class="helix">
        <path d="M0 27C12 27 20 3 32 3S52 27 64 27S84 3 96 3S116 27 128 27
                 M0 3C12 3 20 27 32 27S52 3 64 3S84 27 96 27S116 3 128 3"/>
        <path stroke-width=".9" opacity=".5" d="${Array.from({ length: 32 }, (_, i) => {
          const x = i * 4 + 2;
          const half = Math.round(12 * Math.cos(x * Math.PI / 32));
          return `M${x} ${15 - half}V${15 + half}`;
        }).join("")}"/>
      </g>
    </svg>
    <g class="orbit" style="transform-origin:96px 22px" stroke-width="1">
      ${[0,60,120].map(angle => `<g transform="rotate(${angle} 96 22)">
        <ellipse cx="96" cy="22" rx="21" ry="7"/>
        <circle class="electron" cx="96" cy="22" r="2.2" transform="translate(21 0)" fill="currentColor" stroke="var(--bg)"/>
      </g>`).join("")}
    </g>
    <circle class="nucleus" cx="96" cy="22" r="3" fill="currentColor" style="transform-origin:96px 22px"/>
    <path d="M121 24l11-7 12 7 12-7 12 7 12-7M132 17V6m12 18v12m12-19V6m12 18v12"/>
    <g fill="var(--bg)">
      ${[[121,24],[132,6],[132,17],[144,24],[144,36],[156,6],[156,17],[168,24],[168,36],[180,17]]
        .map(([x, y], i) => `<circle class="atom" cx="${x}" cy="${y}" r="${i % 3 ? 2.8 : 3.6}"/>`).join("")}
    </g>`,
  climate: `
    <g class="contours">
      ${Array.from({ length: 14 }, (_, i) => `
        <g transform="translate(0 ${i * 5 - 35})">
          <path opacity="${i % 4 ? .45 : .2}" stroke-width=".9" d="M-20 16C30 47 40 -16 72 10S111 50 139 23S171 1 212 21"/>
        </g>`).join("")}
    </g>
    <g stroke-linejoin="round" fill="var(--bg)">
      <path d="M82 2h13v11l15 20-1 4 1 3-9 2-2-4-5-3-3-3h-2l-1-6-3-4v-2l-2-1-3-9 2-4z"/>
      <path opacity=".45" stroke-width=".8" d="M86 3l1 9 5 6 2 7 11 13M92 6l-1 5 7 12 6 5M86 20h4l8 13"/>
      <circle cx="33" cy="13" r="6"/>
      <path class="cloud" d="M18 30a5 5 0 1 1 1-10 10 10 0 0 1 19 2 4 4 0 0 1 0 8z"/>
      <path class="flame" style="transform-origin:156px 37px" d="M156 37c-9 0-15-9-9-20q0 6 4 7c-3-8 7-9 3-19q11 6 8 17l4-4q5 15-10 19z"/>
      <path fill="currentColor" d="M156 34c-5-1-4-6 0-10 4 4 5 8 0 10z"/>
    </g>
    <path class="wind" stroke-linecap="round" d="M16 35h15m-6 4h16m-7-4h15"/>
    <path stroke-width=".8" stroke-dasharray="2 2" d="M44 21h42M99 28h41"/>
    <circle r="1.7" cx="87" cy="21" fill="currentColor"/>
    <g transform="translate(99 28)">
      <circle r="3" fill="currentColor" stroke="var(--bg)"/>
      <circle class="echo" opacity="0" r="5"/>
      <circle class="echo" opacity="0" r="5"/>
    </g>`,
};

// Each scene runs once, then the browser restores the underlying still artwork.
const scenes = {
  casualty(run) {
    run(".quotes", { strokeDashoffset: [1, 0] }, 2010, { easing: "linear" });
    run(".volume rect", { transform: ["scaleY(.3)", "scaleY(1.25)", "none"] },
      490, { stagger: 80, fill: "backwards" });
    run(".eyes", { transform: ["none", "scaleY(.22)", "none"] }, 210, { delay: 480 });
    run(".claw", { transform: ["none", "rotate(-24deg)", "none"] }, 600, { delay: 410 });
    run(".press", { transform: ["none", "rotate(-68deg)", "none"] }, 610, { delay: 530 });
    run(".bot", { transform: ["none", "translateY(2px)", "none"] }, 250, { delay: 1010 });
    run(".impact", { opacity: [0, 1, 0], transform: ["none", "translateY(-3px)"] },
      330, { delay: 1070 });
    run(".plunge", { opacity: [0, 1], transform: ["translate(-6px,-6px)", "none"] },
      180, { delay: 1880, fill: "backwards" });
  },

  morpho(run) {
    run(".flight", { strokeDashoffset: [0, -30] }, 2100);
    run(".butterfly", { transform: ["none", "translate(-4px,-3px)", "translate(2px,2px)", "none"] }, 2000);
    run(".wings", { transform: ["scaleX(1)", "scaleX(.28)", "scaleX(1)"] }, 530, { iterations: 3 });
    run(".pixels rect", (i) => {
      const [x, y] = pixels[i];
      return {
        transform: ["none", `translate(${(x - 105) * .26 + 7}px,${i % 2 ? 4 : -4}px)`,
          `translate(${99 - x}px,${22 - y}px)`, "none"],
        opacity: [1, .8, 0, 1],
      };
    }, 1450, { stagger: 45 });
  },

  document(run) {
    run(".input-lines path", {
      transform: ["none", "translateX(33px)", "translateX(-8px)", "none"],
      opacity: [1, 0, 0, 1],
    }, 980, { stagger: 95 });
    run(".typeset path", { transform: ["none", "scaleX(0)", "scaleX(0)", "none"] }, 780, { stagger: 165 });
    run(".pen", [
      { transform: "translate(77px,9px)", opacity: 0 },
      { transform: "translate(89px,9px)", opacity: 1 },
      { transform: "translate(78px,15px)" },
      { transform: "translate(97px,15px)" },
      { transform: "translate(78px,21px)" },
      { transform: "translate(96px,23px)", opacity: 1 },
      { transform: "translate(105px,23px)", opacity: 0 },
    ], 950, { delay: 360, easing: "linear" });
    const pop = { transform: ["none", "scale(.15)", "scale(1.12)", "none"] };
    run(".review", pop, 730, { delay: 1020 });
    run(".tick", { strokeDashoffset: [0, 1, 1, 0] }, 930, { delay: 920 });
    run(".comment", pop, 650, { delay: 1580 });
  },

  bellwater(run) {
    run(".clock", { transform: ["none", "rotate(1080deg)"] }, 2450);
    run(".sun", {
      transform: ["none", "translate(14px,9px)", "translate(20px,26px)", "translate(-18px,26px)",
        "translate(-10px,6px)", "none"],
    }, 2500, { easing: "linear" });
    run(".gulls", { transform: ["none", "translate(34px,-4px)", "translate(-20px,1px)", "none"],
      opacity: [1, 0, 0, 1] }, 2500);
    run(".tree", { transform: ["none", "scale(1.14,1.45)", "scale(1.14,1.45)", "none"] },
      2250, { stagger: 150 });
    run(".sail", { transform: ["none", "translateX(26px)", "translateX(-25px)", "none"],
      opacity: [1, 0, 0, 1] }, 2600);
    run(".meadow", { transform: ["scaleY(.1)", "scaleY(1)", "skewX(-6deg)", "scaleY(.4)"],
      opacity: [0, 1, 1, 0] }, 1950, { delay: 500 });
    run(".ivy", { transform: ["scale(.05)", "scale(1)", "scale(1)", "scale(1.05)"],
      opacity: [0, 1, 1, 0] }, 1850, { delay: 400 });
  },

  audit(run) {
    run(".bars path", { transform: ["none", "scaleY(1.6)", "none"], opacity: [.35, 1, .35] },
      720, { stagger: 108 });
    run(".lens", [
      { transform: "translate(30px,19px) scale(.4)", opacity: 0 },
      { transform: "translate(49px,20px)", opacity: 1, offset: .18 },
      { transform: "translate(86px,14px)", offset: .42 },
      { transform: "translate(118px,18px)", offset: .55 },
      { transform: "translate(118px,18px)", opacity: 1, offset: .88 },
      { transform: "translate(118px,18px) scale(.45)", opacity: 0 },
    ], 2540, { easing: "linear" });
    run(".ledger", [{ opacity: 1 }, { opacity: 0, offset: .13 }, { opacity: 0 }],
      1390, { delay: 1150, easing: "linear" });
    run(".tick", { strokeDashoffset: [1, 0] }, 360, { delay: 1340, fill: "backwards" });
  },

  voyager(run) {
    run(".stars path", { transform: ["none", "scale(1.8)", "none"] }, 850, { stagger: 430 });
    run(".trajectory", { strokeDashoffset: [0, -42] }, 2600);
    // Pass out of view, then emerge from behind the planet on the next pass.
    run(".probe", [
      { transform: "none", opacity: 1 },
      { transform: "translate(45px,-5px)", opacity: 1, offset: .43 },
      { transform: "translate(63px,-6px)", opacity: 0, offset: .53 },
      { transform: "translate(-71px,7px) scale(.48)", opacity: 0, offset: .54 },
      { transform: "translate(-70px,7px) scale(.48)", opacity: 1, offset: .55, easing: "ease-out" },
      { transform: "none", opacity: 1 },
    ], 2600, { easing: "linear" });
    run(".signal", { transform: ["none", "translateX(-53px)"], opacity: [0, 1, 0] },
      690, { delay: 170, easing: "linear" });
  },

  novum(run) {
    // Slide one complete turn through the viewport so the strands stay intertwined.
    run(".helix", { transform: ["none", "translateX(-64px)"] }, 2150);
    run(".orbit", { transform: ["none", "rotate(180deg)"] }, 2150);
    // A half orbit plus a half turn of the axes returns each electron to its start.
    const orbit = Array.from({ length: 41 }, (_, i) => {
      const angle = i * Math.PI / 40;
      return `translate(${21 * Math.cos(angle)}px,${7 * Math.sin(angle)}px)`;
    });
    run(".electron", { transform: orbit }, 2150);
    run(".nucleus", { transform: ["none", "scale(1.65)", "none"] }, 800, { delay: 530 });
    run(".atom", { transform: ["none", "scale(1.5)", "none"], fill: ["var(--bg)", "currentColor", "var(--bg)"] },
      560, { stagger: 108, delay: 660 });
  },

  climate(run) {
    run(".contours path", {
      transform: ["none", "translate(-12px,3px)", "translate(14px,-2px)", "none"],
    }, 1750, { stagger: 50 });
    run(".cloud", { transform: ["none", "translateX(10px)", "none"] }, 2250);
    run(".wind", { transform: ["none", "translateX(17px)", "translateX(-10px)", "none"],
      opacity: [1, 0, 0, 1] }, 1100, { iterations: 2 });
    run(".flame", { transform: ["none", "skewX(6deg) scaleY(.85)", "skewX(-4deg)", "none"] },
      750, { iterations: 3 });
    run(".echo", { transform: ["scale(.6)", "scale(5)"], opacity: [0, .9, 0],
      strokeWidth: [1.2, .2] }, 1100, { delay: 350, stagger: 430, easing: "ease-out" });
  },
};

export function projectMotion(list) {
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  let art;
  let timer;

  function stop() {
    clearTimeout(timer);
    art?.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
  }

  function play() {
    if (!motion.matches || !art?.isConnected || art.getAnimations({ subtree: true }).length) return;
    clearTimeout(timer);
    function run(selector, frames, duration, options = {}) {
      const { delay = 0, stagger = 0, ...timing } = options;
      art.querySelectorAll(selector).forEach((part, i) => {
        part.animate(typeof frames === "function" ? frames(i) : frames, {
          duration, easing: "ease-in-out", ...timing,
          delay: delay + i * stagger,
        });
      });
    }
    scenes[art.dataset.icon]?.(run);
  }

  function replay(event) {
    const card = event.target.closest(".project");
    if (art && card?.contains(art) && !card.contains(event.relatedTarget)) play();
  }

  list.addEventListener("pointerover", replay);
  list.addEventListener("focusin", replay);
  motion.addEventListener("change", stop);

  // Wait for the carousel to settle so rapid swipes only play the final card.
  return function select(frame) {
    const next = frame?.querySelector(".project-art");
    if (art === next) return;
    stop();
    art = next;
    if (art && motion.matches) timer = setTimeout(play, 400);
  };
}
