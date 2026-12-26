/*! © 摸鱼小镇 · 派大猩Pro · UID 32701083 · Toy 66018575907840 | 原创部分禁止擅自转载 / No unauthorized redistribution. */
import{E as $,c as L,f as q}from"./chunk-RUXIRJRQ.js";import"./chunk-T7XU5L3A.js";import"./chunk-3H3YFHXF.js";import{H as Y,I as K,da as j,h as N,m as Z}from"./chunk-P3DC44DT.js";import{b as C,c as _,g as I,t as k}from"./chunk-RT54H7UL.js";import"./chunk-3TEB4GSJ.js";var F=2.35*C,P=Math.ceil(2/F)+2,D=P*P;function H(i,r,a){let e=new K(new Float32Array(3*r),3).setUsage(Z);i.setAttribute(a,e);let t=new Float32Array(3*r);function s(m){let o=0,n=m*3;for(;o<n&&t[o]===e.array[o];)o++;if(o!==n){for(;t[n-1]===e.array[n-1];)n--;e.array.set(t.subarray(o,n),o);for(let f of e.updateRanges)o=Math.min(o,f.start),n=Math.max(n,f.start+f.count);e.clearUpdateRanges(),e.addUpdateRange(o,n-o),e.needsUpdate=!0}}return{out:t,upload:s}}function ee(){let i=new Int32Array(D*24),r,a,e,t,s,m=-1,o=-1,n=!0;return(f,u,T,R=!0)=>{let{geometry:X,count:p,instanceMatrix:{array:h,count:x}}=f;if((!r||r.length<x)&&(r=new Int32Array(x),a=new Int32Array(x),e=new Float32Array(x),t=H(X,x,"coinCover"),s=H(X,x,"coinCoverB"),o=-1),n||=R,!T&&p===o&&(!n||u>=m&&u-m<.062))return;n=!1,o=p,m=u;let b=t.out,w=s.out;i.fill(-1);for(let d=0,c=12;d<p;d++,c+=16){a[d]=-1;let g=h[c+1],l=((g>k.top?k.top+(g-k.top)/q:g)-I)/_,v=Math.floor(l/2);if(v<0||v>=23||Math.abs(h[c-7])<.8*_||Math.abs(h[c])>1||Math.abs(h[c+2])>1)continue;let S=1+Math.floor((1+h[c])/F)+P*(1+Math.floor((1+h[c+2])/F)),y=v*D+S;e[d]=l,a[d]=y,r[d]=i[y],i[y]=d}b.fill(0,0,p*3),w.fill(0,0,p*3);for(let d=0,c=12;d<p;d++,c+=16){let g=a[d];if(g<0)continue;let l=3*d;for(let v=g;v<=g+D;v+=D)for(let S=v-P;S<=v+P;S+=P)for(let y=S-1;y<=S+1;y++)for(let M=i[y];M>=0;M=r[M]){let U=e[M]-e[d];if(U<.55||U>=1.8)continue;let B=M*16+12,A=(h[B]-h[c])*L/C,O=(h[B+2]-h[c+2])/C,G=A*A+O*O;if(G>=5.3)continue;let E=(1-G/5.3)*Math.min(1,(1.8-U)/.7);if(E<=w[l+2])continue;let z=w;E>b[l+2]&&(w[l]=b[l],w[l+1]=b[l+1],w[l+2]=b[l+2],z=b),z[l]=A,z[l+1]=O,z[l+2]=E}}t.upload(p),s.upload(p)}}var V=i=>Math.max(0,Math.min(1,i));function oe(){let r=new Uint8Array(262144),a=(t,s)=>Math.exp(-((t/s)**2));for(let t=0;t<256;t++)for(let s=0;s<256;s++){let m=(s+.5)*2/256-1,o=(t+.5)*2/256-1,n=Math.sqrt(Math.max(0,1-m*m-o*o)),f=2*m*n,u=2*o*n,T=2*n*n-1,R=.081+.18*(u+1)/2+.85*a(u+.58*f-.68,.27)+.62*a(f-.45*u+.73,.18)+.8*a(u-.23*f+.66,.14)+.38*a(f+u+.25,.32)*a(T+.75,.32)+.48*(1-n)**3;r.set([255*V(R*.94),255*V(R*.982),255*V(R*1.07),255],4*(s+t*256))}let e=new Y(r,256,256);return e.needsUpdate=!0,e.minFilter=e.magFilter=N,e}var te=oe();async function Me(i,r,a){let e=await new j().loadAsync(r);if(a.aborted){e.dispose();return}e.anisotropy=4,a.addEventListener("abort",()=>e.dispose(),{once:!0}),se(i,e)}var ie=`
 varying vec3 diePoint,dieX,dieZ;
 varying float polishShift,cabinetLight;
 varying vec3 cover,secondCover;
`,ne=`
 float raised=0.,reliefEdge=0.,reliefOutline=0.;
 float dieRadius,lip;
 vec3 dieOffset;
 if(coinSilver>.5){
  dieRadius=length(diePoint.xz);
  lip=smoothstep(.852,.935,dieRadius);
  dieOffset=diePoint.x*dieX+diePoint.z*dieZ;
  float footprint=max(length(dFdx(diePoint.xz)),length(dFdy(diePoint.xz)));
  if(abs(diePoint.y)>.405){
   float side=sign(diePoint.y);
   vec2 uvDie=vec2(.25+.25*diePoint.x+(side<0.?.5:0.),.5-.5*side*diePoint.z);
   vec3 h=texture2D(dieRelief,uvDie,-.42).rgb;
   // The normal channels average towards neutral at tray scale. The blue
   // height channel still carries the fish and numeral in the same mip.
   // A tap towards the key picks out their lit and recessed edges.
   vec3 keyDirection=vec3(-.69,.58,-.57);
   vec2 keyUV=vec2(.25*dot(dieX,keyDirection),-.5*side*dot(dieZ,keyDirection));
   float span=clamp(footprint*.7,.018,.13);
   float neighbour=texture2D(dieRelief,uvDie+keyUV*span,-.42).b;
   float small=smoothstep(.026,.105,footprint);
   raised=smoothstep(.605,.846,h.b);
   reliefEdge=clamp((h.b-neighbour)*3.6,-1.,1.)*mix(.54,1.,small);
   reliefOutline=4.*raised*(1.-raised)*mix(.55,1.,small);
   vec3 relief=(h.x-.5)*dieX-(h.y-.5)*dieZ*side;
   normal=normalize(normal+relief*2.2+dieOffset*(.054+.21*lip));
  }else{
   float angle=atan(diePoint.z,diePoint.x);
   float wave=sin(128.*angle)*clamp(1.-fwidth(angle)*17.5,0.,1.);
   normal=normalize(normal+.52*wave*(dieZ*diePoint.x-dieX*diePoint.z));
  }
  diffuseColor.rgb=vec3(.89);
  metalnessFactor=.94;
  roughnessFactor=mix(.32,.195,max(raised,lip))+.01*polishShift;
 }else{
  #include <normal_fragment_maps>
 }
`,ae=`
 float dieShadow(vec3 c){
  float d2=dot(c.xy,c.xy);
  float edge=1.-smoothstep(.87,1.42,d2);
  float ambient=1.-smoothstep(.92,2.05,d2);
  return c.z*(.48*edge+.18*ambient);
 }
`,re=`
 if(coinSilver>.5){
  vec3 V=normalize(vViewPosition);
  vec3 X=normalize(vec3(V.z,0.,-V.x)),Y=cross(V,X);
  float energy=dot(totalDiffuse+totalSpecular,weights);
  #ifndef USE_ENVMAP
   // Embedded WebGL without half-float render targets has no PMREM.
   vec2 viewN=vec2(dot(normal,X),dot(normal,Y));
   energy+=dot(texture2D(silverStudio,viewN*.493+.5).rgb,weights);
  #endif
  // Roll off hot light sources before the display tone mapper. The wide
  // right-hand window stays fixed in view space while the relief turns.
  energy/=1.+.65*energy;
  float direction=dot(reflect(-V,normal),X);
  float across=dot(dieOffset,X)+.23*dot(dieOffset,Y);
  float softbox=smoothstep(-.65,.76,across+.73*direction+.045*polishShift);
  float field=.112+.238*softbox+.226*energy;
  field=(field+.242*raised)*(1.-.57*reliefOutline);
  field*=1.-.64*max(-reliefEdge,0.);
  field+=.76*max(reliefEdge,0.);
  float groove=1.-smoothstep(.013,.07,abs(dieRadius-.82));
  field*=1.-.45*groove;
  float highlight=smoothstep(.26,.87,abs(across-.26*dot(dieOffset,Y)));
  field=mix(field,.235+.64*energy+highlight*.88,lip);
  if(abs(diePoint.y)<=.405){
   float shoulder=smoothstep(.22,.39,abs(diePoint.y));
   field=.057+.175*energy+shoulder*(.17+.19*highlight);
  }
  // Remove the old painted-coin tint from the bay before introducing a
  // small, stable mint variation. Keep the shelf and runner shadows.
  float bay=vBayLight;
  #ifdef USE_COLOR
   bay/=mix(1.,.85+.25*polishShift,vTrayLight*(1.-min(1.,vCoinRow)));
  #endif
  float light=mix(1.,.82+.18*exposed,vTrayLight)*mix(.26,1.,bay);
  light*=mix(1.,cabinetLight,.58+.42*vTrayLight);
  float visibility=(1.-dieShadow(cover))*(1.-dieShadow(secondCover));
  float finishGain=(.76+silverGain)*(1.+.045*polishShift);
  outgoingLight=vec3(.976,.989,1.)*field*light*visibility*finishGain;
 }
`;function se(i,r){i.userData.silverContacts=ee();let a=i.onBeforeCompile,e=i.customProgramCacheKey();i.customProgramCacheKey=()=>e+"-silver-struck-v4",i.onBeforeCompile=t=>{a.call(i,t),t.uniforms.dieRelief={value:r},t.uniforms.silverStudio={value:te},t.uniforms.silverGain={get value(){return i.emissiveIntensity}},t.vertexShader=ie+`uniform float coinSilver;
attribute vec3 coinCover,coinCoverB;
`+t.vertexShader.replace("#include <begin_vertex>",`
   #include <begin_vertex>
   if(coinSilver>.5){
   diePoint=position;
   // Fixed cabinet window, independent of die rotation and serial order.
   cabinetLight=mix(.54,1.34,smoothstep(-.76,.76,instanceMatrix[3].x));
   vec3 localRim=mat3(instanceMatrix)*position;
   vec2 contactPoint=localRim.xz*vec2(${L},1.)/${C};
   cover=vec3(contactPoint-coinCover.xy,coinCover.z);
   secondCover=vec3(contactPoint-coinCoverB.xy,coinCoverB.z);
   polishShift=0.;
   #ifdef USE_INSTANCING_COLOR
    polishShift=2.*clamp((instanceColor.r-.62)*2.65,0.,1.)-1.;
   #endif
   mat3 basis=mat3(modelViewMatrix*instanceMatrix);
   dieX=normalize(basis[0]);dieZ=normalize(basis[2]);
   }
  `);let s=t.uniforms.stampGlyphs?$:"#include <opaque_fragment>";t.fragmentShader=`#define STRUCK_SILVER
`+ie+`uniform sampler2D dieRelief,silverStudio;
uniform float silverGain;
`+ae+t.fragmentShader.replace("#include <normal_fragment_maps>",ne).replace(s,re+s)},i.needsUpdate=!0}export{se as applySilver,Me as installSilver};
