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
  function jset(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function readState(){ try{return JSON.parse(jget(KEY,"null"))||{}}catch(e){return {}} }

  /* ---------- 连投不暂停：中奖/开心30S 时自动继续 ----------
   * 官方在「中奖暂停」开启时，遇大奖或特殊玩法会弹 #win-choice（连投暂停），
   * 需要手动点「继续」。开关存在 localStorage['office-pusher.sound'] 的 pauseOnWin。
   * 这里强制关掉它，从源头杜绝弹窗；并用 MutationObserver 兜底自动点「继续」。 */
  var SOUND_KEY="office-pusher.sound";
  function disableWinPause(){
    var o={};try{o=JSON.parse(jget(SOUND_KEY,"{}"))||{}}catch(e){}
    if(o.pauseOnWin!==false){ o.pauseOnWin=false; jset(SOUND_KEY,JSON.stringify(o)); }
    // 同步把游戏内已渲染的开关关掉（若存在）
    try{
      var cb=document.getElementById("pause-on-win");
      if(cb&&cb.checked){ cb.checked=false; cb.dispatchEvent(new Event("change",{bubbles:true})); }
    }catch(e){}
  }
  function autoContinueWatch(){
    if(!document.body){ document.addEventListener("DOMContentLoaded",autoContinueWatch,{once:true}); return; }
    function clickContinue(){
      var d=document.getElementById("win-choice");
      if(d&&d.open){ var b=d.querySelector("[data-continue]"); if(b){ try{b.click()}catch(e){} } }
    }
    try{
      new MutationObserver(clickContinue).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["open"]});
    }catch(e){}
    var t=setInterval(function(){ disableWinPause(); clickContinue(); },400);
    setTimeout(function(){clearInterval(t);},15000);
  }
  disableWinPause();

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
        // 用 img 画内置头像时隐藏原 svg 头像，避免顶栏出现两个头像
        var badgeSvg=badge.querySelector("svg");
        if(paintAtlas(img,topAv)){
          if(badgeSvg) badgeSvg.style.setProperty("display","none","important");
        }else if(badgeSvg){
          badgeSvg.style.removeProperty("display");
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

  /* ---------- 隐身开关本地兜底 ----------
   * 官方 #profile-incognito 点击走 _("sync")/ _("hide")，会调后端并 D(!0) 禁用全部按钮；
   * 离线真机上若该 async 卡住，开关会永久停在禁用态（表现为「完全点不动」）。
   * 这里在捕获阶段直接接管开关：本地切换 incognito 并立即更新 UI，绕开可能卡住的后端流程。 */
  function toggleIncognitoLocal(){
    var o=readState();
    var next=o.incognito===false; // 当前隐身(true) -> 关闭；当前非隐身(false) -> 开启
    o.incognito=next;
    o.maskVersion=(Number(o.maskVersion)||0)+1;
    if(next){ o.maskProfile={nickname:"摸鱼玩家",avatar:"mask:8"}; }
    else { o.maskProfile=null; }
    try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){}
    syncProfile();
    // 立即同步弹窗 UI，不依赖官方 k()/refresh
    try{
      var btn=document.getElementById("profile-incognito");
      if(btn) btn.setAttribute("aria-checked",String(next));
      var name=document.getElementById("profile-name");
      if(name) name.textContent=next?"摸鱼玩家":((o.realProfile&&o.realProfile.nickname)||"本地玩家");
      var badge=document.getElementById("profile-badge");
      if(badge) badge.hidden=!next;
      var hint=document.getElementById("profile-hint");
      if(hint) hint.textContent=next?"每次切换都会更换昵称和头像。":"当前使用已同步的 B 站头像和昵称。";
      var syncBtn=document.getElementById("profile-sync");
      if(syncBtn){
        syncBtn.toggleAttribute("data-reroll",next);
        var sp=syncBtn.querySelector("span");
        if(sp) sp.textContent=next?"切换随机身份":"更新资料";
      }
      var st=document.getElementById("profile-status");
      if(st) st.textContent="";
    }catch(e){}
    applyTweaks();
  }
  document.addEventListener("click",function(e){
    var btn=e.target&&e.target.closest?e.target.closest("#profile-incognito"):null;
    if(!btn) return;
    e.preventDefault(); e.stopPropagation();
    toggleIncognitoLocal();
  },true);

  // —— 顶栏紧凑布局 ——
  // 已去掉默认静态推币机加载图：加载阶段不再注入 machine 背景图，3D 就绪后直接呈现当前皮肤机器。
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
      +"#office-hub nav .help-mode-btn{border-color:#7ee0c0!important;color:#7ee0c0!important}"
      +"#office-hub nav .help-mode-btn svg{width:1.15em;height:1.15em}"
      +"#moyu-help-panel{width:min(430px,92vw)}"
      // 离线版：隐藏右上角「已保存」提示条 + 资料设置弹窗底部「想用自己的头像和昵称？同步 B 站资料」整行
      +".save-note{display:none!important}"
      +"#profile-mask-hint{display:none!important}"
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

  /* ---------- 机台设置「说明」：玩法 / 概率面板 ---------- */
  var HELP_SVG='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.7 9a2.4 2.4 0 1 1 3.5 2.1c-.8.4-1.2 1-1.2 1.9"/><path d="M12 17h.01"/></svg>';
  function buildHelpDialog(){
    if(document.getElementById("moyu-help-panel")) return;
    var d=document.createElement("dialog");
    d.id="moyu-help-panel";
    d.className="cab-notice";
    d.innerHTML=
      '<form method="dialog">'
      +'<h2 id="moyu-help-title">玩法说明</h2>'
      +'<div style="max-height:62vh;overflow:auto;padding-right:4px;font-size:13px;line-height:1.65;color:#e8edff">'
      +'<p style="margin:0 0 8px;color:#c9d4ff">停下雨刷，瞄准亮灯出口，穿过 SPIN 让九宫格开转。开转结果按下列官方概率<b>自然随机</b>生成：</p>'
      +'<table style="width:100%;border-collapse:collapse;font-size:12.5px;margin:0 0 10px">'
      +'<thead><tr><th style="text-align:left;padding:5px 6px;border-bottom:1px solid #8ba2ff66">奖项</th>'
      +'<th style="text-align:right;padding:5px 6px;border-bottom:1px solid #8ba2ff66">概率</th>'
      +'<th style="text-align:right;padding:5px 6px;border-bottom:1px solid #8ba2ff66">基础奖励</th></tr></thead><tbody>'
      +hr("老板","1.5%","三连彩蛋")+hr("开心 30S","1%","三连彩蛋")
      +hr("水果","0.6%","奖励")+hr("堆叠","0.4%","奖励")
      +hr("连线（三消）","5%","6~15 币")+hr("JP1","0.15%","500 币")
      +hr("JP2","0.045%","1000 币")+hr("JP3","0.012%","2000 币")
      +hr("ALL","0.003%","3000 币")
      +'</tbody></table>'
      +'<p style="margin:0 0 6px"><b style="color:#ffe27a">连线</b>：基础 5%，每空转一次 +2%，最高 30%；连续空转 5~8 次内必有保底连线。</p>'
      +'<p style="margin:0 0 6px"><b style="color:#ffe27a">JP 奖池</b>：四个奖池随投币累计，概率最高上浮 25%，中出后对应奖池重置。</p>'
      +'<p style="margin:0 0 6px"><b style="color:#ffe27a">普通三连</b>：按符号给 6~15 币；老板 / 开心 30S 为彩蛋三连。</p>'
      +'<p style="margin:0 0 6px"><b style="color:#ffe27a">待转灯</b>：表示排队等待的旋转次数，超过四次时显示总数（如「待转 ×6」）；只有机器运行中投币才会排队，否则立即转完并扣除。</p>'
      +'<p style="margin:8px 0 0;color:#9fb0e8;font-size:12px">即玩：100 币开局，退出不保存。进入游戏：自动保存摸鱼币和进度。</p>'
      +'</div>'
      +'<button type="submit" class="action">知道了</button>'
      +'</form>';
    document.body.appendChild(d);
  }
  function hr(a,b,c){
    return '<tr><td style="padding:5px 6px;border-bottom:1px solid #ffffff14">'+a+'</td>'
      +'<td style="text-align:right;padding:5px 6px;border-bottom:1px solid #ffffff14;color:#ffe27a">'+b+'</td>'
      +'<td style="text-align:right;padding:5px 6px;border-bottom:1px solid #ffffff14">'+c+'</td></tr>';
  }
  function openHelp(){
    buildHelpDialog();
    var d=document.getElementById("moyu-help-panel");
    if(d && !d.open) d.showModal();
  }
  function injectHelpButton(){
    var hub=document.getElementById("office-hub");
    if(!hub) return;
    var nav=hub.querySelector('nav[aria-label="\u673A\u53F0\u8BBE\u7F6E"]')||hub.querySelector("nav");
    if(!nav || nav.querySelector('[data-kind="help-mode"]')) return;
    var b=document.createElement("button");
    b.type="button";
    b.setAttribute("data-kind","help-mode");
    b.className="help-mode-btn";
    b.innerHTML=HELP_SVG+"<span>\u8BF4\u660E</span>";
    b.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); openHelp(); },true);
    nav.appendChild(b);
  }
  function injectNavButtons(){ injectLegacyButton(); injectHelpButton(); }

  syncProfile();
  autoContinueWatch();
  var tries=0;
  var timer=setInterval(function(){ syncProfile(); applyTweaks(); injectNavButtons(); if(++tries>40) clearInterval(timer); },250);
  window.addEventListener("DOMContentLoaded",function(){syncProfile();applyTweaks();injectNavButtons();});
  window.addEventListener("load",function(){syncProfile();applyTweaks();injectNavButtons();});
  document.addEventListener("click",function(){setTimeout(function(){syncProfile();applyTweaks();injectNavButtons();},60);},true);
  // 弹窗是动态 append 到 body 的，监听 body 直接子节点即可捕获到 #office-hub
  function watchHub(){
    if(!document.body){ document.addEventListener("DOMContentLoaded",watchHub,{once:true}); return; }
    injectNavButtons();
    try{ new MutationObserver(injectNavButtons).observe(document.body,{childList:true}); }catch(e){}
  }
  watchHub();
})();
