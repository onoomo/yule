/*! © 摸鱼小镇 · 派大猩Pro · UID 32701083 · Toy 66018575907840 | 原创部分禁止擅自转载 / No unauthorized redistribution. */
var c=Float32Array.from({length:256},(a,e)=>{let t=(e-128)/127;return Math.sign(t)*(256**Math.abs(t)-1)/255});function f(a,e){let t=atob(e),o=a.createBuffer(1,t.length,24e3),r=o.getChannelData(0);for(let n=0;n<t.length;n++)r[n]=c[t.charCodeAt(n)];return o}export{f as a};
