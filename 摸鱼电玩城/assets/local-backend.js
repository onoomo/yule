/* local-backend.js — 摸鱼电玩城新版：离线后端替身（完整钱包协议）
 * 在 fetch 层拦截 bz.api.cd2.cn/sbmyj/play/*，返回本地生成的合法响应：
 *  - wallet/read  有效钱包快照（账户/隐身身份/items，初始 2000 摸鱼币）
 *  - wallet/mask  切换随机身份（版本递增 + 全新昵称/头像）
 *  - session/open/draw/fruit/... 推币、九宫格离线结算
 * 所有状态持久化到 localStorage，纯离线可玩。
 */
(function(){
  "use strict";
  var SYMS=["coffee","paper","phone","headphones","tea","gamepad","pillow","clock","fish","happy30","boss"];
  var normal=SYMS.slice(0,9); // 9个唯一合法符号，最贴近推币画面
  function rid(n){var a=new Uint8Array(n||16);try{crypto.getRandomValues(a)}catch(e){for(var i=0;i<a.length;i++)a[i]=Math.random()*256|0}return Array.from(a,function(x){return("0"+x.toString(16)).slice(-2)}).join("")}
  function sess(){var c="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-",s="";for(var i=0;i<43;i++)s+=c[Math.floor(Math.random()*c.length)];return s}
  function token(){
    function b64(o){return btoa(JSON.stringify(o)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
    return b64({alg:"none",typ:"JWT"})+"."+b64({sub:rid(16),exp:Math.floor(Date.now()/1000)+86400})+"."+b64({});
  }
  var TOKEN=token();
  var SESSION=sess(), EXPIRES=Math.floor(Date.now()/1000)+86400;
  var LS=window.localStorage;
  function jget(k,fb){try{var v=LS.getItem(k);return v===null?fb:v}catch(e){return fb}}
  function jset(k,v){try{LS.setItem(k,v)}catch(e){}}
  function jparse(s,fb){try{return JSON.parse(s)}catch(e){return fb}}

  /* 净赚币起点归零：官方把累计净赚存在 solo.mini，旧存档带着历史数值（如 +911）
   * 会导致一开局就不是 0。一次性迁移：mini/miniFront 清零，并打标记避免重复重置进度。 */
  try{
    if(!LS.getItem("moyu_net_zero_v1")){
      function zeroMini(raw){
        var o=jparse(raw,null);
        if(!o||typeof o!=="object")return raw;
        var changed=false;
        if(typeof o.mini==="number"&&o.mini!==0){o.mini=0;changed=true}
        if(typeof o.miniFront==="number"&&o.miniFront!==0){o.miniFront=0;changed=true}
        return changed?JSON.stringify(o):raw;
      }
      var all=jparse(jget("moyu_local_cloud_v1",""),null);
      if(all&&typeof all["moyu_solo_v1"]==="string"){
        all["moyu_solo_v1"]=zeroMini(all["moyu_solo_v1"]);
        jset("moyu_local_cloud_v1",JSON.stringify(all));
      }
      var ws=jparse(jget("moyu_wallet_state_v1",""),null);
      if(ws&&typeof ws.solo==="string"){
        ws.solo=zeroMini(ws.solo);
        jset("moyu_wallet_state_v1",JSON.stringify(ws));
      }
      jset("moyu_net_zero_v1","1");
    }
  }catch(e){}

  /* ---------- 本地钱包状态（账户 / 隐身身份 / 2000 初始币） ---------- */
  var WSTATE="moyu_wallet_state_v1";
  var NICKS=["摸鱼小猫","划水达人","快乐咸鱼","办公室猫","发呆企鹅","偷懒柴犬","午睡树懒","咖啡续命","佛系青年","摸鱼之王","摆烂高手","企鹅站长","赛博咸鱼","月亮鱼","云朵猫猫"];
  function randProfile(prev){
    var nick, av, guard=0;
    do{
      nick=NICKS[Math.floor(Math.random()*NICKS.length)] + (Math.random()<0.5?String(Math.floor(Math.random()*900+100)):"");
      av="mask:"+Math.floor(Math.random()*10);
      guard++;
    }while(prev && (nick===prev.nickname || av===prev.avatar) && guard<30);
    return {nickname:nick, avatar:av};
  }
  function wstate(){
    var o=jparse(jget(WSTATE,""),null);
    if(!o || !/^[0-9a-f]{64}$/.test(o.account||"")){
      o={ account:rid(32), maskVersion:1, incognito:true,
          realProfile:{nickname:"本地玩家",avatar:""},
          revision:1, balance:2000, slot:rid(16) };
      jset(WSTATE,JSON.stringify(o));
    }
    // 兼容旧存档：缺省字段补齐
    if(typeof o.incognito!=="boolean") o.incognito=!!o.maskProfile;
    if(!o.realProfile || typeof o.realProfile.nickname!=="string")
      o.realProfile={nickname:"本地玩家",avatar:""};
    return o;
  }
  function wsave(o){ jset(WSTATE,JSON.stringify(o)); }
  /* ---------- 皮肤/装扮同步：钱包 meta ↔ 即玩 outfit(moyu-instant-outfit-v1) ----------
   * 即玩商店读 outfit.machines/coins(已购 bitmask)，进游戏读 meta.data.machines/coins。
   * 两边做并集同步：任一边购买过的皮肤，另一边都视为已购买。 */
  var OUTFIT="moyu-instant-outfit-v1";
  var CREAM=8; // 机器皮肤数组里 cream（午后摸鱼）的索引；官方仅在该皮肤下显示日历/农历/运势与老板动画
  function normSkin(v){ // 机器皮肤 0..8
    return (typeof v==="number" && v>=0 && v<=8) ? v : CREAM;
  }
  function normCoin(v){ // 金币皮肤数组 0..7，缺省 silver(0)
    return (typeof v==="number" && v>=0 && v<=7) ? v : 0;
  }
  function syncOutfit(metaStr){
    try{
      var m=JSON.parse(metaStr);
      if(!m||typeof m!=="object") return metaStr;
      var d=(m.data&&typeof m.data==="object")?m.data:{};
      var of=jparse(jget(OUTFIT,""),null)||{};
      var mach=((Number(of.machines)||0)|(Number(d.machines)||0)|1)>>>0;
      var coins=((Number(of.coins)||0)|(Number(d.coins)||0)|1)>>>0;
      // 当前穿戴皮肤：outfit/meta 谁有有效值用谁，缺省 cream(8)。
      // 关键：缺 skin 字段会让游戏侧 _[undefined].id 取不到皮肤，导致时间/日历/老板不显示。
      var skin=normSkin(typeof of.skin==="number"?of.skin:d.skin);
      var coin=normCoin(typeof of.coin==="number"?of.coin:d.coin);
      // 写回 outfit（当前穿戴以 wallet meta 为准）
      jset(OUTFIT,JSON.stringify({skin:skin,coin:coin,machines:mach,coins:coins}));
      // 并集写回 meta（保证 meta.machines 含当前 skin 的 bit，过校验）
      d.skin=skin; d.coin=coin; d.machines=mach; d.coins=coins;
      if(!(Number(d.purchases)||0)) d.purchases=1| (1<<skin);
      m.data=d;
      return JSON.stringify(m);
    }catch(e){ return metaStr; }
  }
  // 启动时补齐旧存档里缺失的 skin（否则游戏侧取不到 cream，日历/老板不显示）
  try{
    var of0=jparse(jget(OUTFIT,""),null);
    if(!of0 || typeof of0!=="object") of0={};
    var sk=normSkin(of0.skin), cn=normCoin(of0.coin);
    var mm=((Number(of0.machines)||0)|1)>>>0, cc=((Number(of0.coins)||0)|1)>>>0;
    jset(OUTFIT,JSON.stringify({skin:sk,coin:cn,machines:mm,coins:cc}));
  }catch(e){}
  function walletItems(o){
    // 注意：progress 必须省略（提供 {} 会触发 Kt() 校验失败，导致钱包无效、余额显示 —、无法进入游戏）
    // 存档完整回放：solo（余额/进度）与 meta（skin/coin/purchases 等，皮肤购买在这里）都必须持久化，
    // 否则每次启动返回空模板，买过的皮肤会丢失
    var solo=o.solo, meta=o.meta;
    if(typeof solo!=="string"||!solo){
      solo=JSON.stringify({v:2,slot:o.slot,revision:o.revision,balance:o.balance,spent:0,
        rewardClaimed:true,accessGranted:true});
    }
    if(typeof meta!=="string"||!meta){
      meta=JSON.stringify({slot:o.slot,data:{}});
    }
    meta=syncOutfit(meta); // 即玩↔游戏皮肤已购并集互通
    return {"moyu_solo_v1":solo,"moyu_meta_v1":meta};
  }
  // 隐身身份：固定「摸鱼玩家」+ 隐身头像(mask:8，右上角仅显示该头像)
  var INCOG={nickname:"摸鱼玩家", avatar:"mask:8"};
  var FACE_URL="https://i0.hdslb.com/bfs/face/"+rid(16)+".jpg";
  function validAvatar(){return FACE_URL}
  // 真实身份：持久化、可通过「更新资料」修改（wallet/profile）
  function realProfileOf(o){
    var r=o&&o.realProfile;
    return (r&&r.nickname) ? {nickname:r.nickname, avatar:r.avatar||FACE_URL}
                           : {nickname:"本地玩家", avatar:FACE_URL};
  }
  // hallProfile 的头像必须是通过严格校验的 URL（U() 只认 hdslb face 链接）；
  // 自定义资料可能存 mask:N（内置头像，仅用于顶栏/榜单展示），此处强制回退为合法 URL
  function hallAvatar(av){return /^https?:/i.test(av||"") ? av : FACE_URL}
  function walletSnapshot(o){
    // incognito=true -> 隐身固定身份「摸鱼玩家」(maskProfile 非 null)；false -> 真实资料(maskProfile=null)
    var masked=o.incognito!==false, rp=realProfileOf(o);
    return {
      account:o.account, privateEntry:true, maskVersion:o.maskVersion,
      maskProfile: masked ? INCOG : null,
      hallProfile: masked
        ? {nickname:INCOG.nickname, avatar:validAvatar()}
        : {nickname:rp.nickname, avatar:hallAvatar(rp.avatar)},
      shared:true,
      items:walletItems(o)
    };
  }
  // 榜单展示用的身份：隐身=摸鱼玩家，非隐身=真实资料
  function rankIdentity(o){
    return (o.incognito!==false)
      ? {nickname:INCOG.nickname, avatar:INCOG.avatar}
      : realProfileOf(o);
  }
  function soloOf(str){
    try{
      var s=JSON.parse(str);
      if(s && typeof s.balance==="number" && Number.isFinite(s.balance))
        return {bal:Math.floor(s.balance), rev:Number(s.revision)||0};
    }catch(e){}
    return null;
  }
  function netProfit(o){
    // 榜单开口时页面已把「我的净赚币」渲染到弹窗 footer b（公式：前币出币 - 投币），
    // 直接取它作为权威分数，保证榜首与页面显示的净赚币完全一致；未打开弹窗时回退余额推算。
    try{
      var b=document.querySelector("#profit-panel footer b");
      var s=(b&&b.textContent||"").replace(/[\uFF0B+,\s]/g,"").replace(/\u2212/g,"-");
      if(/^-?\d+$/.test(s)) return parseInt(s,10);
    }catch(e){}
    return 0;
  }

  function hex32(){return rid(16)}
  function makeGrid(eggSym,eggRow){
    var a=normal.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}
    // 彩蛋抽：把 3 个相同彩蛋符号塞进同一行(grid 行优先)，九宫格转出后自然形成横排三连。
    // 前端合法符号表 Rg 含 happy30/boss，vh() 校验 9 个符号均在表内，塞入后仍合法。
    if(eggSym && (eggRow===0||eggRow===1||eggRow===2)){var s=eggRow*3;a[s]=a[s+1]=a[s+2]=eggSym;}
    return a;
  }

  function reply(body){
    return new Response(JSON.stringify(body),{status:200,headers:{"Content-Type":"application/json"}});
  }

  function handle(url,init){
    var body={};try{body=JSON.parse(init.body||"{}")}catch(e){}
    var p=url.replace(/^https?:\/\/bz\.api\.cd2\.cn\/sbmyj\/play\//,"").replace(/^\//,"");
    window.__BACKEND_LOG__=window.__BACKEND_LOG__||[];
    window.__BACKEND_LOG__.push({ep:p,body:body});
    if(p==="session"){return reply({session:SESSION,expiresAt:EXPIRES});}
    if(p==="notice"){return reply({notice:{title:"离线版",body:"本地离线模式",updatedAt:new Date().toISOString()}});}
    if(p==="open"){return reply({seat:hex32()});}
    if(p==="draw"){
      var id=body.id||hex32();
      // 彩蛋：老板巡查(pay.boss) 与 开心30S(pay.happy30)。
      // viewer 里 z.boss?…:z.happy30?… 是互斥三元，两者须错开，不能同一抽都给。
      // 用会话抽数控制：boss 每 22 抽一次，happy30 每 11 抽一次(22 的倍数让给 boss)，频率适中。
      var cnt=0;
      try{ cnt=Number(sessionStorage.getItem("moyu_draw_cnt")||0)+1; sessionStorage.setItem("moyu_draw_cnt",String(cnt)); }catch(e){}
      var boss=(cnt>=18 && (cnt%22===0 || Math.random()<0.05));
      var happy=!boss && (cnt%11===0 || (cnt>6 && Math.random()<0.05));
      var pay={coins:0,winningCells:[],winningLines:[],jackpotIndices:[],multipliers:[]};
      var eggSym=null,eggRow=0;
      if(boss){
        // 老板巡查：九宫格第二行塞 3 个 boss，转出横排三连后触发老板动画
        eggSym="boss"; eggRow=1;
        pay.boss=true;
      }else if(happy){
        // 开心30S：九宫格第一行塞 3 个 happy30，秒表横排三连触发 30 秒免费投币
        eggSym="happy30"; eggRow=0;
        pay.happy30=true;
      }
      var cells=eggSym?[eggRow*3,eggRow*3+1,eggRow*3+2]:[];
      if(eggSym){ pay.winningCells=cells; pay.winningLines=[cells]; }
      return reply({id:id,grid:makeGrid(eggSym,eggRow),luck:{dry:0,first:0},bonus:null,pay:pay});
    }
    if(p==="fruit"){
      return reply({id:body.id,round:body.round,steps:Math.floor(Math.random()*16)});
    }
    /* ---------- 钱包协议 ---------- */
    var wp=p.replace(/^preview\//,"");
    if(wp.indexOf("wallet/")===0){
      var sub=wp.slice(7), o=wstate();
      if(sub==="read"){return reply(walletSnapshot(o));}
      if(sub==="mask"){
        // 开启隐身：固定「摸鱼玩家」身份 + 隐身头像（不再随机）
        o.maskVersion=(Number(o.maskVersion)||0)+1;
        o.maskProfile=INCOG;
        o.incognito=true;
        wsave(o);
        return reply({maskVersion:o.maskVersion,maskProfile:INCOG,shared:true,
          hallProfile:{nickname:INCOG.nickname,avatar:validAvatar()}});
      }
      if(sub==="save"){
        // 存档写入：完整持久化 solo 与 meta（meta 含皮肤/购买记录），并同步 balance/revision
        if(body && body.items && typeof body.items==="object"){
          try{
            if(typeof body.items["moyu_solo_v1"]==="string"){
              o.solo=body.items["moyu_solo_v1"];
              var s=JSON.parse(o.solo);
              if(s && typeof s.balance==="number")o.balance=s.balance;
              if(s && typeof s.revision==="number")o.revision=s.revision;
            }
            if(typeof body.items["moyu_meta_v1"]==="string"){
              o.meta=syncOutfit(body.items["moyu_meta_v1"]); // 购买后立即与即玩 outfit 并集同步
            }
            wsave(o);
          }catch(e){}
        }
        return reply({operation:body.operation,revision:(Number(body.revision)||o.revision)+1});
      }
      if(sub==="import"){return reply(walletSnapshot(o));}
      if(sub==="lock"){return reply({lease:hex32()});}
      if(sub==="release"){return reply({ok:true});}
      if(sub==="entry"){
        // gameEntry 需 {game, unlocked:true, task}，否则 Ge() 判 access_failed
        var g=body && body.game ? body.game : "pusher";
        return reply({game:g,unlocked:true,task:{bvid:"BV1local0001",action:"triple"}});
      }
      if(sub==="admit"){return reply({changed:false,game:body.game,unlocked:true});}
      if(sub==="profile"){
        // 关闭隐身/更新资料：保存新资料到 realProfile（持久化），maskProfile 置 null
        var prof=body && body.profile;
        if(prof && typeof prof.nickname==="string" && prof.nickname.trim()){
          o.realProfile={
            nickname:prof.nickname.trim().slice(0,24),
            avatar:(typeof prof.avatar==="string" && prof.avatar) ? prof.avatar : FACE_URL
          };
        }
        o.maskVersion=(Number(o.maskVersion)||0)+1;
        o.incognito=false;
        wsave(o);
        var rp=realProfileOf(o);
        return reply({maskVersion:o.maskVersion,maskProfile:null,shared:true,
          hallProfile:{nickname:rp.nickname,avatar:hallAvatar(rp.avatar)}});
      }
      if(sub==="mining"){return reply({ok:true,state:{}});}
      if(sub==="profit"){
        // 净盈利榜：把自己排上榜首（rank=1），其余为本地机器人陪衬
        var me=rankIdentity(o), net=netProfit(o);
        var bots=[
          {nickname:"划水冠军",avatar:"mask:0"},{nickname:"办公室猫",avatar:"mask:2"},
          {nickname:"咖啡续命",avatar:"mask:4"},{nickname:"快乐咸鱼",avatar:"mask:6"},
          {nickname:"摸鱼之王",avatar:"mask:8"},{nickname:"佛系青年",avatar:"mask:1"},
          {nickname:"偷懒柴犬",avatar:"mask:3"},{nickname:"发呆企鹅",avatar:"mask:5"}
        ];
        var list=[{rank:1,score:net,nickname:me.nickname,avatar:me.avatar}];
        for(var bi=0;bi<bots.length;bi++){
          var bs=Math.max(0,net-Math.floor((bi+1)*37));
          list.push({rank:bi+2,score:bs,nickname:bots[bi].nickname,avatar:bots[bi].avatar});
        }
        return reply({rank:1,list:list,total:list.length});
      }
      return reply({ok:true});
    }
    // 非 wallet/ 的兜底（保留兼容）
    if(p==="entry"){return reply({game:body.game||"pusher",unlocked:true,task:{bvid:"BV1local0001",action:"triple"}});}
    if(p==="admit"){return reply({changed:false,game:body.game,unlocked:true});}
    if(p==="profit"){
      var oo=wstate(), me2=rankIdentity(oo), net2=netProfit(oo);
      return reply({rank:1,list:[{rank:1,score:net2,nickname:me2.nickname,avatar:me2.avatar}],total:1});
    }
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
  try{
    var toy=window.toy||(window.toy={});
    toy.getIdentityToken=function(){return Promise.resolve({token:TOKEN,expiresAt:EXPIRES});};
  }catch(e){}
  window.__LOCAL_BACKEND__=true;
})();
