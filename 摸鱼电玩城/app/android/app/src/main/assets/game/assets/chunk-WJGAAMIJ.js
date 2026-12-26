/*! © 摸鱼小镇 · 派大猩Pro · UID 32701083 · Toy 66018575907840 | 原创部分禁止擅自转载 / No unauthorized redistribution. */
import{b as I,c as Q}from"./chunk-MVKWKHOF.js";import{c as Y}from"./chunk-J24CTVXY.js";import{a as Z,b,c as z,e as q,f as A}from"./chunk-5LGCKEMQ.js";import{c as M}from"./chunk-AMU46G75.js";import{e as S}from"./chunk-U4FL2247.js";function H(o,r,n=[]){let t=[...new Set(o)].filter(i=>Number.isInteger(i)&&b[i]),e=t.find(i=>n.includes(i))??t[0],l=n.includes(e),d=r.createElement("span");d.style.cssText="display:inline-flex;gap:.45em;align-items:center;white-space:nowrap";let m=r.createElement("span");m.setAttribute("aria-hidden","true"),m.style.cssText="flex:none;width:2.15em;height:2.15em;background:center/contain no-repeat;filter:drop-shadow(0 1px 3px #17102788)";let c=r.createElement("span");return c.textContent=(l?"\u83B7\u5F97\u95EA\u5361":"\u83B7\u5F97\u56FE\u9274")+" \xB7 "+b[e].name+(t.length>1?" \u7B49 "+t.length+" \u5F20":""),l&&(c.style.cssText="color:#fff4ab;text-shadow:0 0 6px #fa66ff,0 0 12px #29daff"),d.append(m,c),z().then(i=>A(m,e,i)).catch(()=>m.remove()),d}function D(o){let r=o.querySelector(".md-handle"),n=o.querySelector(".md-orbit"),t,e=0,l=!1;function d(a,p=0){o.setAttribute("data-inspected",""),e=a,n.style.transform="rotateX("+p+"deg) rotateY("+a+"deg)";let f=Math.abs(Math.round(e/180)%2)===1;r.setAttribute("aria-label",(f?"\u5361\u80CC":"\u5361\u9762")+"\uFF0C\u62D6\u52A8\u65CB\u8F6C\uFF0C\u8F7B\u70B9\u7FFB\u9762")}function m(){if(!t)return;let{id:a}=t;t=null,n.removeAttribute("data-held"),r.hasPointerCapture?.(a)&&r.releasePointerCapture(a)}r.addEventListener("pointerdown",a=>{if(t||a.button!==0||a.isPrimary===!1)return;l=!1;let{width:p,height:f}=r.getBoundingClientRect();t={id:a.pointerId,x:a.clientX,y:a.clientY,yaw:e,width:p||1,height:f||1},r.setPointerCapture(a.pointerId)});function c(a){if(!t||t.id!==a.pointerId)return;let p=a.clientX-t.x,f=a.clientY-t.y;!l&&Math.hypot(p,f)<5||(l||n.setAttribute("data-held",""),l=!0,d(t.yaw+p*210/t.width,Math.max(-32,Math.min(32,-f*75/t.height))))}r.addEventListener("pointermove",c);function i(a){!t||t.id!==a.pointerId||(a.type==="pointerup"&&c(a),m(),l&&d(Math.round(e/180)*180))}for(let a of["pointerup","pointercancel","lostpointercapture"])r.addEventListener(a,i);return r.addEventListener("click",a=>{!t&&(!l||a.detail===0)&&d((Math.round(e/180)+1)*180),l=!1}),o.addEventListener("keydown",a=>{t||a.metaKey||a.altKey||a.ctrlKey||(a.key==="ArrowLeft"||a.key==="ArrowRight"||a.key==="Home")&&(a.preventDefault(),d(a.key==="Home"?Math.round(e/360)*360:e+(a.key==="ArrowLeft"?-30:30)))}),m}var F=`
.moyu-card-toast,.moyu-card-toast *{pointer-events:none;user-select:none;-webkit-user-select:none}
.moyu-card-toast{
  position:fixed;inset:calc(var(--toy-top,0px) + 54px) auto auto calc(var(--toy-left,0px) + 12px);
  z-index:2147483646;margin:0;max-width:calc(100vw - var(--toy-left,0px) - var(--toy-right,0px) - 24px);
  display:flex;overflow:hidden;box-sizing:border-box;padding:3px 13px 3px 6px;border-radius:22px;
  background:linear-gradient(140deg,#353269f5,#181631f5);color:#fff7d6;border:1px solid #c8b7ff;
  box-shadow:inset 0 1px 2px #fff4,0 3px 12px #0b082a75;font:750 clamp(12px,3.3vw,15px)/1.3 system-ui,sans-serif
}
.moyu-card-toast span{min-width:0;overflow:hidden;text-overflow:ellipsis}
html[data-card-reveal] :is(.machine,#wheel-game,#race-game,#gold-game,#ticket-room,#entrance) *{animation-play-state:paused!important}
body dialog.moyu-drop[open]{
  --wide:calc(100vw - var(--toy-left,0px) - var(--toy-right,0px));
  --high:calc(100 * var(--view-s,1vh) - var(--toy-top,0px) - var(--toy-bottom,0px));
  --size:min(290px,var(--wide)*.68,(var(--high) - 216px)/1.4);
  --light:#ffdb73;--deep:#a75d0e;--glow:#ffad3542;--rim:linear-gradient(136deg,#fffbe8,var(--light),var(--deep) 70%,#fff7b8);
  position:fixed;inset:var(--toy-top,0px) var(--toy-right,0px) var(--toy-bottom,0px) var(--toy-left,0px);
  width:auto;height:auto;max-width:none;max-height:none;margin:0;padding:0;box-sizing:border-box;
  color:#fff;display:grid;place-items:center;border:0;background:transparent;border-radius:0;box-shadow:none;
  font:750 16px/1.3 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;
  text-align:center;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:manipulation
}
body dialog.moyu-drop[open]::backdrop{background:radial-gradient(ellipse,#2b2254ec,#090921ed 78%)}
body dialog.moyu-drop[data-rank="4"]{--light:#ffa798;--deep:#c92e51;--glow:#ff59734f}
body dialog.moyu-drop[data-rank="5"]{
  --light:#a5fff4;--deep:#843dd2;--glow:#996aff69;--rim:var(--foil)
}
.moyu-drop *{box-sizing:border-box}
.moyu-drop .md-layout{
  display:grid;place-items:center;gap:clamp(12px,2.5vh,24px);position:relative;
  text-shadow:0 2px 5px #090620;isolation:isolate
}
.moyu-drop .md-heading{
  color:#fff6cf;font-size:clamp(18px,3.1vh,24px);letter-spacing:.15em;display:flex;align-items:center;
  gap:.62em;white-space:nowrap
}
.moyu-drop .md-heading::before,.moyu-drop .md-heading::after{
  content:"";width:2.35em;height:.48em;background:linear-gradient(90deg,transparent,var(--light));
  clip-path:polygon(0 42%,75% 42%,86% 0,100% 50%,86% 100%,75% 58%,0 58%)
}
.moyu-drop .md-heading::after{transform:scaleX(-1)}
.moyu-drop .md-stage{
  position:relative;width:var(--size);height:calc(var(--size)*1.4);perspective:1100px;
  font-size:calc(var(--size)*.076);--fit-w:calc(var(--size)/100)
}
.moyu-drop .md-stage::before,.moyu-drop .md-stage::after{
  content:"";position:absolute;inset:50% auto auto 50%;margin:calc(var(--size)*-1.5);
  width:calc(var(--size)*3);height:calc(var(--size)*3);z-index:-1;pointer-events:none;
  background:radial-gradient(closest-side,var(--glow) 12%,transparent 84%)
}
.moyu-drop .md-stage::after{
  background:repeating-conic-gradient(from 8deg,#fbf6ff3b,transparent 6deg,transparent 22deg);
  -webkit-mask-image:radial-gradient(closest-side,#000 5%,transparent 83%);mask-image:radial-gradient(closest-side,#000 5%,transparent 83%)
}
.moyu-drop .md-burst{
  position:absolute;inset:0;pointer-events:none;z-index:-1;visibility:hidden
}
.moyu-drop .md-burst::before,.moyu-drop .md-burst::after{
  content:"";position:absolute;inset:0 -24%;border-radius:50%;opacity:0;
  background:radial-gradient(closest-side,#fffcdf 24%,#95fffdee 54%,#ad83ff74 74%,transparent)
}
.moyu-drop .md-burst::after{
  inset:5% -12%;border:2px solid #fffaca;background:none;
  box-shadow:0 0 .5em #b6fff7,inset 0 0 .6em #91f9ff
}
.moyu-drop .md-burst i{
  position:absolute;left:var(--x);top:var(--y);width:.78em;height:1.1em;
  background:#fff7ae;opacity:0;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)
}
.moyu-drop .md-burst i:nth-child(3n){background:#a6ffff;width:.56em;height:.72em}
.moyu-drop .md-burst i:nth-child(3n+1){background:#ffd5fa}
.moyu-drop .md-entry,.moyu-drop .md-orbit{
  width:100%;height:100%;transform-style:preserve-3d;pointer-events:none
}
.moyu-drop .md-stage :is(.ca-portrait,.md-back){
  width:100%;height:100%;position:absolute;inset:0;
  -webkit-backface-visibility:hidden;backface-visibility:hidden;animation:none
}
.moyu-drop .md-stage .ca-portrait{
  transform:translateZ(1px);text-shadow:none;font-weight:700;
  font-variant-numeric:tabular-nums
}
.moyu-drop .md-back{
  transform:rotateY(180deg) translateZ(1px);overflow:hidden;isolation:isolate;
  display:flex;flex-direction:column;align-items:center;justify-content:space-between;
  padding:16% 0;border:3px solid transparent;border-radius:14px;
  color:var(--light);letter-spacing:.16em;background:
    radial-gradient(ellipse at 50% 45%,var(--deep),transparent 64%) padding-box,
    linear-gradient(150deg,#393064,#11122e 72%) padding-box,var(--rim) border-box;
  box-shadow:inset 0 0 0 2px #faf6ff3b,inset 0 0 2em #130e36bb
}
.moyu-drop .md-back .gr-engraving{position:absolute;inset:0;width:100%;height:100%;opacity:.52;z-index:-1}
.moyu-drop .md-back .md-fish{position:absolute;inset:20% 10%;width:80%;height:60%;filter:drop-shadow(0 4px 6px #1a1139)}
.moyu-drop .md-back small{color:#fff6dd;font:700 .74em/1 var(--round,system-ui)}
.moyu-drop .md-edge{
  position:absolute;inset:3% auto 3% 50%;width:2px;background:var(--light);transform:translateX(-50%) rotateY(90deg)
}
.moyu-drop button{font:inherit;border:none;appearance:none;cursor:pointer;padding:0;margin:0;-webkit-tap-highlight-color:transparent}
.moyu-drop .md-done:focus-visible{outline:3px solid #bcfff6;outline-offset:5px}
.moyu-drop button.md-handle:focus{outline:none}
.moyu-drop .md-layout:has(.md-handle:focus-visible) .md-series+.md-hint{text-decoration:underline;text-underline-offset:3px}
.moyu-drop button.md-handle{
  position:absolute;inset:0;width:100%;height:100%;background:none;touch-action:none;
  border-radius:14px;cursor:grab;-webkit-touch-callout:none
}
.moyu-drop button.md-handle:active{cursor:grabbing}
.moyu-drop .md-copy{display:grid;justify-items:center;gap:5px}
.moyu-drop .md-name{font-size:clamp(20px,3.5vh,27px);letter-spacing:.045em}
.moyu-drop .md-series{font-size:14px;color:var(--light)}
.moyu-drop .md-hint{font-size:13px;letter-spacing:.06em;color:#e4dffb;font-weight:500}
.moyu-drop .md-done{
  color:#4c2609;border-radius:14px;background:linear-gradient(#fff6ae,#ffe280 42%,#ffc453 48%,#ffae36);
  box-shadow:inset 0 2px 1px #fffbd2,0 3px #b85a1f,0 6px 0 #0b09268f,0 4px 20px #ffb64124;
  min-width:146px;height:44px;font-size:17px;letter-spacing:.1em;font-weight:850;touch-action:manipulation
}
.moyu-drop .md-done:active{transform:translateY(2px)}
@media(max-height:560px) and (orientation:landscape){
  body dialog.moyu-drop[open]{--size:min(260px,var(--wide)*.408,(var(--high) - 44px)/1.4)}
  .moyu-drop .md-layout{grid-template-columns:auto auto;grid-template-rows:1fr auto 1fr;column-gap:clamp(20px,7vw,66px);row-gap:14px}
  .moyu-drop .md-heading{grid-area:1/2;align-self:end;font-size:16px}
  .moyu-drop .md-stage{grid-area:1/1/4}
  .moyu-drop .md-copy{grid-area:2/2}
  .moyu-drop .md-done{grid-area:3/2;align-self:start}
}
@media(max-height:560px) and (orientation:portrait){
  .moyu-drop .md-layout{gap:10px}
  body dialog.moyu-drop[open]{--size:min(var(--wide)*.63,(var(--high) - 194px)/1.4)}
}
@media(prefers-reduced-motion:no-preference){
  .moyu-drop[data-wait]:not([data-inspected]) .md-entry{transform:rotateY(-540deg) scale(.87)}
  .moyu-drop[data-turn]:not([data-inspected]) .md-entry{animation:md-turn .96s cubic-bezier(.19,.62,.26,1) both}
  .moyu-drop .md-orbit:not([data-held]){transition:transform .38s cubic-bezier(.18,.75,.25,1)}
  .moyu-drop[data-turn] .md-burst{visibility:visible}
  .moyu-drop[data-turn] .md-burst::before{animation:md-flare .68s .30s ease-out}
  .moyu-drop[data-turn] .md-burst::after{animation:md-flare .55s .38s ease-out}
  .moyu-drop[data-turn] .md-burst i{animation:md-spark .86s var(--delay) ease-out}
  .moyu-drop[data-auto][data-turn]:not([data-inspected]) .md-entry{animation-duration:.48s}
  .moyu-drop[data-auto][data-turn] .md-burst::before{animation-duration:.34s;animation-delay:.15s}
  .moyu-drop[data-auto][data-turn] .md-burst::after{animation-duration:.275s;animation-delay:.19s}
  .moyu-drop[data-auto][data-turn] .md-burst i{animation-duration:.43s;animation-delay:calc(var(--delay) / 2)}
  .moyu-drop .md-stage::after{animation:md-rays 34s linear infinite}
  .moyu-card-toast{animation:md-in .18s ease-out}
}
@keyframes md-in{from{opacity:0;transform:translateX(-8px)}}
@keyframes md-turn{
  from{opacity:0;transform:translateY(15%) rotateY(-540deg) rotateZ(-12deg) scale(.56)}
  22%{opacity:1}
  77%{transform:rotateY(13deg) rotateZ(2deg) scale(1.045)}
  to{transform:rotateY(0) rotateZ(0) scale(1)}
}
@keyframes md-flare{
  from{opacity:0;transform:scale(.62)}
  24%{opacity:.87}
  to{opacity:0;transform:scale(1.42)}
}
@keyframes md-spark{
  from{opacity:0;transform:translate(-50%,-50%) translateX(var(--start)) scale(.35)}
  25%{opacity:1}
  50%{opacity:1;transform:translate(-50%,-50%) rotate(90deg) scale(1.13)}
  to{opacity:0;transform:translate(-50%,-180%) rotate(155deg) scale(.25)}
}
@keyframes md-rays{to{transform:rotate(1turn)}}
`,L=new WeakMap;function K(o){if(o.head){let m=o.createElement("style");m.textContent=F,o.head.append(m)}let r,n,t=new Set,e=[],l=new WeakSet;function d(){if(n?.(),n=null,r?.complete?.(),r=e.shift(),!r){M(o,!1);return}try{r.special?(M(o,!0),n=V(r,o,d)):(M(o,!1),n=R(r,o,d))}catch{d()}}return({cards:m,foilCards:c,cardLevels:i,treasure:a},p)=>{if(p&&!l.has(p)&&(l.add(p),p.addEventListener("abort",()=>{for(let s=e.length-1;s>=0;s--)e[s].signal===p&&(e[s].complete?.(),e.splice(s,1));r?.signal===p&&d()},{once:!0})),a){e.push({special:!0,treasure:a,signal:p,complete:a.complete}),r||d();return}let f=new Set(Array.isArray(c)?c:[]),y=[],g=[];for(let s of m){if(!Number.isInteger(s)||!b[s])continue;let h=f.has(s)||b[s].grade===5,x=s+":"+Number(h);if(!t.has(x))if(t.add(x),b[s].grade>=3){let v=i?.[s],k=Number.isSafeInteger(v)&&v>0?v:1;e.push({special:!0,id:s,level:k,foil:h,signal:p})}else y.push(s),h&&g.push(s)}if(y.length){let s=e.find(h=>!h.special&&h.signal===p);s?(s.ids.push(...y),s.shiny.push(...g)):e.push({ids:y,shiny:g,signal:p})}!r&&e.length&&d()}}function j(o){return L.has(o)||L.set(o,K(o)),L.get(o)}function ue(o,r,n=globalThis.document){return!n?.body||r?.aborted?Promise.resolve():new Promise(t=>j(n)({treasure:{...o,complete:t}},r))}function fe(o,r,n=globalThis.document){!n?.body||r?.aborted||!Array.isArray(o?.cards)||!o.cards.length||j(n)({cards:o.cards,foilCards:o.foilCards,cardLevels:o.cardLevels},r)}function R({ids:o,shiny:r},n,t){let e=n.createElement("div");e.className="moyu-card-toast",e.setAttribute("role","status"),e.setAttribute("aria-atomic","true"),e.append(H(o,n,r)),e.showPopover&&e.setAttribute("popover","manual");let l=e.showPopover?null:n.querySelectorAll?.("dialog[open]");(l?.[l.length-1]??n.body).append(e);try{e.showPopover?.()}catch{}let d=setTimeout(t,2200);return()=>{clearTimeout(d),e.remove()}}function W(o){return`<div class="md-back" aria-hidden="true">
    ${Y(2,"md-back")}
    <b>\u6478\u9C7C\u5C0F\u9547</b>
    <svg viewBox="0 0 160 160" class="md-fish" fill="none" stroke="currentColor">
      <circle cx="80" cy="80" r="73" stroke-dasharray="1 4" stroke-width="2"/>
      <circle cx="80" cy="80" r="66"/><circle cx="80" cy="80" r="62" opacity=".5"/>
      <g fill="currentColor" stroke="none">
        <path d="M80 20l3 9 8 3-8 3-3 9-3-9-8-3 8-3Zm0 96 3 9 8 3-8 3-3 9-3-9-8-3 8-3Z"/>
        <path fill-rule="evenodd" d="M32 80Q63 34 107 80Q63 126 32 80ZM54 72a5 5 0 1 0 .1 10A5 5 0 0 0 54 72Zm12-11q12 17-3 37q21-16 3-37Z"/>
        <path d="M103 80Q111 61 130 58Q119 80 130 102Q111 99 103 80ZM54 59Q76 38 87 53L95 64Q74 51 54 59ZM65 108Q86 109 94 96Q77 104 65 103Z"/>
      </g>
      <circle cx="35" cy="65" r="3"/><circle cx="46" cy="53" r="4"/>
    </svg>
    <small>NO. ${I(o)}</small>
  </div>`}function O(){return`<div class="md-burst" aria-hidden="true">${Array.from({length:16},(r,n)=>{let t=n%2?1:-1,e=50+t*(56+n*7%17),l=5+Math.floor(n/2)*12+n*5%9;return`<i style="--x:${e}%;--y:${l}%;--start:${-t*3}em;--delay:${350+n*47%168}ms"></i>`}).join("")}</div>`}function V({id:o,level:r,foil:n,treasure:t},e,l){let d=t??b[o],m=d.grade,c=t?.title??(r>1&&n?"\u83B7\u5F97\u95EA\u5149":"\u56FE\u9274\u70B9\u4EAE"),i=e.createElement("dialog");i.className="moyu-drop",i.setAttribute("data-rank",m),i.setAttribute("aria-label",t?c+" \xB7 "+d.name+"\uFF0C"+d.info:"\u83B7\u5F97"+d.quality+" \xB7 "+d.name+"\uFF0C\u7B49\u7EA7 "+r),i.innerHTML=`<div class="md-layout">
    <div class="md-heading">${c}</div>
    <div class="md-stage">
      ${m===5?O():""}
      <div class="md-entry"><div class="md-orbit">
        ${W(d.id)}<i class="md-edge" aria-hidden="true"></i>
        ${t?.front??Q(d,r,n,"md-front")}
      </div></div>
      <button type="button" class="md-handle" aria-label="\u5361\u9762\uFF0C\u62D6\u52A8\u65CB\u8F6C\uFF0C\u8F7B\u70B9\u7FFB\u9762" aria-keyshortcuts="ArrowLeft ArrowRight Home"></button>
    </div>
    <div class="md-copy">
      <strong class="md-name">${d.name}</strong><span class="md-series">${t?.info??Z[d.group]}</span>
      <span class="md-hint">\u62D6\u52A8\u65CB\u8F6C \xB7 \u8F7B\u70B9\u7FFB\u9762</span>
      ${e.getElementById?.("wheel-game")?'<span class="md-hint">\u8F6C\u76D8\u672C\u5C40\u65F6\u9650\u4ECD\u5728\u8BA1\u65F6</span>':""}
    </div>
    <button type="button" class="md-done">\u6536\u4E0B</button>
  </div>`;let a=!e.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches;t?.autoCollect&&i.setAttribute("data-auto",""),a&&i.setAttribute("data-wait","");let p=i.querySelector(".cargo-art"),f=D(i),y,g,s=!1,h=!1,x=!1;for(let u of["keydown","keyup","pointerdown","pointermove","pointerup","click"])i.addEventListener(u,w=>w.stopPropagation());let v=i.querySelector(".md-done"),k=!1,E=!1;function C(){if(!(s||k)){if(k=!0,x&&!E)return l();v.disabled=!0,v.textContent="\u5DF2\u6536\u4E0B"}}v.addEventListener("click",C),i.addEventListener("cancel",u=>{u.preventDefault(),C()}),i.addEventListener("close",C),e.body.append(i);try{i.showModal()}catch(u){throw i.remove(),u}function T(){if(s||x||!h||e.hidden)return;x=!0,i.removeAttribute("data-wait"),a&&i.setAttribute("data-turn",""),t?.autoCollect&&(g=setTimeout(C,a?950:550));function u(){E=!1,k&&!s&&l()}try{let w=S(m,t?"scratch":void 0);if(w?.then){E=!0,w.then(u,u);return}}catch{}u()}function P(){clearTimeout(y),h=!0,T()}function $(){if(!x)return T();!t?.autoCollect||k||(clearTimeout(g),e.hidden||(g=setTimeout(C,a?950:550)))}return e.addEventListener("visibilitychange",$),y=setTimeout(P,900),(t?t.load(i):z().then(async u=>{if(s)return;let w=e.createElement("img");w.src=q(o,u,!0).url,A(p,o,u,!0);try{await w.decode?.()}catch{}})).catch(()=>{p.textContent="\u2726"}).then(P),()=>{s=!0,f(),clearTimeout(y),clearTimeout(g),e.removeEventListener("visibilitychange",$),i.open&&i.close(),i.remove()}}export{H as a,ue as b,fe as c};
