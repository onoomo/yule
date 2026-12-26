/*! © 摸鱼小镇 · 派大猩Pro · UID 32701083 · Toy 66018575907840 | 原创部分禁止擅自转载 / No unauthorized redistribution. */
import{a as i}from"./chunk-JA2G23FI.js";import"./chunk-3TEB4GSJ.js";var n=`<svg class="city-routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  <path data-plan="landscape" d="M18 64C28 95 37 61 50 50S69 95 82 64"/>
  <path data-plan="square" d="M25 35Q50 13 75 35C100 60 77 85 50 81S1 59 25 35"/>
  <path data-plan="portrait" d="M28 26C30 42 72 22 72 56C71 80 30 53 28 90"/>
</svg>
<svg class="city-sail" viewBox="0 0 100 100">
  <ellipse cx="51" cy="86" rx="47" ry="8" fill="#e0ffff" opacity=".75"/>
  <path fill="#ff7761" stroke="#7f412e" stroke-width="2" d="M8 71L91 66L77 86H26Z"/>
  <path fill="#fff6d4" d="M7 69L92 64L88 72L15 78Z"/>
  <path stroke="#703a27" stroke-width="3" d="M48 68V5"/>
  <path fill="#fee187" d="M44 15Q18 30 13 62L44 61Z"/>
  <path fill="#fffef8" d="M52 10Q65 41 87 59L52 61ZM44 21Q25 35 20 54L44 53Z"/>
  <path fill="#ff6046" d="M49 3L22 8L49 13Z"/>
</svg>`,s=`<style>
#mole-island {display:none;border-radius:35%;font-size:12px;font-size:clamp(12px,min(2cqw,3.4cqh),19px)}
#arcade-hall.city-ready[data-zone=out]:not([data-page]) #mole-island {
  display:flex;align-items:flex-end;justify-content:center
}
#mole-island b {
  display:flex;flex:none;align-items:center;gap:.28em;padding:.23em .58em .3em .36em;
  transform:translateY(44%);border:2px solid #fff5bd;border-radius:2em;
  color:#fff8cb;white-space:nowrap;line-height:1.25;font-weight:850;text-shadow:0 2px #211840;
  background:linear-gradient(#755294,#3b2a61);
  box-shadow:inset 0 2px #ffffff59,inset 0 -3px #24102d4a,0 0 0 2px #211c40,0 3px 0 2px #131a40
}
#mole-island svg {width:1.45em;height:1.45em;filter:drop-shadow(0 1px #251134)}
#mole-island[aria-disabled=false] b {background:linear-gradient(#28c5a0,#067282);color:white}
#mole-island[aria-disabled=false] g:first-child,#mole-island[aria-disabled=true] g:last-child {display:none}
#mole-island:focus-visible {outline:3px solid #fff688;outline-offset:3px}
#mole-island:is(:hover,:focus-visible) {filter:brightness(1.12) drop-shadow(0 3px 5px #0b518a99)}
@container showroom (min-aspect-ratio:1601/1000) {
  #hall-machines:not(.seven-games) #mole-island {left:50%;top:24%;width:min(12cqw,24cqh)}
}
@container showroom (min-aspect-ratio:1601/1000) and (max-height:560px) {
  .seven-games #mole-island {top:9%;width:min(10cqw,16cqh)}
  .seven-games #mole-island b {position:absolute;right:92%;bottom:50%;transform:translateY(50%)}
}
</style>`,d=`<b><svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" stroke="#632e1d" fill="url(#face-gold)">
  <g>
    <path d="M7 16V11a9 9 0 0 1 18 0v5h-5V11a4 4 0 0 0-8 0v5Z" stroke-width="2"/>
    <path d="M9 11a7 7 0 0 1 10-6" stroke="#fffecb" stroke-width="2" fill="none"/>
    <rect x="4" y="13" width="24" height="17" rx="4" stroke-width="2"/>
    <path d="M7 17q0-2 3-2h13" stroke="#fffad0" stroke-width="2" fill="none"/>
    <path d="M14 22a3 3 0 1 1 4 0l1 4h-6Z" fill="#633017" stroke="none"/>
  </g>
  <g><circle cx="16" cy="16" r="14" stroke="#ffffcd" stroke-width="2"/>
    <path d="M12 8l11 8-11 8Z" fill="#783312" stroke-width="2" stroke-linejoin="round"/></g>
</svg>\u6253\u5730\u9F20</b>`,c=`<svg class="city-art" aria-hidden="true" viewBox="0 0 52 52">
  <path d="M21 3Q23 23 40 24Q23 26 21 47Q18 26 1 24Q18 22 21 3" fill="#fffad6"/>
  <path d="M42 0Q43 10 51 11Q43 12 42 21Q41 12 33 11Q41 10 42 0" fill="#ffdf70"/>
</svg>`,f=`<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32">
  <path d="M12.5 12.5a3.5 3.5 0 1 1 7 0c0 3-3.5 3-3.5 5.3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <circle cx="16" cy="22.8" r="1.7" fill="currentColor"/>
</svg>`;function g(a,o){let l=a.closest("#arcade-hall");if(!l.classList.contains("city-ready")){let t=document.createElement("div");t.className="city-island",t.setAttribute("aria-hidden","true"),t.innerHTML=n+(i?i.fitSheet(s):s),a.before(t);let e=document.createElement("button");e.type="button",e.id="mole-island",e.className="city-light",e.setAttribute("aria-disabled","true"),e.setAttribute("aria-haspopup","dialog"),e.innerHTML=d,a.append(e)}for(let t of[".bullion",".gold",".tc-foil"]){let e=a.querySelector(t);!e||e.querySelector(".city-art")||(e.insertAdjacentHTML("afterbegin",'<span class="city-site" aria-hidden="true"></span>'+c),e.querySelector(".how").innerHTML=f,e.querySelector(".card-panel h3").before(e.querySelector(".poster")),e.addEventListener("click",r=>{r.target.closest("button")||e.querySelector(".mode:not([data-trial])")?.click()}))}if(l.classList.add("city-ready"),o){let t=a.querySelector("#mole-island");return import("./mole-island-6KGB45IR.js").then(e=>e.bindIsland(t,o))}}export{g as mountCity};
