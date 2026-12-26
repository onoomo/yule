/*! © 摸鱼小镇 · 派大猩Pro · UID 32701083 · Toy 66018575907840 | 原创部分禁止擅自转载 / No unauthorized redistribution. */
var l=[[3,"\u94F6\u8FB9"],[5,"\u91D1\u8FB9"],[8,"\u661F\u8F89"]],c=l.at(-1)[0],m=a=>l.findLast(([r])=>a>=r)?.[1]??"\u57FA\u7840";function y(a){let r=Math.min(a,c),t=l.find(([o])=>o>r),n=t?"Lv."+t[0]+" \u89E3\u9501"+t[1]:"\u661F\u8F89\u5DF2\u89E3\u9501",i=Array.from({length:c},(o,M)=>{let s=M+1;return`<b${s===r?' aria-current="step"':s<r?' class="lit"':""}>${s}</b>`});return`<div class="gr-stages">
    <div>\u7B49\u7EA7 ${r} / ${c}<span>${n}</span></div>
    <div role="progressbar" aria-label="\u5361\u724C\u7B49\u7EA7" aria-valuemin="1" aria-valuemax="${c}" aria-valuenow="${r}">${i.join("")}</div>
  </div>`}var d=[[20,20,'<path d="M-1 1 1-1M0 20 20 0M19 21 21 19"/><circle cx="10" cy="10" r="1.7" fill="currentColor"/>'],[32,40,'<path d="M0 20 16 0 32 20 16 40Z"/><path fill="currentColor" d="M16 15 19 20 16 25 13 20Z"/>'],[42,24,'<path d="M0 24a21 21 0 0 1 42 0M5 24a16 16 0 0 1 32 0M10 24a11 11 0 0 1 22 0M15 24a6 6 0 0 1 12 0M0 12h4m34 0h4"/>'],[40,56,'<path d="M0 0 40 28 0 56ZM40 0 0 28 40 56ZM20 0V56"/><path d="M0 0H20V14L0 28ZM40 28V56H20V42Z" fill="currentColor" opacity=".38"/>'],[18,18,'<path d="M0 9H18M9 0V18" stroke-dasharray="1 3"/><circle cx="9" cy="9" r="2"/>'],[54,48,'<path d="M0 0Q0 24 27 48Q54 24 54 0M27 48Q10 23 27 0Q44 23 27 48ZM0 6Q24 18 27 48Q30 18 54 6M0 30 27 48 54 30"/>'],[82,74,'<path d="M0 44 22 54 49 26 56 6 82 44"/><g fill="currentColor"><circle cx="22" cy="54" r="2.6"/><circle cx="49" cy="26" r="2"/><circle cx="56" cy="6" r="1.6"/><circle cx="14" cy="14" r="1"/><circle cx="70" cy="63" r="1"/></g>'],[36,48,'<path d="M0 0 18 24 36 0M0 24 18 48 36 24M18 0V48"/><path fill="currentColor" opacity=".42" d="M0 24V0L18 24ZM36 24 18 48V24Z"/>']],e="M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z",h='<path d="M32 26H80L90 32H60L51 26M168 26H120L110 32H140L149 26M100 16 108 26 100 36 92 26Z"/>',p=`<g transform="translate(100 133)">
  <circle r="89" stroke-dasharray="1 5" stroke-width="4"/><circle r="84"/>
  <circle r="96" opacity=".5"/><path d="M-89-40 0-94 89-40M-89 40 0 94 89 40" opacity=".6"/>
</g>`,f=`<path fill="currentColor" d="M74 39 59 34H80L88 40H112L120 34H141L126 39 138 39 123 45H77L62 39Z"/>
  <path d="M21 56 47 36 70 60 40 49 21 69M179 56 153 36 130 60 160 49 179 69M18 152 36 216 77 231 43 204 18 152M182 152 164 216 123 231 157 204 182 152"/>
  <path d="M22 170 36 216 77 231 42 225ZM178 170 164 216 123 231 158 225Z" fill="currentColor" opacity=".6"/>`;function v(a,r="gr"){if(!a)return"";let t=Math.min(a,c),[n,i,o]=d[t-1];return`<svg class="gr-engraving" data-level="${t}" viewBox="0 0 200 280" aria-hidden="true" fill="none" stroke="currentColor">
    <defs><pattern id="${r}-motif-${t}" width="${n}" height="${i}" patternUnits="userSpaceOnUse" x="${100-n/2}">${o}</pattern></defs>
    <rect width="200" height="280" fill="url(#${r}-motif-${t})" stroke="none" opacity=".24"/>
    <path d="M32 13H168L186 31V249L168 267H32L14 249V31Z" opacity=".58"/>
    <g stroke-width="1.5">${t>=3?h:""}${t>=5?p:""}${t===8?f:""}</g>
    <g fill="currentColor" stroke="none">
      <path d="${e}" transform="translate(100 26) scale(.72)"/>
      ${t>=4?`<path d="${e}" transform="translate(32 70)"/><path d="${e}" transform="translate(164 212)"/>`:""}
      ${t>=6?`<path d="${e}" transform="translate(151 54) scale(1.2)"/><path d="${e}" transform="translate(31 222) scale(.7)"/>`:""}
    </g>
  </svg>`}export{m as a,y as b,v as c};
