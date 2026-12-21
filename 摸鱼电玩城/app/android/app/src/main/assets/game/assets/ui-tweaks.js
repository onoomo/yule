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

  /* ---------- 每日摸鱼币：一天最多 3 次，每次 +1000，直接进钱包余额 ---------- */
  var DAILY="moyu_daily_coin_v1";
  // 一次性修复：旧版领取只涨计数、余额没实际到账，升级后重置今日计数让用户可重新领取
  if(!jget("moyu_daily_fix_v1",null)){
    try{ localStorage.removeItem(DAILY); }catch(e){}
    jset("moyu_daily_fix_v1","1");
  }
  function localDate(){
    var d=new Date();
    function p2(n){ return n<10?("0"+n):(""+n); }
    return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
  }
  function dailyState(){
    var o=null;
    try{ o=JSON.parse(jget(DAILY,"null")); }catch(e){}
    if(!o||o.date!==localDate()) o={date:localDate(),count:0};
    return o;
  }
  function addBalance(n){
    try{
      var o=readState();
      o.balance=(Number(o.balance)||0)+n;
      // 关键：wallet/read 返回的余额优先取 wallet_state.solo.balance（游戏上次写入的），
      // 必须把 solo 里的余额同步加上，否则领取后顶栏余额显示不变
      try{
        var ps=JSON.parse(typeof o.solo==="string"?o.solo:"null");
        if(ps&&typeof ps==="object"&&typeof ps.balance==="number"){
          ps.balance+=n;
          o.solo=JSON.stringify(ps);
        }
      }catch(e){}
      try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){}
      // 同步云存档副本里的 balance，保持两份存档一致
      var all=null;
      try{ all=JSON.parse(jget("moyu_local_cloud_v1","null")); }catch(e){}
      if(all&&typeof all==="object"&&typeof all.moyu_solo_v1==="string"){
        try{
          var s=JSON.parse(all.moyu_solo_v1);
          if(s&&typeof s==="object"&&typeof s.balance==="number"){
            s.balance+=n;
            all.moyu_solo_v1=JSON.stringify(s);
            jset("moyu_local_cloud_v1",JSON.stringify(all));
          }
        }catch(e){}
      }
      return o.balance;
    }catch(e){ return null; }
  }
  // 应用内美化确认弹窗（替代原生 confirm）：用户点「强制领取」时回调 onYes()
  function dailyConfirmModal(onYes){
    var wrap=document.createElement("div");
    wrap.style.cssText="position:fixed;inset:0;z-index:2147483000;background:rgba(4,8,26,.62);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center";
    var card=document.createElement("div");
    card.style.cssText="width:min(82vw,320px);border-radius:18px;padding:22px 20px 18px;background:linear-gradient(165deg,#1d2447,#141a35 60%,#10152c);border:1px solid #ffffff2e;box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.04) inset;text-align:center;font-family:inherit;transform:scale(.9);opacity:0;transition:transform .18s ease,opacity .18s ease";
    var icon=document.createElement("div");
    icon.style.cssText="width:52px;height:52px;margin:0 auto 12px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#ffe27a,#ffc63c);box-shadow:0 6px 18px rgba(255,198,60,.35)";
    icon.innerHTML='<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#4a2f00" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8"/><path d="M9 9h.01M15 9h.01"/></svg>';
    var title=document.createElement("div");
    title.style.cssText="font-size:16px;font-weight:800;color:#ffe27a;letter-spacing:1px;margin-bottom:8px";
    title.textContent="每日摸鱼币";
    var msg=document.createElement("div");
    msg.style.cssText="font-size:14px;color:#cfd6ff;line-height:1.7;margin-bottom:20px";
    msg.innerHTML="今日 3 次已领取完毕<br>是否<b style=\"color:#ffd35c\">强制领取</b> 1000 摸鱼币？";
    var btnRow=document.createElement("div");
    btnRow.style.cssText="display:flex;gap:10px";
    var no=document.createElement("button");
    no.type="button"; no.textContent="取消";
    no.style.cssText="flex:1;padding:11px 0;border-radius:12px;border:1px solid #ffffff2a;background:#ffffff14;color:#9aa6d8;font-size:14px;font-weight:700;cursor:pointer";
    var yes=document.createElement("button");
    yes.type="button"; yes.textContent="强制领取";
    yes.style.cssText="flex:1.3;padding:11px 0;border-radius:12px;border:none;background:linear-gradient(180deg,#ff9d7a,#ff6a3c);color:#3a1000;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 6px 16px rgba(255,106,60,.35)";
    var done=false;
    function close(v){
      if(done) return; done=true;
      card.style.transform="scale(.92)"; card.style.opacity="0";
      setTimeout(function(){ try{ wrap.remove(); }catch(e){} },160);
      if(v&&onYes) onYes();
    }
    yes.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); close(true); },true);
    no.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); close(false); },true);
    wrap.addEventListener("click",function(e){ if(e.target===wrap) close(false); },true);
    card.appendChild(icon); card.appendChild(title); card.appendChild(msg); card.appendChild(btnRow);
    btnRow.appendChild(no); btnRow.appendChild(yes);
    wrap.appendChild(card);
    // 优先挂到资料设置弹窗容器内部，确保盖在它上面（该弹窗有自己的层叠上下文）
    var mount=document.body;
    try{
      var pm=document.getElementById("profile-main");
      if(pm){
        var root=pm.closest("[class*=modal],[class*=dialog],[class*=overlay],[class*=popup],[class*=drawer],[class*=sheet]")||pm.parentElement;
        if(root) mount=root;
      }
    }catch(e){}
    mount.appendChild(wrap);
    requestAnimationFrame(function(){ card.style.transform="scale(1)"; card.style.opacity="1"; });
  }
  function injectDailyCoin(){
    var host=document.querySelector("#hall-consent");
    if(!host||host.querySelector("#moyu-daily-row")) return;
    var incog=host.querySelector("#profile-incognito");
    if(!incog) return;
    var row=incog.closest("label")||incog.parentElement;
    if(!row||!row.parentElement) return;
    var d=dailyState(), left=3-d.count;
    var el=document.createElement("div");
    el.id="moyu-daily-row";
    el.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 0;border-top:1px solid #ffffff24;font-size:14px;color:#cfd6ff";
    var lab=document.createElement("span");
    lab.style.cssText="display:flex;align-items:center;gap:6px;font-weight:600";
    lab.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#ffe27a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M8.5 14.5c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8"/></svg><span>每日摸鱼币</span>';
    var right=document.createElement("span");
    right.style.cssText="display:flex;align-items:center;gap:8px";
    var info=document.createElement("span");
    info.id="moyu-daily-info";
    info.style.cssText="font-size:12px;color:#9aa6d8";
    info.textContent="今日 "+d.count+"/3";
    var btn=document.createElement("button");
    btn.type="button";
    btn.id="moyu-daily-btn";
    if(left<=0){
      btn.textContent="强制领取";
      btn.style.cssText="padding:6px 14px;border-radius:10px;border:none;background:linear-gradient(180deg,#ff9d7a,#ff6a3c);color:#3a1000;font-size:13px;font-weight:700;cursor:pointer";
    }else{
      btn.textContent="领 1000 币";
      btn.style.cssText="padding:6px 14px;border-radius:10px;border:none;background:linear-gradient(180deg,#ffe27a,#ffc63c);color:#4a2f00;font-size:13px;font-weight:700;cursor:pointer";
    }
    function doClaim(forced){
      var st=dailyState();
      var nb=addBalance(1000);
      if(nb===null){ btn.textContent="失败，请重试"; return; }
      if(!forced){
        st.count++;
        jset(DAILY,JSON.stringify(st));
      }
      var info2=document.getElementById("moyu-daily-info");
      if(info2) info2.textContent=forced?"今日 3/3（强制）":"今日 "+st.count+"/3";
      btn.textContent=forced?"强制领取 1000 \u2713":"已领 1000 \u2713";
      setTimeout(function(){ try{ location.reload(); }catch(e){} },700);
    }
    btn.addEventListener("click",function(e){
      e.preventDefault(); e.stopPropagation();
      var st=dailyState();
      if(st.count>=3){
        // 3 次领完后的点击：弹应用内美化确认框，确认才强制领取
        dailyConfirmModal(function(){ doClaim(true); });
        return;
      }
      doClaim(false);
    },true);
    right.appendChild(info); right.appendChild(btn);
    el.appendChild(lab); el.appendChild(right);
    row.insertAdjacentElement("afterend",el);
  }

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
      +"#office-hub #sound-mixer #moyu-reset-row{width:100%!important;box-sizing:border-box!important;flex-wrap:nowrap!important}"
      +"#office-hub #sound-mixer #moyu-reset-num{min-width:30px!important;text-align:center}"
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

  /* ---------- 图标重置天数：机台设置「设置」页里的「重置天数 N」步进器 ----------
   * 图2那排 8 个图案的分数（coffee/paper/phone/headphones/tea/gamepad/pillow/clock）
   * 初始都是 10，游玩会消耗下降。本模块：
   *  - 机台设置弹窗(#office-hub)「设置」标签页(#sound-mixer)里加 1~7 天步进器（moyu_icon_reset_days）
   *  - 记录上次重置时间戳（moyu_icon_reset_ts）
   *  - 距上次 >= N 天时，自动清除机台状态并重载，图标补满回 10
   *  - 点「重置」按钮可立即补满回 10
   */
  var RDAY="moyu_icon_reset_days", RTS="moyu_icon_reset_ts";
  var GAME_KEYS=["moyu_tray_v1","moyu_jackpot_v1","moyu_luck_v1","moyu_net_zero_v1"];
  function getResetDays(){ var n=parseInt(jget(RDAY,"1"),10); return (n>=1&&n<=7)?n:1; }
  function getResetTs(){ var t=Number(jget(RTS,"0")); return (t>0&&isFinite(t))?t:Date.now(); }
  // 清掉 solo 存档里的 progress（图案分数 scores 真正存这里），保留余额/账户/隐身等钱包字段
  function stripProgress(raw){
    if(typeof raw!=="string") return raw;
    try{
      var o=JSON.parse(raw);
      if(!o||typeof o!=="object") return raw;
      var changed=false;
      if(o.progress!==undefined){ delete o.progress; changed=true; }
      // 兼容把 progress 直接摊平在根上的旧格式
      if(o.rules!==undefined){ delete o.rules; changed=true; }
      if(o.deposits!==undefined){ delete o.deposits; changed=true; }
      if(o.lastWinAt!==undefined){ delete o.lastWinAt; changed=true; }
      if(o.outletPoints!==undefined){ delete o.outletPoints; changed=true; }
      if(o.clearHits!==undefined){ delete o.clearHits; changed=true; }
      return changed?JSON.stringify(o):raw;
    }catch(e){ return raw; }
  }
  function clearGameState(){
    try{
      GAME_KEYS.forEach(function(k){ localStorage.removeItem(k); sessionStorage.removeItem(k); });
      // moyu_tray_v1 有 _0.._23 分片
      for(var i=localStorage.length-1;i>=0;i--){
        var k=localStorage.key(i);
        if(k&&k.indexOf("moyu_tray_v1")===0) localStorage.removeItem(k);
      }
      for(var j=sessionStorage.length-1;j>=0;j--){
        var k2=sessionStorage.key(j);
        if(k2&&k2.indexOf("moyu_tray_v1")===0) sessionStorage.removeItem(k2);
      }
      // 新版钱包：图案分数存在 moyu_wallet_state_v1.solo.progress.rules.scores
      try{
        var ws=JSON.parse(jget("moyu_wallet_state_v1","null"));
        if(ws&&typeof ws==="object"){
          if(typeof ws.solo==="string") ws.solo=stripProgress(ws.solo);
          jset("moyu_wallet_state_v1",JSON.stringify(ws));
        }
      }catch(e){}
      // 旧路径：moyu_local_cloud_v1.moyu_solo_v1
      try{
        var all=JSON.parse(jget("moyu_local_cloud_v1","null"));
        if(all&&typeof all==="object"&&typeof all.moyu_solo_v1==="string"){
          all.moyu_solo_v1=stripProgress(all.moyu_solo_v1);
          jset("moyu_local_cloud_v1",JSON.stringify(all));
        }
      }catch(e){}
    }catch(e){}
  }
  var PENDING="moyu_pending_reset";
  function doReset(manual){
    // 用「待重置」标记，把真正的清除放到下一页加载最早期执行。
    // 直接在 reload 前清会被旧页面 unload 时的自动存档写回覆盖（分数又变回去）。
    jset(PENDING,"1");
    jset(RTS,String(Date.now()));
    if(manual){ // 手动重置：轻提示后重载
      try{ var t=document.getElementById("moyu-reset-hint"); if(t) t.textContent="\u56FE\u6807\u5DF2\u8865\u6EE1\u56DE 10"; }catch(e){}
    }
    setTimeout(function(){ try{ location.reload(); }catch(e){} }, manual?450:0);
  }
  // 页面加载最早期：若有待重置标记，先清干净再让游戏 module 读取存档
  function consumePendingReset(){
    if(jget(PENDING,null)!=="1") return;
    try{ localStorage.removeItem(PENDING); }catch(e){}
    clearGameState();
  }
  consumePendingReset();
  function autoResetCheck(){
    // 用户从未设置过天数时不自动重置（默认显示1天只是占位，不代表用户要每1天重置）
    if(jget(RDAY,null)===null) return;
    // 仅在大厅（未进入 3D 游戏）时检查，避免游戏中途被重载。
    // 进入游戏后顶部会出现「返回 推币机」按钮，用它在场与否判断最可靠。
    var inGame=Array.prototype.some.call(document.querySelectorAll("button,a"),function(b){
      return /返回\s*推币机/.test((b.textContent||""));
    });
    if(inGame) return;
    var days=getResetDays(), ts=getResetTs();
    if(Date.now()-ts >= days*86400000) doReset(false);
  }
  function injectResetControl(){
    // 机台设置弹窗的「设置」标签页内容容器是 #sound-mixer（浅色主题）。
    // 该容器在进入游戏并点击「设置」标签后才动态创建，靠 MutationObserver 持续注入。
    var host=document.querySelector("#office-hub #sound-mixer");
    if(!host || host.querySelector("#moyu-reset-row")) return;
    var row=document.createElement("div");
    row.id="moyu-reset-row";
    row.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;box-sizing:border-box;margin-top:2px;padding:9px 10px 4px;border-top:1px solid #ffffff24;font-size:13px;color:#e8edff";
    var label=document.createElement("span");
    label.style.cssText="display:flex;align-items:center;gap:5px;white-space:nowrap;font-size:13px;color:#e8edff;font-weight:600";
    label.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>\u91CD\u7F6E\u5929\u6570</span>';
    var ctrl=document.createElement("div");
    ctrl.style.cssText="display:flex;align-items:center;gap:6px";
    var minus=document.createElement("button");
    minus.type="button"; minus.textContent="\u2212";
    minus.style.cssText="width:24px;height:24px;border-radius:7px;border:1px solid #8ba2ff88;background:#ffffff14;color:#e8edff;font-size:15px;line-height:1;cursor:pointer";
    var num=document.createElement("span");
    num.id="moyu-reset-num";
    num.style.cssText="min-width:34px;text-align:center;color:#ffe27a;font-weight:700;font-size:13px";
    var plus=document.createElement("button");
    plus.type="button"; plus.textContent="+";
    plus.style.cssText="width:24px;height:24px;border-radius:7px;border:1px solid #8ba2ff88;background:#ffffff14;color:#e8edff;font-size:15px;line-height:1;cursor:pointer";
    var rst=document.createElement("button");
    rst.type="button"; rst.textContent="\u7ACB\u5373\u91CD\u7F6E";
    rst.style.cssText="padding:4px 9px;border-radius:7px;border:none;background:linear-gradient(180deg,#ffe27a,#ffc63c);color:#4a2f00;font-weight:700;font-size:12px;cursor:pointer";
    function render(){ num.textContent=(getResetDays()+"\u5929"); }
    minus.addEventListener("click",function(e){ e.preventDefault();e.stopPropagation();var d=getResetDays()-1;if(d<1)d=1;jset(RDAY,String(d));jset(RTS,String(Date.now()));render(); },true);
    plus.addEventListener("click",function(e){ e.preventDefault();e.stopPropagation();var d=getResetDays()+1;if(d>7)d=7;jset(RDAY,String(d));jset(RTS,String(Date.now()));render(); },true);
    rst.addEventListener("click",function(e){ e.preventDefault();e.stopPropagation();doReset(true); },true);
    ctrl.appendChild(minus);ctrl.appendChild(num);ctrl.appendChild(plus);ctrl.appendChild(rst);
    row.appendChild(label);row.appendChild(ctrl);
    host.appendChild(row);
    render();
    var hint=document.createElement("span");
    hint.id="moyu-reset-hint";
    hint.style.cssText="display:none";
    host.appendChild(hint);
  }
  // 计时起点语义修正：从「用户设定天数 / 上次重置」那一刻起算，而不是首次安装时间。
  // 一次性迁移：老版本把 RTS 写成首次安装时间，升级后统一刷新为当前时间，避免升级即重置。
  if(!jget("moyu_reset_ts_v2",null)){
    jset(RTS,String(Date.now()));
    jset("moyu_reset_ts_v2","1");
  }
  autoResetCheck();

  syncProfile();
  autoContinueWatch();
  var tries=0;
  var timer=setInterval(function(){ syncProfile(); applyTweaks(); injectNavButtons(); injectResetControl();injectDailyCoin();injectPublicPool(); if(++tries>40) clearInterval(timer); },250);
  window.addEventListener("DOMContentLoaded",function(){syncProfile();applyTweaks();injectNavButtons();injectResetControl();injectDailyCoin();injectPublicPool();});
  window.addEventListener("load",function(){syncProfile();applyTweaks();injectNavButtons();injectResetControl();injectDailyCoin();injectPublicPool();});
  document.addEventListener("click",function(){setTimeout(function(){syncProfile();applyTweaks();injectNavButtons();injectResetControl();injectDailyCoin();},60);},true);
  /* ---------- 推币机公共奖池：游戏画面顶部浮动显示条 ----------
   * 底金 1 万，实投每满 100 划 1 枚；九格全金鱼(全盘黄金鱼)领走整个奖池。
   * 奖池状态由 local-backend.js 的 draw 维护(moyu_public_pool_v1)。 */
  function pubPoolVal(){
    try{
      var p=JSON.parse(jget("moyu_public_pool_v1","null"));
      if(p&&typeof p.pool==="number"&&isFinite(p.pool))return Math.max(0,Math.floor(p.pool));
    }catch(e){}
    return 10000;
  }
  function injectPublicPool(){
    var vp=document.querySelector("#viewport");
    if(!vp) return;
    if(!document.getElementById("moyu-pubpool")){
      var el=document.createElement("div");
      el.id="moyu-pubpool";
      el.setAttribute("role","button");
      el.tabIndex=0;
      el.title="公共奖池：九格全金鱼(全盘黄金鱼)可领走";
      el.style.cssText="position:absolute;z-index:6;top:8%;left:50%;transform:translateX(-50%);pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:5px;padding:4px 12px;border-radius:999px;border:1px solid #ffe27a99;background:linear-gradient(180deg,#1c2746ee,#121a36ee);box-shadow:0 2px 8px #0008,inset 0 1px #ffffff26;color:#ffe7a8;font:600 3.1cqw/1.2 system-ui,sans-serif;white-space:nowrap;text-shadow:0 1px 2px #000";
      el.innerHTML='<span style="font-size:1.15em">\uD83D\uDC1F</span><span style="opacity:.85">\u516C\u5171\u5956\u6C60</span><b id="moyu-pubpool-num" style="color:#fff3c4;font-variant-numeric:tabular-nums">10,000</b>';
      function showInfo(e){
        if(e){e.preventDefault();e.stopPropagation();}
        try{
          var box=document.createElement("dialog");
          box.className="cab-notice";
          box.innerHTML='<form method="dialog"><h2>\u516C\u5171\u5956\u6C60</h2>'
            +'<p style="line-height:1.7;color:#e8edff;font-size:14px">\u5E95\u91D1 <b style="color:#ffe27a">10,000</b> \u679A\uFF0C\u5B9E\u6295\u6BCF\u6EE1 100 \u679A\u5212\u5165 1 \u679A\u3002'
            +'\u4E5D\u683C\u5168\u91D1\u9C7C\uFF08\u5168\u76D8\u9EC4\u91D1\u9C7C\uFF09\u53EF\u9886\u8D70\u5F53\u524D\u5956\u6C60\uFF0C\u76F4\u63A5\u5165\u94B1\u5305\uFF0C\u4E0D\u518D\u53E0\u52A0 ALL\u3001JP \u6216\u659C\u7EBF\u3002'
            +'\u89E6\u53D1\u6781\u4F4E\uFF08\u7EA6\u6BCF\u6295 1 \u679A 250 \u4E07\u5206\u4E4B\u4E00\uFF09\u3002</p>'
            +'<button class="action" type="submit">\u77E5\u9053\u4E86</button></form>';
          document.body.appendChild(box);
          box.addEventListener("close",function(){box.remove();});
          box.showModal();
        }catch(err){}
      }
      el.addEventListener("click",showInfo);
      var host=vp.parentElement||vp;
      host.appendChild(el);
    }
    var num=document.getElementById("moyu-pubpool-num");
    if(num){var v=pubPoolVal().toLocaleString("zh-CN");if(num.textContent!==v)num.textContent=v;}
  }
  // 奖池数值随 draw 变化，定时刷新显示
  setInterval(function(){var n=document.getElementById("moyu-pubpool-num");if(n){var v=pubPoolVal().toLocaleString("zh-CN");if(n.textContent!==v)n.textContent=v;}},1000);
  // 弹窗是动态 append 到 body 的，监听 body 直接子节点即可捕获到 #office-hub
  function watchHub(){
    if(!document.body){ document.addEventListener("DOMContentLoaded",watchHub,{once:true}); return; }
    injectNavButtons(); injectResetControl();injectDailyCoin();injectPublicPool();
    try{ var mo=new MutationObserver(function(){mo.disconnect();try{injectNavButtons();injectResetControl();injectDailyCoin();injectPublicPool();}catch(e){}mo.observe(document.body,{childList:true,subtree:true});}); mo.observe(document.body,{childList:true,subtree:true}); }catch(e){}
  }
  watchHub();
})();
