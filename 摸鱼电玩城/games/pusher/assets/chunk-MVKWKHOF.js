/*! © 摸鱼小镇 · 派大猩Pro · UID 32701083 · Toy 66018575907840 | 原创部分禁止擅自转载 / No unauthorized redistribution. */
import{a as o,c as n}from"./chunk-J24CTVXY.js";import{i as s}from"./chunk-5LGCKEMQ.js";var l=a=>`<span class="cargo-art" data-art="${a}" aria-hidden="true"></span>`,p=a=>String(a+1).padStart(3,"0");function e({id:a,grade:r,quality:m},t,$,c="gr"){let i=o(t);return`<div class="ca-portrait" data-grade="${r}" data-finish="${i}" data-foil="${$}">
    ${n(t,c)}${s(r,a)}${l(a)}
    <b>${m} \xB7 Lv.${t.toLocaleString("zh-CN")}</b>
    <small>${i} \xB7 NO. ${p(a)}</small>
  </div>`}export{l as a,p as b,e as c};
