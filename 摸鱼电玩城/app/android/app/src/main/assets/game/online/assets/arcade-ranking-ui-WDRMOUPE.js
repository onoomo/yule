import"./chunk-IMFJK2TL.js";import"./chunk-ASKOFUYY.js";import{a as E}from"./chunk-TPFH4P6Y.js";import{b as R}from"./chunk-BSJNPIU6.js";import"./chunk-3LKUQJDN.js";import"./chunk-TZGRJEI6.js";import"./chunk-ASPZKI6C.js";var v=Object.freeze([{key:"assets",name:"\u7EFC\u5408\u699C",label:"\u603B\u8D44\u4EA7",signed:!1,rule:"\u94B1\u5305\u53EF\u7528\u4F59\u989D \uFF0B \u63A8\u5E01\u673A\u5F85\u63D0\u5E01 \uFF0B \u6478\u9C7C\u91D1\u6309\u5F53\u524D\u884C\u60C5\u4E00\u6B21\u5356\u51FA\u7684\u9884\u8BA1\u5230\u8D26\u3002\u53F0\u9762\u4E0A\u7684\u5E01\u548C\u77FF\u573A\u672A\u9886\u53D6\u7684\u5E01\u4E0D\u8BA1\u3002"},{key:"pusher",name:"\u63A8\u5E01\u673A",label:"\u51C0\u76C8\u5229",signed:!0,rule:"\u524D\u69FD\u7D2F\u8BA1\u51FA\u5E01 \u2212 \u7D2F\u8BA1\u6295\u5E01\u3002\u5F85\u63D0\u5E01\u5DF2\u7B97\u5165\uFF0C\u63D0\u5230\u94B1\u5305\u4E0D\u4F1A\u91CD\u590D\u52A0\u5206\u3002"},{key:"slots",name:"\u5E26\u85AA\u66B4\u5BCC\u673A",label:"\u51C0\u76C8\u5229",signed:!0,rule:"\u7D2F\u8BA1\u83B7\u5956 \u2212 \u5B9E\u9645\u6295\u5165\u3002\u514D\u8D39\u65CB\u8F6C\u53EA\u8BA1\u83B7\u5956\u3002"},{key:"wheel",name:"\u4E0B\u73ED\u8F6C\u76D8",label:"\u7D2F\u8BA1\u83B7\u5956",signed:!1,rule:"\u7D2F\u8BA1\u83B7\u5F97\u7684\u8F6C\u76D8\u5956\u52B1\uFF0C\u4E0D\u6263\u5165\u573A\u8D39\u3002\u5C40\u5185\u79EF\u5206\u4E0D\u8BA1\u5165\u3002"},{key:"mine",name:"\u6478\u9C7C\u77FF\u573A",label:"\u7D2F\u8BA1\u9886\u53D6",signed:!1,rule:"\u7D2F\u8BA1\u4ECE\u77FF\u573A\u9886\u5230\u94B1\u5305\u7684\u6478\u9C7C\u5E01\u3002\u672A\u9886\u53D6\u7684\u4EA7\u51FA\u4E0D\u8BA1\uFF0C\u5347\u7EA7\u548C\u7EF4\u62A4\u4E0D\u6263\u5206\u3002"},{key:"gold",name:"\u6478\u9C7C\u91D1",label:"\u5356\u51FA\u51C0\u8D5A",signed:!0,rule:"\u7D2F\u8BA1\u5356\u51FA\u5230\u8D26 \u2212 \u5DF2\u5356\u90E8\u5206\u7684\u4E70\u5165\u6210\u672C\u3002\u5230\u8D26\u5DF2\u6263\u624B\u7EED\u8D39\uFF0C\u6309\u6301\u4ED3\u5E73\u5747\u6210\u672C\u8BA1\u7B97\uFF0C\u672A\u5356\u51FA\u7684\u6DA8\u8DCC\u4E0D\u8BA1\u3002"}].map(Object.freeze));var C=t=>t.toLocaleString("zh-CN"),B=`<svg viewBox="0 0 56 42" aria-hidden="true" stroke="#18173c" stroke-width="1.7" stroke-linejoin="round">
  <path fill="var(--metal)" d="M20 15 1 10l5 9 6 2H7l6 8h30l6-8h-5l6-2 5-9-19 5Z"/>
  <path fill="var(--shine)" d="M14 22 12 6l10 5 6-9 6 9 10-5-2 16Z"/>
  <path fill="var(--metal)" d="M28 9 43 15v12q-1 7-15 14-14-7-15-14V15Z"/>
  <path fill="none" stroke="var(--shine)" d="m28 12 12 5v10q0 4-12 11-12-7-12-11V17Z"/>
</svg>`;function A(t,l,i){t.textContent=l==null?"\u2014":i.signed?E(l):C(l),t.dataset.sign=i.signed?Math.sign(l):0,t.classList.toggle("ar-long",t.textContent.length>11)}function O(t,l,i){let n=document.createElement("li");n.dataset.place=t.rank,n.innerHTML=`<b class="ar-place"><span></span></b>
    <div class="ar-player"><i aria-hidden="true"><svg><use href="#fish"/></svg></i><bdi></bdi></div>
    <strong></strong>`;let p=n.querySelector(".ar-place");t.rank<=3&&p.insertAdjacentHTML("afterbegin",B),p.querySelector("span").textContent=t.rank;let c=n.querySelector("i"),a=n.querySelector("bdi");if(a.textContent=a.title=t.name||"\u6478\u9C7C\u73A9\u5BB6",R(c,{nickname:a.textContent,avatar:t.avatar},c.firstChild),t.rank===i){let d=document.createElement("small");d.textContent="\u6211",a.after(d)}return A(n.querySelector("strong"),t.score,l),n}function $({root:t,load:l,initial:i="assets",signal:n,onClose:p,preview:c=!1}){if(n?.aborted)return;t.innerHTML=`<div class="ar-layout">
    <div class="games-title">
      <h2 id="ar-title">\u6392\u884C\u699C</h2>
      <span class="speed-stripes" aria-hidden="true"></span>
      <span class="game-count">${c?"\u672C\u673A":"\u5168\u670D"} \xB7 TOP 100</span>
      <button type="button" data-refresh aria-label="\u5237\u65B0\u6392\u884C\u699C" title="\u5237\u65B0\u6392\u884C\u699C">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 10a8.2 8.2 0 1 0-1 6M20 4v6h-6"/>
        </svg><span>\u5237\u65B0</span>
      </button>
    </div>
    <div class="ar-switch" role="group" aria-label="\u9009\u62E9\u699C\u5355"></div>
    <div class="ar-table">
      <div class="ar-labels"><span>\u540D\u6B21</span><span>\u73A9\u5BB6<small></small></span>
        <span><span data-label></span><button type="button" aria-label="\u8BA1\u5206\u8BF4\u660E" aria-expanded="false" aria-controls="ar-rule">?</button></span>
      </div>
      <div class="ar-sheet">
        <svg class="ar-night" viewBox="0 -250 1440 810" preserveAspectRatio="none" aria-hidden="true">
          <use href="#neon-block" color="#40c3ff"/>
          <use href="#neon-block" transform="translate(1440) scale(-1 1)" color="#ff5bac"/>
          <use href="#hall-star" transform="translate(248 -48) scale(1.6)"/>
          <use href="#hall-star" transform="translate(458 57)"/>
          <use href="#hall-star" transform="translate(570 -138) scale(1.2)"/>
          <use href="#hall-star" transform="translate(782 87) scale(1.6)"/>
          <use href="#hall-star" transform="translate(1120 -80) scale(1.8)"/>
          <path d="m248 -52 268 -100L250 -44Z" fill="url(#hall-comet)"/>
        </svg>
        <ol tabindex="0"></ol>
        <div class="ar-message" role="status">
          <svg aria-hidden="true"><use href="#fish"/></svg>
          <p></p><button type="button" hidden>\u91CD\u65B0\u52A0\u8F7D</button>
        </div>
        <p id="ar-rule" role="note" hidden></p>
      </div>
    </div>
    <footer aria-live="polite">
      <div>\u6211\u7684\u6392\u540D<b></b></div>
      <div><span></span><strong></strong></div>
    </footer>
  </div>`;let a=e=>t.querySelector(e),d=a(".ar-switch"),o=a("ol"),g=a("[data-refresh]"),k=a(".ar-labels button"),u=a("#ar-rule"),S=a(".ar-labels small"),w=a(".ar-message"),q=a(".ar-message button"),y=a("footer b"),L=a("footer strong"),h,b=0;function f(e){u.hidden=!e,k.setAttribute("aria-expanded",String(e))}function x(e,r=!1){w.hidden=!e,w.querySelector("p").textContent=e,q.hidden=!r}async function m(e){let r=++b;h=e;for(let s of d.children)s.setAttribute("aria-pressed",String(s.dataset.board===e.key));f(!1),u.textContent=e.rule,a("[data-label]").textContent=e.label,a("footer span").textContent="\u6211\u7684"+e.label,o.setAttribute("aria-label",e.name+"\u524D\u4E00\u767E\u540D"),o.setAttribute("aria-busy","true"),o.replaceChildren(),o.scrollTop=0,S.textContent="",y.textContent="\u2014",A(L,null,e),g.disabled=!0,x("\u6B63\u5728\u8BFB\u53D6\u699C\u5355\u2026");try{let s=await l(e.key);if(r!==b||n?.aborted)return;let M=s.list.slice(0,100).map(T=>O(T,e,s.rank));o.replaceChildren(...M),s.total!=null&&(S.textContent=" \xB7 "+C(s.total)+" \u4EBA"),y.textContent=s.rank?"\u7B2C "+C(s.rank)+" \u540D":"\u672A\u4E0A\u699C",s.rank>100&&y.insertAdjacentHTML("beforeend","<small>\u699C\u5916</small>"),A(L,s.score,e),x(M.length?"":c?"\u672C\u673A\u8FD8\u6CA1\u6709\u4E0A\u699C\u6210\u7EE9":"\u6682\u65F6\u8FD8\u6CA1\u6709\u4EBA\u4E0A\u699C")}catch{r===b&&!n?.aborted&&x("\u699C\u5355\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5",!0)}finally{r===b&&!n?.aborted&&(o.setAttribute("aria-busy","false"),g.disabled=!1)}}for(let e of v){let r=document.createElement("button");r.type="button",r.dataset.board=e.key,r.textContent=e.name,r.onclick=()=>{h!==e&&m(e)},d.append(r)}return g.onclick=q.onclick=()=>m(h),k.onclick=()=>f(u.hidden),o.onscroll=()=>f(!1),t.addEventListener("pointerdown",e=>{!k.contains(e.target)&&!u.contains(e.target)&&f(!1)},{signal:n}),t.addEventListener("keydown",e=>{e.key==="Escape"&&(u.hidden?p?.():f(!1))},{signal:n}),n?.addEventListener("abort",()=>t.replaceChildren(),{once:!0}),m(v.find(e=>e.key===i)??v[0]),()=>{if(!n?.aborted)return m(h)}}export{$ as openArcadeRanking};
