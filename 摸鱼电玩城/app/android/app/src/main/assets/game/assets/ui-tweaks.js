/* ui-tweaks.js — 离线版界面调整
 * 1) 资料设置弹窗：去掉「免责声明」按钮、「想用自己的头像和昵称？同步B站资料」、错误状态栏
 * 2) 顶栏显示玩家头像+昵称（随机身份），填补空白
 * 3) 隐身模式保持开启（随机身份即隐身身份）
 */
(function(){
  "use strict";
  var KEY="moyu_wallet_state_v1";
  function jget(k,fb){try{var v=localStorage.getItem(k);return v===null?fb:v}catch(e){return fb}}

  function syncProfile(){
    var o=null;
    try{o=JSON.parse(jget(KEY,"null"))}catch(e){}
    window.__moyuProfile=(o&&o.maskProfile)?o.maskProfile:null;
  }

  function applyTweaks(){
    // 1) 去掉三处文案/控件
    var privacy=document.getElementById("profile-privacy");
    if(privacy) privacy.style.setProperty("display","none","important");
    var maskHint=document.getElementById("profile-mask-hint");
    if(maskHint) maskHint.style.setProperty("display","none","important");
    var status=document.getElementById("profile-status");
    if(status){
      status.style.setProperty("display","none","important");
      if(/暂时无法更新|无法更新|请稍后重试/.test(status.textContent||"")) status.textContent="";
    }

    // 2) 顶栏显示随机身份（头像 + 昵称），填补空白
    var badge=document.querySelector(".player-badge");
    if(badge){
      badge.style.setProperty("display","flex","important");
      var prof=window.__moyuProfile;
      var name=document.getElementById("player-name");
      // 去掉昵称：仅保留头像，不显示昵称文字
      if(name) name.style.setProperty("display","none","important");
      if(prof){
        var m=/^mask:(\d)$/.exec(prof.avatar||"");
        var atlas=document.querySelector('meta[name="mask-atlas"]');
        if(atlas && m){
          var img=badge.querySelector("img");
          if(!img){ img=document.createElement("img"); img.alt=""; img.referrerPolicy="no-referrer"; badge.prepend(img); }
          img.hidden=false;
          img.style.objectPosition=(Number(m[1])*100/9)+"% center";
          var src=atlas.content;
          if(img.getAttribute("src")!==src) img.src=src;
          var use=badge.querySelector("svg use");
          if(use) use.setAttribute("href","#pillow-avatar");
        }
      }
    }
  }


  // —— 顶栏紧凑布局：窄屏下缩小 logo/钱包/身份牌，避免相互遮挡 ——
  function ensureCss(){
    if(document.getElementById("offline-topbar-css")) return;
    var st=document.createElement("style");
    st.id="offline-topbar-css";
    st.textContent=
      // —— 顶栏高度改窄：强制覆盖 #arcade-hall 的 --bar（压过所有媒体查询） ——
      "#arcade-hall{--bar:40px!important}"
      // 顶栏整行顶到屏幕最顶端：去掉 padding-top(=状态栏/安全区高度)，让 logo/摸鱼币/头像与状态栏同处顶部
      +".lobby-bar{padding-top:0!important}"
      // 离线版：恢复开机加载文字（"装好图案…"进度弹窗），#status 保持默认显示
      // 游戏场景背景换成推币机机台图：覆盖 viewer.js 设置的 office-reef 深蓝海底
      // loader 进度条保留原样；大厅状态因无 content 不受此伪元素影响
      +"body:before{background:radial-gradient(ellipse at 50% 53%,#1b204330 16%,#1d19430c 48%,#0b13343a),url('./assets/machine-2dd7f6239fa7.webp') center 50%/cover no-repeat!important}"
      // 机台屏幕背板改为透明，让推币机背景完整显示（不影响 3D canvas 覆盖）
      +"#viewport:before{background:transparent!important;filter:none!important}"
      // 钱包贴最右：恢复官方 margin-left:auto，logo 与钱包之间留空
      +".lobby-bar{justify-content:flex-start!important}"
      +".wallet-badge{margin-left:auto!important;flex-shrink:0}"
      // 头像紧跟钱包右侧，隐藏昵称，仅留头像
      +".player-badge{gap:.4em!important;flex-shrink:0;min-width:0}"
      +".player-badge #player-name{display:none!important}"
      // 窄屏压缩尺寸，避免换行/遮挡
      +"@media(max-width:520px){"
      +".lobby-bar{gap:8px!important;padding-inline:8px!important}"
      +".wordmark{font-size:17px!important;gap:.1em!important;flex-shrink:0}"
      +".wordmark svg{width:1.5em!important;height:1.5em!important}"
      +".wallet-badge{font-size:12px!important;padding:.28em .5em .28em .35em!important;gap:.28em!important}"
      +".wallet-badge span{display:none!important}"
      +".wallet-badge strong{min-width:2.2ch!important}"
      +".player-badge svg,.player-badge img{width:1.9em!important;height:1.9em!important}"
      +"}";
    (document.head||document.documentElement).appendChild(st);
  }
  ensureCss();

  syncProfile();
  var tries=0;
  var timer=setInterval(function(){ syncProfile(); applyTweaks(); if(++tries>40) clearInterval(timer); },250);
  window.addEventListener("DOMContentLoaded",function(){syncProfile();applyTweaks();});
  window.addEventListener("load",function(){syncProfile();applyTweaks();});
  document.addEventListener("click",function(){setTimeout(function(){syncProfile();applyTweaks();},60);},true);
})();
