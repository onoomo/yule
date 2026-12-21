import{a as jt,b as Vt}from"./chunk-3LKUQJDN.js";import{a as Me,b as Ie,c as fe,d as Ee,e as ot,f as rt,g as Ot,h as _,i as Nt,j as Yt,k as Wt,l as F,m as Be,n as ye,p as je,q as _t}from"./chunk-FHBQUYHI.js";import{b as Ut}from"./chunk-U5AKMJQE.js";import{$ as nt,B as se,C as de,F as ve,G as Rt,I as He,K as ke,L as At,S as B,X as Ht,_ as tt,ga as at,ha as It,ia as Et,ka as it,la as Bt}from"./chunk-CGUOGR2J.js";import{b as Ft}from"./chunk-WEJFHI6Y.js";import{a as et}from"./chunk-IYJM3OYK.js";var Y=new Map([["classic",{well:"#031c31",glass:"#094465",ink:"#03243b",edge:"#59b9c3",band:"#98dfec",pearl:"#e3fcff",accent:"#168ba8",door:"#33a7c3",score:"#ffcf75",signal:"#ffe483",reel:"#91e0ed",seam:"#5fa7b8",tabs:["#8ff0c0","#87ccff","#ff9b75","#ffda62"]}],["mint",{well:"#042e3d",glass:"#0d575e",ink:"#043942",edge:"#36bea6",band:"#67ebca",pearl:"#eafff6",accent:"#05826c",door:"#16b29c",score:"#77ebc7",signal:"#ffec77",reel:"#aeecdb",seam:"#75b5b0",tabs:["#5dffd2","#96e8ff","#ffb98d","#ffe164"]}],["sakura",{well:"#380e2b",glass:"#6b2444",ink:"#48142c",edge:"#d46973",band:"#ffaca9",pearl:"#fff0d9",accent:"#b82451",door:"#dd4968",score:"#ffb4a8",signal:"#ffe28f",reel:"#ffd1d4",seam:"#dca1a8",tabs:["#b4efcc","#c6e5ff","#ff93af","#ffd46e"]}],["midnight",{well:"#0d0924",glass:"#322863",ink:"#211336",edge:"#b97926",band:"#ecb559",pearl:"#fff3bc",accent:"#7d3d13",door:"#48397c",score:"#f5c367",signal:"#ffe783",reel:"#cbc0ef",seam:"#a599ce",tabs:["#abeeca","#b4ceff","#ffae98","#ffdc67"]}],["duck",{well:"#05274c",glass:"#135790",ink:"#083251",edge:"#229ed6",band:"#84dcff",pearl:"#f5ffff",accent:"#147bb0",door:"#208fd2",score:"#ffdc5d",signal:"#ffdf59",reel:"#bce9ff",seam:"#7fb5d3",tabs:["#99f4cc","#8fdfff","#ffae7c","#ffdf55"]}],["melon",{well:"#093830",glass:"#12574c",ink:"#113927",edge:"#56b94e",band:"#a9eb70",pearl:"#faffdb",accent:"#256e36",door:"#37b75c",score:"#ff9488",signal:"#fff085",reel:"#ceefbd",seam:"#8fbfac",tabs:["#96ee85","#7be9ee","#ff968b","#ffe17b"]}],["aurora",{well:"#04132c",glass:"#103868",ink:"#052345",edge:"#27bed6",band:"#54fbea",pearl:"#dffaff",accent:"#07639b",door:"#2265ad",score:"#6fe4ff",signal:"#6cfff2",reel:"#ace2ff",seam:"#709fd7",tabs:["#50ffe2","#80caff","#ffaf84","#ffd261"]}],["neon",{well:"#15092f",glass:"#422066",ink:"#290d3d",edge:"#f03b9f",band:"#ff73b7",pearl:"#ffe6fb",accent:"#8d1668",door:"#8138ad",score:"#ff8dc7",signal:"#63fff6",reel:"#e8bcf8",seam:"#c493d5",tabs:["#5dffec","#95c7ff","#ff7ebd","#ffda61"]}]]);Y.set("cream",{...Y.get("classic"),ink:"#22374a",well:"#263b51",glass:"#344e61",edge:"#88a4aa",band:"#9fd7cc",pearl:"#fff8de",accent:"#3d796e",door:"#4f958e",score:"#ffd68a",signal:"#ffcf71",tabs:["#89dfc7","#a2d4ed","#ffad87","#ffda81"]});function Dt(e){return Y.get(e)??Y.get("classic")}function Qa(e,t,n,a,o,i){let r=n+o/2,s=a+i/2,p=Math.hypot(o,i)/2,y=e.createRadialGradient(r,s,0,r,s,p);y.addColorStop(0,"#ffffff"),y.addColorStop(.43,t.pearl),y.addColorStop(1,t.reel),e.fillStyle=y,e.fillRect(n,a,o,i);let h=2*Math.PI/24;e.save(),e.translate(r,s),e.rotate(-h*.25),e.beginPath();for(let c=0;c<24;c++)e.moveTo(0,0),e.lineTo(p*1.04,0),e.lineTo(p*1.04,p*.128),e.closePath(),e.rotate(h);e.fillStyle="#ffffff87",e.fill(),e.restore();for(let[c,C,u,Z]of[[.053,.105,16,.16],[.282,.247,20,-.23],[.384,.078,11,0],[.619,.22,14,.3],[.938,.12,20,-.13],[.084,.59,13,-.32],[.296,.45,11,.17],[.712,.55,18,.29],[.949,.416,11,-.08],[.058,.912,19,.17],[.377,.78,14,-.31],[.61,.937,12,.07],[.717,.729,9,0],[.937,.877,16,-.28]]){e.save(),e.translate(n+c*o,a+C*i),e.rotate(Z),e.lineJoin="round",e.beginPath();for(let Q=0;Q<10;Q++){let m=Q*Math.PI/5,P=Q%2?u*.49:u;e.lineTo(Math.sin(m)*P,-Math.cos(m)*P)}e.closePath(),e.fillStyle=t.reel+"65",e.fill(),e.lineWidth=4,e.strokeStyle="#fffffff2",e.stroke(),e.restore()}}function Pa(e,t,n,a,o){for(let i of[-1,1]){switch(e.save(),e.translate(n+o/2+i*(o/2-32),a+22),e.scale(-i,1),e.fillStyle=t.accent,t){case Y.get("aurora"):for(let r of[-12,4])e.beginPath(),e.moveTo(r-6,-10),e.lineTo(r+3,-10),e.lineTo(r+12,0),e.lineTo(r+3,10),e.lineTo(r-6,10),e.lineTo(r+2,0),e.fill();break;case Y.get("neon"):e.rotate(Math.PI/4),e.fillRect(-9,-9,18,18),e.fillStyle=t.signal,e.fillRect(-5,-5,10,10);break;case Y.get("sakura"):for(let r=0;r<5;r++)e.rotate(2*Math.PI/5),e.beginPath(),e.arc(0,-8,5.5,0,Math.PI*2),e.fill();e.fillStyle=t.pearl,e.beginPath(),e.arc(0,0,4,0,Math.PI*2),e.fill();break;case Y.get("midnight"):e.beginPath();for(let r=0;r<8;r++){let s=r%2===0?14:5;e.lineTo(Math.cos(r*Math.PI/4)*s,Math.sin(r*Math.PI/4)*s)}e.fill();break;case Y.get("duck"):e.beginPath(),e.arc(5,1,10,0,Math.PI*2),e.fill(),e.beginPath(),e.arc(-12,-6,5,0,Math.PI*2),e.fill(),e.fillStyle="#fff",e.beginPath(),e.arc(2,-2,4,0,Math.PI*2),e.fill();break;case Y.get("melon"):e.beginPath(),e.arc(0,-5,15,0,Math.PI),e.fill(),e.beginPath(),e.arc(0,-5,10,0,Math.PI),e.fillStyle="#f8355b",e.fill();break;case Y.get("mint"):e.rotate(-.5),e.beginPath(),e.roundRect(-13,-9,26,18,[16,0,16,0]),e.fill(),e.fillStyle=t.pearl,e.fillRect(-8,-2,16,4);break;default:e.fillRect(-14,-6,27,4),e.fillRect(-8,2,21,4)}e.restore()}}var A=e=>e+'<g transform="translate(136 0) scale(-1 1)">'+e+"</g>",he=(e,t)=>A(`<g transform="translate(45 39) scale(${e}) translate(-45 -39)">${t}</g>`),j=(e,t,n)=>`<g transform="translate(${e} ${t}) scale(${n/6})">
  <circle r="6" fill="#62eaff" fill-opacity=".5" stroke="#fff" stroke-width="1.25"/>
  <path d="M-4 0q0-3 3-4" stroke="#fff"/><path d="M1 4q2 0 3-2" stroke="#ffdfec"/>
</g>`,Qn=A('<path stroke="none" fill="#eaffff" d="m12 10 1.5 5L18 17l-4.5 1.5L12 24l-1.5-5.5L6 17l4.5-2zM9 56l1 3 3 1-3 1-1 4-1-4-3-1 3-1z"/>');function Pn(){let e=`<g stroke="#7affed" stroke-width="2.5" opacity=".85">
    <path d="M1 39q18-23 46-12t47-4q16-15 41-10M5 45q23-22 45-12m46-4q15-12 37-11"/>
    <path stroke="#a7a9ff" d="M9 75q22-19 41-14m39-3q17 1 40-17"/>
  </g>`,t=he(.79,`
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
    ${A('<path fill="#2fe8ff" d="m31 19 13 4 3 5H35q-6-3-4-9Z"/><path stroke="white" stroke-width="2.5" d="m34 22 7 2"/>')}
    <path fill="#e9ffff" d="m68 17 3 5 5 1-8 5-8-5 5-1Z"/>
  `;return{back:e,shell:t,crown:n,edge:"#132055",body:"#769ce8",display:"#102465",tray:"#294980",rim:"#54ffed",base:"#c9e6ff",button:"#18c9cc"}}function Tn(){let e=j(13,37,7)+j(26,61,4)+j(122,30,6)+j(115,54,4)+j(117,76,7),t=A(`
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
    ${A(`<path fill="#f8ffff" d="M65 26H37c-9 0-8-11-1-11q1-9 11-5 5-5 11 0Z"/>
      <path d="M38 23h16" stroke="#78dcfa" stroke-width="3"/>`)}
    <path d="M51 21C50 2 83 1 85 19q1 10-17 10-16 0-17-8Z" fill="#ffdc46" stroke="#683532"/>
    <path d="M54 17q1-5 8-7" stroke="#fff6ac" stroke-width="3"/>
    ${A(`<ellipse cx="60" cy="17" rx="2.4" ry="3.2" fill="#40253a" stroke="none"/>
      <circle cx="59.5" cy="16" r=".9" fill="#fff" stroke="none"/>
      <ellipse cx="57.5" cy="21.5" rx="3" ry="1.8" stroke="none" fill="#ff9067"/>`)}
    <path fill="#ff8927" stroke="#963b23" stroke-width="1.6" d="M61 22q7-7 14 0-6 8-14 0Z"/>
    <path d="M63 22h10" stroke="#ffdf66" stroke-width="1.5"/>
    <g transform="rotate(-8 66 7)">
      <rect x="57" y="3" width="19" height="7" rx="3" fill="#fffdf1" stroke-width="1.6"/>
      <path d="M59 7h14" stroke="#89d4e5" stroke-width="1.5"/>
    </g>
  `;return{back:e,shell:t,crown:n,edge:"#173c63",body:"#fff8c9",display:"#288bbf",tray:"#168da8",rim:"#b2faff",base:"#fffef5",button:"#ffad1f"}}function Ve(e){let t=Rn.get(e)??Jt,{back:n,shell:a,crown:o,edge:i,body:r,display:s,tray:p,rim:y,base:h,button:c}=t(),C=[[52,70],[60,65],[68,70],[75,65],[84,69],[61,74],[77,74]];return`<svg class="oh-machine" viewBox="0 0 136 94" fill="none" aria-hidden="true"
    stroke="${i}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    ${n}${Qn}
    <ellipse cx="68" cy="87" rx="46" ry="5" fill="#111449" fill-opacity=".35" stroke="none"/>
    <rect x="21" y="3" width="94" height="86" rx="3.5" fill="${r}" stroke-width="3"/>
    <path d="M24 74V7h88" stroke="#fff" stroke-opacity=".72" stroke-width="2.6"/>
    <path d="M112 8v66" stroke-opacity=".36" stroke-width="2.5"/>
    <rect x="26" y="8" width="84" height="14" rx="2" fill="${h}" stroke-width="1.6"/>
    <rect x="43" y="22" width="50" height="37" rx="2" fill="${s}"/>
    <rect x="48" y="29" width="40" height="23" rx="2" fill="#fffef1"/>
    <path stroke="#818ebb" stroke-width="1.2" d="M61 30v21M75 30v21M49 37h38m-38 7h38"/>
    ${["#ff815b","#4ecfc8","#f4b343","#9976dd","#ff815b","#4ecfc8","#4ecfc8","#f4b343","#ff815b"].map((u,Z)=>`<ellipse cx="${54.5+13.5*(Z%3)}" cy="${33.5+7*Math.floor(Z/3)}" rx="3.6" ry="2.5" fill="${u}" stroke="none"/>`).join("")}
    ${a}
    <g transform="translate(68 16.5) scale(.81) translate(-68 -16)">${o}</g>
    <path d="M43 55h50l11 22H32Z" fill="${p}"/>
    <path d="M43 57h50" stroke="${y}" stroke-width="4.5"/>
    ${A('<path d="m43 57-10 19" stroke="#f9ffff" stroke-width="4"/>')}
    ${C.map(([u,Z])=>`<ellipse cx="${u}" cy="${Z}" rx="5.1" ry="2.6" fill="#ffcc4c" stroke="#bd611c" stroke-width="1.2"/>`).join("")}
    <path d="M21 77h94v8.5q0 3.5-3.5 3.5h-87Q21 89 21 85.5Z" fill="${h}" stroke-width="2.8"/>
    <path d="M33 82h16m9 0h16" stroke="#234979" stroke-width="4"/>
    <path d="M84 82h18" stroke="${c}" stroke-width="5.5"/>
  </svg>`}var Rn=new Map([["cream",An],["classic",Jt],["mint",Hn],["sakura",In],["midnight",En],["duck",Tn],["melon",Bn],["aurora",Pn],["neon",jn]]);function An(){return{back:"",shell:A(`
    <path d="M29 27h9m-9 3h9m-9 21h9m-9 3h9" stroke-width="1.7"/>
    <path d="M32 32v16" stroke="#cabd9d" stroke-width="3"/>
    <path d="M30 33h5" stroke="#dc922f" stroke-width="2.7"/>
  `),crown:`
    <path d="M25 14h19m9 0h14" stroke-width="3.5"/>
    <path d="M49 11v6m22-6v6m17-6v6" stroke="#b8aa94" stroke-width="1.5"/>
    <path d="M75 14h9" stroke="#10665f" stroke-width="3.5"/>
    <path d="M92 14h8" stroke-width="3.5"/>
    <path d="M105 14h6" stroke="#b34a26" stroke-width="3.5"/>`,edge:"#263850",body:"#f6f1e5",display:"#536f86",tray:"#86bfb6",rim:"#ecd6a6",base:"#fff9ea",button:"#ffbd45"}}function Jt(){let e=j(14,21,5)+j(9,38,3)+j(120,25,7)+j(127,56,4)+j(118,70,3),t=A(`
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
    <path d="M28 13h10m-10 4h10m60-4h10m-10 4h10" stroke="#165271" stroke-width="2.4"/>`,edge:"#082943",body:"#ecb576",display:"#065578",tray:"#08637b",rim:"#88ffeb",base:"#ffeaad",button:"#ffae17"}}function Hn(){let e=j(14,37,6)+j(119,53,8)+j(23,67,4)+j(116,26,3),t=he(.88,`
    <path d="M36 17v-5l-11-7" stroke-width="7"/><path d="M36 17v-5l-11-7" stroke-width="4" stroke="#fff"/>
    <path d="m28 10 3-4m2 7 3-4" stroke="#f4515a"/>
    <path fill="#b7ffed" d="M30 17h11v7l5 6v29q0 6-10 6t-10-6V30l4-6Z"/>
    <path fill="#0dd7a6" stroke="none" d="M29 33q4-3 14 0v27H29z"/>
    <path d="M30 30v24" stroke="#eefefc"/>
    <rect x="27" y="15" width="17" height="6" rx="2" fill="#ffd543"/>
    <path d="M26 41h20v13H26z" fill="#fff9cf"/>
    <path d="M31 51q-2-8 10-8-1 9-10 8Z" fill="#24ba59" stroke="#1b7756" stroke-width="1.5"/>
  `),n=A(`
    <path d="M68 26H43Q36 6 53 16q-6-12 12-5Z" fill="#82ffee"/>
    <path d="M60 19Q48 19 45 5q15-1 15 14Z" fill="#9fe942"/>
    <path d="M56 17 50 10" stroke="#249f6b"/>`)+`
    <circle cx="68" cy="15" r="13" fill="#ffca2a"/>
    <circle cx="68" cy="15" r="10" fill="#ffdb30" stroke="#fffde6"/>
    <path d="M68 6v18m-8-14 16 10m-16 0 16-10" stroke="#fffde6" stroke-width="1.8"/>`;return{back:e,shell:t,crown:n,edge:"#075164",body:"#6bf6d8",display:"#197f88",tray:"#0a7372",rim:"#a7ffd5",base:"#defef4",button:"#ffab28"}}function In(){let e=(o,i,r)=>`<g transform="translate(${o} ${i}) scale(${r})" stroke="#9e224a" stroke-width="1.45">
    <path fill="#ffb5cb" d="M-4-5q4-13 8 0 14-1 5 8 4 12-9 5-13 7-9-5-9-9 5-8Z"/>
    <circle r="4" fill="#ffe36f"/>
  </g>`,t=A(e(12,49,.42)+'<path fill="#ffcddf" stroke="none" d="M24 65q-9 2-9-7 8-1 9 7Z"/>'),n=he(.91,`
    <path d="M34 16h11v48H34z" fill="#ff5f53"/>
    <path d="M39 19v39" stroke="#ffe1a1" stroke-width="4"/>
    <path fill="#ffc64d" d="M28 23h10v26H28zm3 26v8h4v-8z"/>
    <rect x="24" y="27" width="18" height="19" rx="7" fill="#ff5045"/>
    <path d="M28 31v6" stroke="#ffe7c0"/>
    ${e(34,37,.47)}${e(39,61,.57)}`),a=`
    <path fill="#ef5352" d="M25 13h86l-4 10H29Z"/>
    <path fill="#412248" d="M18 8Q33 14 49 8t38 0q16 6 31 0l-3 8q-13 6-30 1t-34 0q-17 5-30-1Z"/>
    <path stroke="#ffd67c" d="M23 14q12 5 28 0t34 0q16 5 28 0"/>
    ${A(e(33,21,.74))}<circle cx="68" cy="15" r="12" fill="#ffcd67"/>${e(68,14,.86)}`;return{back:t,shell:n,crown:a,edge:"#582340",body:"#ef5161",display:"#713555",tray:"#a44063",rim:"#ffc0c5",base:"#ffe0b7",button:"#e6475a"}}function En(){let e=A('<path d="M11 30v22m5-17v28m4-17v29" stroke="#f5b844" stroke-width="1.4"/>'),t=he(.96,`
    <path d="M28 63V26h4v-6h5v-8h8v50Z" fill="#1b204f" stroke="#ffcc6b"/>
    <path d="M36 57V17m4 39V22" stroke="#ffdf8e"/>
    <path d="M34 18 43 31l-9 12-9-12Z" fill="#2b66de" stroke="#ffcb5c"/>
    <path d="m34 23-4 8 6-2Z" fill="#a9edff" stroke="none"/>
    <circle cx="34" cy="51" r="7" fill="#282048" stroke="#ffbc42" stroke-width="3" stroke-dasharray="3 2"/>
    <circle cx="34" cy="51" r="3" fill="#ffe892" stroke="none"/>`),n=A(`
    <path d="M67 26 41 24l-6-5h-6l-7-9h26l19 8Z" fill="#ffcc56"/>
    <path d="M30 14h16l13 7m-18-2h6" stroke="#825634"/>`)+`
    <path d="m55 4 8 4 5-6 5 6 8-4-3 11H58Z" fill="#ffda62"/>
    <circle cx="68" cy="17.5" r="10" fill="#1b2352" stroke="#ffd765" stroke-width="3"/>
    <path d="m63 15 5 3 5-5" stroke="#fff7ce"/>`;return{back:e,shell:t,crown:n,edge:"#160d32",body:"#ffd276",display:"#15173d",tray:"#292452",rim:"#ffdc81",base:"#f1b855",button:"#4755b7"}}function Bn(){let e=A('<path d="M4 70q6-5 12 0t12 0m-16 5q6-5 12 0t12 0" stroke="#ecffff"/>'),t=he(.75,`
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
    <path d="M65 18q3 3 6 0M50 10l1 1m34-1-1 1"/>`,edge:"#19454a",body:"#4cc753",display:"#157868",tray:"#267e72",rim:"#ceff84",base:"#d4ff94",button:"#f6535a"}}function jn(){let e=A('<path d="M12 31 6 42h5l-3 8 12-15h-6l3-4Z" stroke="#ff58c7" fill="#ffdfa1"/>'),t=he(.69,`
    <rect x="28" y="14" width="16" height="52" rx="6" fill="#290e48" stroke="#fc61ab"/>
    <path d="M33 17v42" stroke="#73fff5" stroke-width="3"/>
    <circle cx="32" cy="24" r="7" fill="#ff5355" stroke="#ffe2ab"/>
    <path d="M30 22h4v4h-4Z" fill="#ffe475" stroke="none"/>
    <path d="M25 43 16 39l4 7-4 6 10-4q10 10 19-4-7-13-20-1Z" fill="#ffa02d" stroke="#ff4b70"/>
    <circle cx="38" cy="43" r="1.7" fill="#46143b" stroke="none"/>
    <path d="M30 42 27 46l4 3" stroke="#fff19c"/>`),n=A(`
    <path fill="#1f1746" stroke="#fb569c" d="M27 20 33 8h33v16H32Z"/>
    <path d="M36 14h13m-11 4h9" stroke="#73faff"/>`)+`
    <path d="M53 15V3l9 4q6-3 12 0l9-4v12q3 12-15 12T53 15Z" fill="#fff3de"/>
    <path fill="#ffb936" stroke="none" d="M62 8q6-4 12 0-6 10-12 0Z"/>
    <path fill="#7036a1" d="M55 13h26q0 14-11 4h-4q-11 10-11-4Z"/>
    <path stroke="#76fff2" d="m59 17 2-2m13 2 2-2"/>
    <path d="M65 22q3 3 6 0"/><circle cx="85" cy="20" r="6" fill="#ffeedf"/>
    <circle cx="85" cy="20" r="2.7" fill="#ff679c" stroke="none"/>`;return{back:e,shell:t,crown:n,edge:"#241035",body:"#f6428c",display:"#413170",tray:"#55285b",rim:"#76fff3",base:"#ff87c1",button:"#ad2778"}}var we=e=>e.toLocaleString("zh-CN"),Vn=(e,t)=>`<div class="oh-heading"><h3>${e}</h3><span>${t}</span></div>`,On="\u5F00\u542F\u540E\u5C55\u793A\u4F60\u7684\u6E38\u620F\u8EAB\u4EFD\u548C\u5F53\u524D\u91D1\u5E01\u6570\uFF08\u673A\u5668\uFF0B\u94B1\u5305\uFF09\u3002\u9690\u8EAB\u65F6\u4F7F\u7528\u968F\u673A\u5934\u50CF\u548C\u5316\u540D\uFF0C\u5F00\u699C\u4E0D\u4F1A\u7533\u8BF7 B \u7AD9\u8D44\u6599\u3002\u5173\u95ED\u540C\u6B65\u53EF\u64A4\u699C\u3002";function zt({ranking:e,loading:t,sending:n,confirming:a,readOnly:o}){let i=e.enabled?e.cached()?.mine:void 0,r=i?.ranked?we(i.score):"\u2014",s=i?.ranked?"\u7B2C "+we(i.rank)+" \u540D":i?.ranked===!1?"\u672A\u4E0A\u699C":"\u2014",p=!o&&(e.enabled||!t&&e.canSubmit),y=n?"\u540C\u6B65\u4E2D\u2026":e.enabled?"\u5173\u95ED\u540C\u6B65":o?"\u5373\u73A9\u53EA\u8BFB":e.canSubmit?"\u5F00\u542F\u540C\u6B65":"\u6682\u4E0D\u53EF\u7528";return{score:r,rank:s,toggle:y,disabled:n||a||!p}}function Gt(e){let{balance:t,loading:n,sending:a,confirming:o,publicOnly:i}=e,r="\u5B9E\u65F6\u91D1\u5E01\u699C",{score:s,rank:p,toggle:y,disabled:h}=zt(e);return Vn(r,`<button type="button" data-refresh ${a||n||o?"disabled":""}>${n?"\u8BFB\u53D6\u4E2D\u2026":"\u5237\u65B0"}</button>`)+`<div class="oh-ranking" tabindex="0" aria-label="${r}\u540D\u5355" aria-busy="${!!n}">
      <div><span>\u540D\u6B21</span><span data-players>\u73A9\u5BB6</span><span>\u5F53\u524D\u91D1\u5E01</span></div>
      <p class="oh-note"  hidden></p>
    </div>
    <div class="oh-rank-bottom">
      <p class="oh-message" role="status"></p>
      ${i?"":`<div class="oh-personal">
        <div>\u5F53\u524D\u91D1\u5E01<strong data-wallet>${we(t)}</strong></div>
        <div>\u699C\u4E0A\u91D1\u5E01<strong data-best>${s}</strong></div>
        <div>\u6211\u7684\u6392\u540D<strong data-place>${p}</strong></div>
        <div class="oh-sync">
          <button type="button" data-submit ${h?"disabled":""}>${y}</button>
        </div>
      </div>`}
      ${o?`<div class="oh-confirm" role="group" aria-labelledby="oh-consent">
        <p id="oh-consent">${On}</p>
        <button type="button" data-cancel>\u6682\u4E0D\u5F00\u542F</button><button type="button" data-confirm>\u540C\u610F\u5E76\u5F00\u542F</button></div>`:""}
    </div>`}function J(e,t){e.textContent!==t&&(e.textContent=t)}function ft(e,t,n){let o=jt(t.avatar)?t.avatar:et(t.avatar)||"";if(e.dataset.src===o&&e.dataset.name===t.nickname||(e.dataset.src=o,e.dataset.name=t.nickname,n?e.replaceChildren(n):e.textContent=Array.from(t.nickname.trim())[0]||"\xB7",!o))return;let i=document.createElement("img");i.alt="",i.loading="lazy",i.decoding="async",i.referrerPolicy="no-referrer",i.onerror=()=>i.remove(),e.append(i),i.src=Vt(t.avatar,i)||o+"@80w_80h_1c.webp"}function st(e,t,n){let a=t.cached(),o=a?.list??[],i=e.querySelector(".oh-ranking"),r=i.getAttribute("aria-busy")==="true",s=i.querySelector(".oh-note");for(J(e.querySelector(".oh-message"),n||t.notice||""),J(i.querySelector("[data-players]"),a?.total===void 0?"\u73A9\u5BB6":"\u73A9\u5BB6 \xB7 "+we(a.total)+" \u4EBA"),s.hidden=o.length>0,o.length||J(s,s.hasAttribute("data-offline")?"\u672C\u5730\u9884\u89C8\u4E0D\u8FDE\u63A5\u5B9E\u65F6\u699C\uFF0C\u8BF7\u5728 B \u7AD9\u6E38\u620F\u4E2D\u67E5\u770B\u3002":r?"\u6B63\u5728\u6574\u7406\u540D\u6B21\u2026":a?"\u8FD8\u6CA1\u6709\u4EBA\u4E0A\u699C\uFF0C\u5934\u540D\u7A7A\u7740\u5462\uFF01":"\u699C\u5355\u6682\u4E0D\u53EF\u7528");i.childElementCount>o.length+2;)s.previousElementSibling.remove();for(let[p,y]of o.entries()){let h=i.children[p+1];h===s&&(h=document.createElement("div"),h.innerHTML='<b></b><span class="oh-player"><span class="oh-face" aria-hidden="true"></span><bdi></bdi></span><strong></strong>',i.insertBefore(h,s)),J(h.firstElementChild,String(y.rank));let c=h.children[1];ft(c.firstElementChild,y),J(c.lastElementChild,y.nickname),J(h.lastElementChild,we(y.score))}}function Xt(e,t,n,a=0){st(e,t,n),e.querySelector(".oh-ranking").scrollTop=a}function Kt(e,t){if(t.publicOnly)return st(e,t.ranking,"");let{score:n,rank:a,toggle:o,disabled:i}=zt(t),r=e.querySelector("[data-submit]");J(r,o),r.disabled=i,J(e.querySelector("[data-best]"),n),J(e.querySelector("[data-place]"),a),st(e,t.ranking,"")}function lt(e){return(e>0?"+":e<0?"\u2212":"")+Math.abs(e).toLocaleString("zh-CN")}var en=`<svg aria-hidden="true" viewBox="0 0 40 40" stroke="#48243d" stroke-width="2" stroke-linejoin="round">
<path fill="#ffa631" fill-rule="evenodd" d="M13 7H2Q2 23 15 22ZM10 11H6Q7 17 11 17ZM27 7H38Q38 23 25 22ZM30 11H34Q33 17 29 17Z"/>
<path fill="#ffb52f" d="M17 22h6v4q0 4 6 5H11q6-1 6-5Z"/>
<path fill="#ffda49" d="M8 5h24l-2 12a10 10 0 0 1-20 0Z"/>
<path fill="#fb912c" stroke="none" d="M11 17q10 9 18-2c-2 13-15 13-18 2"/>
<rect x="6" y="3" width="28" height="5" rx="2.5" fill="#fff2a0"/>
<path fill="#fffde5" stroke="#cc6717" stroke-width="1.2" d="m20 9 2.2 4.1 4.6.7-3.4 3.4.8 4.5-4.2-2.1-4.2 2.1.8-4.5-3.4-3.4 4.6-.7Z"/>
<path fill="#6752bb" d="M11 30h18l2 7H9Z"/><path stroke="#ffe57b" d="M16 33.5h8"/></svg>`,Nn=`<svg class="pf-sky" aria-hidden="true" viewBox="0 0 420 90" preserveAspectRatio="xMidYMax slice">
  <path fill="#fff" opacity=".17" d="M0 64 64 0h22L0 86ZM94 0h7L11 90H4ZM293 90l90-90h30l-90 90Z"/>
  <path fill="#fffdf3" d="M0 37q14-1 18 12 12-2 16 10 19-7 30 11 18-4 28 9h216q7-20 30-16 5-15 23-12 8-13 21-9 17-14 38-7v55H0Z"/>
  <path fill="#bedfec" d="M0 90V71h14V58h16v19h7v-9h21v14h10V62h18v15h15v13Zm307 0v-9h14V66h13V54h3v12h8v11h7V59h21v12h8v-6h26v14h13v11Z"/>
  <path fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" d="M-2 52Q40 65 47 25"/>
  <g stroke="#214769" stroke-width="1.5" stroke-linejoin="round"><path fill="#fff" d="m18 22 46-12-17 24-10-8-5 6v-8Z"/><path fill="#96d6f1" d="m32 24 25-11-20 13-5 6Z"/></g>
  <path fill="#fff" d="m91 7 2 7 7 2-7 2-2 7-2-7-7-2 7-2Zm263 19 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>
  <path fill="#ffda4f" stroke="#795024" stroke-width="1.4" d="m47 43 3 5 6 1-4 4 1 6-6-3-5 3 1-6-4-4 6-1Z"/>
</svg>`,Yn=`<svg class="pf-cat" aria-hidden="true" viewBox="0 0 234 101" fill="none" stroke="#537185" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5">
  <ellipse cx="117" cy="94" rx="116" ry="5" stroke="none" fill="#d7b488"/>
  <path d="M11 71Q1 55 16 56" stroke-width="5"/>
  <path fill="#7ed5ce" d="M13 51h38l-3 28q0 7-14 7H28q-11 0-12-7Z"/>
  <path d="M21 69q6-9 15 0-9 9-15 0Zm15 0 5-4v8Z" fill="#fffdf3" stroke="none"/>
  <path d="M27 44C38 33 16 34 28 21M38 43q-5-5 1-10"/>
  <rect x="60" y="75" width="155" height="17" rx="4" fill="#7acbc6"/><path fill="#fff4da" d="M133 78h77v11h-77z"/>
  <rect x="74" y="60" width="150" height="15" rx="4" fill="#f79475"/><path fill="#fff4da" d="M155 63h64v9h-64z"/>
  <path d="M71 80v7m6 0v-7m12-13h19" stroke="#fff6df"/>
  <path fill="#ffc27a" d="M120 50q12-44 55-37 34 3 32 34 0 15-23 15h-72Z"/>
  <path d="M164 15l3 8m10-7 2 7m12-1 1 6" stroke="#dd8655" stroke-width="5"/>
  <path fill="#ffbe78" d="M74 36 79 9l19 11q9-2 18 0l19-11 3 26q16 28-32 28T74 36Z"/>
  <path stroke="none" fill="#fff4dc" d="M76 46q9-8 20-5l10-10 11 10q11-4 20 5 0 14-31 14T76 46Z"/>
  <path d="M87 40q5 6 10 0m18 0q5 6 10 0m-24 10q5 5 5-2 1 7 6 2M69 44l11 3m0 4-11 2m63-6 11-3m-11 7 11 2"/>
  <path d="M104 46h4l-2 2Z" fill="#537185"/>
  <path d="M98 24l2 4m6-5v5m8-4-2 4" stroke="#de8752" stroke-width="3"/>
  <path d="M203 43q1 21-25 20h-29q-15-2-10-12c6-11 42 5 45-11" fill="#ffcb85"/>
  <path d="M166 52v8m11-9 1 8" stroke="#df8856" stroke-width="4"/>
  <path fill="#fff4dc" d="M84 62c-2-14 19-14 17 0q-8 6-17 0Zm27 0c-1-14 20-14 17 0q-8 6-17 0Z"/>
  <path d="M50 28h10l-10 9h10M33 9h13L33 21h13"/>
</svg>`,Wn=`<svg viewBox="0 0 40 40" stroke="#21395a" stroke-width="1.7" stroke-linejoin="round">
  <path fill="var(--fin)" d="M14 15q-1-10 10-9l4 10M10 20l-8-6q4 8 0 15l9-4Z"/>
  <path fill="var(--fish)" d="M8 21c6-15 28-15 29 0 0 15-23 16-29 0Z"/>
  <path fill="#fff7d9" stroke="none" d="M12 25q12 3 23-4c1 11-17 14-23 4Z"/>
  <path fill="var(--fin)" d="M16 19q-8 7 1 8l3-3"/>
  <path stroke-linecap="round" d="M23 17v2m8-2v2m-6 4q2 3 4 0"/>
  <path stroke="#ff9380" stroke-linecap="round" d="M19 21h2m12 0h1"/>
</svg>`;function _n(e,t){let n=t.nickname||t.name||"\u6478\u9C7C\u73A9\u5BB6";e.innerHTML='<i aria-hidden="true">'+Wn+'</i><strong dir="auto"></strong>';let a=e.firstChild,o=Array.from(n).reduce((i,r)=>i*31+r.codePointAt(0)>>>0,0);a.className="pf-face pf-fish-"+o%5,ft(a,{nickname:n,avatar:t.avatar},a.firstChild),e.lastChild.textContent=n,e.lastChild.title=n}function tn({solo:e,getProfit:t,signal:n,audio:a}){let o=document.querySelector(".controls"),i=document.createElement("button");i.type="button",i.className="office-button profit-key",i.setAttribute("aria-label","\u51C0\u76C8\u5229\u6392\u884C\u699C"),i.setAttribute("aria-haspopup","dialog"),i.setAttribute("aria-controls","profit-panel"),i.innerHTML="<span>"+en+"</span>",o.classList.add("has-office"),o.insertBefore(i,o.querySelector(".wallet-panel"));let r=document.createElement("dialog");r.id="profit-panel",r.setAttribute("aria-labelledby","profit-title"),r.innerHTML=`<header>${Nn}
    <div class="pf-headline">${en}<h2 id="profit-title">\u51C0\u76C8\u5229\u699C</h2><small>TOP 100</small></div>
    <button type="button" aria-label="\u5173\u95ED\u6392\u884C\u699C"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="m4 4 12 12M4 16 16 4" stroke="currentColor" stroke-width="3.7" stroke-linecap="round"/></svg></button>
    </header>
    <section>
      <div class="pf-cols"><span>\u540D\u6B21</span><span>\u73A9\u5BB6</span><span>\u51C0\u8D5A\u5E01<button class="pf-help" type="button" aria-label="\u51C0\u8D5A\u5E01\u600E\u4E48\u7B97" aria-expanded="false" aria-controls="pf-formula">?</button></span>
        <strong id="pf-formula" hidden>\u51C0\u76C8\u5229 = \u524D\u69FD\u51FA\u5E01 \u2212 \u6295\u5E01</strong>
      </div>
      <div class="pf-sheet"><div class="pf-art" aria-hidden="true"></div><ol aria-label="\u51C0\u76C8\u5229\u524D\u4E00\u767E\u540D" tabindex="0"></ol><div role="status"></div></div>
    </section>
    <footer><div>\u6211\u7684\u540D\u6B21<span></span></div><div>\u6211\u7684\u51C0\u8D5A\u5E01<b></b></div>

    </footer>`;let s=r.querySelector("ol"),p=r.querySelector("footer span"),y=r.querySelector("footer b"),h=r.querySelector("[role=status]"),c=r.querySelector(".pf-help"),C=r.querySelector("#pf-formula");function u(b){C.hidden=!b,c.setAttribute("aria-expanded",String(b))}c.onclick=()=>u(C.hidden),r.addEventListener("pointerdown",b=>{c.contains(b.target)||u(!1)}),r.addEventListener("cancel",b=>{C.hidden||(b.preventDefault(),u(!1))}),s.onscroll=()=>u(!1);let Z=o.closest(".machine").querySelector("#viewport");function Q(){if(!r.open)return;let b=Z.getBoundingClientRect(),$=Math.min(Math.max(304,b.width*.8),innerWidth-16),q=Math.min(b.height*.806,innerHeight-16),O=b.top+b.height*.059;Object.assign(r.style,{left:Math.max(8,Math.min(innerWidth-$-8,b.left+(b.width-$)/2))+"px",top:Math.max(8,Math.min(innerHeight-q-8,O))+"px",width:$+"px",height:q+"px"})}let m=new ResizeObserver(Q);function P(){m.disconnect(),window.removeEventListener("resize",Q)}r.onclose=()=>{r.open||P()};let M=(b,$)=>{b.textContent=lt($),b.dataset.sign=Math.sign($),b.classList.toggle("pf-large",Math.abs($)>=1e7)};function ne(b){s.replaceChildren(),p.textContent=b.rank?"#"+b.rank:"\u672A\u4E0A\u699C",h.textContent=b.list.length?"":"\u6682\u65E0\u6210\u7EE9\uFF0C\u6295\u4E00\u679A\u5F00\u542F\u6392\u540D",r.classList.toggle("pf-quiet",b.list.length<=3);for(let $ of b.list.slice(0,100)){let q=document.createElement("li");q.innerHTML='<span></span><div class="pf-player"></div><b></b>',$.rank===b.rank&&(q.className="pf-self"),$.rank<=3&&(q.firstChild.className="pf-medal pf-place-"+$.rank),q.firstChild.textContent=$.rank<=3?"TOP"+$.rank:$.rank,_n(q.children[1],$),q.lastChild.textContent=lt($.score).replace(/^\+/,""),q.lastChild.dataset.sign=Math.sign($.score),Math.abs($.score)>=1e7&&(q.lastChild.className="pf-large"),s.append(q)}s.scrollTop=0}let D=0;async function Le(){if(e.profitRank)return e.profitRank();let b=e.spent?1:null;return{rank:b,list:b?[{rank:b,score:t(),name:e.previewNickname||"\u672C\u5730\u73A9\u5BB6",avatar:e.previewAvatar}]:[]}}i.onclick=async()=>{a?.play("ui");let b=++D;u(!1),p.textContent="\u2014",M(y,t()),s.replaceChildren(),r.classList.add("pf-quiet"),h.textContent="\u6B63\u5728\u8BFB\u53D6\u6210\u7EE9\u2026",r.isConnected||document.body.append(r),r.showModal(),Q(),m.observe(Z),window.addEventListener("resize",Q);try{await e.flush(!1,{quiet:!0});let $=await Le();b===D&&r.open&&ne($)}catch{b===D&&(h.textContent="\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5")}},r.querySelector("header button").onclick=()=>r.close(),r.onclick=b=>{if(b.target!==r)return;let $=r.getBoundingClientRect();(b.clientX<$.left||b.clientX>$.right||b.clientY<$.top||b.clientY>$.bottom)&&r.close()},n.addEventListener("abort",()=>{P(),r.close(),r.remove()},{once:!0});function ae(b){r.querySelector(".pf-art").innerHTML=b==="cream"?Yn:Ve(b)}return{button:i,dialog:r,setArtwork:ae,refresh(){r.open&&M(y,t())}}}function k(e,t,n,a,o=2){let i=new Path2D(t);n&&(e.fillStyle=n,e.fill(i)),a&&(e.strokeStyle=a,e.lineWidth=o,e.stroke(i))}function R(e,t,n,a,o,i,r=0){e.beginPath(),e.ellipse(t,n,a,o,r,0,Math.PI*2),e.fillStyle=i,e.fill()}function z(e,t,n,a,o,...i){let r=e.createLinearGradient(t,n,a,o);return i.forEach((s,p)=>r.addColorStop(p/(i.length-1),s)),r}function te(e,t,n,a,o){e.save(),e.translate(t,n),e.scale(a,a),k(e,"M0 -1 Q.12 -.12 .8 0 Q.12 .12 0 1 Q-.12 .12 -.8 0 Q-.12 -.12 0 -1Z",o),e.restore()}function nn(e,[t,n,a,o,i]){e.save(),e.lineJoin=e.lineCap="round",k(e,"M-59 3 C-59 -12 -47 -17 -45 -31 Q-42 -51 -20 -49 C-4 -48 2 -61 17 -55 C34 -51 33 -36 45 -29 Q60 -20 55 -6 C51 6 63 15 51 29 Q43 39 28 39 C10 40 12 59 -9 57 C-28 56 -27 39 -40 34 Q-57 32 -54 19 Q-54 12 -59 3Z",z(e,-22,-45,17,53,"#fff",i,"#ffd8a6"),t,4.8),k(e,"M-54 4 C-52 -10 -42 -15 -40 -31 Q-37 -45 -24 -44 C-2 -42 3 -54 16 -50 Q25 -48 29 -38 Q17 -48 5 -39 C-8 -30 -31 -40 -34 -21 Q-40 -3 -54 4Z","#fff"),k(e,"M-49 20 Q-47 26 -36 28 C-18 30 -21 53 0 49 Q-13 60 -25 42 Q-30 34 -41 32 Q-50 31 -49 20Z M28 35 Q54 33 51 15 Q44 26 28 35Z","#fff7d5"),k(e,"M-38 -3 A35 35 0 1 1 26 16 C22 22 26 27 31 32 C39 42 25 51 19 41 C14 33 15 25 6 29 Q-31 38 -38 -3Z",z(e,-17,-35,6,32,o,"#ffdb40",a,"#ff821c"),n,3.3),R(e,-17,-25,10.4,4.4,"#fff9bf",-.47),R(e,-28,-16,3,2.4,"#fff9bf"),R(e,24,37,2.6,4.7,"#ffe673",-.52),R(e,-18,-4,5.1,7.5,t),R(e,-19,-7,1.9,2,"#fff"),k(e,"M6 -9 L15 -5 L6 -1",null,t,4.7);for(let p of[-26,19])R(e,p,5,6.1,3.3,"#ff6c50");k(e,"M-12 5 Q-3 9 7 4 Q6 19 -2 19 Q-11 19 -12 5Z",t,t,2),k(e,"M-8 13 Q-1 9 4 13 Q-2 23 -8 13Z","#ff8b89"),te(e,39,-17,8,"#fff"),e.restore()}function an(e,[t,n,a,o,i]){e.save(),e.lineJoin=e.lineCap="round",k(e,"M-36 42 C-54 42 -60 16 -44 7 Q-52 -12 -30 -21 C-32 -37 -15 -39 -7 -43 Q6 -47 -5 -58 Q18 -57 22 -36 Q34 -33 32 -20 Q48 -15 44 4 C61 15 54 42 36 42Z",z(e,-16,-46,12,43,o,"#ffcd29","#ffec73",a,"#e1740f"),t,5),k(e,"M-30 -21 Q4 -15 26 -34 Q22 -14 -27 -16Z M-44 7 C-16 11 28 4 44 -9 Q46 0 44 4 Q-8 20 -44 7Z M-51 24 Q-42 40 43 33 Q37 42 15 41 H-29 Q-48 41 -51 24Z",n),k(e,"M-26 -28 Q-24 -35 -12 -36 M-39 -3 Q-38 -10 -28 -11 M-47 19 Q-46 14 -41 14 M2 -48 Q10 -45 11 -39",null,i,4.5),k(e,"M-5 -13 Q17 -15 27 -23 M-8 13 Q32 8 39 6",null,o,2.2);for(let s of[-18,18])R(e,s,5,14.7,15.8,t),R(e,s,5,12.3,13.4,"#ffffec"),R(e,s,6,8.2,10.2,"#351733"),R(e,s-2.5,2.5,3.5,3.5,"#fff"),R(e,s+3.4,9,1.7,1.7,i),R(e,s*1.92,18,6.4,3.7,"#ff8153");k(e,"M-14 21 Q0 25 14 21 Q9 36 0 36 Q-10 36 -14 21Z",t,t,2),k(e,"M-10 23 Q0 26 10 23 L8 26 Q0 29 -8 26Z","#fff"),k(e,"M-7 32 Q0 27 7 32 Q0 39 -7 32Z","#ff8196"),te(e,-41,-33,12,o),te(e,39,-36,10,i),te(e,26,-17,7,"#fff"),e.restore()}function on(e,[t,n,a,o,i]){e.save(),e.lineJoin=e.lineCap="round",e.rotate(-.43);let r=z(e,-14,-24,8,22,"#ff9957","#ff3c25","#b62024"),s=z(e,-8,-26,1,26,"#fff",i,"#ffdb99");k(e,"M22 -3 C32 -22 38 -18 49 -33 Q55 -10 42 -2 Q52 3 53 25 C42 15 28 18 22 4Z",s,t,4.3),k(e,"M27 -3 Q33 -14 48 -26 Q49 -11 35 -3 Q45 0 50 18 Q36 9 27 5Z",r),k(e,"M27 -2 Q37 -6 43 -15 M30 2 Q41 7 44 12",null,o,2),k(e,"M-37 -16 Q-25 -50 13 -32 Q5 -27 5 -12Z M-31 17 Q-27 42 -4 45 L0 23Z",r,t,4),k(e,"M-26 -25 Q-17 -36 -2 -34 M-23 27 Q-20 34 -11 38",null,o,2.6),k(e,"M-58 -1 Q-49 -27 -17 -27 C6 -27 16 -8 31 -7 L31 5 C17 5 11 27 -20 27 Q-46 26 -58 6 L-54 3Z",s,t,4.4),k(e,"M-50 -10 Q-41 -23 -22 -24 C-14 -15 -20 -8 -33 -11 Q-41 -13 -50 -10Z M-12 -25 C3 -22 15 -6 20 -6 Q13 9 5 6 Q-1 4 -5 -2 Q-16 -9 -12 -25Z M-13 11 Q-3 3 6 14 Q-1 24 -26 24 Q-18 21 -13 11Z",r),k(e,"M-25 -10 Q-16 4 -28 14",null,"#c6773a",2.7);for(let y=0;y<3;y++)e.save(),e.translate(-13+y%2*4,-10+y*8),k(e,"M0 -5 Q8 0 0 5 M9 -5 Q17 0 9 5 M18 -5 Q26 0 18 5",null,"#de791d",3.6),k(e,"M0 -5 Q7 -1 0 4 M9 -5 Q16 -1 9 4 M18 -5 Q25 -1 18 4",null,"#ffe482",2.2),e.restore();R(e,-38,-1,8.3,8.3,"#ffc237"),R(e,-38,-1,6.2,6.2,t),R(e,-40,-3,2.7,2.7,"#fff"),k(e,"M-53 5 Q-50 11 -43 7 M-52 5 Q-52 17 -45 20",null,"#993820",2.4),te(e,15,-44,11,o),R(e,27,-37,3.3,3.3,i),R(e,21,41,6.3,6.3,a),R(e,21,41,3.9,3.9,n),R(e,19,39,1.8,1.8,i),e.restore()}function rn(e,[t,n,a,o,i]){e.save(),e.lineJoin=e.lineCap="round";let r="M-56 -12 L-34 -37 H34 L56 -12 L0 55Z";k(e,r,z(e,-44,-30,34,35,o,a,n),t,7),k(e,"M-56 -12 L-34 -37 L-21 -12Z",o),k(e,"M-34 -37 H0 L-21 -12Z","#69b7ff"),k(e,"M-21 -12 L0 -37 L21 -12Z",i),k(e,"M0 -37 H34 L21 -12Z","#ffb6fd"),k(e,"M21 -12 L34 -37 L56 -12Z","#ff6dcb"),k(e,"M-56 -12 H-21 L0 55Z",z(e,-40,-12,-13,35,"#3180fd","#58ddff","#6869ff")),k(e,"M-21 -12 H21 L0 55Z",z(e,0,-12,6,50,"#a6fcff","#8074ff","#fe9afe")),k(e,"M21 -12 H56 L0 55Z",z(e,56,-12,19,28,"#a844ed","#6228be","#fa4ac3")),k(e,"M-56 -12 L-14 10 L0 55Z","#7465fa"),k(e,"M56 -12 L14 10 L0 55Z","#ff88dc"),k(e,"M-21 -12 L0 16 L21 -12Z","#d6faff"),k(e,"M-14 10 L0 16 L14 10 L0 40Z","#565bd4"),k(e,"M-34 -37 L-21 -12 L0 -37 L21 -12 L34 -37 M-56 -12 H56 M-21 -12 L0 55 L21 -12",null,"#fff8ffbb",2),k(e,r,null,i,2.3),te(e,-35,-24,17,"#fff"),te(e,42,23,12,o),te(e,-40,29,8,"#ffb8f4"),e.restore()}var Fn=5/8,Xa=116,xe=Fn/(3/5),ct=.78,ut=ct/He,sn=1.068,Un=e=>B.top+(e-B.top)*sn,We=ut*xe/sn,fn=.2165,Ka=He,pe=At(fn,We),Ye=pe+se+ke.pinRadius,dt=fn+ke.pivotY,ht=dt-ke.bladeLength-se,ln=e=>dt+(e-dt)*We,cn=pe+(Ye-pe)*We,Dn=(ln(ht)-cn)/(ht-Ye);function Jn(e){return e>=ht?ln(e):e>=Ye?cn+(e-Ye)*Dn:e>pe?pe+(e-pe)*We:e}var zn=ut*xe,Gn=Ut.at(-1)-ke.pinRadius;function Xn(e,t,n){if(e>=n)return 1;if(e<=t)return 0;let a=(e-t)/(n-t);return a*a*(3-2*a)}var Ce=ve,ei=Rt-.047,ue=It,Kn=.759,ea=.957,dn=e=>Kn+(ea-e)*.102,ti=e=>dn(e)+.006,hn=dn(ue)-.0015,ta=(hn-.008)/at,pt=.684;function ni(e){return ct+(hn-ct)*it(e)}function Se(e){return pt+(at*ta-pt)*it(e)}var{back:$e,front:Oe}=Et,Ne=$e+.02,ai=[$e,Ne,Oe];function ii(e){let t=Se(e);return e<=$e||e>=Oe?t:t+.017*(e<Ne?(e-$e)/(Ne-$e):(Oe-e)/(Oe-Ne))}function na(e){return Se(e)/Bt(e)}function oi(e){if(e[13]>nt&&e[14]<Ht){let t=Xn(e[13],nt,Gn);e[12]*=ut*t+pt/He*(1-t);let n=1+(zn-1)*t;e[13]=Jn(e[13]);for(let a=0;a<=8;a+=4)e[a]*=n,e[a+1]*=n,e[a+2]*=n}else e[12]*=na(e[14]);e[13]>B.top&&(e[13]=Un(e[13])),e[0]/=xe,e[4]/=xe,e[8]/=xe}var G={silver:["#22233a","#1d2233","#84899d","#fff3dd","#fff","#b7c4df","#76829f"],honey:["#70290d","#bd5516","#ffae25","#ffe578","#fffbe3","#ffdc57","#fb8409"],rose:["#712240","#ca4968","#ff93a5","#ffe0bc","#fff9eb","#ffbdcb","#e95980"],cosmos:["#21184a","#49378e","#aa91ff","#68ebff","#f4fcff","#9258e5","#302871"],egg:["#673325","#c75626","#ff9935","#ffdf72","#fffbe8","#ff936b","#d8494d"],poop:["#412053","#aa4c17","#f7a71a","#ffe373","#fffbd4","#7c42a1","#341545"],jade:["#093d48","#087e70","#40d6ad","#ffe394","#fffce7","#30b88b","#04594e"],prism:["#25114a","#5641c8","#a68dff","#8ff1ff","#fffaff","#5141a9","#21144f"],ten:["#7d320e","#ca5c04","#ffb111","#ffdf53","#fff8ca","#ffcf28","#f48506"]},mt=new Map,_e=Math.PI*2;function V(e,t,n=-66,a=-87,o=52,i=94){let r=e.createLinearGradient(n,a,o,i);return t.forEach((s,p)=>r.addColorStop(p/(t.length-1),s)),r}function L(e,t,n,a,o,i,r,s=2){e.beginPath(),e.ellipse(t,n,a,o,0,0,_e),i&&(e.fillStyle=i,e.fill()),r&&(e.lineWidth=s,e.strokeStyle=r,e.stroke())}function T(e,t,n,a,o=2){let i=new Path2D(t);n&&(e.fillStyle=n,e.fill(i)),a&&(e.lineWidth=o,e.strokeStyle=a,e.stroke(i))}function qe(e,t,n,a,o){e.save(),e.translate(t,n),e.scale(a,a),T(e,"M0 -1Q.11 -.1 .8 0Q.1 .11 0 1Q-.12 .11 -.8 0Q-.12 -.1 0 -1Z",o),e.restore()}function aa(e,[t,n,a,o,i,r,s]){L(e,0,0,98,98,V(e,[a,i,"#ffda94","#888ba2",i,"#ffdbab",a])),L(e,0,0,89,89,V(e,[t,n,"#595f75",i])),L(e,0,0,79,79,V(e,[s,r,"#e5d5c8","#8088a9",r,"#687297"],-60,-40,63,34));let p="M-60 0Q-21 -62 24 -19L34 -9Q46 -24 63 -29Q55 -2 63 29Q44 25 34 11L21 22Q-21 60 -60 0Z";e.save(),e.translate(0,5),T(e,p,"#634925",n,8),e.restore(),T(e,p,V(e,["#fffff7","#ffe7a3","#fff9e6","#ffcc79"],-7,-30,15,32),t,5),T(e,"M-7 -29Q10 1 -8 30",null,"#9f733d",5),L(e,-31,-6,6.8,6.8,t),T(e,"M-32 -21Q-17 -29 -10 -25",null,i,4)}function ia(e,[t,n,a,o,i]){for(let r of[-1,1])e.save(),e.scale(r,1),T(e,"M13 3C21 -41 61 -56 58 -21C57 -2 40 6 17 10Z",i,t,4),T(e,"M23 3C45 -1 49 -17 51 -25C40 -17 29 -13 23 3Z","#a2dcff"),T(e,"M18 6C48 -4 61 17 45 25Q33 31 18 14Z",i,t,4),T(e,"M5 -23Q9 -40 24 -47",null,t,4.5),L(e,25,-49,5,5,t),e.restore();T(e,"M-8 41L0 57L8 41Z",t),L(e,0,13,27,34,o,t,5),T(e,"M-27 6Q0 16 27 6L27 20Q0 31 -27 20ZM-22 31Q0 40 22 31L12 44H-12Z",t),L(e,0,-11,29,25,V(e,[i,o,a],0,-34,0,10),t,5),L(e,-12,-12,3.5,5,t),L(e,12,-12,3.5,5,t),T(e,"M-5 -6Q0 0 5 -6",null,t,3),qe(e,-40,-43,10,i)}function oa(e,[t,n,a,o,i]){for(let r=0;r<5;r++)e.rotate(_e/5),T(e,"M0 9C-18 -3 -40 -44 -13 -58L0 -47L13 -58C40 -44 18 -3 0 9Z",V(e,[i,"#fff3eb","#ffb0c7"],0,-55,0,3),t,3.5),T(e,"M0 0Q-12 -8 -10 -30Q-1 -22 0 -10Q0 -22 10 -30Q9 -9 0 0Z",a),L(e,0,-26,3.7,3.7,n),T(e,"M0 -7V-24",null,n,2);L(e,0,0,13,13,"#ffb330",t,3),L(e,-3,-4,4.6,4.6,i),qe(e,43,-37,11,i)}function ra(e,[t,n,a,o,i]){e.rotate(-.49),L(e,0,0,42,42,V(e,[i,o,"#65aeff","#ac75ff",n],0,-42,0,40),t,4),T(e,"M-40 -11Q2 -1 39 -11Q38 -24 25 -30Q7 -20 -34 -22Z","#f1f9ff66"),T(e,"M-35 16Q14 31 35 17Q0 51 -35 16Z","#6851c3"),T(e,"M-41 -10C-91 -3 -68 17 0 17C70 17 91 -5 41 -10L42 -4C77 -1 40 6 0 6C-42 6 -75 0 -42 -4Z",V(e,[o,i,"#ffc864",i],-52,2,44,6),t,3.5),qe(e,-5,-20,11,i),qe(e,49,-29,12,"#ffed93"),qe(e,-42,31,9,o),L(e,-34,-43,3.4,3.4,i)}function sa(e){L(e,0,0,83,83,V(e,["#8c3500","#ae4700","#df6f00","#ff8d00","#d55b00"]),"#fff55b",4),L(e,0,0,78,78,null,"#963300",4);let t="M-67 -31L-44 -51H-17V39H-45V-21L-60 -12ZM31 -54C78 -54 78 43 31 43C-18 43 -18 -54 31 -54ZM31 -30C16 -30 16 19 31 19C46 19 46 -30 31 -30Z";e.save(),e.translate(2,11),T(e,t,"#4e1d00","#4c1a00",12),e.restore(),T(e,t,null,"#652200",8),T(e,t,V(e,["#fffddb","#ffe76a","#ffca1e"],0,-54,0,46))}var fa={silver:aa,honey:ia,rose:oa,cosmos:ra,egg:nn,poop:an,jade:on,prism:rn,ten:sa};function gt(e){if(Object.hasOwn(G,e)||(e="silver"),mt.has(e))return mt.get(e);let t=document.createElement("canvas");t.width=t.height=320;let n=t.getContext("2d");n.translate(160,160),n.scale(1.6,1.6),n.lineCap="round",n.lineJoin="round";let[a,o,i,r,s,p,y]=G[e];if(L(n,0,0,100,100,a),e!=="silver"&&(L(n,0,0,97,97,V(n,[r,s,i,o,r,s,i])),L(n,0,0,91,91,null,s,2),L(n,0,0,86,86,V(n,[o,a,i,r]))),e!=="silver"&&e!=="ten"){L(n,0,0,81,81,V(n,[y,p,y]),a,2);for(let h=0;h<32;h++)n.save(),n.rotate(h*_e/32),h%4===0?T(n,"M0 -66L5 -72L0 -78L-5 -72Z",r,a,1):L(n,0,-72,1.9,2.1,s),n.restore()}return n.save(),fa[e](n,G[e]),n.restore(),n.beginPath(),n.arc(0,0,94,3.56,4.35),n.strokeStyle=s,n.lineWidth=4,n.stroke(),mt.set(e,t),t}function pn(e,t="silver"){let n=e.getContext("2d"),a=e.width;n.clearRect(0,0,a,e.height),n.save(),n.scale(a/212,e.height/212),L(n,106,113,98,98,G[t]?.[0]??G.silver[0]),n.drawImage(gt(t),6,2,200,200),n.restore()}function di(e,t,n,a,o,i){Object.hasOwn(G,t)||(t="silver");let[,r,s,p,y]=G[t],h=o/2,c=Math.cos(i),C=Math.sin(i),u=h*Math.abs(c),Z=h*de/(2*se)*C*Math.sign(c||1),Q=Math.abs(Z);if(e.save(),e.translate(n,a),Q>.1){e.beginPath(),e.ellipse(Q,0,u,h,0,-Math.PI/2,Math.PI/2),e.ellipse(-Q,0,u,h,0,Math.PI/2,Math.PI*1.5),e.closePath(),e.fillStyle=V(e,[s,y,p,s,r,p,s],0,-h,0,h),e.fill(),e.save(),e.clip(),e.fillStyle=r,e.globalAlpha=.6;for(let m=0;m<20;m++){let P=((m+.5)/20-.5)*Math.PI;e.fillRect(-Math.sign(Z)*u*Math.cos(P)-Q,h*Math.sin(P),2*Q,1.8*Math.cos(P))}e.restore()}u>.1&&e.drawImage(gt(t),Z-u,-h,u*2,o),e.restore()}function bt(e="silver",t=256){Object.hasOwn(G,e)||(e="silver");let n=document.createElement("canvas");n.width=n.height=t;let a=n.getContext("2d",{willReadFrequently:!0}),[o,i,r,s]=G[e];a.fillStyle=o,a.fillRect(0,0,t,t),a.translate(0,t),a.scale(1,-1),a.drawImage(gt(e),0,0,t,t*.8),a.beginPath(),a.ellipse(t*.5,t*.4,t*.491,t*.393,0,0,_e),a.strokeStyle=o,a.lineWidth=t*(e==="silver"||e==="ten"?.018:.047),a.stroke();let p=t/64;for(let u=0;u<64;u++)a.fillStyle=i,a.fillRect(u*p,t*.815,p,t*.16),a.fillStyle=r,a.fillRect(u*p,t*.815,p*.7,t*.16),a.fillStyle=s,a.fillRect(u*p,t*.815,p*.23,t*.16);a.fillStyle=s,a.fillRect(0,t*.8,t,t*.02);let y=a.getImageData(0,0,t,t).data,h=new Uint8Array(y.buffer),c=new Uint8Array(h.length),C=new Float32Array(t*t);for(let u=0;u<C.length;u++)C[u]=(h[u*4]+h[u*4+1]*2+h[u*4+2])/600;for(let u=0;u<C.length;u++){let Z=.45*((C[u-1]??0)-(C[u+1]??0)),Q=.38*((C[u-t]??0)-(C[u+t]??0)),m=127/Math.sqrt(1+Z*Z+Q*Q);c[u*4]=128+Z*m,c[u*4+1]=128+Q*m,c[u*4+2]=128+m,c[u*4+3]=255}return{normals:c,pixels:h}}function hi(e){let t=bt("silver",e),n=bt("ten",e);function a(o,i){let r=new Uint8Array(o.length+i.length);return r.set(o),r.set(i,o.length),r}return{pixels:a(t.pixels,n.pixels),normals:a(t.normals,n.normals)}}function la(e,t){let n=e.userData.coinId,a=n==="silver"?.68:["cosmos","prism","poop","jade"].includes(n)?1.25:.88;e.userData.brightness=t,e.emissiveIntensity=.095+a*t/100}function pi(e,t){if(!e?.normalMap||e.userData.coinId===t)return;let{pixels:n,normals:a}=bt(t,e.map.image.width);e.map.image.data.set(n),e.normalMap.image.data.set(a),e.normalMap.needsUpdate=e.map.needsUpdate=!0,e.userData.coinId=t,la(e,e.userData.brightness??70)}function ui(e,t=!1,n){let a={value:0},o={value:0},i={value:1},r={value:B.extendedFront};e.onBeforeCompile=s=>{s.uniforms.coinTime=a,s.uniforms.coinEffect=o,s.uniforms.coinSilver=i,s.uniforms.coinSlideFront=r;let p=`varying float vTrayLight;
varying float vCoinRow;
varying float vBayLight;
`;s.vertexShader=p+`attribute float coinRow;
uniform float coinSlideFront;
`+s.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vCoinRow = coinRow;
      // The underside has the opposite winding. Flip its printed number
      // so a rolling coin never exposes a mirror image.
      if (coinRow > .5 && normal.y < 0.) vMapUv.x = 1. - vMapUv.x;
      vMapUv.y = .5 * (vMapUv.y + coinRow);
      vNormalMapUv = vMapUv;
      vBayLight = 1.;
      #ifdef USE_INSTANCING
        float centerY = instanceMatrix[3].y;
        vTrayLight = smoothstep(${ve-2*se}, ${ve}, centerY)
          * (1.0 - smoothstep(${tt-se}, ${tt}, centerY));
        // Sample across the die, following the flared guides on the deck.
        vec3 point = (instanceMatrix * vec4(position,1.)).xyz;
        float along = clamp((point.z - ${B.extendedFront}) / ${ue-B.extendedFront}, 0., 1.);
        float wall = mix(${Se(B.extendedFront)}, ${Se(ue)}, along);
        float recess = .22 * smoothstep(wall-.18, wall, abs(point.x));
        // Shade just the portion of the die passing under the runner.
        // Keeping this per vertex avoids a sudden pop when a stack tips.
        recess += .47 * smoothstep(wall-.01, wall+.035, abs(point.x));
        float shelf = 1. - smoothstep(${B.backboardZ}, ${B.backboardZ+.21}, point.z);
        shelf *= 1. - smoothstep(${B.top+de}, ${B.top+5*de}, centerY);
        float low = 1. - smoothstep(${Ce+de}, ${Ce+6*de}, centerY);
        float slide = low * (1. - smoothstep(0., .18, point.z - coinSlideFront));
        float chute = smoothstep(${ue-.03}, ${ue+.04}, point.z) *
          (1. - smoothstep(${Ce-.1}, ${Ce+.02}, centerY));
        float shade = (1. - max(.5*shelf,recess)) * (1. - .68*slide) * (1. - .27*low);
        #ifdef USE_INSTANCING_COLOR
          // Vary the polish with the existing stable mint tint. Never
          // use gl_InstanceID: a payout compacts the instance buffer.
          float polish = clamp((instanceColor.r-.62)*2.65,0.,1.);
          shade *= mix(.60+polish*.50,1.,coinRow);
        #endif
        vBayLight = mix(1.,shade,vTrayLight) * (1. - .85*chute);
      #else
        vTrayLight = 0.0;
      #endif
    `),s.fragmentShader=p+`uniform float coinTime;
uniform float coinEffect;
uniform float coinSilver;
`+s.fragmentShader.replace("#include <map_fragment>","vec4 dieSample=texture2D(map,vMapUv,-0.32); diffuseColor*=dieSample;").replace("#include <emissivemap_fragment>","totalEmissiveRadiance*=dieSample.rgb;").replace("#include <opaque_fragment>",ca)},e.customProgramCacheKey=()=>"office-coin-tray-v7",e.onBeforeRender=()=>{n&&(r.value=B.extendedFront+n.position.z);let s=e.userData.coinId;i.value=s==="silver"?1:0,!t&&(o.value=s==="jade"?1:s==="prism"?2:0,o.value&&(a.value=performance.now()%6e4*.001))}}var ca=`
  // A broad overhead reflection and a cooler strip along the milled edge.
  // Use the existing die sample so the engraving and brightness setting survive.
  float dieY = 2.0 * vMapUv.y - vCoinRow;
  float polished = vTrayLight * max(coinSilver,vCoinRow);
  vec2 face = (vec2(vMapUv.x,dieY) - vec2(0.5,0.60)) * vec2(2.,2.52);
  float radius2 = dot(face,face);
  float rim = smoothstep(.55,.81,radius2);
  // A broad strip light reflected by the tilted die. Its narrower band
  // runs along the reeded wall, above a dark lower contact line.
  float shine = 1. - smoothstep(.025,.26,abs(normal.x + .52*normal.z + .16*vViewPosition.x));
  float edge = dieY < .20 ? 1. - .55*shine - .24*smoothstep(.055,.175,dieY)
                        : smoothstep(.79,.965,radius2);
  outgoingLight += vTrayLight * totalEmissiveRadiance *
    (vec3(.03,.04,.06) + shine * .28 + rim * vec3(.44,.55,.65));
  outgoingLight *= 1.0 - edge * (.88*vTrayLight - (dieY < .20 ? .06 : .13)*polished);
  // Use the direct irradiance already evaluated by the standard material.
  // This preserves the moving shadow of a coin on the one underneath it
  // even when the material adds fill to the engraved die.
  vec3 weights = vec3(.25,.55,.20);
  float dieIrradiance = dot(reflectedLight.directDiffuse,weights) /
    max(.001, dot(material.diffuseColor,weights));
  float exposed = smoothstep(.09,.55,dieIrradiance);
  float strip = 1. - smoothstep(.055,.24,abs(vViewPosition.x+.25*vViewPosition.z-2.42+normal.x-.62*normal.z));
  float shade = vBayLight * mix(1.,.36+.57*exposed+.44*strip,vTrayLight);
  // Keep a little bounced light in the gaps between coins. The two
  // warm edge reflections fade towards the bottom of the milled wall.
  outgoingLight *= shade + polished * .29 * shade * (1. - shade);
  float glint = 1. - smoothstep(.01,.11,abs(normal.x - .44*normal.z + .18*vViewPosition.x));
  float bounce = dieY < .20 ? smoothstep(.045,.19,dieY) : .48;
  outgoingLight += polished * shade * rim * bounce * (shine*shine + glint*.85) * vec3(1.22,.58,.18);
  if (coinEffect > 0.5 && dieY > 0.20 && vCoinRow < .5) {
    vec2 positionXZ = -vViewPosition.xz;
    if (coinEffect < 1.5) {
      // A widening wake of warm glints runs across the jade koi.
      float phase = length(positionXZ + vec2(.27,6.0)) * 1.7 - coinTime * .65;
      float ripple = abs(fract(phase + .05*face.x) - .5);
      float light = 1.0 - smoothstep(.02,.16,ripple);
      outgoingLight += light * mix(vec3(.12,.34,.21),vec3(1.,.67,.13),rim);
    } else {
      // Refraction along the faceted rim with a thinner white travelling line.
      float band = dot(positionXZ,vec2(.62,.26)) - coinTime*.40;
      float streak = abs(fract(band + .026*(face.x + face.y))-.5);
      vec3 rainbow = .5 + .5*cos(6.2831853*(band*2. + vec3(0.,.33,.67)));
      outgoingLight += rainbow*(.13 + .65*rim) + (1.-smoothstep(.005,.047,streak)) * vec3(.62,.8,1.);
    }
  }
  #include <opaque_fragment>
`;var da=e=>Number(e?.code)===307044,ha=e=>e?.type==="unsupported",pa=(e,t)=>Object.assign(new Error(t),{type:e}),ua=()=>pa("unsupported","\u8BF7\u5728\u652F\u6301\u6392\u884C\u699C\u7684 B \u7AD9 Toy \u9875\u9762\u67E5\u770B\u3002");function vt(e){return da(e)?"\u8BBF\u95EE\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002":ha(e)?ua().message:e?.type==="cooldown"||e?.type==="invalid"?e.message:/cancel|denied|reject/.test(e?.type)?"\u5DF2\u53D6\u6D88\u63D0\u4EA4\u3002":/login|logged_in|auth/.test(e?.type)?"\u8BF7\u5148\u767B\u5F55 B \u7AD9\u3002":"\u6682\u65F6\u65E0\u6CD5\u8FDE\u63A5 B \u7AD9\u6392\u884C\u699C\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002"}var Fe=new Map;function ma(e){if(Fe.has(e))return Fe.get(e);try{return JSON.parse(localStorage.getItem(e))}catch{return null}}function ba(e,t){try{localStorage.setItem(e,JSON.stringify(t)),Fe.delete(e)}catch{Fe.set(e,t)}}var ga=e=>(1<<e.length)-1;function un(e,t,n,a){let o=e.findIndex(i=>i.id===t);return o>=0&&n&1<<o?o:a}function va(e){return{skin:_[e.skin].id,coin:F[e.coin].id}}var mn="moyu-instant-outfit-v1";function bn(e){let t=ma(mn);if(!t)return e;let n=(i,r)=>Number.isInteger(i)&&i>0&&i<=ga(r)&&i&1?i:1,a=n(t.machines,_)|Yt,o=n(t.coins,F);return{...e,machines:a,coins:o,skin:un(_,t.skin,a,Nt),coin:un(F,t.coin,o,0)}}function gn(e){ba(mn,{...va(e),machines:e.machines,coins:e.coins})}var Ue=["\u4EFB\u52A1","\u56FE\u9274","\u6210\u5C31","\u76AE\u80A4","\u91D1\u5E01\u699C"],H=e=>e.toLocaleString("zh-CN"),kt=[[`\u6BCF\u5929\u5317\u4EAC\u65F6\u95F4 0 \u70B9\u5237\u65B0\u3002\u6BCF\u9879\u4EFB\u52A1\u5956\u52B1 ${H(ot)} \u91D1\u5E01\uFF0C\u8FBE\u6807\u540E\u8BB0\u5F97\u5F53\u5929\u9886\u53D6\u3002`,"\u6295\u5E01\u7B49\u64CD\u4F5C\u540E\u7684 60 \u79D2\u5185\u8BA1\u65F6\uFF0C\u4E5D\u5BAB\u683C\u8F6C\u52A8\u548C\u843D\u5E01\u671F\u95F4\u4E5F\u7B97\u3002\u5207\u5230\u540E\u53F0\u6682\u505C\u8BA1\u65F6\u3002"],["\u6A2A\u6392\u6216\u659C\u7EBF\u8FDE\u6210\u4E09\u4E2A\u76F8\u540C\u56FE\u6848\u5C31\u7B97\u3002\u6BCF\u76D8\u6BCF\u79CD\u56FE\u6848\u6700\u591A\u8BB0 1 \u6B21\uFF0C\u4EAE\u706F\u51FA\u53E3\u4E0D\u7B97\u8FDE\u7EBF\u3002",`\u6BCF\u79CD\u56FE\u6848\u7D2F\u8BA1\u8FDE\u7EBF ${Ee} \u6B21\u540E\u70B9\u4EAE\u3002\u70B9\u300C\u9886\u53D6\u300D\u6536\u4E0B\u91D1\u5E01\uFF0C\u6BCF\u79CD\u9650\u9886\u4E00\u6B21\u3002`],[`\u6BCF\u9879\u6210\u5C31\u8FBE\u6210\u540E\u53EF\u9886 ${H(rt)} \u91D1\u5E01\uFF0C\u9650\u9886\u4E00\u6B21\u3002`,"\u5F53\u5929\u4EFB\u52A1\u5168\u90E8\u8FBE\u6807\u5C31\u7B97\u5168\u52E4\u3002\u5929\u6570\u53EF\u4EE5\u6162\u6162\u6512\uFF0C\u4E0D\u7528\u8FDE\u7740\u4E0A\u73ED\u3002",`JP1\u3001JP2\u3001JP3 \u5404\u4E2D ${fe} \u6B21\u624D\u7B97\u96C6\u9F50\u3002\u56FE\u9274\u4E2D\u6BCF\u79CD\u56FE\u6848\u6BCF\u8FDE\u7EBF ${Ee/fe} \u6B21\u79EF 1 \u683C\uFF0C\u6BCF\u79CD\u6700\u591A ${fe} \u683C\u3002`],["\u7528\u6E38\u620F\u91D1\u5E01\u8D2D\u4E70\u76AE\u80A4\uFF0C\u666E\u901A\u6B3E 999 \u679A\uFF0C\u7279\u6548\u6B3E 9,999 \u679A\u3002\u673A\u53F0\u548C\u91D1\u5E01\u5206\u5F00\u6362\u88C5\u3002","\u4E70\u8FC7\u7684\u968F\u65F6\u514D\u8D39\u6362\u3002\u5373\u73A9\u6A21\u5F0F\u7684\u76AE\u80A4\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u6B63\u5F0F\u6E38\u620F\u7684\u76AE\u80A4\u968F\u8D26\u53F7\u4FDD\u5B58\u3002"],["\u5F53\u524D\u91D1\u5E01\u662F\u673A\u5668\u548C\u94B1\u5305\u7684\u5408\u8BA1\uFF0C\u53F0\u9762\u4E0A\u548C\u5F85\u843D\u7684\u91D1\u5E01\u4E0D\u8BA1\u3002\u6295\u5E01\u4F1A\u6263\u5206\uFF0C\u6536\u96C6\u4F1A\u52A0\u5206\uFF0C\u63D0\u5E01\u4E0D\u6539\u53D8\u6392\u540D\u3002","\u5F00\u542F\u540C\u6B65\u540E\u5C55\u793A\u4F60\u7684\u6E38\u620F\u8EAB\u4EFD\u548C\u5F53\u524D\u91D1\u5E01\u6570\u3002\u9690\u8EAB\u65F6\u4F7F\u7528\u968F\u673A\u5934\u50CF\u548C\u5316\u540D\uFF0C\u65E0\u9700\u6388\u6743 B \u7AD9\u8D44\u6599\u3002","\u672C\u673A\u4F1A\u8BB0\u4F4F\u540C\u6B65\u8BBE\u7F6E\u3002\u5173\u95ED\u540C\u6B65\u6210\u529F\u540E\uFF0C\u4F60\u7684\u8BB0\u5F55\u4F1A\u4ECE\u699C\u5355\u79FB\u9664\u3002\u5373\u73A9\u6A21\u5F0F\u53EA\u80FD\u770B\u699C\u3002"]],Mn=['<rect x="5" y="4.5" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1" fill="var(--tab)"/><path d="m8 14 3 3 5-6"/>','<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v14M6 9l2 .3M6 13l2 .3"/>','<path d="m7 14-2 8 7-3 7 3-2-8"/><circle cx="12" cy="9" r="7" fill="var(--tab)"/><path d="M12 6v6m-3-3h6"/>','<path d="m8 3-6 4 3 5 2-1v10h10V11l2 1 3-5-6-4q-4 6-8 0Z"/>','<path d="M7 3h10v5q0 6-5 6T7 8zM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v6m-5 1h10"/>'],ka=`<svg aria-hidden="true" viewBox="0 0 40 40" stroke="#16204a" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
  <rect x="7" y="5" width="27" height="32" rx="5" fill="#fff4d5"/>
  <rect x="7" y="3" width="27" height="30" rx="5" fill="#ffcb51"/>
  <path fill="#fff9db" d="M17 3h11v11l-5.5-3-5.5 3z"/>
  <path d="m16 23 4 3 7-8M4 11h7M4 18h7M4 25h7" fill="none" stroke-width="2.8"/>
</svg>`,Ma=`<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
  <path d="M6 9V6a4 4 0 0 1 8 0v3"/><rect x="4" y="9" width="12" height="9" rx="2" fill="currentColor"/>
</svg>`,Mt=`<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
  <path d="m4 10 4 4 8-8"/>
</svg>`,me=`<svg class="oh-token" aria-hidden="true" viewBox="0 0 24 24" fill="#ffc349" stroke="#a7611a" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10.5" stroke-width="1.5"/><circle cx="12" cy="12" r="8" fill="#ed922c" stroke="#fff3a3" stroke-width="1.3"/>
  <path d="M12 5.6 14 10l4.7.5-3.6 3.4.9 4.6-4-2.3-4 2.3.9-4.6-3.6-3.4L10 10Z" fill="#ffed8b"/>
</svg>`,yn=e=>Math.floor(e/60)+":"+String(e%60).padStart(2,"0"),wn=e=>`<canvas width="128" height="128" aria-hidden="true" data-art="${e}"></canvas>`,yt=(e,t)=>`<div class="oh-heading"><h3>${e}</h3><span>${t}</span></div>`,ya=(e,t=H)=>`<div class="oh-progress"><i><span style="width:${100*Math.min(1,e.count/e.goal)}%"></span></i>
  <small>${t(Math.min(e.count,e.goal))} / ${t(e.goal)}</small></div>`,wa=[1,3,0,2,4],Ze=e=>!e.claimed&&e.count>=e.goal;function xn(e,t,n){let a=H(n?ot:rt),o=Ze(e);return`<article ${n?"data-task":"data-award"}="${t}" class="oh-row ${n?"oh-daily":"oh-award"} ${e.claimed?"oh-earned":o?"oh-payable":""}">
    <div class="oh-art">${wn(e.icon)}</div>
    <div><h4>${e.title}</h4><p>${e.label}</p>${ya(e,n&&t===2?yn:H)}</div>
    ${e.claimed?`<strong class="oh-claimed">${Mt}\u5DF2\u9886\u53D6</strong>`:o?`<button type="button" ${n?"data-claim":"data-achievement"}="${t}" aria-label="\u9886\u53D6${e.title} ${a} \u91D1\u5E01">\u9886\u53D6<span>${me}+${a}</span></button>`:`<span class="oh-bounty" aria-label="\u5956\u52B1 ${a} \u91D1\u5E01">${me}+${a}</span>`}
  </article>`}function xa(e){let t=Be(e);return yt("\u6BCF\u65E5\u4EFB\u52A1","\u5317\u4EAC\u65F6\u95F4 0 \u70B9\u5237\u65B0")+wa.map(n=>xn(t[n],n,!0)).join("")}function $a(e){let t=Me.filter((a,o)=>e.items&1<<o).length,n=Me.filter((a,o)=>e.items&~e.albumClaimed&1<<o).length;return yt("\u8FDE\u7EBF\u56FE\u9274",(n?n+" \u9879\u53EF\u9886\u53D6 \xB7 ":"")+t+" / "+Me.length+" \u5DF2\u70B9\u4EAE")+`<div class="oh-gallery">${Me.map((a,o)=>{let i=!!(e.items&1<<o),r=!!(e.albumClaimed&1<<o),s=H(Ot(o));return`<div class="${i?"oh-collected "+(r?"oh-earned":"oh-payable"):""}">${wn(a)}
        <h4>${Ie[o]}</h4>
        <small aria-label="${i?"\u5DF2\u70B9\u4EAE":"\u5F85\u70B9\u4EAE"}">${i?Mt:Ma}</small>
        <div class="oh-prize" aria-label="\u5956\u52B1 ${s} \u91D1\u5E01">${me}+${s}</div>
        ${r?'<strong class="oh-claimed">\u5DF2\u9886\u53D6</strong>':i?`<button type="button" data-album="${o}" aria-label="\u9886\u53D6${Ie[o]}\u56FE\u9274 ${s} \u91D1\u5E01">\u9886\u53D6</button>`:`<span class="oh-count">${e.lines[o]} / ${Ee}</span>`}
      </div>`}).join("")}</div>`}function Ca(e){let t=e.filter(Ze).length;return t?t+" \u9879\u53EF\u9886\u53D6":e.filter(n=>n.done).length+" / "+e.length+" \u5DF2\u8FBE\u6210"}function Sa(e){let t=ye(e);return yt("\u5DE5\u4F4D\u8363\u8A89\u5899",Ca(t))+t.map((n,a)=>xn(n,a,!1)).join("")}var qa={cream:"\u770B\u4E00\u773C\u4ECA\u65E5\u8FD0\u52BF\uFF0C\u559D\u53E3\u5496\u5561\u518D\u5F00\u5DE5\u3002",classic:"\u4E0A\u73ED\u6F5C\u6C34\uFF0C\u5E26\u85AA\u6478\u9C7C\u3002",mint:"\u62E7\u5F00\u74F6\u76D6\uFF0C\u5468\u4E00\u6F0F\u4E86\u70B9\u6C14\u3002",sakura:"\u628A\u6625\u5047\u642C\u4E0A\u5DE5\u4F4D\u3002",midnight:"\u8001\u677F\u7184\u706F\uFF0C\u6211\u70B9\u91D1\u3002",duck:"\u4ECA\u5929\u7684\u5DE5\u4F5C\uFF0C\u6CE1\u6C64\u5566\u3002",melon:"\u8001\u677F\u753B\u997C\uFF0C\u6211\u5207\u897F\u74DC\u3002",aurora:"\u4E0B\u4E00\u7AD9\uFF0C\u53BB\u770B\u6781\u5149\u3002",neon:"\u5DE5\u4F4D\u6536\u644A\uFF0C\u591C\u5E02\u5F00\u5F20\u3002",silver:"\u6478\u5230\u4E00\u6761\u5C0F\u91D1\u9C7C\u3002",honey:"\u5C0F\u871C\u8702\u5FD9\u7740\u66FF\u4F60\u6253\u5361\u3002",rose:"\u4E00\u679A\u91D1\u5E01\u5F00\u4E86\u82B1\u3002",cosmos:"\u7FFB\u4E2A\u9762\uFF0C\u6362\u4E2A\u661F\u7403\u4E0A\u73ED\u3002",egg:"\u65E9\u9910\u591A\u52A0\u4E00\u4E2A\u86CB\uFF0C\u8001\u677F\u4E70\u5355\u3002",poop:"\u4ECA\u5929\u4E5F\u8981\u987A\u987A\u5229\u5229\u3002",jade:"\u6478\u4E86\u8FD9\u4E48\u4E45\uFF0C\u7EC8\u4E8E\u6478\u5230\u9526\u9CA4\u3002",prism:"\u5DE5\u4F4D\u706F\u4E00\u5F00\uFF0C\u94BB\u77F3\u5C31\u8E66\u8FEA\u3002"};function vn(e,t){let n=e==="machine",a=(n?_:F)[t];return`<div class="oh-preview" data-tone="${t}" data-look="${a.id}">
    ${a.fx?'<i aria-hidden="true" class="oh-aura"></i>':""}
    ${n?Ve(a.id):`<canvas width="196" height="196" aria-hidden="true" data-coin="${a.id}"></canvas>`}
    ${a.fx?'<span class="oh-fx">\u7279\u6548</span>':""}
  </div>`}var $n=(e,t)=>t>=e?"\u8D2D\u4E70\u540E\u5269 "+H(t-e)+" \u679A":"\u8FD8\u5DEE "+H(e-t)+" \u679A",Cn=e=>e?"\u786E\u8BA4\u8D2D\u4E70\u5E76\u7ACB\u5373\u6362\u88C5\uFF1F":"\u6512\u591F\u91D1\u5E01\u518D\u6765\u6362\u88C5\u5427\u3002";function Za(e,t,n,a){let o=t==="machine",i=o?_:F,r=o?e.machines:e.coins,s=o?e.skin:e.coin,p=i[n];if(p){let h=a>=p.price;return`<div class="oh-purchase">
      ${vn(t,n)}
      <h3>${p.title}</h3>
      <p>${qa[p.id]}</p>
      <div class="oh-cost">
        <strong>${me}${H(p.price)} \u679A</strong>
        <span data-after-buy>${$n(p.price,a)}</span>
      </div>
      <p data-buy-help>${Cn(h)}</p>
      <div>${p.fx?`<button type="button" data-try="${o?'m':'c'}:${n}" style="background:linear-gradient(135deg,#ffd54a,#ff9d2e)!important;color:#4a2c00!important;border:1px solid #fff8!important;border-radius:9px!important;padding:6px 14px!important;font:600 13px/1.3 system-ui,sans-serif!important;cursor:pointer!important;user-select:none!important;margin-right:8px!important;opacity:1!important">\u4F53\u9A8C</button>`:""}<button type="button" data-back>\u518D\u901B\u901B</button>
        <button type="button" data-buy ${h?"":"disabled"}>${h?"\u786E\u8BA4\u8D2D\u4E70":"\u91D1\u5E01\u4E0D\u8DB3"}</button></div>
    </div>`}let y=o?Wt:[...i.keys()].sort((h,c)=>i[h].price-i[c].price);return`<div class="oh-skins" data-list="${t}">${y.map(h=>{let c=i[h],C=h===s,u=!!(r&1<<h);return`<button type="button" data-skin="${h}" aria-pressed="${C}" ${c.fx?'class="oh-deluxe"':""} ${C?"disabled":""}>
      ${vn(t,h)}<b>${c.title}</b><small>${C?Mt+"\u7A7F\u6234\u4E2D":u?"\u7ACB\u5373\u6362\u88C5":me+H(c.price)}</small>
    </button>`}).join("")}</div>`}var Sn=`<svg aria-hidden="true" viewBox="0 0 32 32" stroke="#16274a" stroke-width="2" stroke-linejoin="round">
  <path fill="#83d9ef" d="M13 2h6l1 4 3 1 3.5-1.5 3 5-3 3v5l3 3-3 5L23 25l-3 1-1 4h-6l-1-4-3-1-3.5 1.5-3-5 3-3v-5l-3-3 3-5L9 7l3-1Z"/>
  <circle cx="16" cy="16" r="6" fill="#fff8d8"/><path d="M10 12q4-6 11-2" fill="none" stroke="white"/>
</svg>`,kn=[["machine","\u673A\u5668\u76AE\u80A4",Mn[3]],["coin","\u91D1\u5E01\u76AE\u80A4",'<circle cx="12" cy="12" r="10"/><path d="m12 6 2 4 4 .5-3 3 .7 4.5-3.7-2-3.7 2 .7-4.5-3-3 4-.5Z"/>'],["settings","\u8BBE\u7F6E",'<path d="M2 7h4m6 0h10M2 17h10m6 0h4"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>']];function La(e,t){let n=document.querySelector(".controls"),a=document.createElement("button");return a.type="button",a.id="mix-toggle",a.className="office-button",a.setAttribute("aria-label","\u76AE\u80A4\u4E0E\u8BBE\u7F6E"),a.setAttribute("aria-controls","office-hub"),a.setAttribute("aria-haspopup","dialog"),a.innerHTML=Sn,a.onclick=()=>e(3),n.classList.add("has-office"),n.classList.toggle("paired-keys",t),n.insertBefore(a,n.querySelector(".wallet-panel")),a}function Ri({images:e,solo:t,signal:n,audio:a,mixer:o,tA:i,DA:r,E:s=()=>0,Y:p=s,getProfit:y,eA:h=()=>{},lobby:c}){c&&t?.accessGranted===!1&&(t=null);let C=!c&&t?tn({solo:t,getProfit:y,signal:n,audio:a}):null,u=c?null:La(Qt,!!C),Z=f=>c?f.replaceAll("\u91D1\u5E01","\u6478\u9C7C\u5E01"):f,Q=t?c?"\u624B\u518C\u968F\u6E38\u620F\u8FDB\u5EA6\u4FDD\u5B58":"\u5DF2\u62E5\u6709\u7684\u76AE\u80A4\u53EF\u968F\u65F6\u514D\u8D39\u6362\u88C5":c?"\u8FDB\u5165\u6E38\u620F\u540E\u53EF\u79EF\u7D2F\u8FDB\u5EA6\u5E76\u9886\u53D6\u5956\u52B1":"\u5373\u73A9\u6A21\u5F0F \xB7 \u76AE\u80A4\u4FDD\u5B58\u5728\u672C\u673A",m=document.createElement("dialog");m.id="office-hub",m.setAttribute("aria-labelledby","oh-title"),m.innerHTML=`<header>${c?ka:Sn}<h2 id="oh-title">${c?"\u6478\u9C7C\u624B\u518C":"\u673A\u53F0\u8BBE\u7F6E"}</h2>
    <button type="button" data-help aria-haspopup="dialog" aria-label="\u67E5\u770B\u89C4\u5219">?</button>
    <div class="oh-balance" ${c&&!t?"hidden":""}>${me}<span>${c?"\u6478\u9C7C\u5E01":"\u94B1\u5305"}</span><b></b></div>
    <button type="button" aria-label="\u5173\u95ED${c?"\u624B\u518C":"\u8BBE\u7F6E"}" data-close>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.4" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
    </button>
  </header>
  ${c?`<nav aria-label="\u624B\u518C\u680F\u76EE">${Ue.map((f,g)=>g===3?"":`<button type="button" data-tab="${g}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${Mn[g]}</svg>${Z(f)}</button>`).join("")}</nav>`:`<nav aria-label="\u673A\u53F0\u8BBE\u7F6E">${kn.map(([f,g,v])=>`<button type="button" data-kind="${f}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${v}</svg>${g}</button>`).join("")}</nav>`}
  <section tabindex="0"></section>
  <footer role="status">${Q}</footer>`;let P=document.createElement("dialog");P.id="office-help",P.setAttribute("aria-labelledby","oh-help-title"),P.addEventListener("click",f=>{(f.target===P||f.target.closest("button"))&&P.close()}),c?m.className=P.className="oh-lobby":m.className="oh-cabinet";let M=m.querySelector("section"),ne=[...m.querySelectorAll("nav button")],D=m.querySelector(".oh-balance"),Le=D.querySelector("b"),ae=m.querySelector("[data-help]"),b=m.querySelector("footer"),$,q="machine",O,wt=0;function le(){clearTimeout($),b.textContent=q==="settings"?"\u504F\u597D\u8BBE\u7F6E\u81EA\u52A8\u4FDD\u5B58\u5728\u672C\u673A":Q,b.classList.remove("oh-feedback")}function De(f){m.open&&(clearTimeout($),b.textContent=f,b.classList.add("oh-feedback"),$=setTimeout(le,2600))}let d=je(t?.meta),w=0,N=!1,Qe;!c&&t?.meta&&t.meta!==d&&t.setMeta(d);let Je=null,ze=Je?.outfit;!c&&!t&&!Je&&(d=bn(d));let X=!1,ie="",oe=!1,re=!1,K=!1,xt=c&&!1,ce=xt||c&&!t,I=Ft({getIdentity:t?.rankIdentity,sdk:window.toy,getProfile:()=>t?.hallProfile,slot:ce?void 0:t?.slot,E:p,oA:!!c,EA:()=>t?.revision,iA:()=>!!t?.conflicted,onChange:()=>{ie="",!N&&m.open&&w===4&&M.classList.contains("oh-board")&&(be(),Kt(M,{ranking:I,loading:oe,sending:re,confirming:X,readOnly:!t,publicOnly:ce}))}}),Ge=()=>a?.play("ui");function $t(){let f=s();return Number.isSafeInteger(f)&&f>=0?f:0}function be(){if(D.hidden)return;let f=$t();Le.textContent=H(f),D.title=Z("\u94B1\u5305\u91D1\u5E01 ")+Le.textContent+" \u679A",D.classList.toggle("oh-long",f>=1e5);let g=w===4&&M.querySelector("[data-wallet]");g&&(g.textContent=H(p()));let v=M.querySelector("[data-buy]");if(w===3&&v&&O!==void 0){let{price:l}=(q==="machine"?_:F)[O],x=f>=l;M.querySelector("[data-after-buy]").textContent=$n(l,f),M.querySelector("[data-buy-help]").textContent=Cn(x),v.textContent=x?"\u786E\u8BA4\u8D2D\u4E70":"\u91D1\u5E01\u4E0D\u8DB3",v.disabled=!x}return f}function qn(){return Gt({ranking:I,balance:ce?void 0:p(),loading:oe,sending:re,confirming:X,readOnly:!t,publicOnly:ce})}function E(f=!1){if(N||!m.open)return;let g=f?0:M.scrollTop,v=f?0:M.querySelector(".oh-ranking")?.scrollTop??0,l=M.contains(document.activeElement)?document.activeElement:null,x=l?.matches("button")&&l.getAttributeNames().find(S=>S.startsWith("data-")),W=be();if(ne.forEach(S=>S.setAttribute("aria-pressed",String(c?w===+S.dataset.tab:q===S.dataset.kind))),M.setAttribute("aria-label",c?Z(Ue[w]):kn.find(([S])=>S===q)[1]),M.classList.toggle("oh-board",w===4),ae.hidden=q==="settings",b.hidden=w===4&&!ce,ae.setAttribute("aria-label",Z(Ue[w])+"\u89C4\u5219"),q==="settings"?M.replaceChildren(o):M.innerHTML=Z([xa,$a,Sa,Za,qn][w](w===3&&ze?ze:d,q,O,W)),K)for(let S of M.querySelectorAll("button"))S.disabled=!0;w===4&&!ce?M.querySelector("[data-submit]").before(ae):ae.closest("header")||D.before(ae),w===4&&Xt(M,I,ie,v);for(let S of M.querySelectorAll("canvas[data-coin]"))pn(S,S.dataset.coin);for(let S of M.querySelectorAll("canvas[data-art]")){let ee=e[S.dataset.art];ee&&S.getContext("2d")?.drawImage(ee,0,0,128,128)}x&&q!=="settings"&&(M.querySelector("["+x+'="'+l.getAttribute(x)+'"]:enabled')||M.querySelector("[data-cancel]")||M).focus({preventScroll:!0}),M.scrollTop=g}function Pe(f=Be(d),g=ye(d)){c&&(f&&ne[0].classList.toggle("oh-ready",f.some(Ze)),ne[1].classList.toggle("oh-ready",!!(d.items&~d.albumClaimed)),g&&ne[2].classList.toggle("oh-ready",g.some(Ze)))}function Ct(f,g){for(let[v,l]of f.entries()){let x=M.querySelector("["+(g?"data-task":"data-award")+'="'+v+'"]');if(!x||l.claimed!==x.classList.contains("oh-earned")||Ze(l)!==x.classList.contains("oh-payable")){E();return}let W=g&&v===2?yn:H,S=Math.min(l.count,l.goal),ee=W(S)+" / "+W(l.goal),Te=x.querySelector(".oh-progress small");Te.textContent!==ee&&(Te.textContent=ee,x.querySelector(".oh-progress span").style.width=100*S/l.goal+"%")}}function St(prev){let f=prev??ze??d,g=_[f.skin].id;if(m.dataset.finish!==g){let v=Dt(g);for(let l of[m,P,C?.dialog,u.closest(".machine")])if(l){l.dataset.finish=g;for(let x of["ink","well","glass","band","edge","pearl","accent","signal","reel","seam"])l.style.setProperty("--lcd-"+x,v[x])}C&&C.setArtwork(g)}document.body.dataset.officeSkin=g,i?.(g,F[f.coin].id)}/* === 离线增强：特效皮肤「体验30秒」===
 * 用独立预览对象预览画面，绝不修改存档 d；投币前自动结束体验，避免换装与物理引擎冲突卡死。 */
var __moyuTryState=null,__moyuTryTimer=null,__moyuTickTimer=null,__moyuPreview=null;globalThis.__moyuTryActive=false;
function __moyuTryCss(){
  if(document.getElementById("oh-try-css"))return;
  var st=document.createElement("style");st.id="oh-try-css";
  st.textContent=
    '.oh-preview{position:relative!important}'+
    '.oh-try{position:absolute;left:6px;top:6px;z-index:6;background:linear-gradient(135deg,#ffd54a,#ff9d2e);'+
    'color:#4a2c00;font:700 12px/1.3 system-ui,sans-serif;padding:2px 8px;border-radius:10px;'+
    'box-shadow:0 1px 4px #0006;cursor:pointer;user-select:none;border:1px solid #fff6}'+
    '.oh-try[data-on="1"]{background:linear-gradient(135deg,#ff7a7a,#ff3b3b);color:#fff}';
  (document.head||document.documentElement).appendChild(st);
}
function __moyuTryEnd(){
  globalThis.__moyuTryActive=false;
  clearTimeout(__moyuTryTimer);clearInterval(__moyuTickTimer);
  __moyuTryTimer=null;__moyuTickTimer=null;
  if(__moyuTryState){
    __moyuTryState=null;__moyuPreview=null;
    try{St()}catch(err){console.error(err)} // 用真实存档 d 恢复原皮肤
  }
  for(var q3 of m.querySelectorAll("[data-try]")){q3.removeAttribute("data-on");q3.textContent="\u4F53\u9A8C"}
}
function __moyuTry(ds,el){
  __moyuTryCss();
  var pr=String(ds||"").split(":"),kind=pr[0]==="m"?"m":"c",idx=Number(pr[1])||0;
  var base=ze??d;
  // 首次体验时记录真实皮肤；重复点击沿用最初的记录
  if(!__moyuTryState)__moyuTryState={skin:base.skin,coin:base.coin,machine:kind,index:idx};
  // 独立预览对象：只改画面，绝不写存档 d，避免投币时把体验皮肤写进存档
  __moyuPreview={skin:__moyuTryState.skin,coin:__moyuTryState.coin};
  if(kind==="m")__moyuPreview.skin=idx; else __moyuPreview.coin=idx;
  globalThis.__moyuTryActive=true; // 体验态：viewer 的 H3 将跳过引擎皮肤状态写入，仅保留视觉换装
  try{St(__moyuPreview)}catch(err){console.error(err)}
  clearTimeout(__moyuTryTimer);clearInterval(__moyuTickTimer);
  var end=Date.now()+30000;
  function paint(){
    var left=Math.max(0,Math.ceil((end-Date.now())/1000));
    var act=__moyuTryState?(__moyuTryState.machine==="m"?"m":"c")+":"+__moyuTryState.index:null;
    for(var q of m.querySelectorAll("[data-try]")){
      var on=q.dataset.try===act;
      q.setAttribute("data-on",on?"1":"0");
      q.textContent=on?(left>0?(left+"s"):"\u6062\u590D"):"\u4F53\u9A8C";
    }
  }
  paint();
  __moyuTickTimer=setInterval(paint,250);
  __moyuTryTimer=setTimeout(__moyuTryEnd,30000);
}
async function Xe(f,g){if(!c)return ge(f,{index:g});if(K||!t)return;K=!0,le(),b.textContent="\u6B63\u5728\u9886\u53D6\u2026";for(let x of m.querySelectorAll("button"))x.disabled=!0;let v,l;try{v=await t.QA(f,g),l=v>0?"\u5DF2\u9886\u53D6 +"+H(v)+" \u6478\u9C7C\u5E01":"\u8FDB\u5EA6\u5DF2\u66F4\u65B0\uFF0C\u5F53\u524D\u5956\u52B1\u4E0D\u53EF\u9886\u53D6"}catch(x){l=x?.type==="save_conflict"?"\u5B58\u6863\u5DF2\u5728\u522B\u5904\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165":x?.code===307044?"\u9886\u53D6\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5":"\u9886\u53D6\u672A\u80FD\u786E\u8BA4\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"}finally{K=!1}if(!N){for(let x of m.querySelectorAll("button"))x.disabled=!1;d=je(t.meta),Pe(),E(),De(l),v!==void 0&&(I.changed(),c.sA())}}function ge(f,g){if((f==="deposit"||f==="settle")&&C?.refresh(),N||c)return;m.open&&(f==="deposit"||f==="settle"||f==="balance")&&be(),f==="buy"&&(g={...g,balance:$t()});let v=_t(d,f,g);if(v===d)return;let l=d;d=v,t?.setMeta(d);let x=d.grants-l.grants,W=d.purchases-l.purchases,S="";if(x>0){let Tt=f==="claim"?"\u6BCF\u65E5\u4EFB\u52A1":f==="achievement"?"\u6210\u5C31\u300C"+ye(d)[g.index].title+"\u300D":Ie[g.index]+"\u56FE\u9274";r?.(x,Tt),S=Tt+" +"+H(x)+" \u91D1\u5E01"}W>0&&(O=void 0,h(W)),d.days>l.days&&!S&&(S="\u4ECA\u65E5\u5168\u52E4\uFF0C\u51C6\u70B9\u4E0B\u73ED\uFF01");let ee=d.skin!==l.skin||d.coin!==l.coin;ee&&(!t&&!Je&&gn(d),St(),S=(W>0?"\u2212"+H(W)+" \u91D1\u5E01 \xB7 ":"")+"\u5DF2\u6362\u4E0A"+(d.skin!==l.skin?_[d.skin]:F[d.coin]).title),S&&De(S),m.open&&(x||W)&&be();let Te=d.day!==l.day||d.claimed!==l.claimed||d.paid!==l.paid||d.dropped!==l.dropped||d.turns!==l.turns||d.seconds!==l.seconds||d.triples!==l.triples,Ln=d.days!==l.days||d.achieved!==l.achieved||d.credited!==l.credited||d.spins!==l.spins||d.wins!==l.wins||d.boss!==l.boss||d.fruit!==l.fruit||d.stack!==l.stack||d.clear!==l.clear||d.jp!==l.jp||d.items!==l.items,Pt=d.items!==l.items||d.albumClaimed!==l.albumClaimed,Re=Te?Be(d):null,Ae=Ln?ye(d):null;(Re||Ae||Pt)&&Pe(Re,Ae),m.open&&(w===0&&Re?Ct(Re,!0):w===2&&Ae?Ct(Ae,!1):(w===1&&(Pt||d.lines!==l.lines)||w===3&&ee)&&E())}function qt(){clearTimeout(Qe);let f=(d.day+1)*864e5-8*36e5;Qe=setTimeout(()=>{N||!m.open||(c?(d=je(t?.meta),Pe(),w===0&&E()):ge("day"),qt())},Math.max(100,Math.min(864e5,f-Date.now()+50)))}async function Zt(f=!1){if(!(oe||re)){oe=!0,ie="",E();try{await I.read(f)}catch(g){ie=vt(g)}finally{oe=!1,w===4&&E()}}}async function Zn(){if(!(re||oe||!X)){X=!1,re=!0,ie="",E();try{await I.enable()}catch(f){ie=vt(f)}finally{re=!1,w===4&&E()}}}function Lt(f){if(!(N||K)&&!(c?!ne.some(g=>+g.dataset.tab===f):f!==3)){if(w!==f&&le(),w===4&&f!==4&&I.watch(!1),w=f,O=void 0,X=!1,E(!0),w===1||w===2){let g=M.querySelector(".oh-payable");g&&g.getBoundingClientRect().bottom>M.getBoundingClientRect().bottom&&g.scrollIntoView({block:"center"})}w===4&&(I.watch(!0),Zt())}}function Qt(f=0){N||K||(m.isConnected||document.body.append(m,P),m.open||m.showModal(),Lt(f),qt(),Ge())}m.addEventListener("cancel",f=>{K&&f.preventDefault()}),m.addEventListener("close",()=>{m.open||(!N&&w===4&&I.watch(!1),le(),M.replaceChildren(),clearTimeout(Qe),X=!1,N||(Ge(),c?.onClose()))}),m.addEventListener("click",f=>{if(N||K)return;if(f.target===m){let l=m.getBoundingClientRect();(f.clientX<l.left||f.clientX>l.right||f.clientY<l.top||f.clientY>l.bottom)&&m.close();return}let __try=f.target.closest?.("[data-try]");if(__try){f.preventDefault();f.stopPropagation();try{__moyuTry(__try.dataset.try,__try)}catch(err){__try.textContent="\u4F53\u9A8C\u5931\u8D25";console.error(err)}return}let g=f.target.closest("button:enabled");if(!g)return;let v=g.dataset;if("close"in v)return m.close();if(Ge(),"help"in v){let l=w===4&&xt?[kt[4][0],"\u672C\u5730\u9884\u89C8\u4E0D\u8FDE\u63A5\u5B9E\u65F6\u699C\uFF0C\u8FDB\u5165 B \u7AD9\u6E38\u620F\u540E\u5373\u53EF\u67E5\u770B\u516C\u5F00\u6392\u540D\u3002"]:w===2?[...kt[w],"\u5F53\u524D\u8FDB\u5EA6\u3000JP1 "+d.jp1+" / "+fe+"\u3000JP2 "+d.jp2+" / "+fe+"\u3000JP3 "+d.jp3+" / "+fe]:kt[w];P.innerHTML=Z(`<div><h3 id="oh-help-title">${Ue[w]}\u89C4\u5219</h3>
        ${l.map(x=>"<p>"+x+"</p>").join("")}<button type="button">\u77E5\u9053\u4E86</button></div>`),P.showModal()}else if("tab"in v)Lt(+v.tab);else if("claim"in v)Xe("claim",+v.claim);else if("album"in v)Xe("album",+v.album);else if("achievement"in v)Xe("achievement",+v.achievement);else if("kind"in v)q=v.kind,le(),O=void 0,E(!0);else if("skin"in v){let l=+v.skin;(q==="machine"?d.machines:d.coins)&1<<l?ge("skin",{kind:q,index:l}):(wt=M.scrollTop,O=l,E(!0),M.querySelector("[data-back]").focus({preventScroll:!0}))}else if("back"in v||"buy"in v){let l=O;if("buy"in v){if(ge("buy",{kind:q,index:l}),O!==void 0){be(),De("\u672A\u8D2D\u4E70\uFF0C\u91D1\u5E01\u672A\u6263\u9664\u3002");return}}else O=void 0,E(!0);M.scrollTop=wt,M.querySelector('[data-skin="'+l+'"]:enabled')?.focus({preventScroll:!0})}else"refresh"in v?Zt(!0):"submit"in v?(ie="",I.enabled?I.disable():!re&&!oe&&I.canSubmit&&(X=!0,E(),M.querySelector("[data-cancel]").focus({preventScroll:!0}))):"cancel"in v?(X=!1,E(),M.querySelector("[data-submit]").focus({preventScroll:!0})):"confirm"in v&&Zn()});function Ke(){N||(N=!0,I.dispose(),le(),clearTimeout(Qe),P.close(),P.remove(),m.close(),m.remove(),u&&(u.parentElement?.classList.remove("has-office","paired-keys"),u.remove(),C?.button.remove()),c||delete document.body.dataset.officeSkin,n?.removeEventListener("abort",Ke))}return Pe(),c||St(),n?.addEventListener("abort",Ke,{once:!0}),{event:ge,dispose:Ke,ranking:I,open:Qt,get litHits(){return d.litHits},get grants(){return d.grants},get purchases(){return d.purchases}}}export{Dt as a,Qa as b,Pa as c,Fn as d,Xa as e,xe as f,ct as g,ut as h,sn as i,Un as j,We as k,fn as l,Ka as m,pe as n,ln as o,Ce as p,ei as q,ue as r,Kn as s,ea as t,ti as u,ta as v,pt as w,ni as x,Se as y,ai as z,ii as A,na as B,oi as C,pn as D,di as E,hi as F,la as G,pi as H,ui as I,Ri as J};
