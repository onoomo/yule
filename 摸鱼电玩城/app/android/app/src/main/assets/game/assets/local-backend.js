/* local-backend.js — 摸鱼电玩城新版：离线后端替身
 * 在 fetch 层拦截 bz.api.cd2.cn/sbmyj/play/* ，返回本地生成的合法响应，
 * 让推币/九宫格在纯离线状态也能开机、投币、结算。
 */
(function(){
  "use strict";
  var SYMS=["coffee","paper","phone","headphones","tea","gamepad","pillow","clock","fish","happy30","boss"];
  var normal=SYMS.slice(0,9); // 9个唯一合法符号，最贴近推币画面
  function rid(n){var a=new Uint8Array(n||16);try{crypto.getRandomValues(a)}catch(e){for(var i=0;i<a.length;i++)a[i]=Math.random()*256|0}return Array.from(a,function(x){return("0"+x.toString(16)).slice(-2)}).join("")}
  // 43位 base64url session
  function sess(){var c="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-",s="";for(var i=0;i<43;i++)s+=c[Math.floor(Math.random()*c.length)];return s}
  // JWT token: header.payload.sig, payload.sub 为 32hex
  function token(){
    function b64(o){return btoa(JSON.stringify(o)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
    return b64({alg:"none",typ:"JWT"})+"."+b64({sub:rid(16),exp:Math.floor(Date.now()/1000)+86400})+"."+b64({});
  }
  var TOKEN=token();
  var SESSION=sess(), EXPIRES=Math.floor(Date.now()/1000)+86400;
  // 本地存档（服务器钱包镜像）
  var LS=window.localStorage;
  function jget(k,fb){try{var v=LS.getItem(k);return v===null?fb:v}catch(e){return fb}}
  function jset(k,v){try{LS.setItem(k,v)}catch(e){}}
  var WALLET="moyu_backend_wallet_v1";
  function wallet(){try{var o=JSON.parse(jget(WALLET,"{}"));return o&&typeof o=="object"?o:{}}catch(e){return{}}}
  function saveWallet(o){jset(WALLET,JSON.stringify(o))}

  function hex32(){return rid(16)}
  function makeGrid(){var a=normal.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}

  function reply(body){
    return new Response(JSON.stringify(body),{status:200,headers:{"Content-Type":"application/json"}});
  }
  function err(status,type){return new Response(JSON.stringify({error:type||"server"}),{status:status,headers:{"Content-Type":"application/json"}});}

  function handle(url,init){
    var body={};try{body=JSON.parse(init.body||"{}")}catch(e){}
    var p=url.replace(/^https?:\/\/bz\.api\.cd2\.cn\/sbmyj\/play\//,"").replace(/^\//,"");
    window.__BACKEND_LOG__=window.__BACKEND_LOG__||[];
    window.__BACKEND_LOG__.push({ep:p,body:body});
    // session
    if(p==="session"){return reply({session:SESSION,expiresAt:EXPIRES});}
    if(p==="notice"){return reply({notice:{title:"离线版",body:"本地离线模式",updatedAt:new Date().toISOString()}});}
    // open -> seat(32hex)
    if(p==="open"){return reply({seat:hex32()});}
    // draw 推币结算
    if(p==="draw"){
      var id=body.id||hex32();
      return reply({
        id:id,
        grid:makeGrid(),
        luck:{dry:0,first:0},
        bonus:null,
        pay:{coins:0,winningCells:[],winningLines:[],jackpotIndices:[],multipliers:[]}
      });
    }
    // fruit 九宫格转动：steps 0..2*8-1
    if(p==="fruit"){
      var fid=body.id, round=body.round;
      return reply({id:fid,round:round,steps:Math.floor(Math.random()*16)});
    }
    // wallet/* 存档类：返回一个通用成功结构
    if(p.indexOf("wallet/")===0){
      var sub=p.slice(7);
      if(sub==="read"){return reply(wallet());}
      return reply({ok:true});
    }
    // entry/admit/profile/mining/mask/profit 等
    if(p==="entry"){return reply({ok:true});}
    if(p==="admit"){return reply({changed:false,game:body.game,unlocked:true});}
    if(p==="profile"){return reply({maskVersion:(body.version||0)+1,maskProfile:null,shared:true,hallProfile:{nickname:"摸鱼玩家",avatar:""}});}
    if(p==="mining"){return reply({ok:true,state:{}});}
    if(p==="profit"){return reply({list:[],total:0});}
    return reply({ok:true});
  }

  var origFetch=window.fetch;
  window.fetch=function(input,init){
    var u=typeof input==="string"?input:(input&&input.url)||"";
    if(u.indexOf("bz.api.cd2.cn/sbmyj/play/")>=0){
      try{return Promise.resolve(handle(u,init||{}))}catch(e){return Promise.reject(e)}
    }
    return origFetch.apply(this,arguments);
  };
  // 覆盖 SDK 的 getIdentityToken 为合法 JWT
  try{
    var toy=window.toy||(window.toy={});
    toy.getIdentityToken=function(){return Promise.resolve({token:TOKEN,expiresAt:EXPIRES});};
  }catch(e){}
  window.__LOCAL_BACKEND__=true;
})();
