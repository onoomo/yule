import{a as Ft}from"./chunk-UTMDU5SR.js";import{b as _t}from"./chunk-BLOAMTIG.js";import{b as jt}from"./chunk-TQHPR2VR.js";import{a as ke,b as Ie,c as fe,d as Ae,e as nt,f as at,g as It,h as _,i as At,j as Ht,k as Bt,l as W,m as He,n as Me,p as Be,q as Et}from"./chunk-QCT33MXR.js";import{A as ze,B as Ke,I as et,J as Pt,K as Rt,M as tt,N as Tt,b as re,c as ce,f as ge,g as qt,i as Te,k as ve,l as Lt,s as E,x as Qt}from"./chunk-BFSITS25.js";import{a as it}from"./chunk-TPFH4P6Y.js";import{a as Vt,b as Yt,c as Ot,d as Nt}from"./chunk-BSJNPIU6.js";var N=new Map([["classic",{well:"#031c31",glass:"#094465",ink:"#03243b",edge:"#59b9c3",band:"#98dfec",pearl:"#e3fcff",accent:"#168ba8",door:"#33a7c3",score:"#ffcf75",signal:"#ffe483",reel:"#91e0ed",seam:"#5fa7b8",tabs:["#8ff0c0","#87ccff","#ff9b75","#ffda62"]}],["mint",{well:"#042e3d",glass:"#0d575e",ink:"#043942",edge:"#36bea6",band:"#67ebca",pearl:"#eafff6",accent:"#05826c",door:"#16b29c",score:"#77ebc7",signal:"#ffec77",reel:"#aeecdb",seam:"#75b5b0",tabs:["#5dffd2","#96e8ff","#ffb98d","#ffe164"]}],["sakura",{well:"#380e2b",glass:"#6b2444",ink:"#48142c",edge:"#d46973",band:"#ffaca9",pearl:"#fff0d9",accent:"#b82451",door:"#dd4968",score:"#ffb4a8",signal:"#ffe28f",reel:"#ffd1d4",seam:"#dca1a8",tabs:["#b4efcc","#c6e5ff","#ff93af","#ffd46e"]}],["midnight",{well:"#0d0924",glass:"#322863",ink:"#211336",edge:"#b97926",band:"#ecb559",pearl:"#fff3bc",accent:"#7d3d13",door:"#48397c",score:"#f5c367",signal:"#ffe783",reel:"#cbc0ef",seam:"#a599ce",tabs:["#abeeca","#b4ceff","#ffae98","#ffdc67"]}],["duck",{well:"#05274c",glass:"#135790",ink:"#083251",edge:"#229ed6",band:"#84dcff",pearl:"#f5ffff",accent:"#147bb0",door:"#208fd2",score:"#ffdc5d",signal:"#ffdf59",reel:"#bce9ff",seam:"#7fb5d3",tabs:["#99f4cc","#8fdfff","#ffae7c","#ffdf55"]}],["melon",{well:"#093830",glass:"#12574c",ink:"#113927",edge:"#56b94e",band:"#a9eb70",pearl:"#faffdb",accent:"#256e36",door:"#37b75c",score:"#ff9488",signal:"#fff085",reel:"#ceefbd",seam:"#8fbfac",tabs:["#96ee85","#7be9ee","#ff968b","#ffe17b"]}],["aurora",{well:"#04132c",glass:"#103868",ink:"#052345",edge:"#27bed6",band:"#54fbea",pearl:"#dffaff",accent:"#07639b",door:"#2265ad",score:"#6fe4ff",signal:"#6cfff2",reel:"#ace2ff",seam:"#709fd7",tabs:["#50ffe2","#80caff","#ffaf84","#ffd261"]}],["neon",{well:"#15092f",glass:"#422066",ink:"#290d3d",edge:"#f03b9f",band:"#ff73b7",pearl:"#ffe6fb",accent:"#8d1668",door:"#8138ad",score:"#ff8dc7",signal:"#63fff6",reel:"#e8bcf8",seam:"#c493d5",tabs:["#5dffec","#95c7ff","#ff7ebd","#ffda61"]}]]);N.set("cream",{...N.get("classic"),ink:"#22374a",well:"#263b51",glass:"#344e61",edge:"#88a4aa",band:"#9fd7cc",pearl:"#fff8de",accent:"#3d796e",door:"#4f958e",score:"#ffd68a",signal:"#ffcf71",tabs:["#89dfc7","#a2d4ed","#ffad87","#ffda81"]});function Wt(e){return N.get(e)??N.get("classic")}function ya(e,t,n,a,r,o){let i=n+r/2,f=a+o/2,u=Math.hypot(r,o)/2,S=e.createRadialGradient(i,f,0,i,f,u);S.addColorStop(0,"#ffffff"),S.addColorStop(.43,t.pearl),S.addColorStop(1,t.reel),e.fillStyle=S,e.fillRect(n,a,r,o);let b=2*Math.PI/24;e.save(),e.translate(i,f),e.rotate(-b*.25),e.beginPath();for(let d=0;d<24;d++)e.moveTo(0,0),e.lineTo(u*1.04,0),e.lineTo(u*1.04,u*.128),e.closePath(),e.rotate(b);e.fillStyle="#ffffff87",e.fill(),e.restore();for(let[d,$,h,Z]of[[.053,.105,16,.16],[.282,.247,20,-.23],[.384,.078,11,0],[.619,.22,14,.3],[.938,.12,20,-.13],[.084,.59,13,-.32],[.296,.45,11,.17],[.712,.55,18,.29],[.949,.416,11,-.08],[.058,.912,19,.17],[.377,.78,14,-.31],[.61,.937,12,.07],[.717,.729,9,0],[.937,.877,16,-.28]]){e.save(),e.translate(n+d*r,a+$*o),e.rotate(Z),e.lineJoin="round",e.beginPath();for(let Q=0;Q<10;Q++){let p=Q*Math.PI/5,P=Q%2?h*.49:h;e.lineTo(Math.sin(p)*P,-Math.cos(p)*P)}e.closePath(),e.fillStyle=t.reel+"65",e.fill(),e.lineWidth=4,e.strokeStyle="#fffffff2",e.stroke(),e.restore()}}function xa(e,t,n,a,r){for(let o of[-1,1]){switch(e.save(),e.translate(n+r/2+o*(r/2-32),a+22),e.scale(-o,1),e.fillStyle=t.accent,t){case N.get("aurora"):for(let i of[-12,4])e.beginPath(),e.moveTo(i-6,-10),e.lineTo(i+3,-10),e.lineTo(i+12,0),e.lineTo(i+3,10),e.lineTo(i-6,10),e.lineTo(i+2,0),e.fill();break;case N.get("neon"):e.rotate(Math.PI/4),e.fillRect(-9,-9,18,18),e.fillStyle=t.signal,e.fillRect(-5,-5,10,10);break;case N.get("sakura"):for(let i=0;i<5;i++)e.rotate(2*Math.PI/5),e.beginPath(),e.arc(0,-8,5.5,0,Math.PI*2),e.fill();e.fillStyle=t.pearl,e.beginPath(),e.arc(0,0,4,0,Math.PI*2),e.fill();break;case N.get("midnight"):e.beginPath();for(let i=0;i<8;i++){let f=i%2===0?14:5;e.lineTo(Math.cos(i*Math.PI/4)*f,Math.sin(i*Math.PI/4)*f)}e.fill();break;case N.get("duck"):e.beginPath(),e.arc(5,1,10,0,Math.PI*2),e.fill(),e.beginPath(),e.arc(-12,-6,5,0,Math.PI*2),e.fill(),e.fillStyle="#fff",e.beginPath(),e.arc(2,-2,4,0,Math.PI*2),e.fill();break;case N.get("melon"):e.beginPath(),e.arc(0,-5,15,0,Math.PI),e.fill(),e.beginPath(),e.arc(0,-5,10,0,Math.PI),e.fillStyle="#f8355b",e.fill();break;case N.get("mint"):e.rotate(-.5),e.beginPath(),e.roundRect(-13,-9,26,18,[16,0,16,0]),e.fill(),e.fillStyle=t.pearl,e.fillRect(-8,-2,16,4);break;default:e.fillRect(-14,-6,27,4),e.fillRect(-8,2,21,4)}e.restore()}}var I=e=>e+'<g transform="translate(136 0) scale(-1 1)">'+e+"</g>",de=(e,t)=>I(`<g transform="translate(45 39) scale(${e}) translate(-45 -39)">${t}</g>`),j=(e,t,n)=>`<g transform="translate(${e} ${t}) scale(${n/6})">
  <circle r="6" fill="#62eaff" fill-opacity=".5" stroke="#fff" stroke-width="1.25"/>
  <path d="M-4 0q0-3 3-4" stroke="#fff"/><path d="M1 4q2 0 3-2" stroke="#ffdfec"/>
</g>`,$n=I('<path stroke="none" fill="#eaffff" d="m12 10 1.5 5L18 17l-4.5 1.5L12 24l-1.5-5.5L6 17l4.5-2zM9 56l1 3 3 1-3 1-1 4-1-4-3-1 3-1z"/>');function Cn(){let e=`<g stroke="#7affed" stroke-width="2.5" opacity=".85">
    <path d="M1 39q18-23 46-12t47-4q16-15 41-10M5 45q23-22 45-12m46-4q15-12 37-11"/>
    <path stroke="#a7a9ff" d="M9 75q22-19 41-14m39-3q17 1 40-17"/>
  </g>`,t=de(.79,`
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
    ${I('<path fill="#2fe8ff" d="m31 19 13 4 3 5H35q-6-3-4-9Z"/><path stroke="white" stroke-width="2.5" d="m34 22 7 2"/>')}
    <path fill="#e9ffff" d="m68 17 3 5 5 1-8 5-8-5 5-1Z"/>
  `;return{back:e,shell:t,crown:n,edge:"#132055",body:"#769ce8",display:"#102465",tray:"#294980",rim:"#54ffed",base:"#c9e6ff",button:"#18c9cc"}}function Sn(){let e=j(13,37,7)+j(26,61,4)+j(122,30,6)+j(115,54,4)+j(117,76,7),t=I(`
    <path d="M43 22h-5q-7 0-7 7v22q0 6 7 6h6" stroke-width="9"/>
    <path d="M43 22h-5q-7 0-7 7v22q0 6 7 6h6" stroke="#8ed4ef" stroke-width="5"/>
    <path d="M39 21q-9 0-9 7v23" stroke="#fff" stroke-width="2"/>
    <rect x="37" y="20" width="11" height="42" rx="5" fill="#fffde6"/>
    <path d="M43 29v23" stroke="#52d5dd" stroke-width="4"/>
  `)+["#ff675e","#38a6ff"].map((a,r)=>`
    <g transform="translate(${34+r*68} 39)">
      <circle r="9" fill="#f7ffff"/>
      <circle r="5.7" stroke="${a}" stroke-width="4"/>
      <path d="M0-7V7M-7 0H7" stroke="${a}" stroke-width="4.4"/>
      <circle r="2.7" stroke-width="1.3" fill="#fff7b3"/>
      <path d="M-5-3q1-3 4-3" stroke="#fff" stroke-width="1.5"/>
    </g>`).join(""),n=`
    ${I(`<path fill="#f8ffff" d="M65 26H37c-9 0-8-11-1-11q1-9 11-5 5-5 11 0Z"/>
      <path d="M38 23h16" stroke="#78dcfa" stroke-width="3"/>`)}
    <path d="M51 21C50 2 83 1 85 19q1 10-17 10-16 0-17-8Z" fill="#ffdc46" stroke="#683532"/>
    <path d="M54 17q1-5 8-7" stroke="#fff6ac" stroke-width="3"/>
    ${I(`<ellipse cx="60" cy="17" rx="2.4" ry="3.2" fill="#40253a" stroke="none"/>
      <circle cx="59.5" cy="16" r=".9" fill="#fff" stroke="none"/>
      <ellipse cx="57.5" cy="21.5" rx="3" ry="1.8" stroke="none" fill="#ff9067"/>`)}
    <path fill="#ff8927" stroke="#963b23" stroke-width="1.6" d="M61 22q7-7 14 0-6 8-14 0Z"/>
    <path d="M63 22h10" stroke="#ffdf66" stroke-width="1.5"/>
    <g transform="rotate(-8 66 7)">
      <rect x="57" y="3" width="19" height="7" rx="3" fill="#fffdf1" stroke-width="1.6"/>
      <path d="M59 7h14" stroke="#89d4e5" stroke-width="1.5"/>
    </g>
  `;return{back:e,shell:t,crown:n,edge:"#173c63",body:"#fff8c9",display:"#288bbf",tray:"#168da8",rim:"#b2faff",base:"#fffef5",button:"#ffad1f"}}function Ee(e){let t=Zn.get(e)??Ut,{back:n,shell:a,crown:r,edge:o,body:i,display:f,tray:u,rim:S,base:b,button:d}=t(),$=[[52,70],[60,65],[68,70],[75,65],[84,69],[61,74],[77,74]];return`<svg class="oh-machine" viewBox="0 0 136 94" fill="none" aria-hidden="true"
    stroke="${o}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    ${n}${$n}
    <ellipse cx="68" cy="87" rx="46" ry="5" fill="#111449" fill-opacity=".35" stroke="none"/>
    <rect x="21" y="3" width="94" height="86" rx="3.5" fill="${i}" stroke-width="3"/>
    <path d="M24 74V7h88" stroke="#fff" stroke-opacity=".72" stroke-width="2.6"/>
    <path d="M112 8v66" stroke-opacity=".36" stroke-width="2.5"/>
    <rect x="26" y="8" width="84" height="14" rx="2" fill="${b}" stroke-width="1.6"/>
    <rect x="43" y="22" width="50" height="37" rx="2" fill="${f}"/>
    <rect x="48" y="29" width="40" height="23" rx="2" fill="#fffef1"/>
    <path stroke="#818ebb" stroke-width="1.2" d="M61 30v21M75 30v21M49 37h38m-38 7h38"/>
    ${["#ff815b","#4ecfc8","#f4b343","#9976dd","#ff815b","#4ecfc8","#4ecfc8","#f4b343","#ff815b"].map((h,Z)=>`<ellipse cx="${54.5+13.5*(Z%3)}" cy="${33.5+7*Math.floor(Z/3)}" rx="3.6" ry="2.5" fill="${h}" stroke="none"/>`).join("")}
    ${a}
    <g transform="translate(68 16.5) scale(.81) translate(-68 -16)">${r}</g>
    <path d="M43 55h50l11 22H32Z" fill="${u}"/>
    <path d="M43 57h50" stroke="${S}" stroke-width="4.5"/>
    ${I('<path d="m43 57-10 19" stroke="#f9ffff" stroke-width="4"/>')}
    ${$.map(([h,Z])=>`<ellipse cx="${h}" cy="${Z}" rx="5.1" ry="2.6" fill="#ffcc4c" stroke="#bd611c" stroke-width="1.2"/>`).join("")}
    <path d="M21 77h94v8.5q0 3.5-3.5 3.5h-87Q21 89 21 85.5Z" fill="${b}" stroke-width="2.8"/>
    <path d="M33 82h16m9 0h16" stroke="#234979" stroke-width="4"/>
    <path d="M84 82h18" stroke="${d}" stroke-width="5.5"/>
  </svg>`}var Zn=new Map([["cream",qn],["classic",Ut],["mint",Ln],["sakura",Qn],["midnight",Pn],["duck",Sn],["melon",Rn],["aurora",Cn],["neon",Tn]]);function qn(){return{back:"",shell:I(`
    <path d="M29 27h9m-9 3h9m-9 21h9m-9 3h9" stroke-width="1.7"/>
    <path d="M32 32v16" stroke="#cabd9d" stroke-width="3"/>
    <path d="M30 33h5" stroke="#dc922f" stroke-width="2.7"/>
  `),crown:`
    <path d="M25 14h19m9 0h14" stroke-width="3.5"/>
    <path d="M49 11v6m22-6v6m17-6v6" stroke="#b8aa94" stroke-width="1.5"/>
    <path d="M75 14h9" stroke="#10665f" stroke-width="3.5"/>
    <path d="M92 14h8" stroke-width="3.5"/>
    <path d="M105 14h6" stroke="#b34a26" stroke-width="3.5"/>`,edge:"#263850",body:"#f6f1e5",display:"#536f86",tray:"#86bfb6",rim:"#ecd6a6",base:"#fff9ea",button:"#ffbd45"}}function Ut(){let e=j(14,21,5)+j(9,38,3)+j(120,25,7)+j(127,56,4)+j(118,70,3),t=I(`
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
    <path d="M28 13h10m-10 4h10m60-4h10m-10 4h10" stroke="#165271" stroke-width="2.4"/>`,edge:"#082943",body:"#ecb576",display:"#065578",tray:"#08637b",rim:"#88ffeb",base:"#ffeaad",button:"#ffae17"}}function Ln(){let e=j(14,37,6)+j(119,53,8)+j(23,67,4)+j(116,26,3),t=de(.88,`
    <path d="M36 17v-5l-11-7" stroke-width="7"/><path d="M36 17v-5l-11-7" stroke-width="4" stroke="#fff"/>
    <path d="m28 10 3-4m2 7 3-4" stroke="#f4515a"/>
    <path fill="#b7ffed" d="M30 17h11v7l5 6v29q0 6-10 6t-10-6V30l4-6Z"/>
    <path fill="#0dd7a6" stroke="none" d="M29 33q4-3 14 0v27H29z"/>
    <path d="M30 30v24" stroke="#eefefc"/>
    <rect x="27" y="15" width="17" height="6" rx="2" fill="#ffd543"/>
    <path d="M26 41h20v13H26z" fill="#fff9cf"/>
    <path d="M31 51q-2-8 10-8-1 9-10 8Z" fill="#24ba59" stroke="#1b7756" stroke-width="1.5"/>
  `),n=I(`
    <path d="M68 26H43Q36 6 53 16q-6-12 12-5Z" fill="#82ffee"/>
    <path d="M60 19Q48 19 45 5q15-1 15 14Z" fill="#9fe942"/>
    <path d="M56 17 50 10" stroke="#249f6b"/>`)+`
    <circle cx="68" cy="15" r="13" fill="#ffca2a"/>
    <circle cx="68" cy="15" r="10" fill="#ffdb30" stroke="#fffde6"/>
    <path d="M68 6v18m-8-14 16 10m-16 0 16-10" stroke="#fffde6" stroke-width="1.8"/>`;return{back:e,shell:t,crown:n,edge:"#075164",body:"#6bf6d8",display:"#197f88",tray:"#0a7372",rim:"#a7ffd5",base:"#defef4",button:"#ffab28"}}function Qn(){let e=(r,o,i)=>`<g transform="translate(${r} ${o}) scale(${i})" stroke="#9e224a" stroke-width="1.45">
    <path fill="#ffb5cb" d="M-4-5q4-13 8 0 14-1 5 8 4 12-9 5-13 7-9-5-9-9 5-8Z"/>
    <circle r="4" fill="#ffe36f"/>
  </g>`,t=I(e(12,49,.42)+'<path fill="#ffcddf" stroke="none" d="M24 65q-9 2-9-7 8-1 9 7Z"/>'),n=de(.91,`
    <path d="M34 16h11v48H34z" fill="#ff5f53"/>
    <path d="M39 19v39" stroke="#ffe1a1" stroke-width="4"/>
    <path fill="#ffc64d" d="M28 23h10v26H28zm3 26v8h4v-8z"/>
    <rect x="24" y="27" width="18" height="19" rx="7" fill="#ff5045"/>
    <path d="M28 31v6" stroke="#ffe7c0"/>
    ${e(34,37,.47)}${e(39,61,.57)}`),a=`
    <path fill="#ef5352" d="M25 13h86l-4 10H29Z"/>
    <path fill="#412248" d="M18 8Q33 14 49 8t38 0q16 6 31 0l-3 8q-13 6-30 1t-34 0q-17 5-30-1Z"/>
    <path stroke="#ffd67c" d="M23 14q12 5 28 0t34 0q16 5 28 0"/>
    ${I(e(33,21,.74))}<circle cx="68" cy="15" r="12" fill="#ffcd67"/>${e(68,14,.86)}`;return{back:t,shell:n,crown:a,edge:"#582340",body:"#ef5161",display:"#713555",tray:"#a44063",rim:"#ffc0c5",base:"#ffe0b7",button:"#e6475a"}}function Pn(){let e=I('<path d="M11 30v22m5-17v28m4-17v29" stroke="#f5b844" stroke-width="1.4"/>'),t=de(.96,`
    <path d="M28 63V26h4v-6h5v-8h8v50Z" fill="#1b204f" stroke="#ffcc6b"/>
    <path d="M36 57V17m4 39V22" stroke="#ffdf8e"/>
    <path d="M34 18 43 31l-9 12-9-12Z" fill="#2b66de" stroke="#ffcb5c"/>
    <path d="m34 23-4 8 6-2Z" fill="#a9edff" stroke="none"/>
    <circle cx="34" cy="51" r="7" fill="#282048" stroke="#ffbc42" stroke-width="3" stroke-dasharray="3 2"/>
    <circle cx="34" cy="51" r="3" fill="#ffe892" stroke="none"/>`),n=I(`
    <path d="M67 26 41 24l-6-5h-6l-7-9h26l19 8Z" fill="#ffcc56"/>
    <path d="M30 14h16l13 7m-18-2h6" stroke="#825634"/>`)+`
    <path d="m55 4 8 4 5-6 5 6 8-4-3 11H58Z" fill="#ffda62"/>
    <circle cx="68" cy="17.5" r="10" fill="#1b2352" stroke="#ffd765" stroke-width="3"/>
    <path d="m63 15 5 3 5-5" stroke="#fff7ce"/>`;return{back:e,shell:t,crown:n,edge:"#160d32",body:"#ffd276",display:"#15173d",tray:"#292452",rim:"#ffdc81",base:"#f1b855",button:"#4755b7"}}function Rn(){let e=I('<path d="M4 70q6-5 12 0t12 0m-16 5q6-5 12 0t12 0" stroke="#ecffff"/>'),t=de(.75,`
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
    <path d="M65 18q3 3 6 0M50 10l1 1m34-1-1 1"/>`,edge:"#19454a",body:"#4cc753",display:"#157868",tray:"#267e72",rim:"#ceff84",base:"#d4ff94",button:"#f6535a"}}function Tn(){let e=I('<path d="M12 31 6 42h5l-3 8 12-15h-6l3-4Z" stroke="#ff58c7" fill="#ffdfa1"/>'),t=de(.69,`
    <rect x="28" y="14" width="16" height="52" rx="6" fill="#290e48" stroke="#fc61ab"/>
    <path d="M33 17v42" stroke="#73fff5" stroke-width="3"/>
    <circle cx="32" cy="24" r="7" fill="#ff5355" stroke="#ffe2ab"/>
    <path d="M30 22h4v4h-4Z" fill="#ffe475" stroke="none"/>
    <path d="M25 43 16 39l4 7-4 6 10-4q10 10 19-4-7-13-20-1Z" fill="#ffa02d" stroke="#ff4b70"/>
    <circle cx="38" cy="43" r="1.7" fill="#46143b" stroke="none"/>
    <path d="M30 42 27 46l4 3" stroke="#fff19c"/>`),n=I(`
    <path fill="#1f1746" stroke="#fb569c" d="M27 20 33 8h33v16H32Z"/>
    <path d="M36 14h13m-11 4h9" stroke="#73faff"/>`)+`
    <path d="M53 15V3l9 4q6-3 12 0l9-4v12q3 12-15 12T53 15Z" fill="#fff3de"/>
    <path fill="#ffb936" stroke="none" d="M62 8q6-4 12 0-6 10-12 0Z"/>
    <path fill="#7036a1" d="M55 13h26q0 14-11 4h-4q-11 10-11-4Z"/>
    <path stroke="#76fff2" d="m59 17 2-2m13 2 2-2"/>
    <path d="M65 22q3 3 6 0"/><circle cx="85" cy="20" r="6" fill="#ffeedf"/>
    <circle cx="85" cy="20" r="2.7" fill="#ff679c" stroke="none"/>`;return{back:e,shell:t,crown:n,edge:"#241035",body:"#f6428c",display:"#413170",tray:"#55285b",rim:"#76fff3",base:"#ff87c1",button:"#ad2778"}}var Dt=`<svg aria-hidden="true" viewBox="0 0 40 40" stroke="#48243d" stroke-width="2" stroke-linejoin="round">
<path fill="#ffa631" fill-rule="evenodd" d="M13 7H2Q2 23 15 22ZM10 11H6Q7 17 11 17ZM27 7H38Q38 23 25 22ZM30 11H34Q33 17 29 17Z"/>
<path fill="#ffb52f" d="M17 22h6v4q0 4 6 5H11q6-1 6-5Z"/>
<path fill="#ffda49" d="M8 5h24l-2 12a10 10 0 0 1-20 0Z"/>
<path fill="#fb912c" stroke="none" d="M11 17q10 9 18-2c-2 13-15 13-18 2"/>
<rect x="6" y="3" width="28" height="5" rx="2.5" fill="#fff2a0"/>
<path fill="#fffde5" stroke="#cc6717" stroke-width="1.2" d="m20 9 2.2 4.1 4.6.7-3.4 3.4.8 4.5-4.2-2.1-4.2 2.1.8-4.5-3.4-3.4 4.6-.7Z"/>
<path fill="#6752bb" d="M11 30h18l2 7H9Z"/><path stroke="#ffe57b" d="M16 33.5h8"/></svg>`,In=`<svg class="pf-sky" aria-hidden="true" viewBox="0 0 420 90" preserveAspectRatio="xMidYMax slice">
  <path fill="#fff" opacity=".17" d="M0 64 64 0h22L0 86ZM94 0h7L11 90H4ZM293 90l90-90h30l-90 90Z"/>
  <path fill="#fffdf3" d="M0 37q14-1 18 12 12-2 16 10 19-7 30 11 18-4 28 9h216q7-20 30-16 5-15 23-12 8-13 21-9 17-14 38-7v55H0Z"/>
  <path fill="#bedfec" d="M0 90V71h14V58h16v19h7v-9h21v14h10V62h18v15h15v13Zm307 0v-9h14V66h13V54h3v12h8v11h7V59h21v12h8v-6h26v14h13v11Z"/>
  <path fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" d="M-2 52Q40 65 47 25"/>
  <g stroke="#214769" stroke-width="1.5" stroke-linejoin="round"><path fill="#fff" d="m18 22 46-12-17 24-10-8-5 6v-8Z"/><path fill="#96d6f1" d="m32 24 25-11-20 13-5 6Z"/></g>
  <path fill="#fff" d="m91 7 2 7 7 2-7 2-2 7-2-7-7-2 7-2Zm263 19 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>
  <path fill="#ffda4f" stroke="#795024" stroke-width="1.4" d="m47 43 3 5 6 1-4 4 1 6-6-3-5 3 1-6-4-4 6-1Z"/>
</svg>`,An=`<svg class="pf-cat" aria-hidden="true" viewBox="0 0 234 101" fill="none" stroke="#537185" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5">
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
</svg>`,Hn=`<svg viewBox="0 0 40 40" stroke="#21395a" stroke-width="1.7" stroke-linejoin="round">
  <path fill="var(--fin)" d="M14 15q-1-10 10-9l4 10M10 20l-8-6q4 8 0 15l9-4Z"/>
  <path fill="var(--fish)" d="M8 21c6-15 28-15 29 0 0 15-23 16-29 0Z"/>
  <path fill="#fff7d9" stroke="none" d="M12 25q12 3 23-4c1 11-17 14-23 4Z"/>
  <path fill="var(--fin)" d="M16 19q-8 7 1 8l3-3"/>
  <path stroke-linecap="round" d="M23 17v2m8-2v2m-6 4q2 3 4 0"/>
  <path stroke="#ff9380" stroke-linecap="round" d="M19 21h2m12 0h1"/>
</svg>`;function Bn(e,t){let n=t.nickname||t.name||"\u6478\u9C7C\u73A9\u5BB6";e.innerHTML='<i aria-hidden="true">'+Hn+'</i><strong dir="auto"></strong>';let a=e.firstChild,r=Array.from(n).reduce((o,i)=>o*31+i.codePointAt(0)>>>0,0);a.className="pf-face pf-fish-"+r%5,Yt(a,{nickname:n,avatar:t.avatar},a.firstChild),e.lastChild.textContent=n,e.lastChild.title=n}function Jt({solo:e,getProfit:t,signal:n,audio:a}){let r=document.querySelector(".controls"),o=document.createElement("button");o.type="button",o.className="office-button profit-key",o.setAttribute("aria-label","\u51C0\u76C8\u5229\u6392\u884C\u699C"),o.setAttribute("aria-haspopup","dialog"),o.setAttribute("aria-controls","profit-panel"),o.innerHTML="<span>"+Dt+"</span>",r.classList.add("has-office"),r.insertBefore(o,r.querySelector(".wallet-panel"));let i=document.createElement("dialog");i.id="profit-panel",i.setAttribute("aria-labelledby","profit-title"),i.innerHTML=`<header>${In}
    <div class="pf-headline">${Dt}<h2 id="profit-title">\u51C0\u76C8\u5229\u699C</h2><small>TOP 100</small></div>
    <button type="button" aria-label="\u5173\u95ED\u6392\u884C\u699C"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="m4 4 12 12M4 16 16 4" stroke="currentColor" stroke-width="3.7" stroke-linecap="round"/></svg></button>
    </header>
    <section>
      <div class="pf-cols"><span>\u540D\u6B21</span><span>\u73A9\u5BB6</span><span>\u51C0\u8D5A\u5E01<button class="pf-help" type="button" aria-label="\u51C0\u8D5A\u5E01\u600E\u4E48\u7B97" aria-expanded="false" aria-controls="pf-formula">?</button></span>
        <strong id="pf-formula" hidden>\u51C0\u76C8\u5229 = \u524D\u69FD\u51FA\u5E01 \u2212 \u6295\u5E01</strong>
      </div>
      <div class="pf-sheet"><div class="pf-art" aria-hidden="true"></div><ol aria-label="\u51C0\u76C8\u5229\u524D\u4E00\u767E\u540D" tabindex="0"></ol><div role="status"></div></div>
    </section>
    <footer><div>\u6211\u7684\u540D\u6B21<span></span></div><div>\u6211\u7684\u51C0\u8D5A\u5E01<b></b></div>

    </footer>`;let f=i.querySelector("ol"),u=i.querySelector("footer span"),S=i.querySelector("footer b"),b=i.querySelector("[role=status]"),d=i.querySelector(".pf-help"),$=i.querySelector("#pf-formula");function h(m){$.hidden=!m,d.setAttribute("aria-expanded",String(m))}d.onclick=()=>h($.hidden),i.addEventListener("pointerdown",m=>{d.contains(m.target)||h(!1)}),i.addEventListener("cancel",m=>{$.hidden||(m.preventDefault(),h(!1))}),f.onscroll=()=>h(!1);let Z=r.closest(".machine").querySelector("#viewport");function Q(){if(!i.open)return;let m=Z.getBoundingClientRect(),x=Math.min(Math.max(304,m.width*.8),innerWidth-16),{top:q,height:Y}=Ft(m,innerHeight);Object.assign(i.style,{left:Math.max(8,Math.min(innerWidth-x-8,m.left+(m.width-x)/2))+"px",top:q+"px",width:x+"px",height:Y+"px"})}let p=new ResizeObserver(Q);function P(){p.disconnect(),window.removeEventListener("resize",Q)}i.onclose=()=>{i.open||P()};let M=(m,x)=>{m.textContent=it(x),m.dataset.sign=Math.sign(x),m.classList.toggle("pf-large",Math.abs(x)>=1e7)};function te(m){f.replaceChildren(),u.textContent=m.rank?"#"+m.rank:"\u672A\u4E0A\u699C",b.textContent=m.list.length?"":"\u6682\u65E0\u6210\u7EE9\uFF0C\u6295\u4E00\u679A\u5F00\u542F\u6392\u540D",i.classList.toggle("pf-quiet",m.list.length<=3);for(let x of m.list.slice(0,100)){let q=document.createElement("li");q.innerHTML='<span></span><div class="pf-player"></div><b></b>',x.rank===m.rank&&(q.className="pf-self"),x.rank<=3&&(q.firstChild.className="pf-medal pf-place-"+x.rank),q.firstChild.textContent=x.rank<=3?"TOP"+x.rank:x.rank,Bn(q.children[1],x),q.lastChild.textContent=it(x.score).replace(/^\+/,""),q.lastChild.dataset.sign=Math.sign(x.score),Math.abs(x.score)>=1e7&&(q.lastChild.className="pf-large"),f.append(q)}f.scrollTop=0}let U=0;async function Ze(){if(e.profitRank)return e.profitRank();let m=e.spent?1:null;return{rank:m,list:m?[{rank:m,score:t(),name:e.previewNickname||"\u672C\u5730\u73A9\u5BB6",avatar:e.previewAvatar}]:[]}}o.onclick=async()=>{a?.play("ui");let m=++U;h(!1),u.textContent="\u2014",M(S,t()),f.replaceChildren(),i.classList.add("pf-quiet"),b.textContent="\u6B63\u5728\u8BFB\u53D6\u6210\u7EE9\u2026",i.isConnected||document.body.append(i),i.showModal(),Q(),p.observe(Z),window.addEventListener("resize",Q);try{await e.flush(!1,{quiet:!0});let x=await Ze();m===U&&i.open&&te(x)}catch{m===U&&(b.textContent="\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5")}},i.querySelector("header button").onclick=()=>i.close(),i.onclick=m=>{if(m.target!==i)return;let x=i.getBoundingClientRect();(m.clientX<x.left||m.clientX>x.right||m.clientY<x.top||m.clientY>x.bottom)&&i.close()},n.addEventListener("abort",()=>{P(),i.close(),i.remove()},{once:!0});function ne(m){i.querySelector(".pf-art").innerHTML=m==="cream"?An:Ee(m)}return{button:o,dialog:i,setArtwork:ne,refresh(){i.open&&M(S,t())}}}function k(e,t,n,a,r=2){let o=new Path2D(t);n&&(e.fillStyle=n,e.fill(o)),a&&(e.strokeStyle=a,e.lineWidth=r,e.stroke(o))}function T(e,t,n,a,r,o,i=0){e.beginPath(),e.ellipse(t,n,a,r,i,0,Math.PI*2),e.fillStyle=o,e.fill()}function D(e,t,n,a,r,...o){let i=e.createLinearGradient(t,n,a,r);return o.forEach((f,u)=>i.addColorStop(u/(o.length-1),f)),i}function ee(e,t,n,a,r){e.save(),e.translate(t,n),e.scale(a,a),k(e,"M0 -1 Q.12 -.12 .8 0 Q.12 .12 0 1 Q-.12 .12 -.8 0 Q-.12 -.12 0 -1Z",r),e.restore()}function Gt(e,[t,n,a,r,o]){e.save(),e.lineJoin=e.lineCap="round",k(e,"M-59 3 C-59 -12 -47 -17 -45 -31 Q-42 -51 -20 -49 C-4 -48 2 -61 17 -55 C34 -51 33 -36 45 -29 Q60 -20 55 -6 C51 6 63 15 51 29 Q43 39 28 39 C10 40 12 59 -9 57 C-28 56 -27 39 -40 34 Q-57 32 -54 19 Q-54 12 -59 3Z",D(e,-22,-45,17,53,"#fff",o,"#ffd8a6"),t,4.8),k(e,"M-54 4 C-52 -10 -42 -15 -40 -31 Q-37 -45 -24 -44 C-2 -42 3 -54 16 -50 Q25 -48 29 -38 Q17 -48 5 -39 C-8 -30 -31 -40 -34 -21 Q-40 -3 -54 4Z","#fff"),k(e,"M-49 20 Q-47 26 -36 28 C-18 30 -21 53 0 49 Q-13 60 -25 42 Q-30 34 -41 32 Q-50 31 -49 20Z M28 35 Q54 33 51 15 Q44 26 28 35Z","#fff7d5"),k(e,"M-38 -3 A35 35 0 1 1 26 16 C22 22 26 27 31 32 C39 42 25 51 19 41 C14 33 15 25 6 29 Q-31 38 -38 -3Z",D(e,-17,-35,6,32,r,"#ffdb40",a,"#ff821c"),n,3.3),T(e,-17,-25,10.4,4.4,"#fff9bf",-.47),T(e,-28,-16,3,2.4,"#fff9bf"),T(e,24,37,2.6,4.7,"#ffe673",-.52),T(e,-18,-4,5.1,7.5,t),T(e,-19,-7,1.9,2,"#fff"),k(e,"M6 -9 L15 -5 L6 -1",null,t,4.7);for(let u of[-26,19])T(e,u,5,6.1,3.3,"#ff6c50");k(e,"M-12 5 Q-3 9 7 4 Q6 19 -2 19 Q-11 19 -12 5Z",t,t,2),k(e,"M-8 13 Q-1 9 4 13 Q-2 23 -8 13Z","#ff8b89"),ee(e,39,-17,8,"#fff"),e.restore()}function Xt(e,[t,n,a,r,o]){e.save(),e.lineJoin=e.lineCap="round",k(e,"M-36 42 C-54 42 -60 16 -44 7 Q-52 -12 -30 -21 C-32 -37 -15 -39 -7 -43 Q6 -47 -5 -58 Q18 -57 22 -36 Q34 -33 32 -20 Q48 -15 44 4 C61 15 54 42 36 42Z",D(e,-16,-46,12,43,r,"#ffcd29","#ffec73",a,"#e1740f"),t,5),k(e,"M-30 -21 Q4 -15 26 -34 Q22 -14 -27 -16Z M-44 7 C-16 11 28 4 44 -9 Q46 0 44 4 Q-8 20 -44 7Z M-51 24 Q-42 40 43 33 Q37 42 15 41 H-29 Q-48 41 -51 24Z",n),k(e,"M-26 -28 Q-24 -35 -12 -36 M-39 -3 Q-38 -10 -28 -11 M-47 19 Q-46 14 -41 14 M2 -48 Q10 -45 11 -39",null,o,4.5),k(e,"M-5 -13 Q17 -15 27 -23 M-8 13 Q32 8 39 6",null,r,2.2);for(let f of[-18,18])T(e,f,5,14.7,15.8,t),T(e,f,5,12.3,13.4,"#ffffec"),T(e,f,6,8.2,10.2,"#351733"),T(e,f-2.5,2.5,3.5,3.5,"#fff"),T(e,f+3.4,9,1.7,1.7,o),T(e,f*1.92,18,6.4,3.7,"#ff8153");k(e,"M-14 21 Q0 25 14 21 Q9 36 0 36 Q-10 36 -14 21Z",t,t,2),k(e,"M-10 23 Q0 26 10 23 L8 26 Q0 29 -8 26Z","#fff"),k(e,"M-7 32 Q0 27 7 32 Q0 39 -7 32Z","#ff8196"),ee(e,-41,-33,12,r),ee(e,39,-36,10,o),ee(e,26,-17,7,"#fff"),e.restore()}function zt(e,[t,n,a,r,o]){e.save(),e.lineJoin=e.lineCap="round",e.rotate(-.43);let i=D(e,-14,-24,8,22,"#ff9957","#ff3c25","#b62024"),f=D(e,-8,-26,1,26,"#fff",o,"#ffdb99");k(e,"M22 -3 C32 -22 38 -18 49 -33 Q55 -10 42 -2 Q52 3 53 25 C42 15 28 18 22 4Z",f,t,4.3),k(e,"M27 -3 Q33 -14 48 -26 Q49 -11 35 -3 Q45 0 50 18 Q36 9 27 5Z",i),k(e,"M27 -2 Q37 -6 43 -15 M30 2 Q41 7 44 12",null,r,2),k(e,"M-37 -16 Q-25 -50 13 -32 Q5 -27 5 -12Z M-31 17 Q-27 42 -4 45 L0 23Z",i,t,4),k(e,"M-26 -25 Q-17 -36 -2 -34 M-23 27 Q-20 34 -11 38",null,r,2.6),k(e,"M-58 -1 Q-49 -27 -17 -27 C6 -27 16 -8 31 -7 L31 5 C17 5 11 27 -20 27 Q-46 26 -58 6 L-54 3Z",f,t,4.4),k(e,"M-50 -10 Q-41 -23 -22 -24 C-14 -15 -20 -8 -33 -11 Q-41 -13 -50 -10Z M-12 -25 C3 -22 15 -6 20 -6 Q13 9 5 6 Q-1 4 -5 -2 Q-16 -9 -12 -25Z M-13 11 Q-3 3 6 14 Q-1 24 -26 24 Q-18 21 -13 11Z",i),k(e,"M-25 -10 Q-16 4 -28 14",null,"#c6773a",2.7);for(let S=0;S<3;S++)e.save(),e.translate(-13+S%2*4,-10+S*8),k(e,"M0 -5 Q8 0 0 5 M9 -5 Q17 0 9 5 M18 -5 Q26 0 18 5",null,"#de791d",3.6),k(e,"M0 -5 Q7 -1 0 4 M9 -5 Q16 -1 9 4 M18 -5 Q25 -1 18 4",null,"#ffe482",2.2),e.restore();T(e,-38,-1,8.3,8.3,"#ffc237"),T(e,-38,-1,6.2,6.2,t),T(e,-40,-3,2.7,2.7,"#fff"),k(e,"M-53 5 Q-50 11 -43 7 M-52 5 Q-52 17 -45 20",null,"#993820",2.4),ee(e,15,-44,11,r),T(e,27,-37,3.3,3.3,o),T(e,21,41,6.3,6.3,a),T(e,21,41,3.9,3.9,n),T(e,19,39,1.8,1.8,o),e.restore()}function Kt(e,[t,n,a,r,o]){e.save(),e.lineJoin=e.lineCap="round";let i="M-56 -12 L-34 -37 H34 L56 -12 L0 55Z";k(e,i,D(e,-44,-30,34,35,r,a,n),t,7),k(e,"M-56 -12 L-34 -37 L-21 -12Z",r),k(e,"M-34 -37 H0 L-21 -12Z","#69b7ff"),k(e,"M-21 -12 L0 -37 L21 -12Z",o),k(e,"M0 -37 H34 L21 -12Z","#ffb6fd"),k(e,"M21 -12 L34 -37 L56 -12Z","#ff6dcb"),k(e,"M-56 -12 H-21 L0 55Z",D(e,-40,-12,-13,35,"#3180fd","#58ddff","#6869ff")),k(e,"M-21 -12 H21 L0 55Z",D(e,0,-12,6,50,"#a6fcff","#8074ff","#fe9afe")),k(e,"M21 -12 H56 L0 55Z",D(e,56,-12,19,28,"#a844ed","#6228be","#fa4ac3")),k(e,"M-56 -12 L-14 10 L0 55Z","#7465fa"),k(e,"M56 -12 L14 10 L0 55Z","#ff88dc"),k(e,"M-21 -12 L0 16 L21 -12Z","#d6faff"),k(e,"M-14 10 L0 16 L14 10 L0 40Z","#565bd4"),k(e,"M-34 -37 L-21 -12 L0 -37 L21 -12 L34 -37 M-56 -12 H56 M-21 -12 L0 55 L21 -12",null,"#fff8ffbb",2),k(e,i,null,o,2.3),ee(e,-35,-24,17,"#fff"),ee(e,42,23,12,r),ee(e,-40,29,8,"#ffb8f4"),e.restore()}var En=5/8,ja=116,we=En/(3/5),ot=.78,lt=ot/Te,en=1.068,jn=e=>E.top+(e-E.top)*en,Oe=lt*we/en,tn=.2165,Va=Te,he=Lt(tn,Oe),Ye=he+re+ve.pinRadius,rt=tn+ve.pivotY,ft=rt-ve.bladeLength-re,nn=e=>rt+(e-rt)*Oe,an=he+(Ye-he)*Oe,Vn=(nn(ft)-an)/(ft-Ye);function Yn(e){return e>=ft?nn(e):e>=Ye?an+(e-Ye)*Vn:e>he?he+(e-he)*Oe:e}var On=lt*we,Nn=_t.at(-1)-ve.pinRadius;function Fn(e,t,n){if(e>=n)return 1;if(e<=t)return 0;let a=(e-t)/(n-t);return a*a*(3-2*a)}var xe=ge,Ya=qt-.047,pe=Pt,_n=.759,Wn=.957,on=e=>_n+(Wn-e)*.102,Oa=e=>on(e)+.006,rn=on(pe)-.0015,Un=(rn-.008)/et,st=.684;function Na(e){return ot+(rn-ot)*tt(e)}function $e(e){return st+(et*Un-st)*tt(e)}var{back:ye,front:je}=Rt,Ve=ye+.02,Fa=[ye,Ve,je];function _a(e){let t=$e(e);return e<=ye||e>=je?t:t+.017*(e<Ve?(e-ye)/(Ve-ye):(je-e)/(je-Ve))}function Dn(e){return $e(e)/Tt(e)}function Wa(e){if(e[13]>Ke&&e[14]<Qt){let t=Fn(e[13],Ke,Nn);e[12]*=lt*t+st/Te*(1-t);let n=1+(On-1)*t;e[13]=Yn(e[13]);for(let a=0;a<=8;a+=4)e[a]*=n,e[a+1]*=n,e[a+2]*=n}else e[12]*=Dn(e[14]);e[13]>E.top&&(e[13]=jn(e[13])),e[0]/=we,e[4]/=we,e[8]/=we}var J={silver:["#22233a","#1d2233","#84899d","#fff3dd","#fff","#b7c4df","#76829f"],honey:["#70290d","#bd5516","#ffae25","#ffe578","#fffbe3","#ffdc57","#fb8409"],rose:["#712240","#ca4968","#ff93a5","#ffe0bc","#fff9eb","#ffbdcb","#e95980"],cosmos:["#21184a","#49378e","#aa91ff","#68ebff","#f4fcff","#9258e5","#302871"],egg:["#673325","#c75626","#ff9935","#ffdf72","#fffbe8","#ff936b","#d8494d"],poop:["#412053","#aa4c17","#f7a71a","#ffe373","#fffbd4","#7c42a1","#341545"],jade:["#093d48","#087e70","#40d6ad","#ffe394","#fffce7","#30b88b","#04594e"],prism:["#25114a","#5641c8","#a68dff","#8ff1ff","#fffaff","#5141a9","#21144f"],ten:["#7d320e","#ca5c04","#ffb111","#ffdf53","#fff8ca","#ffcf28","#f48506"]},ct=new Map,Ne=Math.PI*2;function V(e,t,n=-66,a=-87,r=52,o=94){let i=e.createLinearGradient(n,a,r,o);return t.forEach((f,u)=>i.addColorStop(u/(t.length-1),f)),i}function L(e,t,n,a,r,o,i,f=2){e.beginPath(),e.ellipse(t,n,a,r,0,0,Ne),o&&(e.fillStyle=o,e.fill()),i&&(e.lineWidth=f,e.strokeStyle=i,e.stroke())}function R(e,t,n,a,r=2){let o=new Path2D(t);n&&(e.fillStyle=n,e.fill(o)),a&&(e.lineWidth=r,e.strokeStyle=a,e.stroke(o))}function Ce(e,t,n,a,r){e.save(),e.translate(t,n),e.scale(a,a),R(e,"M0 -1Q.11 -.1 .8 0Q.1 .11 0 1Q-.12 .11 -.8 0Q-.12 -.1 0 -1Z",r),e.restore()}function Jn(e,[t,n,a,r,o,i,f]){L(e,0,0,98,98,V(e,[a,o,"#ffda94","#888ba2",o,"#ffdbab",a])),L(e,0,0,89,89,V(e,[t,n,"#595f75",o])),L(e,0,0,79,79,V(e,[f,i,"#e5d5c8","#8088a9",i,"#687297"],-60,-40,63,34));let u="M-60 0Q-21 -62 24 -19L34 -9Q46 -24 63 -29Q55 -2 63 29Q44 25 34 11L21 22Q-21 60 -60 0Z";e.save(),e.translate(0,5),R(e,u,"#634925",n,8),e.restore(),R(e,u,V(e,["#fffff7","#ffe7a3","#fff9e6","#ffcc79"],-7,-30,15,32),t,5),R(e,"M-7 -29Q10 1 -8 30",null,"#9f733d",5),L(e,-31,-6,6.8,6.8,t),R(e,"M-32 -21Q-17 -29 -10 -25",null,o,4)}function Gn(e,[t,n,a,r,o]){for(let i of[-1,1])e.save(),e.scale(i,1),R(e,"M13 3C21 -41 61 -56 58 -21C57 -2 40 6 17 10Z",o,t,4),R(e,"M23 3C45 -1 49 -17 51 -25C40 -17 29 -13 23 3Z","#a2dcff"),R(e,"M18 6C48 -4 61 17 45 25Q33 31 18 14Z",o,t,4),R(e,"M5 -23Q9 -40 24 -47",null,t,4.5),L(e,25,-49,5,5,t),e.restore();R(e,"M-8 41L0 57L8 41Z",t),L(e,0,13,27,34,r,t,5),R(e,"M-27 6Q0 16 27 6L27 20Q0 31 -27 20ZM-22 31Q0 40 22 31L12 44H-12Z",t),L(e,0,-11,29,25,V(e,[o,r,a],0,-34,0,10),t,5),L(e,-12,-12,3.5,5,t),L(e,12,-12,3.5,5,t),R(e,"M-5 -6Q0 0 5 -6",null,t,3),Ce(e,-40,-43,10,o)}function Xn(e,[t,n,a,r,o]){for(let i=0;i<5;i++)e.rotate(Ne/5),R(e,"M0 9C-18 -3 -40 -44 -13 -58L0 -47L13 -58C40 -44 18 -3 0 9Z",V(e,[o,"#fff3eb","#ffb0c7"],0,-55,0,3),t,3.5),R(e,"M0 0Q-12 -8 -10 -30Q-1 -22 0 -10Q0 -22 10 -30Q9 -9 0 0Z",a),L(e,0,-26,3.7,3.7,n),R(e,"M0 -7V-24",null,n,2);L(e,0,0,13,13,"#ffb330",t,3),L(e,-3,-4,4.6,4.6,o),Ce(e,43,-37,11,o)}function zn(e,[t,n,a,r,o]){e.rotate(-.49),L(e,0,0,42,42,V(e,[o,r,"#65aeff","#ac75ff",n],0,-42,0,40),t,4),R(e,"M-40 -11Q2 -1 39 -11Q38 -24 25 -30Q7 -20 -34 -22Z","#f1f9ff66"),R(e,"M-35 16Q14 31 35 17Q0 51 -35 16Z","#6851c3"),R(e,"M-41 -10C-91 -3 -68 17 0 17C70 17 91 -5 41 -10L42 -4C77 -1 40 6 0 6C-42 6 -75 0 -42 -4Z",V(e,[r,o,"#ffc864",o],-52,2,44,6),t,3.5),Ce(e,-5,-20,11,o),Ce(e,49,-29,12,"#ffed93"),Ce(e,-42,31,9,r),L(e,-34,-43,3.4,3.4,o)}function Kn(e){L(e,0,0,83,83,V(e,["#8c3500","#ae4700","#df6f00","#ff8d00","#d55b00"]),"#fff55b",4),L(e,0,0,78,78,null,"#963300",4);let t="M-67 -31L-44 -51H-17V39H-45V-21L-60 -12ZM31 -54C78 -54 78 43 31 43C-18 43 -18 -54 31 -54ZM31 -30C16 -30 16 19 31 19C46 19 46 -30 31 -30Z";e.save(),e.translate(2,11),R(e,t,"#4e1d00","#4c1a00",12),e.restore(),R(e,t,null,"#652200",8),R(e,t,V(e,["#fffddb","#ffe76a","#ffca1e"],0,-54,0,46))}var ea={silver:Jn,honey:Gn,rose:Xn,cosmos:zn,egg:Gt,poop:Xt,jade:zt,prism:Kt,ten:Kn};function ht(e){if(Object.hasOwn(J,e)||(e="silver"),ct.has(e))return ct.get(e);let t=document.createElement("canvas");t.width=t.height=320;let n=t.getContext("2d");n.translate(160,160),n.scale(1.6,1.6),n.lineCap="round",n.lineJoin="round";let[a,r,o,i,f,u,S]=J[e];if(L(n,0,0,100,100,a),e!=="silver"&&(L(n,0,0,97,97,V(n,[i,f,o,r,i,f,o])),L(n,0,0,91,91,null,f,2),L(n,0,0,86,86,V(n,[r,a,o,i]))),e!=="silver"&&e!=="ten"){L(n,0,0,81,81,V(n,[S,u,S]),a,2);for(let b=0;b<32;b++)n.save(),n.rotate(b*Ne/32),b%4===0?R(n,"M0 -66L5 -72L0 -78L-5 -72Z",i,a,1):L(n,0,-72,1.9,2.1,f),n.restore()}return n.save(),ea[e](n,J[e]),n.restore(),n.beginPath(),n.arc(0,0,94,3.56,4.35),n.strokeStyle=f,n.lineWidth=4,n.stroke(),ct.set(e,t),t}function fn(e,t="silver"){let n=e.getContext("2d"),a=e.width;n.clearRect(0,0,a,e.height),n.save(),n.scale(a/212,e.height/212),L(n,106,113,98,98,J[t]?.[0]??J.silver[0]),n.drawImage(ht(t),6,2,200,200),n.restore()}function za(e,t,n,a,r,o){Object.hasOwn(J,t)||(t="silver");let[,i,f,u,S]=J[t],b=r/2,d=Math.cos(o),$=Math.sin(o),h=b*Math.abs(d),Z=b*ce/(2*re)*$*Math.sign(d||1),Q=Math.abs(Z);if(e.save(),e.translate(n,a),Q>.1){e.beginPath(),e.ellipse(Q,0,h,b,0,-Math.PI/2,Math.PI/2),e.ellipse(-Q,0,h,b,0,Math.PI/2,Math.PI*1.5),e.closePath(),e.fillStyle=V(e,[f,S,u,f,i,u,f],0,-b,0,b),e.fill(),e.save(),e.clip(),e.fillStyle=i,e.globalAlpha=.6;for(let p=0;p<20;p++){let P=((p+.5)/20-.5)*Math.PI;e.fillRect(-Math.sign(Z)*h*Math.cos(P)-Q,b*Math.sin(P),2*Q,1.8*Math.cos(P))}e.restore()}h>.1&&e.drawImage(ht(t),Z-h,-b,h*2,r),e.restore()}function dt(e="silver",t=256){Object.hasOwn(J,e)||(e="silver");let n=document.createElement("canvas");n.width=n.height=t;let a=n.getContext("2d",{willReadFrequently:!0}),[r,o,i,f]=J[e];a.fillStyle=r,a.fillRect(0,0,t,t),a.translate(0,t),a.scale(1,-1),a.drawImage(ht(e),0,0,t,t*.8),a.beginPath(),a.ellipse(t*.5,t*.4,t*.491,t*.393,0,0,Ne),a.strokeStyle=r,a.lineWidth=t*(e==="silver"||e==="ten"?.018:.047),a.stroke();let u=t/64;for(let h=0;h<64;h++)a.fillStyle=o,a.fillRect(h*u,t*.815,u,t*.16),a.fillStyle=i,a.fillRect(h*u,t*.815,u*.7,t*.16),a.fillStyle=f,a.fillRect(h*u,t*.815,u*.23,t*.16);a.fillStyle=f,a.fillRect(0,t*.8,t,t*.02);let S=a.getImageData(0,0,t,t).data,b=new Uint8Array(S.buffer),d=new Uint8Array(b.length),$=new Float32Array(t*t);for(let h=0;h<$.length;h++)$[h]=(b[h*4]+b[h*4+1]*2+b[h*4+2])/600;for(let h=0;h<$.length;h++){let Z=.45*(($[h-1]??0)-($[h+1]??0)),Q=.38*(($[h-t]??0)-($[h+t]??0)),p=127/Math.sqrt(1+Z*Z+Q*Q);d[h*4]=128+Z*p,d[h*4+1]=128+Q*p,d[h*4+2]=128+p,d[h*4+3]=255}return{normals:d,pixels:b}}function Ka(e){let t=dt("silver",e),n=dt("ten",e);function a(r,o){let i=new Uint8Array(r.length+o.length);return i.set(r),i.set(o,r.length),i}return{pixels:a(t.pixels,n.pixels),normals:a(t.normals,n.normals)}}function ta(e,t){let n=e.userData.coinId,a=n==="silver"?.68:["cosmos","prism","poop","jade"].includes(n)?1.25:.88;e.userData.brightness=t,e.emissiveIntensity=.095+a*t/100}function ei(e,t){if(!e?.normalMap||e.userData.coinId===t)return;let{pixels:n,normals:a}=dt(t,e.map.image.width);e.map.image.data.set(n),e.normalMap.image.data.set(a),e.normalMap.needsUpdate=e.map.needsUpdate=!0,e.userData.coinId=t,ta(e,e.userData.brightness??70)}function ti(e,t=!1,n){let a={value:0},r={value:0},o={value:1},i={value:E.extendedFront};e.onBeforeCompile=f=>{f.uniforms.coinTime=a,f.uniforms.coinEffect=r,f.uniforms.coinSilver=o,f.uniforms.coinSlideFront=i;let u=`varying float vTrayLight;
varying float vCoinRow;
varying float vBayLight;
`;f.vertexShader=u+`attribute float coinRow;
uniform float coinSlideFront;
`+f.vertexShader.replace("#include <begin_vertex>",`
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
        vTrayLight = smoothstep(${ge-2*re}, ${ge}, centerY)
          * (1.0 - smoothstep(${ze-re}, ${ze}, centerY));
        // Sample across the die, following the flared guides on the deck.
        vec3 point = (instanceMatrix * vec4(position,1.)).xyz;
        float along = clamp((point.z - ${E.extendedFront}) / ${pe-E.extendedFront}, 0., 1.);
        float wall = mix(${$e(E.extendedFront)}, ${$e(pe)}, along);
        float recess = .22 * smoothstep(wall-.18, wall, abs(point.x));
        // Shade just the portion of the die passing under the runner.
        // Keeping this per vertex avoids a sudden pop when a stack tips.
        recess += .47 * smoothstep(wall-.01, wall+.035, abs(point.x));
        float shelf = 1. - smoothstep(${E.backboardZ}, ${E.backboardZ+.21}, point.z);
        shelf *= 1. - smoothstep(${E.top+ce}, ${E.top+5*ce}, centerY);
        float low = 1. - smoothstep(${xe+ce}, ${xe+6*ce}, centerY);
        float slide = low * (1. - smoothstep(0., .18, point.z - coinSlideFront));
        float chute = smoothstep(${pe-.03}, ${pe+.04}, point.z) *
          (1. - smoothstep(${xe-.1}, ${xe+.02}, centerY));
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
    `),f.fragmentShader=u+`uniform float coinTime;
uniform float coinEffect;
uniform float coinSilver;
`+f.fragmentShader.replace("#include <map_fragment>","vec4 dieSample=texture2D(map,vMapUv,-0.32); diffuseColor*=dieSample;").replace("#include <emissivemap_fragment>","totalEmissiveRadiance*=dieSample.rgb;").replace("#include <opaque_fragment>",na)},e.customProgramCacheKey=()=>"office-coin-tray-v7",e.onBeforeRender=()=>{n&&(i.value=E.extendedFront+n.position.z);let f=e.userData.coinId;o.value=f==="silver"?1:0,!t&&(r.value=f==="jade"?1:f==="prism"?2:0,r.value&&(a.value=performance.now()%6e4*.001))}}var na=`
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
`;var aa=e=>Number(e?.code)===307044,ia=e=>e?.type==="unsupported",oa=(e,t)=>Object.assign(new Error(t),{type:e}),ra=()=>oa("unsupported","\u8BF7\u5728\u652F\u6301\u6392\u884C\u699C\u7684 B \u7AD9 Toy \u9875\u9762\u67E5\u770B\u3002");function pt(e){return aa(e)?"\u8BBF\u95EE\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002":ia(e)?ra().message:e?.type==="cooldown"||e?.type==="invalid"?e.message:/cancel|denied|reject/.test(e?.type)?"\u5DF2\u53D6\u6D88\u63D0\u4EA4\u3002":/login|logged_in|auth/.test(e?.type)?"\u8BF7\u5148\u767B\u5F55 B \u7AD9\u3002":"\u6682\u65F6\u65E0\u6CD5\u8FDE\u63A5 B \u7AD9\u6392\u884C\u699C\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002"}var Fe=new Map;function fa(e){if(Fe.has(e))return Fe.get(e);try{return JSON.parse(localStorage.getItem(e))}catch{return null}}function sa(e,t){try{localStorage.setItem(e,JSON.stringify(t)),Fe.delete(e)}catch{Fe.set(e,t)}}var la=e=>(1<<e.length)-1;function sn(e,t,n,a){let r=e.findIndex(o=>o.id===t);return r>=0&&n&1<<r?r:a}function ca(e){return{skin:_[e.skin].id,coin:W[e.coin].id}}var ln="moyu-instant-outfit-v1";function cn(e){let t=fa(ln);if(!t)return e;let n=(o,i)=>Number.isInteger(o)&&o>0&&o<=la(i)&&o&1?o:1,a=n(t.machines,_)|Ht,r=n(t.coins,W);return{...e,machines:a,coins:r,skin:sn(_,t.skin,a,At),coin:sn(W,t.coin,r,0)}}function dn(e){sa(ln,{...ca(e),machines:e.machines,coins:e.coins})}var _e=["\u4EFB\u52A1","\u56FE\u9274","\u6210\u5C31","\u76AE\u80A4","\u91D1\u5E01\u699C"],A=e=>e.toLocaleString("zh-CN"),ut=[[`\u6BCF\u5929\u5317\u4EAC\u65F6\u95F4 0 \u70B9\u5237\u65B0\u3002\u6BCF\u9879\u4EFB\u52A1\u5956\u52B1 ${A(nt)} \u91D1\u5E01\uFF0C\u8FBE\u6807\u540E\u8BB0\u5F97\u5F53\u5929\u9886\u53D6\u3002`,"\u6295\u5E01\u7B49\u64CD\u4F5C\u540E\u7684 60 \u79D2\u5185\u8BA1\u65F6\uFF0C\u4E5D\u5BAB\u683C\u8F6C\u52A8\u548C\u843D\u5E01\u671F\u95F4\u4E5F\u7B97\u3002\u5207\u5230\u540E\u53F0\u6682\u505C\u8BA1\u65F6\u3002"],["\u6A2A\u6392\u6216\u659C\u7EBF\u8FDE\u6210\u4E09\u4E2A\u76F8\u540C\u56FE\u6848\u5C31\u7B97\u3002\u6BCF\u76D8\u6BCF\u79CD\u56FE\u6848\u6700\u591A\u8BB0 1 \u6B21\uFF0C\u4EAE\u706F\u51FA\u53E3\u4E0D\u7B97\u8FDE\u7EBF\u3002",`\u6BCF\u79CD\u56FE\u6848\u7D2F\u8BA1\u8FDE\u7EBF ${Ae} \u6B21\u540E\u70B9\u4EAE\u3002\u70B9\u300C\u9886\u53D6\u300D\u6536\u4E0B\u91D1\u5E01\uFF0C\u6BCF\u79CD\u9650\u9886\u4E00\u6B21\u3002`],[`\u6BCF\u9879\u6210\u5C31\u8FBE\u6210\u540E\u53EF\u9886 ${A(at)} \u91D1\u5E01\uFF0C\u9650\u9886\u4E00\u6B21\u3002`,"\u5F53\u5929\u4EFB\u52A1\u5168\u90E8\u8FBE\u6807\u5C31\u7B97\u5168\u52E4\u3002\u5929\u6570\u53EF\u4EE5\u6162\u6162\u6512\uFF0C\u4E0D\u7528\u8FDE\u7740\u4E0A\u73ED\u3002",`JP1\u3001JP2\u3001JP3 \u5404\u4E2D ${fe} \u6B21\u624D\u7B97\u96C6\u9F50\u3002\u56FE\u9274\u4E2D\u6BCF\u79CD\u56FE\u6848\u6BCF\u8FDE\u7EBF ${Ae/fe} \u6B21\u79EF 1 \u683C\uFF0C\u6BCF\u79CD\u6700\u591A ${fe} \u683C\u3002`],["\u7528\u6E38\u620F\u91D1\u5E01\u8D2D\u4E70\u76AE\u80A4\uFF0C\u666E\u901A\u6B3E 999 \u679A\uFF0C\u7279\u6548\u6B3E 9,999 \u679A\u3002\u673A\u53F0\u548C\u91D1\u5E01\u5206\u5F00\u6362\u88C5\u3002","\u4E70\u8FC7\u7684\u968F\u65F6\u514D\u8D39\u6362\u3002\u5373\u73A9\u6A21\u5F0F\u7684\u76AE\u80A4\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u6B63\u5F0F\u6E38\u620F\u7684\u76AE\u80A4\u968F\u8D26\u53F7\u4FDD\u5B58\u3002"],["\u5F53\u524D\u91D1\u5E01\u662F\u673A\u5668\u548C\u94B1\u5305\u7684\u5408\u8BA1\uFF0C\u53F0\u9762\u4E0A\u548C\u5F85\u843D\u7684\u91D1\u5E01\u4E0D\u8BA1\u3002\u6295\u5E01\u4F1A\u6263\u5206\uFF0C\u6536\u96C6\u4F1A\u52A0\u5206\uFF0C\u63D0\u5E01\u4E0D\u6539\u53D8\u6392\u540D\u3002","\u5F00\u542F\u540C\u6B65\u540E\u5C55\u793A\u4F60\u7684\u6E38\u620F\u8EAB\u4EFD\u548C\u5F53\u524D\u91D1\u5E01\u6570\u3002\u9690\u8EAB\u65F6\u4F7F\u7528\u968F\u673A\u5934\u50CF\u548C\u5316\u540D\uFF0C\u65E0\u9700\u6388\u6743 B \u7AD9\u8D44\u6599\u3002","\u672C\u673A\u4F1A\u8BB0\u4F4F\u540C\u6B65\u8BBE\u7F6E\u3002\u5173\u95ED\u540C\u6B65\u6210\u529F\u540E\uFF0C\u4F60\u7684\u8BB0\u5F55\u4F1A\u4ECE\u699C\u5355\u79FB\u9664\u3002\u5373\u73A9\u6A21\u5F0F\u53EA\u80FD\u770B\u699C\u3002"]],un=['<rect x="5" y="4.5" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1" fill="var(--tab)"/><path d="m8 14 3 3 5-6"/>','<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v14M6 9l2 .3M6 13l2 .3"/>','<path d="m7 14-2 8 7-3 7 3-2-8"/><circle cx="12" cy="9" r="7" fill="var(--tab)"/><path d="M12 6v6m-3-3h6"/>','<path d="m8 3-6 4 3 5 2-1v10h10V11l2 1 3-5-6-4q-4 6-8 0Z"/>','<path d="M7 3h10v5q0 6-5 6T7 8zM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v6m-5 1h10"/>'],da=`<svg aria-hidden="true" viewBox="0 0 40 40" stroke="#16204a" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
  <rect x="7" y="5" width="27" height="32" rx="5" fill="#fff4d5"/>
  <rect x="7" y="3" width="27" height="30" rx="5" fill="#ffcb51"/>
  <path fill="#fff9db" d="M17 3h11v11l-5.5-3-5.5 3z"/>
  <path d="m16 23 4 3 7-8M4 11h7M4 18h7M4 25h7" fill="none" stroke-width="2.8"/>
</svg>`,ha=`<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
  <path d="M6 9V6a4 4 0 0 1 8 0v3"/><rect x="4" y="9" width="12" height="9" rx="2" fill="currentColor"/>
</svg>`,mt=`<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
  <path d="m4 10 4 4 8-8"/>
</svg>`,ue=`<svg class="oh-token" aria-hidden="true" viewBox="0 0 24 24" fill="#ffc349" stroke="#a7611a" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10.5" stroke-width="1.5"/><circle cx="12" cy="12" r="8" fill="#ed922c" stroke="#fff3a3" stroke-width="1.3"/>
  <path d="M12 5.6 14 10l4.7.5-3.6 3.4.9 4.6-4-2.3-4 2.3.9-4.6-3.6-3.4L10 10Z" fill="#ffed8b"/>
</svg>`,mn=e=>Math.floor(e/60)+":"+String(e%60).padStart(2,"0"),bn=e=>`<canvas width="128" height="128" aria-hidden="true" data-art="${e}"></canvas>`,bt=(e,t)=>`<div class="oh-heading"><h3>${e}</h3><span>${t}</span></div>`,pa=(e,t=A)=>`<div class="oh-progress"><i><span style="width:${100*Math.min(1,e.count/e.goal)}%"></span></i>
  <small>${t(Math.min(e.count,e.goal))} / ${t(e.goal)}</small></div>`,ua=[1,3,0,2,4],Se=e=>!e.claimed&&e.count>=e.goal;function gn(e,t,n){let a=A(n?nt:at),r=Se(e);return`<article ${n?"data-task":"data-award"}="${t}" class="oh-row ${n?"oh-daily":"oh-award"} ${e.claimed?"oh-earned":r?"oh-payable":""}">
    <div class="oh-art">${bn(e.icon)}</div>
    <div><h4>${e.title}</h4><p>${e.label}</p>${pa(e,n&&t===2?mn:A)}</div>
    ${e.claimed?`<strong class="oh-claimed">${mt}\u5DF2\u9886\u53D6</strong>`:r?`<button type="button" ${n?"data-claim":"data-achievement"}="${t}" aria-label="\u9886\u53D6${e.title} ${a} \u91D1\u5E01">\u9886\u53D6<span>${ue}+${a}</span></button>`:`<span class="oh-bounty" aria-label="\u5956\u52B1 ${a} \u91D1\u5E01">${ue}+${a}</span>`}
  </article>`}function ma(e){let t=He(e);return bt("\u6BCF\u65E5\u4EFB\u52A1","\u5317\u4EAC\u65F6\u95F4 0 \u70B9\u5237\u65B0")+ua.map(n=>gn(t[n],n,!0)).join("")}function ba(e){let t=ke.filter((a,r)=>e.items&1<<r).length,n=ke.filter((a,r)=>e.items&~e.albumClaimed&1<<r).length;return bt("\u8FDE\u7EBF\u56FE\u9274",(n?n+" \u9879\u53EF\u9886\u53D6 \xB7 ":"")+t+" / "+ke.length+" \u5DF2\u70B9\u4EAE")+`<div class="oh-gallery">${ke.map((a,r)=>{let o=!!(e.items&1<<r),i=!!(e.albumClaimed&1<<r),f=A(It(r));return`<div class="${o?"oh-collected "+(i?"oh-earned":"oh-payable"):""}">${bn(a)}
        <h4>${Ie[r]}</h4>
        <small aria-label="${o?"\u5DF2\u70B9\u4EAE":"\u5F85\u70B9\u4EAE"}">${o?mt:ha}</small>
        <div class="oh-prize" aria-label="\u5956\u52B1 ${f} \u91D1\u5E01">${ue}+${f}</div>
        ${i?'<strong class="oh-claimed">\u5DF2\u9886\u53D6</strong>':o?`<button type="button" data-album="${r}" aria-label="\u9886\u53D6${Ie[r]}\u56FE\u9274 ${f} \u91D1\u5E01">\u9886\u53D6</button>`:`<span class="oh-count">${e.lines[r]} / ${Ae}</span>`}
      </div>`}).join("")}</div>`}function ga(e){let t=e.filter(Se).length;return t?t+" \u9879\u53EF\u9886\u53D6":e.filter(n=>n.done).length+" / "+e.length+" \u5DF2\u8FBE\u6210"}function va(e){let t=Me(e);return bt("\u5DE5\u4F4D\u8363\u8A89\u5899",ga(t))+t.map((n,a)=>gn(n,a,!1)).join("")}var ka={cream:"\u7784\u4E00\u773C\u5C0F\u949F\uFF0C\u559D\u53E3\u5496\u5561\u518D\u5F00\u5DE5\u3002",classic:"\u4E0A\u73ED\u6F5C\u6C34\uFF0C\u5E26\u85AA\u6478\u9C7C\u3002",mint:"\u62E7\u5F00\u74F6\u76D6\uFF0C\u5468\u4E00\u6F0F\u4E86\u70B9\u6C14\u3002",sakura:"\u628A\u6625\u5047\u642C\u4E0A\u5DE5\u4F4D\u3002",midnight:"\u8001\u677F\u7184\u706F\uFF0C\u6211\u70B9\u91D1\u3002",duck:"\u4ECA\u5929\u7684\u5DE5\u4F5C\uFF0C\u6CE1\u6C64\u5566\u3002",melon:"\u8001\u677F\u753B\u997C\uFF0C\u6211\u5207\u897F\u74DC\u3002",aurora:"\u4E0B\u4E00\u7AD9\uFF0C\u53BB\u770B\u6781\u5149\u3002",neon:"\u5DE5\u4F4D\u6536\u644A\uFF0C\u591C\u5E02\u5F00\u5F20\u3002",silver:"\u6478\u5230\u4E00\u6761\u5C0F\u91D1\u9C7C\u3002",honey:"\u5C0F\u871C\u8702\u5FD9\u7740\u66FF\u4F60\u6253\u5361\u3002",rose:"\u4E00\u679A\u91D1\u5E01\u5F00\u4E86\u82B1\u3002",cosmos:"\u7FFB\u4E2A\u9762\uFF0C\u6362\u4E2A\u661F\u7403\u4E0A\u73ED\u3002",egg:"\u65E9\u9910\u591A\u52A0\u4E00\u4E2A\u86CB\uFF0C\u8001\u677F\u4E70\u5355\u3002",poop:"\u4ECA\u5929\u4E5F\u8981\u987A\u987A\u5229\u5229\u3002",jade:"\u6478\u4E86\u8FD9\u4E48\u4E45\uFF0C\u7EC8\u4E8E\u6478\u5230\u9526\u9CA4\u3002",prism:"\u5DE5\u4F4D\u706F\u4E00\u5F00\uFF0C\u94BB\u77F3\u5C31\u8E66\u8FEA\u3002"};function hn(e,t){let n=e==="machine",a=(n?_:W)[t];return`<div class="oh-preview" data-tone="${t}" data-look="${a.id}">
    ${a.fx?'<i aria-hidden="true" class="oh-aura"></i>':""}
    ${n?Ee(a.id):`<canvas width="196" height="196" aria-hidden="true" data-coin="${a.id}"></canvas>`}
    ${a.fx?'<span class="oh-fx">\u7279\u6548</span>':""}
  </div>`}var vn=(e,t)=>t>=e?"\u8D2D\u4E70\u540E\u5269 "+A(t-e)+" \u679A":"\u8FD8\u5DEE "+A(e-t)+" \u679A",kn=e=>e?"\u786E\u8BA4\u8D2D\u4E70\u5E76\u7ACB\u5373\u6362\u88C5\uFF1F":"\u6512\u591F\u91D1\u5E01\u518D\u6765\u6362\u88C5\u5427\u3002";function Ma(e,t,n,a){let r=t==="machine",o=r?_:W,i=r?e.machines:e.coins,f=r?e.skin:e.coin,u=o[n];if(u){let b=a>=u.price;return`<div class="oh-purchase">
      ${hn(t,n)}
      <h3>${u.title}</h3>
      <p>${ka[u.id]}</p>
      <div class="oh-cost">
        <strong>${ue}${A(u.price)} \u679A</strong>
        <span data-after-buy>${vn(u.price,a)}</span>
      </div>
      <p data-buy-help>${kn(b)}</p>
      <div><button type="button" data-back>\u518D\u901B\u901B</button>
        <button type="button" data-buy ${b?"":"disabled"}>${b?"\u786E\u8BA4\u8D2D\u4E70":"\u91D1\u5E01\u4E0D\u8DB3"}</button></div>
    </div>`}let S=r?Bt:[...o.keys()].sort((b,d)=>o[b].price-o[d].price);return`<div class="oh-skins" data-list="${t}">${S.map(b=>{let d=o[b],$=b===f,h=!!(i&1<<b);return`<button type="button" data-skin="${b}" aria-pressed="${$}" ${d.fx?'class="oh-deluxe"':""} ${$?"disabled":""}>
      ${hn(t,b)}<b>${d.title}</b><small>${$?mt+"\u7A7F\u6234\u4E2D":h?"\u7ACB\u5373\u6362\u88C5":ue+A(d.price)}</small>
    </button>`}).join("")}</div>`}var Mn=`<svg aria-hidden="true" viewBox="0 0 32 32" stroke="#16274a" stroke-width="2" stroke-linejoin="round">
  <path fill="#83d9ef" d="M13 2h6l1 4 3 1 3.5-1.5 3 5-3 3v5l3 3-3 5L23 25l-3 1-1 4h-6l-1-4-3-1-3.5 1.5-3-5 3-3v-5l-3-3 3-5L9 7l3-1Z"/>
  <circle cx="16" cy="16" r="6" fill="#fff8d8"/><path d="M10 12q4-6 11-2" fill="none" stroke="white"/>
</svg>`,pn=[["machine","\u673A\u5668\u76AE\u80A4",un[3]],["coin","\u91D1\u5E01\u76AE\u80A4",'<circle cx="12" cy="12" r="10"/><path d="m12 6 2 4 4 .5-3 3 .7 4.5-3.7-2-3.7 2 .7-4.5-3-3 4-.5Z"/>'],["settings","\u8BBE\u7F6E",'<path d="M2 7h4m6 0h10M2 17h10m6 0h4"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>']];function wa(e,t){let n=document.querySelector(".controls"),a=document.createElement("button");return a.type="button",a.id="mix-toggle",a.className="office-button",a.setAttribute("aria-label","\u76AE\u80A4\u4E0E\u8BBE\u7F6E"),a.setAttribute("aria-controls","office-hub"),a.setAttribute("aria-haspopup","dialog"),a.innerHTML=Mn,a.onclick=()=>e(3),n.classList.add("has-office"),n.classList.toggle("paired-keys",t),n.insertBefore(a,n.querySelector(".wallet-panel")),a}function wi({images:e,solo:t,signal:n,audio:a,mixer:r,qA:o,GA:i,S:f=()=>0,X:u=f,getProfit:S,UA:b=()=>{},lobby:d}){d&&t?.accessGranted===!1&&(t=null);let $=!d&&t?Jt({solo:t,getProfit:S,signal:n,audio:a}):null,h=d?null:wa(Ct,!!$),Z=s=>d?s.replaceAll("\u91D1\u5E01","\u6478\u9C7C\u5E01"):s,Q=t?d?"\u624B\u518C\u968F\u6E38\u620F\u8FDB\u5EA6\u4FDD\u5B58":"\u5DF2\u62E5\u6709\u7684\u76AE\u80A4\u53EF\u968F\u65F6\u514D\u8D39\u6362\u88C5":d?"\u8FDB\u5165\u6E38\u620F\u540E\u53EF\u79EF\u7D2F\u8FDB\u5EA6\u5E76\u9886\u53D6\u5956\u52B1":"\u5373\u73A9\u6A21\u5F0F \xB7 \u76AE\u80A4\u4FDD\u5B58\u5728\u672C\u673A",p=document.createElement("dialog");p.id="office-hub",p.setAttribute("aria-labelledby","oh-title"),p.innerHTML=`<header>${d?da:Mn}<h2 id="oh-title">${d?"\u6478\u9C7C\u624B\u518C":"\u673A\u53F0\u8BBE\u7F6E"}</h2>
    <button type="button" data-help aria-haspopup="dialog" aria-label="\u67E5\u770B\u89C4\u5219">?</button>
    <div class="oh-balance" ${d&&!t?"hidden":""}>${ue}<span>${d?"\u6478\u9C7C\u5E01":"\u94B1\u5305"}</span><b></b></div>
    <button type="button" aria-label="\u5173\u95ED${d?"\u624B\u518C":"\u8BBE\u7F6E"}" data-close>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.4" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
    </button>
  </header>
  ${d?`<nav aria-label="\u624B\u518C\u680F\u76EE">${_e.map((s,g)=>g===3?"":`<button type="button" data-tab="${g}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${un[g]}</svg>${Z(s)}</button>`).join("")}</nav>`:`<nav aria-label="\u673A\u53F0\u8BBE\u7F6E">${pn.map(([s,g,v])=>`<button type="button" data-kind="${s}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${v}</svg>${g}</button>`).join("")}</nav>`}
  <section tabindex="0"></section>
  <footer role="status">${Q}</footer>`;let P=document.createElement("dialog");P.id="office-help",P.setAttribute("aria-labelledby","oh-help-title"),P.addEventListener("click",s=>{(s.target===P||s.target.closest("button"))&&P.close()}),d?p.className=P.className="oh-lobby":p.className="oh-cabinet";let M=p.querySelector("section"),te=[...p.querySelectorAll("nav button")],U=p.querySelector(".oh-balance"),Ze=U.querySelector("b"),ne=p.querySelector("[data-help]"),m=p.querySelector("footer"),x,q="machine",Y,gt=0;function se(){clearTimeout(x),m.textContent=q==="settings"?"\u504F\u597D\u8BBE\u7F6E\u81EA\u52A8\u4FDD\u5B58\u5728\u672C\u673A":Q,m.classList.remove("oh-feedback")}function We(s){p.open&&(clearTimeout(x),m.textContent=s,m.classList.add("oh-feedback"),x=setTimeout(se,2600))}let c=Be(t?.meta),w=0,O=!1,qe;!d&&t?.meta&&t.meta!==c&&t.setMeta(c);let Ue=null,De=Ue?.outfit;!d&&!t&&!Ue&&(c=cn(c));let G=!1,ae="",ie=!1,oe=!1,X=!1,vt=d&&!1,le=vt||d&&!t,H=jt({getIdentity:t?.rankIdentity,sdk:window.toy,getProfile:()=>t?.hallProfile,slot:le?void 0:t?.slot,S:u,MA:!!d,kA:()=>t?.revision,cA:()=>!!t?.conflicted,onChange:()=>{ae="",!O&&p.open&&w===4&&M.classList.contains("oh-board")&&(me(),Nt(M,{ranking:H,loading:ie,sending:oe,confirming:G,readOnly:!t,publicOnly:le}))}}),Je=()=>a?.play("ui");function kt(){let s=f();return Number.isSafeInteger(s)&&s>=0?s:0}function me(){if(U.hidden)return;let s=kt();Ze.textContent=A(s),U.title=Z("\u94B1\u5305\u91D1\u5E01 ")+Ze.textContent+" \u679A",U.classList.toggle("oh-long",s>=1e5);let g=w===4&&M.querySelector("[data-wallet]");g&&(g.textContent=A(u()));let v=M.querySelector("[data-buy]");if(w===3&&v&&Y!==void 0){let{price:l}=(q==="machine"?_:W)[Y],y=s>=l;M.querySelector("[data-after-buy]").textContent=vn(l,s),M.querySelector("[data-buy-help]").textContent=kn(y),v.textContent=y?"\u786E\u8BA4\u8D2D\u4E70":"\u91D1\u5E01\u4E0D\u8DB3",v.disabled=!y}return s}function wn(){return Vt({ranking:H,balance:le?void 0:u(),loading:ie,sending:oe,confirming:G,readOnly:!t,publicOnly:le})}function B(s=!1){if(O||!p.open)return;let g=s?0:M.scrollTop,v=s?0:M.querySelector(".oh-ranking")?.scrollTop??0,l=M.contains(document.activeElement)?document.activeElement:null,y=l?.matches("button")&&l.getAttributeNames().find(C=>C.startsWith("data-")),F=me();if(te.forEach(C=>C.setAttribute("aria-pressed",String(d?w===+C.dataset.tab:q===C.dataset.kind))),M.setAttribute("aria-label",d?Z(_e[w]):pn.find(([C])=>C===q)[1]),M.classList.toggle("oh-board",w===4),ne.hidden=q==="settings",m.hidden=w===4&&!le,ne.setAttribute("aria-label",Z(_e[w])+"\u89C4\u5219"),q==="settings"?M.replaceChildren(r):M.innerHTML=Z([ma,ba,va,Ma,wn][w](w===3&&De?De:c,q,Y,F)),X)for(let C of M.querySelectorAll("button"))C.disabled=!0;w===4&&!le?M.querySelector("[data-submit]").before(ne):ne.closest("header")||U.before(ne),w===4&&Ot(M,H,ae,v);for(let C of M.querySelectorAll("canvas[data-coin]"))fn(C,C.dataset.coin);for(let C of M.querySelectorAll("canvas[data-art]")){let z=e[C.dataset.art];z&&C.getContext("2d")?.drawImage(z,0,0,128,128)}y&&q!=="settings"&&(M.querySelector("["+y+'="'+l.getAttribute(y)+'"]:enabled')||M.querySelector("[data-cancel]")||M).focus({preventScroll:!0}),M.scrollTop=g}function Le(s=He(c),g=Me(c)){d&&(s&&te[0].classList.toggle("oh-ready",s.some(Se)),te[1].classList.toggle("oh-ready",!!(c.items&~c.albumClaimed)),g&&te[2].classList.toggle("oh-ready",g.some(Se)))}function Mt(s,g){for(let[v,l]of s.entries()){let y=M.querySelector("["+(g?"data-task":"data-award")+'="'+v+'"]');if(!y||l.claimed!==y.classList.contains("oh-earned")||Se(l)!==y.classList.contains("oh-payable")){B();return}let F=g&&v===2?mn:A,C=Math.min(l.count,l.goal),z=F(C)+" / "+F(l.goal),Qe=y.querySelector(".oh-progress small");Qe.textContent!==z&&(Qe.textContent=z,y.querySelector(".oh-progress span").style.width=100*C/l.goal+"%")}}function wt(){let s=De??c,g=_[s.skin].id;if(p.dataset.finish!==g){let v=Wt(g);for(let l of[p,P,$?.dialog,h.closest(".machine")])if(l){l.dataset.finish=g;for(let y of["ink","well","glass","band","edge","pearl","accent","signal","reel","seam"])l.style.setProperty("--lcd-"+y,v[y])}$&&$.setArtwork(g)}document.body.dataset.officeSkin=g,o?.(g,W[s.coin].id)}async function Ge(s,g){if(!d)return be(s,{index:g});if(X||!t)return;X=!0,se(),m.textContent="\u6B63\u5728\u9886\u53D6\u2026";for(let y of p.querySelectorAll("button"))y.disabled=!0;let v,l;try{v=await t.rA(s,g),l=v>0?"\u5DF2\u9886\u53D6 +"+A(v)+" \u6478\u9C7C\u5E01":"\u8FDB\u5EA6\u5DF2\u66F4\u65B0\uFF0C\u5F53\u524D\u5956\u52B1\u4E0D\u53EF\u9886\u53D6"}catch(y){l=y?.type==="save_conflict"?"\u5B58\u6863\u5DF2\u5728\u522B\u5904\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165":y?.code===307044?"\u9886\u53D6\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5":"\u9886\u53D6\u672A\u80FD\u786E\u8BA4\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"}finally{X=!1}if(!O){for(let y of p.querySelectorAll("button"))y.disabled=!1;c=Be(t.meta),Le(),B(),We(l),v!==void 0&&(H.changed(),d.yA())}}function be(s,g){if((s==="deposit"||s==="settle")&&$?.refresh(),O||d)return;p.open&&(s==="deposit"||s==="settle"||s==="balance")&&me(),s==="buy"&&(g={...g,balance:kt()});let v=Et(c,s,g);if(v===c)return;let l=c;c=v,t?.setMeta(c);let y=c.grants-l.grants,F=c.purchases-l.purchases,C="";if(y>0){let Zt=s==="claim"?"\u6BCF\u65E5\u4EFB\u52A1":s==="achievement"?"\u6210\u5C31\u300C"+Me(c)[g.index].title+"\u300D":Ie[g.index]+"\u56FE\u9274";i?.(y,Zt),C=Zt+" +"+A(y)+" \u91D1\u5E01"}F>0&&(Y=void 0,b(F)),c.days>l.days&&!C&&(C="\u4ECA\u65E5\u5168\u52E4\uFF0C\u51C6\u70B9\u4E0B\u73ED\uFF01");let z=c.skin!==l.skin||c.coin!==l.coin;z&&(!t&&!Ue&&dn(c),wt(),C=(F>0?"\u2212"+A(F)+" \u91D1\u5E01 \xB7 ":"")+"\u5DF2\u6362\u4E0A"+(c.skin!==l.skin?_[c.skin]:W[c.coin]).title),C&&We(C),p.open&&(y||F)&&me();let Qe=c.day!==l.day||c.claimed!==l.claimed||c.paid!==l.paid||c.dropped!==l.dropped||c.turns!==l.turns||c.seconds!==l.seconds||c.triples!==l.triples,xn=c.days!==l.days||c.achieved!==l.achieved||c.credited!==l.credited||c.spins!==l.spins||c.wins!==l.wins||c.boss!==l.boss||c.fruit!==l.fruit||c.stack!==l.stack||c.clear!==l.clear||c.jp!==l.jp||c.items!==l.items,St=c.items!==l.items||c.albumClaimed!==l.albumClaimed,Pe=Qe?He(c):null,Re=xn?Me(c):null;(Pe||Re||St)&&Le(Pe,Re),p.open&&(w===0&&Pe?Mt(Pe,!0):w===2&&Re?Mt(Re,!1):(w===1&&(St||c.lines!==l.lines)||w===3&&z)&&B())}function yt(){clearTimeout(qe);let s=(c.day+1)*864e5-8*36e5;qe=setTimeout(()=>{O||!p.open||(d?(c=Be(t?.meta),Le(),w===0&&B()):be("day"),yt())},Math.max(100,Math.min(864e5,s-Date.now()+50)))}async function xt(s=!1){if(!(ie||oe)){ie=!0,ae="",B();try{await H.read(s)}catch(g){ae=pt(g)}finally{ie=!1,w===4&&B()}}}async function yn(){if(!(oe||ie||!G)){G=!1,oe=!0,ae="",B();try{await H.enable()}catch(s){ae=pt(s)}finally{oe=!1,w===4&&B()}}}function $t(s){if(!(O||X)&&!(d?!te.some(g=>+g.dataset.tab===s):s!==3)){if(w!==s&&se(),w===4&&s!==4&&H.watch(!1),w=s,Y=void 0,G=!1,B(!0),w===1||w===2){let g=M.querySelector(".oh-payable");g&&g.getBoundingClientRect().bottom>M.getBoundingClientRect().bottom&&g.scrollIntoView({block:"center"})}w===4&&(H.watch(!0),xt())}}function Ct(s=0){O||X||(p.isConnected||document.body.append(p,P),p.open||p.showModal(),$t(s),yt(),Je())}p.addEventListener("cancel",s=>{X&&s.preventDefault()}),p.addEventListener("close",()=>{p.open||(!O&&w===4&&H.watch(!1),se(),M.replaceChildren(),clearTimeout(qe),G=!1,O||(Je(),d?.onClose()))}),p.addEventListener("click",s=>{if(O||X)return;if(s.target===p){let l=p.getBoundingClientRect();(s.clientX<l.left||s.clientX>l.right||s.clientY<l.top||s.clientY>l.bottom)&&p.close();return}let g=s.target.closest("button:enabled");if(!g)return;let v=g.dataset;if("close"in v)return p.close();if(Je(),"help"in v){let l=w===4&&vt?[ut[4][0],"\u672C\u5730\u9884\u89C8\u4E0D\u8FDE\u63A5\u5B9E\u65F6\u699C\uFF0C\u8FDB\u5165 B \u7AD9\u6E38\u620F\u540E\u5373\u53EF\u67E5\u770B\u516C\u5F00\u6392\u540D\u3002"]:w===2?[...ut[w],"\u5F53\u524D\u8FDB\u5EA6\u3000JP1 "+c.jp1+" / "+fe+"\u3000JP2 "+c.jp2+" / "+fe+"\u3000JP3 "+c.jp3+" / "+fe]:ut[w];P.innerHTML=Z(`<div><h3 id="oh-help-title">${_e[w]}\u89C4\u5219</h3>
        ${l.map(y=>"<p>"+y+"</p>").join("")}<button type="button">\u77E5\u9053\u4E86</button></div>`),P.showModal()}else if("tab"in v)$t(+v.tab);else if("claim"in v)Ge("claim",+v.claim);else if("album"in v)Ge("album",+v.album);else if("achievement"in v)Ge("achievement",+v.achievement);else if("kind"in v)q=v.kind,se(),Y=void 0,B(!0);else if("skin"in v){let l=+v.skin;(q==="machine"?c.machines:c.coins)&1<<l?be("skin",{kind:q,index:l}):(gt=M.scrollTop,Y=l,B(!0),M.querySelector("[data-back]").focus({preventScroll:!0}))}else if("back"in v||"buy"in v){let l=Y;if("buy"in v){if(be("buy",{kind:q,index:l}),Y!==void 0){me(),We("\u672A\u8D2D\u4E70\uFF0C\u91D1\u5E01\u672A\u6263\u9664\u3002");return}}else Y=void 0,B(!0);M.scrollTop=gt,M.querySelector('[data-skin="'+l+'"]:enabled')?.focus({preventScroll:!0})}else"refresh"in v?xt(!0):"submit"in v?(ae="",H.enabled?H.disable():!oe&&!ie&&H.canSubmit&&(G=!0,B(),M.querySelector("[data-cancel]").focus({preventScroll:!0}))):"cancel"in v?(G=!1,B(),M.querySelector("[data-submit]").focus({preventScroll:!0})):"confirm"in v&&yn()});function Xe(){O||(O=!0,H.dispose(),se(),clearTimeout(qe),P.close(),P.remove(),p.close(),p.remove(),h&&(h.parentElement?.classList.remove("has-office","paired-keys"),h.remove(),$?.button.remove()),d||delete document.body.dataset.officeSkin,n?.removeEventListener("abort",Xe))}return Le(),d||wt(),n?.addEventListener("abort",Xe,{once:!0}),{event:be,dispose:Xe,ranking:H,open:Ct,get litHits(){return c.litHits},get grants(){return c.grants},get purchases(){return c.purchases}}}export{Wt as a,ya as b,xa as c,En as d,ja as e,we as f,ot as g,lt as h,en as i,jn as j,Oe as k,tn as l,Va as m,he as n,nn as o,xe as p,Ya as q,pe as r,_n as s,Wn as t,Oa as u,Un as v,st as w,Na as x,$e as y,Fa as z,_a as A,Dn as B,Wa as C,fn as D,za as E,Ka as F,ta as G,ei as H,ti as I,wi as J};
