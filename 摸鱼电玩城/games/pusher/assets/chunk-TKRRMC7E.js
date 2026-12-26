/*! © 摸鱼小镇 · 派大猩Pro · UID 32701083 · Toy 66018575907840 | 原创部分禁止擅自转载 / No unauthorized redistribution. */
import{a as n}from"./chunk-FQFN3ADD.js";var r=(o,t)=>n.includes(t)&&o?.freeGames?.includes(t)===!0,e=o=>!!o?.freeGames&&!!(o.follow&&o.following!==!0||o.task),w=(o,t)=>r(o,t)||!!(o&&!e(o)&&(!o.follow||o.following===!0)&&(!o.task||o.unlocked.includes(t)));export{r as a,e as b,w as c};
