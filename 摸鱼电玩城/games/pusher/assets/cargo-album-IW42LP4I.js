/*! © 摸鱼小镇 · 派大猩Pro · UID 32701083 · Toy 66018575907840 | 原创部分禁止擅自转载 / No unauthorized redistribution. */
import{a as at}from"./chunk-NJTIEEJN.js";import{a as tt}from"./chunk-ZYMN6E3E.js";import{a as et}from"./chunk-Z5KKAGUK.js";import{a as O,b as Y,c as k,d as Z}from"./chunk-3CRYPMFM.js";import{b as E,g as q,h as X,i as H}from"./chunk-4PBFHHTN.js";import{a as y,e as D,g as J,o as K}from"./chunk-3TK4SJ2N.js";import"./chunk-XH7WUPTL.js";import"./chunk-JNSNEJTE.js";import{a as T,b as Q,c as V}from"./chunk-J24CTVXY.js";import{g as W}from"./chunk-5LGCKEMQ.js";import{a as $}from"./chunk-5DKWQBV7.js";import"./chunk-5CGRIC4E.js";import{c as P}from"./chunk-U4FL2247.js";import"./chunk-NEWWLELQ.js";import"./chunk-3TEB4GSJ.js";var rt=[4,5,6,8,12,16];function ot(a,o){return!Number.isInteger(a)||!Number.isInteger(o)||!rt[a]||!O[o]?0:O[o]*rt[a]/4}var G=a=>a.toLocaleString("zh-CN"),v=y.flatMap((a,o)=>D.flatMap((u,c)=>{let[p]=K(o,c);return Array.from({length:u},(e,b)=>({art:p+b,grade:c,theme:o}))})),R=a=>String(a-J+1).padStart(3,"0"),S=(a,o)=>Number.isSafeInteger(a[o])&&a[o]>0;function pt(a,o=-1,u=-1){let c=[],p=[];for(let e of v)o>=0&&e.theme!==o||u>=0&&e.grade!==u||(S(a,e.art)?c:p).push(e);return c.sort((e,b)=>b.grade-e.grade||e.art-b.art),p.sort((e,b)=>e.art-b.art),{items:c.concat(p),count:c.length}}function nt(a,o){let{art:u,grade:c,theme:p}=a;if(!o)return`<div class="ca-card ca-locked" aria-label="\u7F16\u53F7 ${R(u)}\uFF0C\u672A\u89E3\u9501" role="img">
    <span>NO. ${R(u)}</span>${W}<strong>\u672A\u89E3\u9501</strong></div>`;let e=E(a);return`<button class="ca-card" type="button" data-ca-art="${u}" data-grade="${c}" data-finish="${T(o)}"
    aria-label="${y[p]}\uFF0C${$[c]}\uFF0C${e}\uFF0C\u7B49\u7EA7 ${o}">
    <span class="ca-top"><b>${$[c]}</b>Lv.${o}</span>
    ${q(a)}<strong>${e}</strong></button>`}async function xt(a,o,u,c,p){let{collection:e}=await u.tickets({action:"cargoAlbum"});if(c.throwIfAborted(),!e||typeof e!="object"||Array.isArray(e))throw Error("\u85CF\u54C1\u8BB0\u5F55\u65E0\u6CD5\u8BFB\u53D6");let b=v.filter(t=>S(e,t.art)).length;o.querySelector("small").textContent=b+"/"+v.length,o.setAttribute("aria-label",`\u85CF\u54C1\u56FE\u9274\uFF0C\u5DF2\u89E3\u9501 ${b} / ${v.length}`);let l=t=>a.querySelector(t);a.innerHTML=`<div class="ca-shelf"></div>
    <dialog class="ca-dialog" aria-labelledby="ca-name">
      <button class="gr-close" type="button" data-close aria-label="\u5173\u95ED\u85CF\u54C1\u8BE6\u60C5">\xD7</button>
      <div class="ca-detail"></div>
      <div class="gr-alert" role="status" hidden><span></span><button type="button" data-retry hidden>\u91CD\u65B0\u540C\u6B65</button></div>
    </dialog>`;let j=l(".ca-shelf"),g=l(".ca-dialog"),st=l(".ca-detail"),N=-1,M=-1,d,m,x,h,U=()=>`<span>\u7801\u5934\u6BCF\u683C\u7A00\u6709\u53CA\u4EE5\u4E0A <b>${k(h)}</b></span><span>\u542B\u56FE\u9274\u52A0\u6210 <b>${Z(h)}</b></span>`,C=t=>S(e,t)?m.cargoLevels?.[t]??1:0,ct=[[-1,"\u5168\u90E8\u4E3B\u9898"],...y.map((t,r)=>[r,t])],L=typeof IntersectionObserver=="function"?new IntersectionObserver(t=>{for(let{target:r,isIntersecting:n}of t)a.contains(r)&&(r.classList.toggle("ca-visible",n),n&&r.querySelector("[data-cargo-art]")&&H(r))},{rootMargin:"240px"}):null,_;function z(t){t.dataset.caArt&&(L?L.observe(t):H(t))}function B(){L?.disconnect(),_?.dispose()}c.addEventListener("abort",B,{once:!0});function I(){let{items:t,count:r}=pt(e,N,M);B();let n=at(t,s=>nt(s,C(s.art)));j.innerHTML=`<div class="ca-filters">
      ${tt("data-ca-theme","\u85CF\u54C1\u4E3B\u9898",ct,N)}
      <div class="ca-grades" role="group" aria-label="\u85CF\u54C1\u54C1\u8D28">
        ${["\u5168\u90E8",...$].map((s,i)=>`<button type="button" data-ca-grade="${i-1}" data-grade="${i-1}"
          aria-pressed="${M===i-1}">${s}</button>`).join("")}
      </div></div>
      <div class="ca-progress" role="status">
        <span>\u5DF2\u89E3\u9501 <b>${r} / ${t.length}</b></span>
        <span class="gr-meter" role="progressbar" aria-label="\u85CF\u54C1\u89E3\u9501\u8FDB\u5EA6" aria-valuemin="0" aria-valuenow="${r}" aria-valuemax="${t.length}"><i style="width:${100*r/t.length}%"></i></span>
        <span>\u672A\u89E3\u9501 <b>${t.length-r}</b></span>
      </div>
      <div class="ca-grid" tabindex="0" aria-label="\u85CF\u54C1\u5217\u8868">${n.markup}</div>
      <div class="ca-bottom ca-dock-rate" role="status">${U()}</div>`,_=n.mount(l(".ca-grid"),{enter:z,leave:s=>L?.unobserve(s)})}function F(t=!1){let{art:r,grade:n,theme:s}=d,i=C(r),f=ot(n,i),w=f&&et(m.balance)>=f,A=T(i);st.innerHTML=`<div class="ca-portrait" data-grade="${n}" data-finish="${A}">
        ${V(i,"ca")}
        ${q(d)}
        <b>${$[n]} \xB7 Lv.${i}</b>
        <small>${A} \xB7 NO. ${R(r)}</small>
      </div>
      <div class="ca-info">
        <span>${y[s]}\u3000/\u3000${$[n]}</span>
        <h3 id="ca-name">${E(d)}</h3>
        <p>\u7D2F\u8BA1\u83B7\u5F97 <b>${G(e[r])}</b> \u4EF6 \xB7 \u5DF2\u6C38\u4E45\u89E3\u9501</p>
        ${Q(i)}
        <div class="ca-rate-preview">
          <p>\u7801\u5934\u6BCF\u683C\u7A00\u6709\u53CA\u4EE5\u4E0A\u6982\u7387</p>
          <p>\u5F53\u524D <b>${k(h)}</b>${f?` \u2192 \u5347\u7EA7\u540E <b>${k(h+1)}</b>`:""}</p>
        </div>
        <p>\u4F59\u989D <b>${G(m.balance)}</b> \u661F\u5E01</p>
        <button type="button" data-ca-up ${w?"":"disabled"}>${f?(w?"\u5347\u7EA7":"\u53EF\u7528\u661F\u5E01\u4E0D\u8DB3")+" \xB7 "+G(f)+" \u661F\u5E01":"\u5DF2\u6EE1\u7EA7"}</button>
        <small role="status">${t?"\u5347\u7EA7\u6210\u529F \xB7 Lv."+i:f&&!w?"\u5347\u7EA7\u540E\u9700\u4FDD\u7559 500 \u661F\u5E01":"\u4E94\u4E2A\u4E3B\u9898\u5171\u4EAB\u52A0\u6210\uFF0C\u552E\u51FA\u4ECD\u4FDD\u7559"}</small>
      </div>`,X(l(".ca-portrait"),d),g.open?(l("[data-ca-up]:enabled")??l(".gr-close")).focus({preventScroll:!0}):g.showModal()}return a.addEventListener("change",t=>{"caTheme"in t.target.dataset&&(N=Number(t.target.value),I(),l("[data-ca-theme]").focus({preventScroll:!0}))},{signal:c}),a.addEventListener("click",t=>{let r=t.target.closest("button");if(!r||r.disabled)return;let n=r.dataset;if("caGrade"in n)M=Number(n.caGrade),I(),l("[data-ca-grade][aria-pressed=true]").focus({preventScroll:!0});else if("caArt"in n){let s=Number(n.caArt);if(!S(e,s))return;d=v.find(i=>i.art===s),P("hall","album"),F()}else if("caUp"in n&&d&&g.open){let s=performance.now();if(x?.id===d.art&&s-x.time<350)return;x={id:d.art,time:s},r.disabled=!0,p(d.art)}},{signal:c}),g.addEventListener("close",()=>{!g.open&&d&&l(`[data-ca-art="${d.art}"]`)?.focus({preventScroll:!0})},{signal:c}),(t,r)=>{let n=m;if(m=t,h=Y(e,m.cargoLevels),!n)I();else{l(".ca-dock-rate").innerHTML=U();for(let s of j.querySelectorAll("[data-ca-art]")){let i=Number(s.dataset.caArt),f=C(i);if(f===(n.cargoLevels?.[i]??1))continue;L?.unobserve(s);let w=v.find(it=>it.art===i);s.outerHTML=nt(w,f);let A=l(`[data-ca-art="${i}"]`);z(A)}}g.open&&F(d.art===r)}}export{pt as cargoAlbumItems,xt as openCargoAlbum};
