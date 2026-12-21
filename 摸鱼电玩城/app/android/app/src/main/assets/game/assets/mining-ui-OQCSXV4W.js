import{a as A,b as I,c as O,d as w,e as z,f as D,l as LP}from"./chunk-4BFQHIO3.js";import"./chunk-LOBM4JHN.js";var g=t=>t.toLocaleString("zh-CN"),C=t=>String(t+1).padStart(2,"0"),L=(t,e=48)=>`<svg class="mine-${t}" aria-hidden="true" viewBox="0 0 ${e} ${e}"><use href="#pit-${t}"/></svg>`,W={coin:["#fffab2","#ffda3b","#ff9025"],gold:["#fff693","#ffbb1b","#ed560d"],steel:["#f5ffff","#a6c7fa","#5473aa"],slate:["#4d6997","#374a79","#202752"],stone:["#746098","#473771","#272051"],soil:["#91769f","#655683","#49406e"],open:["#63c5bf","#307e9a","#30557e"],active:["#ffe28c","#c48a5d","#815880"],crystal:["#efffff","#49effe","#7357ee"],amethyst:["#fff2ff","#d980ff","#7144dc"],visor:["#224874","#091738","#194674"]};function Y(){return`<svg aria-hidden="true" class="sprites"><defs>
    ${Object.entries(W).map(([t,[e,l,i]])=>`<linearGradient id="pit-${t}" x2=".15" y2="1"><stop stop-color="${e}"/><stop offset=".52" stop-color="${l}"/><stop offset="1" stop-color="${i}"/></linearGradient>`).join("")}
    <radialGradient id="pit-light"><stop stop-color="#ffef8c" stop-opacity=".55"/><stop offset="1" stop-color="#ffaf35" stop-opacity="0"/></radialGradient>
    <g id="pit-token" stroke="#ab4e16" stroke-width="1.6" stroke-linejoin="round">
      <circle cx="24" cy="25" r="21" fill="#e17a17"/><circle cx="24" cy="22" r="20" fill="url(#pit-coin)" stroke="#fff58d"/>
      <circle cx="24" cy="22" r="15.6" fill="#ef9222"/>
      <path d="m24 9 4 8 9 1-6.7 6.5 2 9-8.3-4.2-8.3 4.2 2-9L11 18l9-1Z" fill="#fff399"/>
    </g>
    <g id="pit-gem" stroke-linejoin="round" stroke="#161940" stroke-width="2">
      <path fill="url(#pit-crystal)" d="M6 16 17 4h15l10 12-4 16-14 13L9 33Z"/>
      <path fill="#c3ffff" stroke="none" d="M7 16 17 5l2 12 12-12 10 11-22 1 6 26Z"/>
      <path fill="#4974ff" stroke="none" d="m19 17 22-1-4 15-13 12 9-21Z"/>
      <path fill="none" stroke="#fff" stroke-width="1.6" d="M7 16l12 1L31 5M19 17l5 24"/>
    </g>
    <g id="pit-ore" stroke-linejoin="round" stroke="#141539" stroke-width="3">
      <path d="M4 1-4-53 9-76 24-61 17-13Z" fill="url(#pit-amethyst)"/>
      <path fill="#6841c9" d="M5-48 23-61l-7 46L4-3Z" stroke="none"/>
      <path fill="#fff" d="M-2-53 9-73 6-54Z" stroke="none"/>
      <path d="m-8 4-28-41 3-26 22 11L4-8Z" fill="url(#pit-crystal)"/>
      <path fill="#f3ffff" d="m-34-39 2-21 8 20Z" stroke="none"/>
      <path fill="#5561dc" d="m-23-39 11-11L2-9-8 1Z" stroke="none"/>
      <path fill="#6cf6ff" d="m-20 6-23-18-3-15 16 3 18 21Z"/>
      <path fill="#397dea" d="m-40-13 8-1 16 15-4 3Z" stroke="none"/>
      <path d="m4 4 21-36 20-4-5 21L15 5Z" fill="url(#pit-crystal)"/>
      <path fill="#5155dc" d="m16 3 16-23 11-13-4 17Z" stroke="none"/>
      <path fill="#fff" d="m20-19 6-11 16-4Z" stroke="none"/>
      <path d="M-12 6-18-14l11-20 15 8 1 27Z" fill="url(#pit-amethyst)"/>
      <path fill="#fce4ff" d="m-15-15 8-17 1 13Z" stroke="none"/>
      <path fill="#9766f5" d="M-6-18 7-25 8 0-5 4Z" stroke="none"/>
    </g>
    <g id="pit-lamp">
      <circle r="60" fill="url(#pit-light)"/>
      <rect x="-10" y="-12" width="20" height="29" rx="6" fill="#ffad3d" stroke="#34233c" stroke-width="4"/>
      <rect x="-6" y="-8" width="12" height="19" rx="3" fill="#fff8b4"/>
      <path fill="#cc7544" stroke="#271537" stroke-width="3" d="M-15-9-7-20H7L15-9ZM-13 11h26v6h-26z"/>
    </g>
    <g id="pit-star" fill="#e7ffff"><path d="M0-12Q1-2 9 0 1 1 0 12-1 1-9 0-1-2 0-12"/></g>
    <g id="pit-pick" stroke-linejoin="round" stroke="#171940" stroke-width="4">
      <rect x="-5" y="-51" width="10" height="65" rx="4" fill="#e37d33"/>
      <path d="M-29-38q27-28 59 0-30-8-59 0" fill="url(#pit-steel)"/>
      <rect x="-7" y="-55" width="14" height="14" rx="3" fill="url(#pit-gold)"/>
      <circle r="10" fill="url(#pit-steel)"/>
    </g>
    <g id="pit-bot" stroke="#10173a" stroke-width="4" stroke-linejoin="round">
      <ellipse cy="25" rx="75" ry="12" fill="#111032" opacity=".52" stroke="none"/>
      <rect x="-39" y="-21" width="78" height="42" rx="12" fill="url(#pit-gold)"/>
      <rect x="-59" y="1" width="113" height="29" rx="14" fill="#535690"/>
      <rect x="-50" y="6" width="95" height="18" rx="9" fill="#1a2653" stroke-width="2"/>
      ${[-34,-3,28].map(t=>`<circle cx="${t}" cy="15" r="9" stroke-width="2.5" fill="url(#pit-steel)"/><circle cx="${t}" cy="15" r="3" stroke="none" fill="#435589"/>`).join("")}
      <path d="M-37-27-54-8M36-26 60-9" stroke="#1e213c" stroke-width="20" stroke-linecap="round"/>
      <path d="M-37-27-54-8M36-26 60-9" stroke="url(#pit-steel)" stroke-width="12" stroke-linecap="round"/>
      <rect x="-59" y="-70" width="114" height="38" rx="14" fill="url(#pit-gold)"/>
      <rect x="-50" y="-86" width="96" height="75" rx="22" fill="currentColor"/>
      <rect x="-42" y="-67" width="80" height="47" rx="17" fill="url(#pit-visor)"/>
      <path d="m-38-44 22-20H7l-6 5h-16l-23 19Z" fill="#8eefff" stroke="none" opacity=".26"/>
      <path d="M-27-42q6-12 12 0M11-42q6-12 12 0M-8-37q6 7 12 0" stroke="#69fff1" stroke-linecap="round" fill="none" stroke-width="4"/>
      <path d="M-47-74Q-44-110-2-110T43-74Z" fill="currentColor"/>
      <path d="M-38-83q5-17 22-18" fill="none" stroke="#fffac6" stroke-width="5" stroke-linecap="round"/>
      <rect x="-54" y="-81" width="104" height="14" rx="7" fill="currentColor"/>
      <circle cx="-2" cy="-84" r="16" fill="url(#pit-steel)"/>
      <circle cx="-2" cy="-84" r="10" stroke-width="2" stroke="#9f6221" fill="#fffbb1"/>
      <circle cx="-2" cy="-84" r="6" fill="#fff" stroke="none"/>
    </g>
  </defs></svg>`}var N=t=>t.map(([e,l,i],a)=>`<use href="#pit-star" class="mine-star" style="animation-delay:-${.6*a}s" transform="translate(${e} ${l}) scale(${i})"/>`).join(""),H=t=>t.map(([e,l,i])=>`<use href="#pit-ore" transform="translate(${e} ${l}) scale(${i})"/>`).join("");function tt(){return`<svg class="mine-cave" aria-hidden="true" viewBox="0 0 1400 820" preserveAspectRatio="none">
    <path fill="#413583" d="M0 438 152 326 222 357 307 206 351 275 413 287 575 412 681 316 715 322 855 164 925 271 990 236 1087 337 1226 261 1400 327V820H0Z"/>
    <path fill="#2d2866" d="M0 209 55 156 177 435 263 354 352 396 550 509 620 434 756 391 863 332 981 451 1014 272 1299 409 1400 303V820H0Z"/>
    <path fill="#9dcdff" opacity=".09" d="M476 0H650L450 430 16 615ZM681 0h46L611 427l-92 14Z"/>
    <path fill="#121435" d="M0 0H1400V820H0V612l204 40 36-53 113-24 404 62 259-85 133 72 122-183-50-124-80-186-42-23-53 102-9-110-58-19-34 59-14-56-128-55-288 16-96 43-42-4-12 118-61-97-40-6-42 147-37-117-84 155-24 211L0 575Z"/>
    <path fill="#231d52" d="M0 0H824L584 27l-118 18-139 48-20 87-35-99-49-15L84 280 0 254ZM1400 0H871l125 47 106 15 135 100L1400 399ZM0 609l131-54 87 87 160-70 180 129 138-47 93 44 119-50 178 52 62-61 171 38 81-60v203H0Z"/>
    <path fill="#7065b0" opacity=".27" d="m0 254 84 26 139-214-164 87ZM307 180l-35-99 40-12ZM1400 399l-154-292-144-45 135 100Z"/>
    <path fill="#0c1031" d="M0 456 73 683l138-4 89 54 148 39 131-25 141 73H0ZM862 820l217-106 183 35 138-166v237Z"/>
  </svg>`}function et(){return`<g aria-hidden="true" pointer-events="none">
    <path fill="#25204e" stroke="#17143f" stroke-width="4" d="M-62 319 8 220 56 211 89 170 131 165 265 206 180 330Z"/>
    <path d="M48 165 52 232M166 150 162 238M49 168 162 226M164 151 50 231" fill="none" stroke="#372149" stroke-width="13"/>
    <path d="M48 165 52 232M166 150 162 238M49 168 162 226M164 151 50 231" fill="none" stroke="#965865" stroke-width="6"/>
    <path d="M-700 495 94 128 173 128 303 223" fill="none" stroke="#151031" stroke-width="29"/>
    <path d="M-700 489 94 122 173 122 303 217" fill="none" stroke="#785486" stroke-width="18" stroke-dasharray="10 8"/>
    <path d="M-700 481 94 114 173 114 303 209M-700 494 94 127 173 127 303 222" fill="none" stroke="#99a6cd" stroke-width="3"/>
    <g transform="translate(134 93) scale(.88)" stroke="#16143e" stroke-width="5" stroke-linejoin="round">
      ${H([[-18,-12,.85],[25,-10,.64]])}
      <path fill="url(#pit-slate)" d="M-64-19H65L45 32H-46Z"/>
      <path fill="url(#pit-steel)" d="M-66-25H67v12H-66Z"/>
      <path d="M-27-3-18 19M0-3V19M27-3 18 19" stroke="#7789cb"/>
      <circle cx="-30" cy="32" r="12" fill="url(#pit-steel)"/>
      <circle cx="31" cy="32" r="12" fill="url(#pit-steel)"/>
    </g>
    <path fill="#29235b" stroke="#101337" stroke-width="5" d="M478 241 534 42 598-17 666-43 762 8 837 191 771 353Z"/>
    <path fill="#494186" d="M521 154 538 46 608-13 658-35 577 88ZM670-35 710 19 796 135 757 11Z"/>
    <path fill="#100f31" d="M581 154V98Q588 20 652 23Q718 21 728 87V192Z"/>
    <path fill="none" stroke="#261734" stroke-width="24" d="M576 169 592 31H716L727 187M560 40H742"/>
    <path fill="none" stroke="#995467" stroke-width="16" d="M576 169 592 31H716L727 187M560 40H742"/>
    <path d="M562 34H741M571 167 584 56M710 56l8 103" fill="none" stroke="#ecac79" stroke-width="4"/>
    <path d="M679 111 532 260" stroke="#121430" stroke-width="43"/>
    <path d="M679 111 532 260" stroke="#524575" stroke-width="34" stroke-dasharray="7 11"/>
    <path d="M668 100 521 249M690 122 543 271" stroke="#b5badf" stroke-width="4"/>
    <path fill="none" d="M-206-260-86-111Q90 115 305 15Q492 148 707-47L930-250M305 15V-355" stroke="#161336" stroke-width="5"/>
    <use href="#pit-lamp" x="241" y="59"/><use href="#pit-lamp" x="460" y="89"/><use href="#pit-lamp" x="654" y="54"/>
    ${H([[744,179,.9],[791,198,.58],[44,235,.63],[659,216,.75],[101,222,.42],[251,175,.8]])}
    ${N([[86,39,.82],[367,77,.63],[499,87,.6],[739,93,.85],[669,185,.57],[31,168,.59],[566,21,.5]])}
    <path fill="#251944" d="m0 478 126-40 95 17 169 60 244-62 189 50 13 65-160 11-78-12-107 29-132-23-100-56-73 24-151-19Z"/>
    <ellipse fill="#080a28" opacity=".54" cx="408" cy="509" rx="327" ry="44"/>
    <path fill="url(#pit-stone)" stroke="#151332" stroke-linejoin="round" stroke-width="6"
      d="M41 281 332 120 768 357 757 402 723 428 702 473 616 498 578 530 477 566 402 534 379 540 279 476 254 486 196 451 166 406 72 368 52 337Z"/>
    <path fill="#161432" opacity=".65" d="m43 288 101 53 40 61-112-36ZM175 383l107 66-29 34-53-32ZM322 451l155 70v42l-75-32-22 5ZM617 450l-45 79-40 10-14-36ZM667 436l86-48-32 39-20 43-56 17Z"/>
    <path fill="#936eb3" opacity=".55" d="m187 384 88 47-76 18ZM291 463l89 75-34-71ZM571 470l-7 38 54-53ZM706 399l20 27 20-36Z"/>
    ${H([[132,468,1],[64,491,.68],[189,513,.64],[685,542,.86],[733,525,1.22],[767,554,.67],[327,534,.42]])}
    ${N([[124,397,.95],[178,453,.61],[714,456,.87],[646,509,.73],[271,515,.62]])}
  </g>`}function it(t){return`<g transform="translate(-7 -4) scale(.87)" style="color:${["","#ffb925","#ff8e44","#36dfcf","#5ca8ff","#bd92ff","#ffdc4a"][t]}">
    <use href="#pit-bot"/>
    <g transform="translate(62 -10)"><use class="mine-pick" href="#pit-pick"/></g>
    <g transform="translate(100 8)"><path class="mine-sparks" fill="none" stroke="#ffeb86" stroke-width="5" stroke-linecap="round" d="m0-8-4-10m16 14 6-10M20 4l10 2"/></g>
  </g>
  <rect x="-45" y="22" width="90" height="34" rx="12" fill="#142149" stroke="#a3fffa" stroke-width="2.5"/>
  <text y="48" fill="#b7fff3">Lv.${t}</text>`}function lt(t,e){if(e===0)return`<g pointer-events="none">
    <path class="mine-wall" d="M-142 1 0-74 142 1V21L0 94-142 21Z"/>
    <path class="mine-surface" fill="url(#pit-gold)" d="M-142 0 0-74 142 0 0 74Z"/>
    <path class="mine-trim" d="M-124 0 0-63 124 0 0 63Z"/>
    <g transform="translate(0 -6)">
      <path d="M-62-30 0-58 62-30Z" fill="#ffe9a8" stroke="#7a4a12" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-56-30 0-52 56-30Z" fill="#ffd76a"/>
      <rect x="-58" y="-30" width="116" height="9" rx="2" fill="#ffcf5c" stroke="#7a4a12" stroke-width="2.5"/>
      <rect x="-52" y="-20" width="9" height="34" rx="2" fill="#fff2c4" stroke="#7a4a12" stroke-width="2"/>
      <rect x="-5" y="-20" width="9" height="34" rx="2" fill="#fff2c4" stroke="#7a4a12" stroke-width="2"/>
      <rect x="42" y="-20" width="9" height="34" rx="2" fill="#fff2c4" stroke="#7a4a12" stroke-width="2"/>
      <rect x="-58" y="14" width="116" height="8" rx="2" fill="#ffcf5c" stroke="#7a4a12" stroke-width="2.5"/>
      <rect x="-62" y="22" width="124" height="7" rx="2" fill="#e8b84a" stroke="#7a4a12" stroke-width="2.5"/>
      <circle cx="0" cy="-2" r="13" fill="#ffd76a" stroke="#7a4a12" stroke-width="2.5"/>
      <path d="M0-8v12M-4-4h8M-4 0h8" stroke="#7a4a12" stroke-width="2.6" stroke-linecap="round"/>
      <text x="0" y="37" text-anchor="middle" font-size="12" fill="#fff3c4" font-weight="700">银行</text>
    </g>
  </g>`;return`<path class="mine-wall" d="M-142 1 0-74 142 1V21L0 94-142 21Z"/>
    <path class="mine-surface" fill="url(#pit-${t<0?"soil":"open"})" d="M-142 0 0-74 142 0 0 74Z"/>
    <path class="mine-trim" d="M-124 0 0-63 124 0 0 63Z"/>
    <path fill="#181c41" opacity=".4" d="m-66 5 13 6-9 4-14-6Zm97 29 18-9 7 4-15 8Zm-48-77 11 5-6 5-10-5Z"/>
    ${t>0?it(t):`
      ${H([[e%2?83:-83,-4,.45]])}
      <ellipse cy="18" rx="53" ry="12" fill="#110e34" opacity=".42"/>
      <g class="mine-marker">
        <rect x="-51" y="-30" width="102" height="52" rx="15" fill="${t<0?"#29274c":"#124763"}" stroke="${t<0?"#a4a4d0":"#8efbee"}" stroke-width="3"/>
        ${t<0?`<path d="M-34-6V-12A8 8 0 0 1-18-12V-6" fill="none" stroke="#d9dbff" stroke-width="4"/>
        <rect x="-39" y="-7" width="26" height="21" rx="5" fill="#d9dbff"/><path d="M-26 1v6" stroke="#323161" stroke-width="4" stroke-linecap="round"/>`:'<path d="M-26-15V9M-38-3h24" stroke="#96fff3" stroke-width="6" stroke-linecap="round"/>'}
        <text x="17" y="8" fill="white">${C(e)}</text>
      </g>`}`}function plotPos(e){if(e<9){var l=e%3,i=Math.floor(e/3);return[332+(l-i)*145,205+(l+i)*76]}if(e===25)return[622,661];if(e===48)return[477,737];var k=e-9,R=2;while(k>=4*R*(R+1)-8)R++;var j=k-(4*(R-1)*R-8),q;if(j<2){q=[1+R,R+j]}else if((j-=2)<2*R){q=[R-j,1+R]}else if((j-=2*R)<2*R){q=[1-R,R-j]}else if((j-=2*R)<2*R){q=[2-R+j,1-R]}else{q=[1+R,2-R+(j-2*R)]}return[332+(q[0]-q[1])*145,205+(q[0]+q[1])*76]}function rt(N){return`<svg class="mine-map" viewBox="0 0 810 590" aria-label="\u77FF\u533A\u5730\u5757" role="group" style="touch-action:none;cursor:grab">
    ${et()}
    <g id="mine-pan">
    ${Array.from({length:N},(_,e)=>{let p=plotPos(e);return`<g role="button" tabindex="0" data-plot="${e}" transform="translate(${p[0]} ${p[1]})"></g>`}).join("")}
    </g>
  </svg>`}function ot({plots:t,stock:e,vault:v},l){let i=t[l],bought=t.filter(x=>x>=0).length;return l===0?["collect","\u53D6\u51FA\u94F6\u884C",0,`\u94F6\u884C\u5B58\u6709 ${g(v||0)} \u6676\u77FF \xB7 \u70B9\u51FB\u53D6\u51FA\u6362\u6210\u6478\u9C7C\u5E01`]:i===undefined?["land","\u6269\u5730",LP(bought),"\u5F00\u57F3\u65B0\u5730\u5757\uFF0C\u65E0\u9650\u6269\u5EFA"]:i<0?["land","\u4E70\u5730",LP(bought),"\u4E70\u5730\u540E\u5C31\u80FD\u653E\u7F6E\u77FF\u673A"]:i===0&&e?["place","\u653E\u7F6E\u77FF\u673A",0,`\u5F85\u653E\u7F6E ${e} \u53F0 \xB7 \u653E\u597D\u81EA\u52A8\u5F00\u91C7`]:i===0?["buy","\u4E70\u77FF\u673A",I,`\u521D\u7EA7\u77FF\u673A\u6BCF\u5206\u949F\u4EA7 ${w[1]} \u9897\u6676\u77FF`]:i===z?["max","\u77FF\u673A\u5DF2\u6EE1\u7EA7",0,`\u6BCF\u5206\u949F\u4EA7 ${w[i]} \u9897\u6676\u77FF`]:["upgrade","\u5347\u7EA7\u77FF\u673A",O[i],`\u4EA7\u91CF ${w[i]} \u2192 ${w[i+1]} \u9897 / \u5206\u949F`]}function at(t,{instant:e,signal:l,leave:i,read:a,act:R}){let N=Math.max(6,a().plots.length+1);t.innerHTML=`${Y()}${tt()}
    <header class="mine-head">
      <button id="mine-back" aria-label="\u8FD4\u56DE\u5927\u5385"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m11 4-8 8 8 8M4 12h17" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <h1>\u6316\u77FF</h1>${e?"<small>\u5373\u73A9 \xB7 \u9000\u51FA\u4E0D\u4FDD\u5B58</small>":""}
      <div class="mine-wallet" aria-label="\u6478\u9C7C\u5E01">${L("token")}<span>\u6478\u9C7C\u5E01</span><strong></strong></div>
    </header>
    <div class="mine-stage">
      <section class="mine-field">
        ${rt(N)}
        <output class="mine-feedback" hidden></output>
      </section>
      <section class="mine-panel">
        <div class="mine-depot">
          <div class="mine-output">${L("gem")}<h2>\u6676\u77FF</h2><span><b id="mine-ore"></b> / <span id="mine-cap"></span></span></div>
          <div class="mine-meter"><i></i></div>
          <div class="mine-flow"><b id="mine-rate"></b><span id="mine-clock"></span></div>
          <button class="mine-bank" data-action="collect"><span>\u94F6\u884C</span><b id="mine-vault"></b><span>\u70B9\u51FB\u53D6\u51FA</span></button>
          <button data-action="sell"><span>\u5168\u90E8\u51FA\u552E</span>${L("token")}<strong></strong></button>
        </div>
        <div class="mine-detail">
          <svg class="mine-mascot" viewBox="-75 -120 190 166" aria-hidden="true">
            <use href="#pit-bot"/><use href="#pit-pick" transform="translate(60 -9) rotate(24)"/>
          </svg>
          <h2 id="mine-plot"></h2>
          <p id="mine-info"></p>
          <button class="mine-build"><span></span>${L("token")}<strong></strong></button>
          <p class="mine-short" hidden></p>
        </div>
      </section>
    </div>`;let k=r=>t.querySelector(r),S=k("#mine-back"),T=Array.from(t.querySelectorAll("[data-plot]")),$=k(".mine-build"),Q=k('[data-action="sell"]'),b=k(".mine-feedback"),B=a().plots,n=B.indexOf(0);n<0&&(n=Math.max(0,B.findIndex(r=>r>0)));let f=!1,j,c;function Z(r){clearTimeout(j),b.textContent=r,b.hidden=!1,j=setTimeout(()=>b.hidden=!0,2600)}function y(){let r=a(),{plots:o,balance:d,rate:p,nextMs:F,ore:m,capacity:v,vault:vb}=r,P=m>=v,s=(M,h)=>{let u=k(M);u.textContent!==h&&(u.textContent=h)};
    // 地块可无限扩：plots 增长时补齐地块 DOM（多留 1 个扩地位）
    let pan=k("#mine-pan");
    while(T.length<o.length+1){let e=T.length,pp=plotPos(e),gg=document.createElementNS("http://www.w3.org/2000/svg","g");gg.setAttribute("role","button");gg.setAttribute("tabindex","0");gg.dataset.plot=String(e);gg.setAttribute("transform",`translate(${pp[0]} ${pp[1]})`);pan&&pan.appendChild(gg);let dd=()=>{f||(e===0?k(".mine-bank").click():(n=e,b.hidden=!0,y()))};gg.onclick=dd;gg.onkeydown=pp=>{(pp.key==="Enter"||pp.key===" ")&&(pp.preventDefault(),dd())};T.push(gg)}if(s("#mine-clock",p?`\u4E0B\u4E00\u9897 ${Math.ceil(F/1e3)} \u79D2`:"\u7B49\u5F85\u5F00\u5DE5"),c?.ore===m&&c.vault===vb&&c.plots===o&&c.balance===d&&c.busy===f&&c.selected===n)return;(c?.ore!==m||c?.capacity!==v||c?.vault!==vb)&&(s("#mine-ore",g(m)),s("#mine-cap",g(v)),s("#mine-vault",g(vb||0)),s('[data-action="sell"] strong',"+"+g(m*D)),k(".mine-meter i").style.transform=`scaleX(${m/v})`,t.classList.toggle("mine-full",P)),k(".mine-bank").disabled=f||!vb,c={...r,busy:f,selected:n},s("#mine-rate",`${p} \u9897 / \u5206\u949F`),s(".mine-wallet strong",g(d));for(let[M,h]of T.entries()){if(h.dataset.level!==String(o[M])){let u=o[M];h.dataset.level=u,h.innerHTML=lt(u,M),h.setAttribute("aria-label",`${C(M)} \u53F7\u5730\u5757\uFF0C${M===0?"\u94F6\u884C":u===undefined?"\u53EF\u6269\u5730":u<0?"\u672A\u8D2D\u4E70":u===0?"\u7A7A\u5730":u+" \u7EA7\u77FF\u673A"}`)}h.setAttribute("aria-pressed",String(M===n))}let[E,J,x,K]=ot(r,n),V=o[n];s("#mine-plot",`${C(n)} \u53F7\u5730\u5757 \xB7 ${n===0?"\u94F6\u884C":V===undefined?"\u53EF\u6269\u5730":V<0?"\u5F85\u8D2D\u4E70":V===0?"\u7A7A\u5730":"Lv."+V}`),s("#mine-info",K);let q=d<x,U=k(".mine-short");U.hidden=!q,q&&s(".mine-short",`\u8FD8\u5DEE ${g(x-d)} \u679A\u6478\u9C7C\u5E01`),s(".mine-build span",J),s(".mine-build strong",x?g(x):""),$.querySelector("svg").toggleAttribute("hidden",!x),$.dataset.action=E,$.disabled=f||q||E==="max",Q.disabled=f||!m,S.disabled=f}async function X(r){if(f||l.aborted)return;let o=r.currentTarget.dataset.action,d=a().balance;f=!0,y();try{if(await R(o,["buy","sell","collect"].includes(o)?void 0:n),l.aborted)return;o==="sell"?Z(`+${g(a().balance-d)} \u6478\u9C7C\u5E01`):o==="collect"?Z(`\u53D6\u51FA +${g(a().balance-d)} \u6478\u9C7C\u5E01`):o==="upgrade"?Z("\u77FF\u673A\u5347\u5230 Lv."+a().plots[n]):o==="place"?Z("\u77FF\u673A\u5F00\u5DE5\u5566\uFF01"):b.hidden=!0}catch(p){l.aborted||Z(p.message||"\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5")}finally{f=!1,l.aborted||y()}}for(let[r,o]of T.entries()){let d=()=>{f||(r===0?k(".mine-bank").click():(n=r,b.hidden=!0,y()))};o.onclick=d,o.onkeydown=p=>{(p.key==="Enter"||p.key===" ")&&(p.preventDefault(),d())}}// 矿区画面可拖动平移
    {let svg=k(".mine-map"),pan=k("#mine-pan"),px=0,py=0,dn=!1,sx=0,sy=0,moved=!1;
     svg.addEventListener("pointerdown",ev=>{if(ev.target.closest("[data-plot]")&&ev.pointerType==="mouse"&&ev.button!==0)return;dn=!0;moved=!1;sx=ev.clientX;sy=ev.clientY;svg.style.cursor="grabbing";try{svg.setPointerCapture(ev.pointerId)}catch(e){}});
     svg.addEventListener("pointermove",ev=>{if(!dn)return;let dx=ev.clientX-sx,dy=ev.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>6)moved=!0;px+=dx;py+=dy;sx=ev.clientX;sy=ev.clientY;pan&&pan.setAttribute("transform",`translate(${px} ${py})`)});
     let up=ev=>{if(!dn)return;dn=!1;svg.style.cursor="grab";try{svg.releasePointerCapture(ev.pointerId)}catch(e){}};svg.addEventListener("pointerup",up);svg.addEventListener("pointercancel",up);
     svg.addEventListener("click",ev=>{if(moved){ev.stopPropagation();ev.preventDefault();moved=!1}},true)}
    S.onclick=()=>i(),$.onclick=Q.onclick=X,k(".mine-bank").onclick=X;let G=()=>{document.hidden||y()},_=setInterval(G,500);document.addEventListener("visibilitychange",G,{signal:l}),l.addEventListener("abort",()=>{clearInterval(_),clearTimeout(j)},{once:!0}),y()}export{at as mountMining};
