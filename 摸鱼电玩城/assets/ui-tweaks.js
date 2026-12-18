/* ui-tweaks.js — 离线版界面调整
 * 1) 资料设置弹窗：去掉「免责声明」按钮、错误状态栏
 * 2) 顶栏仅显示头像（隐身=隐身头像 mask:8；非隐身=自定义头像）
 * 3) 「更新资料」按钮改为离线自定义编辑：输昵称 + 选内置头像，保存后刷新生效
 */
(function(){
  "use strict";
  var KEY="moyu_wallet_state_v1";
  var DEFAULT_NICK="本地玩家";
  function jget(k,fb){try{var v=localStorage.getItem(k);return v===null?fb:v}catch(e){return fb}}
  function readState(){ try{return JSON.parse(jget(KEY,"null"))||{}}catch(e){return {}} }

  // 顶栏头像：隐身→隐身头像(mask:8)；非隐身→自定义头像(更新资料里选的 mask:N)，没设置则隐藏
  function syncProfile(){
    var o=readState();
    var incog=o.incognito!==false;
    var rp=o.realProfile;
    window.__moyuProfile=incog
      ? ((o.maskProfile&&o.maskProfile.nickname)?o.maskProfile:{nickname:"摸鱼玩家",avatar:"mask:8"})
      : ((rp&&rp.nickname&&/^mask:\d$/.test(rp.avatar||""))?{nickname:rp.nickname,avatar:rp.avatar}:null);
    window.__moyuTopbarAvatar=incog
      ? "mask:8"
      : ((rp&&/^mask:\d$/.test(rp.avatar||""))?rp.avatar:null);
  }

  function atlasEl(){
    return document.querySelector('meta[name="mask-atlas"]');
  }
  // 把 atlas 头像(mask:N)画到指定 img 上
  function paintAtlas(img,avatar){
    var m=/^mask:(\d)$/.exec(avatar||"");
    var atlas=atlasEl();
    if(!(atlas&&m)) return false;
    img.hidden=false;
    img.style.objectPosition=(Number(m[1])*100/9)+"% center";
    if(img.getAttribute("src")!==atlas.content) img.src=atlas.content;
    return true;
  }

  function applyTweaks(){
    // 1) 去掉免责声明按钮/错误状态栏
    var privacy=document.getElementById("profile-privacy");
    if(privacy) privacy.style.setProperty("display","none","important");
    var status=document.getElementById("profile-status");
    if(status){
      status.style.setProperty("display","none","important");
      if(/暂时无法更新|无法更新|请稍后重试/.test(status.textContent||"")) status.textContent="";
    }

    // 2) 顶栏：隐身显示隐身头像；非隐身显示自定义头像，没有则整体隐藏
    var badge=document.querySelector(".player-badge");
    if(badge){
      var topAv=window.__moyuTopbarAvatar;
      if(topAv){
        badge.style.setProperty("display","flex","important");
        var img=badge.querySelector("img");
        if(!img){ img=document.createElement("img"); img.alt=""; img.referrerPolicy="no-referrer"; badge.prepend(img); }
        if(paintAtlas(img,topAv)){
          var use=badge.querySelector("svg use");
          if(use) use.setAttribute("href","#pillow-avatar");
        }
      }else{
        badge.style.setProperty("display","none","important");
      }
    }

    // 3) 资料设置弹窗的头像：显示当前身份（atlas 头像时用 img 画）
    var faceImg=document.querySelector(".profile-face img");
    if(faceImg && window.__moyuProfile){
      paintAtlas(faceImg,window.__moyuProfile.avatar);
    }
    var faceSvgUse=document.querySelector(".profile-face svg use");
    if(faceSvgUse && window.__moyuProfile){
      faceSvgUse.setAttribute("href","#pillow-avatar");
    }
  }

  /* ---------- 「更新资料」离线自定义编辑 ---------- */
  function ensureEditor(){
    if(document.getElementById("offline-profile-editor")) return;
    var wrap=document.createElement("dialog");
    wrap.id="offline-profile-editor";
    wrap.innerHTML=
      '<div style="position:fixed;inset:0;background:#0b133480;display:flex;align-items:center;justify-content:center;z-index:9999">'
      +'<div style="width:min(320px,88vw);background:linear-gradient(160deg,#334593,#201f55 46%,#141839);border:1px solid #8ba2ff;border-radius:20px;padding:20px 18px;color:#fff;font-family:inherit">'
      +'<div style="text-align:center;font-size:18px;font-weight:700;letter-spacing:.06em;margin-bottom:14px">自定义资料</div>'
      +'<label style="display:block;font-size:13px;color:#c9d4ff;margin:0 0 6px">昵称（最多 12 字）</label>'
      +'<input id="ope-nick" maxlength="12" placeholder="输入昵称" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid #8ba2ff;background:#13194388;color:#fff;font-size:15px;outline:none">'
      +'<div style="font-size:13px;color:#c9d4ff;margin:14px 0 8px">选一个头像</div>'
      +'<div id="ope-avatars" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px"></div>'
      +'<div style="display:flex;gap:10px;margin-top:16px">'
      +'<button id="ope-cancel" type="button" style="flex:1;padding:10px 0;border-radius:12px;border:1px solid #8ba2ff;background:#13194388;color:#edf1ff;font-size:15px">取消</button>'
      +'<button id="ope-save" type="button" style="flex:1.4;padding:10px 0;border-radius:12px;border:none;background:linear-gradient(180deg,#ffe27a,#ffc63c);color:#4a2f00;font-size:15px;font-weight:700">保存</button>'
      +'</div></div></div>';
    document.body.appendChild(wrap);
    var atlas=atlasEl();
    var grid=wrap.querySelector("#ope-avatars");
    var sel="mask:8";
    if(atlas){
      for(var i=0;i<10;i++){
        (function(i){
          var c=document.createElement("div");
          c.className="ope-av";
          c.setAttribute("data-av","mask:"+i);
          c.style.cssText="width:44px;height:44px;border-radius:50%;cursor:pointer;border:2px solid transparent;"
            +"background-image:url('"+atlas.content+"');background-size:1000% 100%;"
            +"background-position:"+(i*100/9)+"% center;background-color:#20265a";
          c.addEventListener("click",function(){
            sel="mask:"+i;
            grid.querySelectorAll(".ope-av").forEach(function(x){x.style.borderColor="transparent"});
            c.style.borderColor="#ffe27a";
          });
          grid.appendChild(c);
        })(i);
      }
    }
    wrap.addEventListener("click",function(e){
      if(e.target===wrap.querySelector("div")) closeEditor();
    });
    wrap.querySelector("#ope-cancel").addEventListener("click",closeEditor);
    wrap.querySelector("#ope-save").addEventListener("click",function(){
      var nick=(wrap.querySelector("#ope-nick").value||"").trim().slice(0,12)||DEFAULT_NICK;
      var o=readState();
      o.realProfile={nickname:nick,avatar:sel};
      o.incognito=false;
      o.maskVersion=(Number(o.maskVersion)||0)+1;
      try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}
      // 同步后端（保持协议一致），完成后刷新让会话读到新资料
      try{
        fetch("https://bz.api.cd2.cn/sbmyj/play/wallet/profile",{
          method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({profile:{nickname:nick,avatar:sel},publish:true,version:o.maskVersion})
        }).catch(function(){}).finally(function(){location.reload()});
      }catch(e){ location.reload(); }
      closeEditor();
    });
  }
  function openEditor(){
    ensureEditor();
    var o=readState();
    var dlg=document.getElementById("offline-profile-editor");
    dlg.querySelector("#ope-nick").value=(o.realProfile&&o.realProfile.nickname)||DEFAULT_NICK;
    var cur=(o.realProfile&&/^mask:\d$/.test(o.realProfile.avatar||""))?o.realProfile.avatar:"mask:8";
    dlg.querySelectorAll(".ope-av").forEach(function(x){
      x.style.borderColor=(x.getAttribute("data-av")===cur)?"#ffe27a":"transparent";
    });
    dlg.showModal();
  }
  function closeEditor(){
    var dlg=document.getElementById("offline-profile-editor");
    if(dlg&&dlg.open) dlg.close();
  }
  // 拦截官方「更新资料」按钮 → 打开自定义编辑（不走原同步链路）
  document.addEventListener("click",function(e){
    var btn=e.target&&e.target.closest?e.target.closest("#profile-sync"):null;
    if(!btn) return;
    e.preventDefault(); e.stopPropagation();
    openEditor();
  },true);

  // —— 顶栏紧凑布局 ——
  // 进游戏背景跟随已购皮肤：data-office-skin 为 classic/缺省（未选皮肤）→ 推币机机台图；
  // 选了其他皮肤 → 移除覆盖，官方皮肤背景生效
  var BG_RULE="body:before{background:radial-gradient(ellipse at 50% 53%,#1b204330 16%,#1d19430c 48%,#0b13343a),url('./assets/machine-2dd7f6239fa7.webp') center 50%/cover no-repeat!important}";
  function updateBgCss(){
    var st=document.getElementById("offline-bg-css");
    if(!st){ st=document.createElement("style"); st.id="offline-bg-css"; (document.head||document.documentElement).appendChild(st); }
    var os="";
    try{ os=(document.body&&document.body.dataset&&document.body.dataset.officeSkin)||""; }catch(e){}
    st.textContent=(os===""||os==="classic")?BG_RULE:"";
  }
  function watchBg(){
    if(!document.body){ document.addEventListener("DOMContentLoaded",watchBg,{once:true}); return; }
    updateBgCss();
    try{ new MutationObserver(updateBgCss).observe(document.body,{attributes:true,attributeFilter:["data-office-skin"]}); }catch(e){}
  }
  function ensureCss(){
    if(document.getElementById("offline-topbar-css")) return;
    var st=document.createElement("style");
    st.id="offline-topbar-css";
    st.textContent=
      "#arcade-hall{--bar:40px!important}"
      +".lobby-bar{padding-top:0!important}"
      +"#viewport:before{background:transparent!important;filter:none!important}"
      +".lobby-bar{justify-content:flex-start!important}"
      +".wallet-badge{margin-left:auto!important;flex-shrink:0}"
      +".player-badge{gap:.4em!important;flex-shrink:0;min-width:0}"
      +".player-badge #player-name{display:none!important}"
      +".ope-av{border-radius:50%}"
      +"#office-hub nav .legacy-mode-btn{border-color:#ffce51!important;color:#ffce51!important}"
      +"#office-hub nav .legacy-mode-btn svg{width:1.15em;height:1.15em}"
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
  watchBg();

  /* ---------- 机台设置里注入「旧版」切换按钮 ---------- */
  var LEGACY_SVG='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
  function goLegacy(){
    try{ sessionStorage.setItem("moyu_mode","legacy"); }catch(e){}
    location.href="./legacy/index.html";
  }
  function injectLegacyButton(){
    var hub=document.getElementById("office-hub");
    if(!hub) return;
    var nav=hub.querySelector('nav[aria-label="\u673A\u53F0\u8BBE\u7F6E"]')||hub.querySelector("nav");
    if(!nav || nav.querySelector('[data-kind="legacy-mode"]')) return;
    var b=document.createElement("button");
    b.type="button";
    b.setAttribute("data-kind","legacy-mode");
    b.className="legacy-mode-btn";
    b.innerHTML=LEGACY_SVG+"<span>\u65E7\u7248</span>";
    b.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); goLegacy(); },true);
    nav.appendChild(b);
  }

  syncProfile();
  var tries=0;
  var timer=setInterval(function(){ syncProfile(); applyTweaks(); injectLegacyButton(); if(++tries>40) clearInterval(timer); },250);
  window.addEventListener("DOMContentLoaded",function(){syncProfile();applyTweaks();injectLegacyButton();});
  window.addEventListener("load",function(){syncProfile();applyTweaks();injectLegacyButton();});
  document.addEventListener("click",function(){setTimeout(function(){syncProfile();applyTweaks();injectLegacyButton();},60);},true);
  // 弹窗是动态 append 到 body 的，监听 body 直接子节点即可捕获到 #office-hub
  function watchHub(){
    if(!document.body){ document.addEventListener("DOMContentLoaded",watchHub,{once:true}); return; }
    injectLegacyButton();
    try{ new MutationObserver(injectLegacyButton).observe(document.body,{childList:true}); }catch(e){}
  }
  watchHub();
})();
