/*! © 摸鱼小镇 · 派大猩Pro · UID 32701083 · Toy 66018575907840 | 原创部分禁止擅自转载 / No unauthorized redistribution. */
import{b as A}from"./chunk-T7XU5L3A.js";import{b as R}from"./chunk-3H3YFHXF.js";import{L as E,h as C}from"./chunk-P3DC44DT.js";import{C as g,K as h,L as z,P as u,Q as k,b as d,d as x,g as Y,h as F,j as p,l as c,m as w,t as s,y as L}from"./chunk-RT54H7UL.js";var q=5/8,st=116,a=q/(3/5),m=.78,y=m/p,H=1.068,T=t=>s.top+(t-s.top)*H,at={x:.747,y:T(x.y),z:x.z+.012,yaw:Math.PI/2,tilt:.73},l=y*a/H,M=.2165,pt=p,i=w(M,l),f=i+d+c.pinRadius,v=M+c.pivotY,S=v-c.bladeLength-d,W=t=>v+(t-v)*l,D=i+(f-i)*l,J=(W(S)-D)/(S-f);function K(t){return t>=S?W(t):t>=f?D+(t-f)*J:t>i?i+(t-i)*l:t}var Q=y*a,U=R.at(-1)-c.pinRadius;function V(t,e,n){if(t>=n)return 1;if(t<=e)return 0;let o=(t-e)/(n-e);return o*o*(3-2*o)}var ft=Y,lt=F-.047,_=z,$=.759,tt=.957,P=t=>$+(tt-t)*.102,dt=t=>P(t)+.006,Z=P(_)-.0015,et=(Z-.008)/h,b=.684;function xt(t){return m+(Z-m)*u(t)}function B(t){return b+(h*et-b)*u(t)}var gt=B,ht=[s.extendedFront];function ot(t){return B(t)/k(t)}function ut(t){if(t[13]>g&&t[14]<L){let e=V(t[13],g,U);t[12]*=y*e+b/p*(1-e);let n=1+(Q-1)*e;t[13]=K(t[13]);for(let o=0;o<=8;o+=4)t[o]*=n,t[o+1]*=n,t[o+2]*=n}else t[12]*=ot(t[14]);t[13]>s.top&&(t[13]=T(t[13])),t[0]/=a,t[4]/=a,t[8]/=a}var G="0123456789.\u4E07\u4EBF\u5146\u4EAC",nt=t=>t<=1?0:t<10?1:t<100?2:t<1e3?3:t<1e4?4:t<1e6?5:t<1e8?6:7;function Ft(t,e=[0,0,0]){if(t<=1)return e.fill(0);let n=t<1e4?String(t):A(t),o=0;for(let r=n.length-1;r>=0;r--)o=16*o+G.indexOf(n[r]);return e[0]=o%65536,e[1]=Math.floor(o/65536),e[2]=n.length+16*nt(t),e}function wt(){let t=document.createElement("canvas");t.width=t.height=512;let e=t.getContext("2d");e.fillStyle="#fff",e.font="1000 106px Arial, sans-serif",e.textAlign="center",e.textBaseline="middle";for(let[o,r]of[...G].entries()){let O=o%4*128+64,j=Math.floor(o/4)*128+68;e.fillText(r,O,j,106)}let n=new E(t);return n.magFilter=C,n.anisotropy=4,n}var Lt=`
  if(vStamp.z>0.){
    float grade=floor(vStamp.z/16.);
    float len=vStamp.z-16.*grade;
    vec3 band=grade<1.5?vec3(1.):grade<2.5?vec3(1.,.57,.03):
      grade<3.5?vec3(.04,1.,.40):grade<4.5?vec3(.05,.48,1.):
      grade<5.5?vec3(.73,.12,1.):grade<6.5?vec3(1.,.07,.025):
      .55+.45*cos(atan(face.y,face.x)+vec3(0.,2.1,4.2));
    if(grade==6.&&radius2>.87)band=vec3(1.,.63,.07);
    float ring=dieY<.2?.88:smoothstep(.52,.66,radius2)*(1.-smoothstep(.93,1.,radius2));
    outgoingLight=mix(outgoingLight,band*(.7+.7*shine),ring*.94);
    if(dieY>.2&&radius2<.68){
      vec2 mark=mat2(vFaceAxis,vec2(-vFaceAxis.y,vFaceAxis.x))*vec2(face.x,face.y*vFlip);
      float w=min(.72,1.63/len);
      float h=min(1.19,w*2.55);
      vec2 pos=vec2(mark.x/w+len*.5,mark.y/h+.5);
      float i=floor(pos.x);
      if(i>=0.&&i<len&&pos.y>0.&&pos.y<1.){
        float digit=mod(floor((i<4.?vStamp.x:vStamp.y)/exp2(4.*mod(i,4.))),16.);
        vec2 cell=vec2(mod(digit,4.),3.-floor(digit/4.));
        vec2 uv=(cell+vec2(.15+.7*fract(pos.x),pos.y))*.25;
        float ink=texture2D(stampGlyphs,uv,-1.0).a;
        float emboss=texture2D(stampGlyphs,uv+vec2(.005,.014),-1.0).a;
        outgoingLight=mix(outgoingLight,vec3(.025,.012,.006),max(.57,emboss));
        outgoingLight=mix(outgoingLight,vec3(1.5,1.32,.93),smoothstep(.15,.67,ink));
      }
    }
  }
`;export{q as a,st as b,a as c,m as d,y as e,H as f,T as g,at as h,l as i,M as j,pt as k,i as l,W as m,ft as n,lt as o,_ as p,$ as q,tt as r,dt as s,et as t,b as u,xt as v,B as w,gt as x,ht as y,ot as z,ut as A,nt as B,Ft as C,wt as D,Lt as E};
