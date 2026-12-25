/* 电玩城皮肤：官方 15 款机台皮肤 + 15 款金币皮肤（5 档品质），配色与预览均取自在线原版 */
(function (global) {
  'use strict';
  var TIERS = ["普通", "精英", "稀有", "传说", "神话"];
  var MACHINE = [{"id": "cream", "title": "霓虹电玩城", "tier": -1, "price": 0}, {"id": "mint", "title": "薄荷汽水", "legacy": 1, "tier": 0, "price": 1000}, {"id": "melon", "title": "西瓜放假", "legacy": 5, "tier": 0, "price": 1000}, {"id": "sakura", "title": "樱花假期", "legacy": 2, "tier": 0, "price": 1000}, {"id": "duck", "title": "泡泡澡堂", "legacy": 4, "tier": 1, "price": 3000}, {"id": "mocha", "title": "午后咖啡馆", "tier": 1, "price": 3000}, {"id": "clover", "title": "幸运花房", "tier": 1, "price": 3000}, {"id": "midnight", "title": "午夜鎏金", "legacy": 3, "tier": 2, "price": 7000}, {"id": "anchor", "title": "沉船宝藏", "tier": 2, "price": 7000}, {"id": "bunny", "title": "月宫来信", "tier": 2, "price": 7000}, {"id": "aurora", "title": "极光列车", "legacy": 6, "tier": 3, "price": 16000}, {"id": "neon", "title": "霓虹夜市", "legacy": 7, "tier": 3, "price": 16000}, {"id": "chrono", "title": "天工钟楼", "tier": 3, "price": 16000}, {"id": "azure", "title": "苍龙潮汐", "tier": 4, "price": 36000}, {"id": "ember", "title": "凤凰燎原", "tier": 4, "price": 36000}, {"id": "nova", "title": "星穹奇点", "tier": 4, "price": 36000}];
  var COIN = [{"id": "silver", "title": "鱼纹银币", "tier": -1, "price": 0}, {"id": "honey", "title": "蜜糖金蜂", "legacy": 1, "tier": 0, "price": 500}, {"id": "egg", "title": "荷包蛋", "legacy": 4, "tier": 0, "price": 500}, {"id": "rose", "title": "春日樱花", "legacy": 2, "tier": 0, "price": 500}, {"id": "poop", "title": "金旋风", "legacy": 5, "tier": 1, "price": 1500}, {"id": "mocha", "title": "焦糖拿铁", "tier": 1, "price": 1500}, {"id": "clover", "title": "四叶幸运", "tier": 1, "price": 1500}, {"id": "cosmos", "title": "环星轨道", "legacy": 3, "tier": 2, "price": 3500}, {"id": "anchor", "title": "深海船锚", "tier": 2, "price": 3500}, {"id": "bunny", "title": "月桂玉兔", "tier": 2, "price": 3500}, {"id": "jade", "title": "碧波锦鲤", "legacy": 6, "tier": 3, "price": 8000}, {"id": "prism", "title": "幻彩钻", "legacy": 7, "tier": 3, "price": 8000}, {"id": "chrono", "title": "时之齿轮", "tier": 3, "price": 8000}, {"id": "azure", "title": "苍龙逆鳞", "tier": 4, "price": 18000}, {"id": "ember", "title": "不灭凤羽", "tier": 4, "price": 18000}, {"id": "nova", "title": "超新星", "tier": 4, "price": 18000}];
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }
  function byTier(list, tier) { return list.filter(function (s) { return s.tier === tier; }); }

  /* 官方配色与 SVG 预览函数 */
  var Bt=e=>e+'<g transform="translate(136 0) scale(-1 1)">'+e+"</g>",Sf=(e,t)=>Bt(`<g transform="translate(45 39) scale(${e}) translate(-45 -39)">${t}</g>`),D1=(e,t,n)=>`<g transform="translate(${e} ${t}) scale(${n/6})">
  <circle r="6" fill="#62eaff" fill-opacity=".5" stroke="#fff" stroke-width="1.25"/>
  <path d="M-4 0q0-3 3-4" stroke="#fff"/><path d="M1 4q2 0 3-2" stroke="#ffdfec"/>
</g>`,Sp=Bt('<path stroke="none" fill="#eaffff" d="m12 10 1.5 5L18 17l-4.5 1.5L12 24l-1.5-5.5L6 17l4.5-2zM9 56l1 3 3 1-3 1-1 4-1-4-3-1 3-1z"/>');
function kp(){let e=`<g stroke="#7affed" stroke-width="2.5" opacity=".85">
    <path d="M1 39q18-23 46-12t47-4q16-15 41-10M5 45q23-22 45-12m46-4q15-12 37-11"/>
    <path stroke="#a7a9ff" d="M9 75q22-19 41-14m39-3q17 1 40-17"/>
  </g>`,t=Sf(.79,`
    <path fill="#6577c8" d="M39 29 20 18l5 23 8 10-6 17 17-9 4-40z"/>
    <path fill="#e6fcff" d="m36 30-9-19 15 7 3 17-7 27-10 7 6-21Z"/>
    <path fill="#78e9ff" stroke="none" d="m31 17 9 4 1 9-5-3z"/>
    <path fill="#0a2461" d="M33 23h14v37H33z"/>
    <path stroke="#5effff" stroke-width="3.5" d="M41 27v28l-7 14"/>
    <circle cx="32" cy="41" r="12" fill="#adcbff"/>
    <circle cx="32" cy="41" r="9.5" fill="#122765" stroke="#ffffff" stroke-width="1.3"/>
    <circle cx="32" cy="41" r="6.8" stroke="#52fff5" stroke-width="2.7"/>
    <path stroke="#72e5ff" stroke-width="1.6" d="m32 41 2-6m-2 6 6 2m-6-2-2 6m2-6-6-2"/>
    <circle cx="32" cy="41" r="3" fill="#fff" stroke="none"/>
  `),n=`
    <path fill="#809ddd" d="M31 25 37 13Q42 5 54 5h28q12 0 17 8l6 12-10 5H41Z"/>
    <path fill="#f5fcff" d="M31 23Q36 6 54 5h28q18 1 23 18l-12 3H43z"/>
    <path fill="#134681" d="M42 18Q46 9 55 9h26q9 0 13 9l-12 3H54z"/>
    <path d="m56 10-7 8h7l7-8zm24 0-7 9h5l7-8z" fill="#48b2e8" stroke="none"/>
    <path d="M68 9v11"/>
    <path d="M34 19 52 24h32l18-5" stroke="#ffb52c" stroke-width="2.6"/>
    ${Bt('<path fill="#2fe8ff" d="m31 19 13 4 3 5H35q-6-3-4-9Z"/><path stroke="white" stroke-width="2.5" d="m34 22 7 2"/>')}
    <path fill="#e9ffff" d="m68 17 3 5 5 1-8 5-8-5 5-1Z"/>
  `;return{back:e,shell:t,crown:n,edge:"#132055",body:"#769ce8",display:"#102465",tray:"#294980",rim:"#54ffed",base:"#c9e6ff",button:"#18c9cc"}}
function xp(){let e=D1(13,37,7)+D1(26,61,4)+D1(122,30,6)+D1(115,54,4)+D1(117,76,7),t=Bt(`
    <path d="M43 22h-5q-7 0-7 7v22q0 6 7 6h6" stroke-width="9"/>
    <path d="M43 22h-5q-7 0-7 7v22q0 6 7 6h6" stroke="#8ed4ef" stroke-width="5"/>
    <path d="M39 21q-9 0-9 7v23" stroke="#fff" stroke-width="2"/>
    <rect x="37" y="20" width="11" height="42" rx="5" fill="#fffde6"/>
    <path d="M43 29v23" stroke="#52d5dd" stroke-width="4"/>
  `)+["#ff675e","#38a6ff"].map((a,o)=>`
    <g transform="translate(${34+o*68} 39)">
      <circle r="9" fill="#f7ffff"/>
      <circle r="5.7" stroke="${a}" stroke-width="4"/>
      <path d="M0-7V7M-7 0H7" stroke="${a}" stroke-width="4.4"/>
      <circle r="2.7" stroke-width="1.3" fill="#fff7b3"/>
      <path d="M-5-3q1-3 4-3" stroke="#fff" stroke-width="1.5"/>
    </g>`).join(""),n=`
    ${Bt(`<path fill="#f8ffff" d="M65 26H37c-9 0-8-11-1-11q1-9 11-5 5-5 11 0Z"/>
      <path d="M38 23h16" stroke="#78dcfa" stroke-width="3"/>`)}
    <path d="M51 21C50 2 83 1 85 19q1 10-17 10-16 0-17-8Z" fill="#ffdc46" stroke="#683532"/>
    <path d="M54 17q1-5 8-7" stroke="#fff6ac" stroke-width="3"/>
    ${Bt(`<ellipse cx="60" cy="17" rx="2.4" ry="3.2" fill="#40253a" stroke="none"/>
      <circle cx="59.5" cy="16" r=".9" fill="#fff" stroke="none"/>
      <ellipse cx="57.5" cy="21.5" rx="3" ry="1.8" stroke="none" fill="#ff9067"/>`)}
    <path fill="#ff8927" stroke="#963b23" stroke-width="1.6" d="M61 22q7-7 14 0-6 8-14 0Z"/>
    <path d="M63 22h10" stroke="#ffdf66" stroke-width="1.5"/>
    <g transform="rotate(-8 66 7)">
      <rect x="57" y="3" width="19" height="7" rx="3" fill="#fffdf1" stroke-width="1.6"/>
      <path d="M59 7h14" stroke="#89d4e5" stroke-width="1.5"/>
    </g>
  `;return{back:e,shell:t,crown:n,edge:"#173c63",body:"#fff8c9",display:"#288bbf",tray:"#168da8",rim:"#b2faff",base:"#fffef5",button:"#ffad1f"}}
function kf(e){let t=Cp.get(e)??(rt[e]?()=>Zp(e):Uc),{back:n,shell:a,crown:o,edge:f,body:r,display:i,tray:l,rim:u,base:d,button:g}=t(),p=[[52,70],[60,65],[68,70],[75,65],[84,69],[61,74],[77,74]];return`<svg class="oh-machine" viewBox="0 0 136 94" fill="none" aria-hidden="true"
    stroke="${f}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    ${n}${Sp}
    <ellipse cx="68" cy="87" rx="46" ry="5" fill="#111449" fill-opacity=".35" stroke="none"/>
    <rect x="21" y="3" width="94" height="86" rx="3.5" fill="${r}" stroke-width="3"/>
    <path d="M24 74V7h88" stroke="#fff" stroke-opacity=".72" stroke-width="2.6"/>
    <path d="M112 8v66" stroke-opacity=".36" stroke-width="2.5"/>
    <rect x="26" y="8" width="84" height="14" rx="2" fill="${d}" stroke-width="1.6"/>
    <rect x="43" y="22" width="50" height="37" rx="2" fill="${i}"/>
    <rect x="48" y="29" width="40" height="23" rx="2" fill="#fffef1"/>
    <path stroke="#818ebb" stroke-width="1.2" d="M61 30v21M75 30v21M49 37h38m-38 7h38"/>
    ${["#ff815b","#4ecfc8","#f4b343","#9976dd","#ff815b","#4ecfc8","#4ecfc8","#f4b343","#ff815b"].map((s,h)=>`<ellipse cx="${54.5+13.5*(h%3)}" cy="${33.5+7*Math.floor(h/3)}" rx="3.6" ry="2.5" fill="${s}" stroke="none"/>`).join("")}
    ${a}
    <g transform="translate(68 16.5) scale(.81) translate(-68 -16)">${o}</g>
    <path d="M43 55h50l11 22H32Z" fill="${l}"/>
    <path d="M43 57h50" stroke="${u}" stroke-width="4.5"/>
    ${Bt('<path d="m43 57-10 19" stroke="#f9ffff" stroke-width="4"/>')}
    ${p.map(([s,h])=>`<ellipse cx="${s}" cy="${h}" rx="5.1" ry="2.6" fill="#ffcc4c" stroke="#bd611c" stroke-width="1.2"/>`).join("")}
    <path d="M21 77h94v8.5q0 3.5-3.5 3.5h-87Q21 89 21 85.5Z" fill="${d}" stroke-width="2.8"/>
    <path d="M33 82h16m9 0h16" stroke="#234979" stroke-width="4"/>
    <path d="M84 82h18" stroke="${g}" stroke-width="5.5"/>
  </svg>`}
function Zp(e){let[t,n,a,o,f,r,i]=rt[e],l=Bt(`<path stroke="${o}" d="M6 28L22 8M1 69L13 54M11 83L23 70"/>`),u=Bt(`<rect x="27" y="21" width="13" height="39" rx="4" fill="${i}"/>
    <path stroke="${o}" d="M30 24V57M37 24V57"/>
    ${[25,40,55].map(g=>`<circle cx="33.5" cy="${g}" r="5.5" fill="${o}" stroke-width="1.3"/><circle cx="33.5" cy="${g}" r="2" fill="${a}" stroke="none"/>`).join("")}`),d=Bt(`<path d="M68 13L46 4L49 10L22 4L27 17L68 22Z" fill="${o}"/>
    <path stroke="${f}" d="M34 11L56 17"/>`)+`<circle cx="68" cy="15" r="16" fill="${o}"/><circle cx="68" cy="15" r="13" fill="${n}"/>`;return{edge:t,base:n,body:a,rim:o,tray:r,display:i,button:f,back:l,shell:u,crown:d}}
function Yp(){return{back:"",shell:Bt(`
    <path d="M29 27h9m-9 3h9m-9 21h9m-9 3h9" stroke-width="1.7"/>
    <path d="M32 32v16" stroke="#59f5ff" stroke-width="3"/>
    <path d="M30 33h5" stroke="#ff68b3" stroke-width="2.7"/>
  `),crown:`
    <path d="M25 14h19m9 0h14" stroke-width="3.5"/>
    <path d="M49 11v6m22-6v6m17-6v6" stroke="#b8aa94" stroke-width="1.5"/>
    <path d="M75 14h9" stroke="#10665f" stroke-width="3.5"/>
    <path d="M92 14h8" stroke-width="3.5"/>
    <path d="M105 14h6" stroke="#b34a26" stroke-width="3.5"/>`,edge:"#110d37",body:"#483187",display:"#322264",tray:"#657dc1",rim:"#6eeaff",base:"#312465",button:"#ffbd45"}}
function Uc(){let e=D1(14,21,5)+D1(9,38,3)+D1(120,25,7)+D1(127,56,4)+D1(118,70,3),t=Bt(`
    <rect x="28" y="24" width="11" height="40" rx="5" fill="#0c587a" stroke="#fff4bd" stroke-width="1.5"/>
    <path d="M31 31h5m-5 25h5" stroke="#74fff9" stroke-width="2.5"/>
    <circle cx="33.5" cy="43" r="6.8" fill="#173955" stroke="#efb864" stroke-width="2"/>
    <path d="M33.5 39v8m-4-4q4 7 8 0m-6-2h5" stroke="#fff8c9" stroke-width="1.4"/>
  `);return{back:e,shell:t,crown:`
    <rect x="44" y="3" width="48" height="25" rx="10" fill="#fff2ca"/>
    <rect x="47" y="6" width="42" height="19" rx="8" fill="#09b4c6"/>
    <path d="M74 14l8-4v11l-8-4" fill="#ff9f21" stroke-width="1.5"/>
    <ellipse cx="66" cy="15" rx="9" ry="7" fill="#ffc126" stroke-width="1.5"/>
    <path d="M56 13h19m-16 0q2 8 6 0m2 0q3 8 6 0" fill="#03162a" stroke-width="2.6"/>
    <path d="M64 19h3" stroke="#c54911" stroke-width="1.4"/>
    <path d="M28 13h10m-10 4h10m60-4h10m-10 4h10" stroke="#165271" stroke-width="2.4"/>`,edge:"#082943",body:"#ecb576",display:"#065578",tray:"#08637b",rim:"#88ffeb",base:"#ffeaad",button:"#ffae17"}}
function Wp(){let e=D1(14,37,6)+D1(119,53,8)+D1(23,67,4)+D1(116,26,3),t=Sf(.88,`
    <path d="M36 17v-5l-11-7" stroke-width="7"/><path d="M36 17v-5l-11-7" stroke-width="4" stroke="#fff"/>
    <path d="m28 10 3-4m2 7 3-4" stroke="#f4515a"/>
    <path fill="#b7ffed" d="M30 17h11v7l5 6v29q0 6-10 6t-10-6V30l4-6Z"/>
    <path fill="#0dd7a6" stroke="none" d="M29 33q4-3 14 0v27H29z"/>
    <path d="M30 30v24" stroke="#eefefc"/>
    <rect x="27" y="15" width="17" height="6" rx="2" fill="#ffd543"/>
    <path d="M26 41h20v13H26z" fill="#fff9cf"/>
    <path d="M31 51q-2-8 10-8-1 9-10 8Z" fill="#24ba59" stroke="#1b7756" stroke-width="1.5"/>
  `),n=Bt(`
    <path d="M68 26H43Q36 6 53 16q-6-12 12-5Z" fill="#82ffee"/>
    <path d="M60 19Q48 19 45 5q15-1 15 14Z" fill="#9fe942"/>
    <path d="M56 17 50 10" stroke="#249f6b"/>`)+`
    <circle cx="68" cy="15" r="13" fill="#ffca2a"/>
    <circle cx="68" cy="15" r="10" fill="#ffdb30" stroke="#fffde6"/>
    <path d="M68 6v18m-8-14 16 10m-16 0 16-10" stroke="#fffde6" stroke-width="1.8"/>`;return{back:e,shell:t,crown:n,edge:"#075164",body:"#6bf6d8",display:"#197f88",tray:"#0a7372",rim:"#a7ffd5",base:"#defef4",button:"#ffab28"}}
function Vp(){let e=(o,f,r)=>`<g transform="translate(${o} ${f}) scale(${r})" stroke="#9e224a" stroke-width="1.45">
    <path fill="#ffb5cb" d="M-4-5q4-13 8 0 14-1 5 8 4 12-9 5-13 7-9-5-9-9 5-8Z"/>
    <circle r="4" fill="#ffe36f"/>
  </g>`,t=Bt(e(12,49,.42)+'<path fill="#ffcddf" stroke="none" d="M24 65q-9 2-9-7 8-1 9 7Z"/>'),n=Sf(.91,`
    <path d="M34 16h11v48H34z" fill="#ff5f53"/>
    <path d="M39 19v39" stroke="#ffe1a1" stroke-width="4"/>
    <path fill="#ffc64d" d="M28 23h10v26H28zm3 26v8h4v-8z"/>
    <rect x="24" y="27" width="18" height="19" rx="7" fill="#ff5045"/>
    <path d="M28 31v6" stroke="#ffe7c0"/>
    ${e(34,37,.47)}${e(39,61,.57)}`),a=`
    <path fill="#ef5352" d="M25 13h86l-4 10H29Z"/>
    <path fill="#412248" d="M18 8Q33 14 49 8t38 0q16 6 31 0l-3 8q-13 6-30 1t-34 0q-17 5-30-1Z"/>
    <path stroke="#ffd67c" d="M23 14q12 5 28 0t34 0q16 5 28 0"/>
    ${Bt(e(33,21,.74))}<circle cx="68" cy="15" r="12" fill="#ffcd67"/>${e(68,14,.86)}`;return{back:t,shell:n,crown:a,edge:"#582340",body:"#ef5161",display:"#713555",tray:"#a44063",rim:"#ffc0c5",base:"#ffe0b7",button:"#e6475a"}}
function vp(){let e=Bt('<path d="M11 30v22m5-17v28m4-17v29" stroke="#f5b844" stroke-width="1.4"/>'),t=Sf(.96,`
    <path d="M28 63V26h4v-6h5v-8h8v50Z" fill="#1b204f" stroke="#ffcc6b"/>
    <path d="M36 57V17m4 39V22" stroke="#ffdf8e"/>
    <path d="M34 18 43 31l-9 12-9-12Z" fill="#2b66de" stroke="#ffcb5c"/>
    <path d="m34 23-4 8 6-2Z" fill="#a9edff" stroke="none"/>
    <circle cx="34" cy="51" r="7" fill="#282048" stroke="#ffbc42" stroke-width="3" stroke-dasharray="3 2"/>
    <circle cx="34" cy="51" r="3" fill="#ffe892" stroke="none"/>`),n=Bt(`
    <path d="M67 26 41 24l-6-5h-6l-7-9h26l19 8Z" fill="#ffcc56"/>
    <path d="M30 14h16l13 7m-18-2h6" stroke="#825634"/>`)+`
    <path d="m55 4 8 4 5-6 5 6 8-4-3 11H58Z" fill="#ffda62"/>
    <circle cx="68" cy="17.5" r="10" fill="#1b2352" stroke="#ffd765" stroke-width="3"/>
    <path d="m63 15 5 3 5-5" stroke="#fff7ce"/>`;return{back:e,shell:t,crown:n,edge:"#160d32",body:"#ffd276",display:"#15173d",tray:"#292452",rim:"#ffdc81",base:"#f1b855",button:"#4755b7"}}
function Gp(){let e=Bt('<path d="M4 70q6-5 12 0t12 0m-16 5q6-5 12 0t12 0" stroke="#ecffff"/>'),t=Sf(.75,`
    <path d="M34 17h9v46h-9z" fill="#bff576"/>
    <path d="M36 26q-9 17-3 36" stroke="#118e61"/>
    <circle cx="33" cy="43" r="11" stroke-width="9" stroke="#155763"/>
    <circle cx="33" cy="43" r="11" stroke-width="5.5" stroke="#fff4ca"/>
    <circle cx="33" cy="43" r="11" stroke-width="6" stroke="#ff6558" stroke-linecap="butt" stroke-dasharray="8.6 8.68"/>
    <path d="M37 26 29 9" stroke="#e4bd74" stroke-width="3"/>
    <path fill="#ffc527" d="M18 21Q20 6 29 8q10-2 16 7l-8-1-5 4-6-1Z"/>
    <path fill="#fff5c1" stroke="none" d="M26 16q0-6 3-7l3 8-6-1Z"/>`);return{back:e,shell:t,crown:`
    <path fill="#fff9cd" d="M38 25V14h60v11Z"/>
    <path fill="#27cf74" d="M41 4h54C91 38 45 38 41 4Z"/>
    <path fill="#ff655e" stroke="#eeffb6" d="M45 6h46C85 30 51 30 45 6Z"/>
    <path fill="#24294d" d="M54 10h28l-2 5q-8 5-10-3h-4q-2 8-10 3Z"/>
    <path stroke="#91ecfe" d="m58 14 2-2m14 2 2-2"/>
    <path d="M65 18q3 3 6 0M50 10l1 1m34-1-1 1"/>`,edge:"#19454a",body:"#4cc753",display:"#157868",tray:"#267e72",rim:"#ceff84",base:"#d4ff94",button:"#f6535a"}}
function Ap(){let e=Bt('<path d="M12 31 6 42h5l-3 8 12-15h-6l3-4Z" stroke="#ff58c7" fill="#ffdfa1"/>'),t=Sf(.69,`
    <rect x="28" y="14" width="16" height="52" rx="6" fill="#290e48" stroke="#fc61ab"/>
    <path d="M33 17v42" stroke="#73fff5" stroke-width="3"/>
    <circle cx="32" cy="24" r="7" fill="#ff5355" stroke="#ffe2ab"/>
    <path d="M30 22h4v4h-4Z" fill="#ffe475" stroke="none"/>
    <path d="M25 43 16 39l4 7-4 6 10-4q10 10 19-4-7-13-20-1Z" fill="#ffa02d" stroke="#ff4b70"/>
    <circle cx="38" cy="43" r="1.7" fill="#46143b" stroke="none"/>
    <path d="M30 42 27 46l4 3" stroke="#fff19c"/>`),n=Bt(`
    <path fill="#1f1746" stroke="#fb569c" d="M27 20 33 8h33v16H32Z"/>
    <path d="M36 14h13m-11 4h9" stroke="#73faff"/>`)+`
    <path d="M53 15V3l9 4q6-3 12 0l9-4v12q3 12-15 12T53 15Z" fill="#fff3de"/>
    <path fill="#ffb936" stroke="none" d="M62 8q6-4 12 0-6 10-12 0Z"/>
    <path fill="#7036a1" d="M55 13h26q0 14-11 4h-4q-11 10-11-4Z"/>
    <path stroke="#76fff2" d="m59 17 2-2m13 2 2-2"/>
    <path d="M65 22q3 3 6 0"/><circle cx="85" cy="20" r="6" fill="#ffeedf"/>
    <circle cx="85" cy="20" r="2.7" fill="#ff679c" stroke="none"/>`;return{back:e,shell:t,crown:n,edge:"#241035",body:"#f6428c",display:"#413170",tray:"#55285b",rim:"#76fff3",base:"#ff87c1",button:"#ad2778"}}
var Cp=new Map([["cream",Yp],["classic",Uc],["mint",Wp],["sakura",Vp],["midnight",vp],["duck",xp],["melon",Gp],["aurora",kp],["neon",Ap]]);
var rt={mocha:["#321828","#72342d","#cf7441","#ffcf76","#fff2ca","#f59350","#98402e"],clover:["#092e34","#10604b","#5abe53","#f2ed69","#ffffcd","#40be79","#157c62"],anchor:["#141635","#19324c","#c98735","#ffdc75","#fff5c3","#287797","#142446"],bunny:["#372052","#73489d","#ed92ae","#ffe689","#fff5ed","#de91d4","#603884"],chrono:["#291534","#552338","#c57948","#ffde76","#fffac1","#ae6842","#562c46"],azure:["#061f38","#025368","#09adc0","#6effe7","#fffacd","#047ca7","#053466"],ember:["#370925","#971428","#f95516","#ffd039","#fff9c0","#ef3461","#8b1341"],nova:["#140c3f","#3b1a8b","#a34cff","#72e6ff","#fffaff","#614bfd","#29125c"]}
var Wa={...rt,silver:["#22233a","#1d2233","#84899d","#fff3dd","#fff","#b7c4df","#76829f"],honey:["#70290d","#bd5516","#ffae25","#ffe578","#fffbe3","#ffdc57","#fb8409"],rose:["#712240","#ca4968","#ff93a5","#ffe0bc","#fff9eb","#ffbdcb","#e95980"],cosmos:["#21184a","#49378e","#aa91ff","#68ebff","#f4fcff","#9258e5","#302871"],egg:["#673325","#c75626","#ff9935","#ffdf72","#fffbe8","#ff936b","#d8494d"],poop:["#412053","#aa4c17","#f7a71a","#ffe373","#fffbd4","#7c42a1","#341545"],jade:["#093d48","#087e70","#40d6ad","#ffe394","#fffce7","#30b88b","#04594e"],prism:["#25114a","#5641c8","#a68dff","#8ff1ff","#fffaff","#5141a9","#21144f"],five:["#071244","#123891","#58bcff","#c6f5ff","#fffef4","#2887ed","#0e2586"],ten:["#7d320e","#ca5c04","#ffb111","#ffdf53","#fff8ca","#ffcf28","#f48506"]}
  var Zn=new Map([["classic",{well:"#031c31",glass:"#094465",ink:"#03243b",edge:"#59b9c3",band:"#98dfec",pearl:"#e3fcff",accent:"#168ba8",door:"#33a7c3",score:"#ffcf75",signal:"#ffe483",reel:"#91e0ed",seam:"#5fa7b8",tabs:["#8ff0c0","#87ccff","#ff9b75","#ffda62"]}],["mint",{well:"#042e3d",glass:"#0d575e",ink:"#043942",edge:"#36bea6",band:"#67ebca",pearl:"#eafff6",accent:"#05826c",door:"#16b29c",score:"#77ebc7",signal:"#ffec77",reel:"#aeecdb",seam:"#75b5b0",tabs:["#5dffd2","#96e8ff","#ffb98d","#ffe164"]}],["sakura",{well:"#380e2b",glass:"#6b2444",ink:"#48142c",edge:"#d46973",band:"#ffaca9",pearl:"#fff0d9",accent:"#b82451",door:"#dd4968",score:"#ffb4a8",signal:"#ffe28f",reel:"#ffd1d4",seam:"#dca1a8",tabs:["#b4efcc","#c6e5ff","#ff93af","#ffd46e"]}],["midnight",{well:"#0d0924",glass:"#322863",ink:"#211336",edge:"#b97926",band:"#ecb559",pearl:"#fff3bc",accent:"#7d3d13",door:"#48397c",score:"#f5c367",signal:"#ffe783",reel:"#cbc0ef",seam:"#a599ce",tabs:["#abeeca","#b4ceff","#ffae98","#ffdc67"]}],["duck",{well:"#05274c",glass:"#135790",ink:"#083251",edge:"#229ed6",band:"#84dcff",pearl:"#f5ffff",accent:"#147bb0",door:"#208fd2",score:"#ffdc5d",signal:"#ffdf59",reel:"#bce9ff",seam:"#7fb5d3",tabs:["#99f4cc","#8fdfff","#ffae7c","#ffdf55"]}],["melon",{well:"#093830",glass:"#12574c",ink:"#113927",edge:"#56b94e",band:"#a9eb70",pearl:"#faffdb",accent:"#256e36",door:"#37b75c",score:"#ff9488",signal:"#fff085",reel:"#ceefbd",seam:"#8fbfac",tabs:["#96ee85","#7be9ee","#ff968b","#ffe17b"]}],["aurora",{well:"#04132c",glass:"#103868",ink:"#052345",edge:"#27bed6",band:"#54fbea",pearl:"#dffaff",accent:"#07639b",door:"#2265ad",score:"#6fe4ff",signal:"#6cfff2",reel:"#ace2ff",seam:"#709fd7",tabs:["#50ffe2","#80caff","#ffaf84","#ffd261"]}],["neon",{well:"#15092f",glass:"#422066",ink:"#290d3d",edge:"#f03b9f",band:"#ff73b7",pearl:"#ffe6fb",accent:"#8d1668",door:"#8138ad",score:"#ff8dc7",signal:"#63fff6",reel:"#e8bcf8",seam:"#c493d5",tabs:["#5dffec","#95c7ff","#ff7ebd","#ffda61"]}]]);Zn.set("cream",{...Zn.get("classic"),ink:"#171338",well:"#171343",glass:"#2c236c",edge:"#a496ff",band:"#75edff",pearl:"#fff6ff",accent:"#357ee0",door:"#6160b5",score:"#ffda65",signal:"#ffde6a",tabs:["#5af8ec","#8ccaff","#ffa0d6","#ffda6f"]});for(let[e,[t,n,a,o,f,r,i]]of Object.entries(rt))Zn.set(e,{ink:t,well:n,edge:a,signal:o,pearl:f,accent:r,glass:i,band:o,door:i,score:o,reel:f,seam:a,tabs:["#5af8ec","#8ccaff","#ffa0d6","#ffda6a"]});
  function palette(id) {
    var p = Zn.get(id) || Zn.get('classic');
    return {
      ink: p.ink, well: p.well, glass: p.glass, edge: p.edge, band: p.band,
      pearl: p.pearl, accent: p.accent, door: p.door, score: p.score,
      signal: p.signal, reel: p.reel, seam: p.seam, tabs: p.tabs
    };
  }
  function coinPalette(id) { return Wa[id] || Wa.silver; }
  function machinePreview(id) { return kf(id); }
  function coinPreview(id) {
    var c = coinPalette(id), id0 = c[0], c1 = c[1], c2 = c[2], c3 = c[3], c4 = c[4], c5 = c[5], c6 = c[6];
    var dots = '';
    for (var a = 0; a < 24; a++) {
      var rad = a * Math.PI / 12;
      dots += '<circle cx="' + (60 + 47 * Math.cos(rad)).toFixed(1) + '" cy="' + (60 + 47 * Math.sin(rad)).toFixed(1) + '" r="1.7" fill="' + c4 + '" opacity=".85"/>';
    }
    var rays = '';
    for (var b = 0; b < 8; b++) {
      rays += '<path d="M60 18 L64 30 L60 34 L56 30 Z" transform="rotate(' + (b * 45) + ' 60 60)" fill="' + c3 + '" opacity=".9"/>';
    }
    var crest = rt[id]
      ? '<g transform="translate(60 60)"><circle r="21" fill="' + c1 + '" stroke="' + c3 + '" stroke-width="2"/><path d="M0 -13 L4 -4 L14 -4 L6 2 L9 12 L0 6 L-9 12 L-6 2 L-14 -4 L-4 -4 Z" fill="' + c3 + '"/></g>'
      : '<g transform="translate(60 60)"><path d="M0 -20 Q26 -8 24 8 Q12 24 0 28 Q-12 24 -24 8 Q-26 -8 0 -20Z" fill="' + c3 + '" stroke="' + id0 + '" stroke-width="2"/><path d="M0 -13 Q14 -4 13 7 Q7 17 0 19 Q-7 17 -13 7 Q-14 -4 0 -13Z" fill="' + c4 + '" opacity=".65"/></g>';
    return '<svg class="ps-coin" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
      + '<defs><radialGradient id="cg-' + id + '" cx="35%" cy="28%"><stop offset="0" stop-color="' + c4 + '"/><stop offset="55%" stop-color="' + c3 + '"/><stop offset="100%" stop-color="' + id0 + '"/></radialGradient></defs>'
      + '<circle cx="60" cy="60" r="56" fill="' + id0 + '" stroke="' + c6 + '" stroke-width="2"/>'
      + '<circle cx="60" cy="60" r="52" fill="url(#cg-' + id + ')" stroke="' + c4 + '" stroke-width="2"/>'
      + '<circle cx="60" cy="60" r="45" fill="none" stroke="' + c2 + '" stroke-width="1.5" stroke-dasharray="4 3"/>'
      + dots + rays
      + '<circle cx="60" cy="60" r="27" fill="' + c1 + '" stroke="' + c3 + '" stroke-width="2"/>'
      + crest + '</svg>';
  }
  var TIER_DESC = ["经典涂装","精工彩绘","典藏纹饰","动态流光","动态流光与粒子特效"];
  var FX_DESC = {azure:"龙鳞水波",ember:"烈焰流火",nova:"星环折光",chrono:"鎏金流光",jade:"锦鲤涟漪",prism:"七彩折光",aurora:"极光流动",neon:"霓虹灯带"};
  global.ArcadeSkins = {
    TIERS: TIERS, TIER_DESC: TIER_DESC, FX_DESC: FX_DESC, MACHINE: MACHINE, COIN: COIN,
    byId: byId, byTier: byTier, palette: palette, coinPalette: coinPalette,
    machinePreview: machinePreview, coinPreview: coinPreview
  };
})(window);
