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
  /* 官方九宫格配置（与旧版/原版引擎一致）：8普通符号 + fish + happy30 + boss */
  var BASE8=["coffee","paper","phone","headphones","tea","gamepad","pillow","clock"];
  var FISH="fish", BOSS="boss", HAPPY="happy30";
  var POOL_NOBOSS=BASE8.concat([FISH,HAPPY]);        // ALL 结果填充池（不含 boss）
  var POOL_ALL=POOL_NOBOSS.concat([BOSS]);           // 普通填充池（含 boss，11 合法符号）
  // 三连配置表：3 行 JP + fruit(主对角) + stack(副对角)
  var LINES=[
    {cells:[0,1,2],kind:"jp",jpIndex:0},   // JP2 上排
    {cells:[3,4,5],kind:"jp",jpIndex:1},   // JP1 中排
    {cells:[6,7,8],kind:"jp",jpIndex:2},   // JP3 下排
    {cells:[0,4,8],kind:"fruit"},          // 水果轮
    {cells:[2,4,6],kind:"stack"}           // 叠叠乐
  ];
  // JP 名称/奖金基数（对应官方 gu 表）
  var JPDEF=[{name:"JP2",base:1000},{name:"JP1",base:500},{name:"JP3",base:2000},{name:"ALL",base:3000}];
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
      o={ account:rid(32), maskVersion:1, incognito:false,
          realProfile:{nickname:"楼下的章鱼",avatar:"mask:4"},
          revision:1, balance:2000, slot:rid(16) };
      jset(WSTATE,JSON.stringify(o));
    }
    // 兼容旧存档：缺省字段补齐
    if(typeof o.incognito!=="boolean") o.incognito=!!o.maskProfile;
    if(!o.realProfile || typeof o.realProfile.nickname!=="string")
      o.realProfile={nickname:"楼下的章鱼",avatar:"mask:4"};
    // 一次性迁移：把旧存档的默认身份升级为「楼下的章鱼」+熊猫头像(mask:4)，
    // 让顶栏头像/昵称由资料设置驱动，同时保持图2原版默认视觉。只迁移一次，不覆盖用户在资料设置里改过的资料。
    try{
      if(localStorage.getItem("moyu_profile_seed_v1")!=="1"){
        o.incognito=false;
        o.realProfile={nickname:"楼下的章鱼",avatar:"mask:4"};
        localStorage.setItem("moyu_profile_seed_v1","1");
        jset(WSTATE,JSON.stringify(o)); // 迁移后立即写回，避免内存改了存档仍是旧值
      }
    }catch(e){}
    // 头像健壮性：资料设置头像必须是合法 mask:N，否则顶栏 img 会被主引擎写在线 URL 导致离线裂图。
    // 空/非法时回退到熊猫 mask:4，并写回存档，保证头像始终由本地资料设置驱动。
    if(!/^mask:[0-9]$/.test(o.realProfile.avatar||"")){
      o.realProfile.avatar="mask:4";
      try{ jset(WSTATE,JSON.stringify(o)); }catch(e){}
    }
    // 旧存档/外部注入的存档可能缺 balance：补齐初始 2000 币，否则钱包快照的 solo 不带 balance，
    // 大厅余额会显示「—」且无法进入游戏。revision/slot 同样补齐。
    if(typeof o.balance!=="number" || !isFinite(o.balance) || o.balance<0) o.balance=2000;
    if(typeof o.revision!=="number" || !isFinite(o.revision)) o.revision=1;
    if(typeof o.slot!=="string" || !o.slot) o.slot=rid(16);
    return o;
  }
  function wsave(o){ jset(WSTATE,JSON.stringify(o)); }
  /* ---------- 皮肤/装扮同步：钱包 meta ↔ 即玩 outfit(moyu-instant-outfit-v1) ----------
   * 即玩商店读 outfit.machines/coins(已购 bitmask)，进游戏读 meta.data.machines/coins。
   * 两边做并集同步：任一边购买过的皮肤，另一边都视为已购买。 */
  var OUTFIT="moyu-instant-outfit-v1";
  var CREAM=8; // 机器皮肤数组里 cream（午后摸鱼）的索引；官方仅在该皮肤下显示日历/农历/运势与老板动画
  var SKIN_IDS=["classic","mint","sakura","midnight","duck","melon","aurora","neon","cream"];
  var COIN_IDS=["silver","honey","rose","cosmos","egg","poop","jade","prism"];
  function normSkin(v){ // 机器皮肤 0..8，兼容即玩写入的 id 字符串(如 neon)
    if(typeof v==="number" && v>=0 && v<=8) return v;
    if(typeof v==="string"){var i=SKIN_IDS.indexOf(v);if(i>=0) return i;}
    return CREAM;
  }
  function normCoin(v){ // 金币皮肤 0..7，兼容 id 字符串，缺省 silver(0)
    if(typeof v==="number" && v>=0 && v<=7) return v;
    if(typeof v==="string"){var i=COIN_IDS.indexOf(v);if(i>=0) return i;}
    return 0;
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
      // 穿戴皮肤以 wallet meta(d.skin) 为准：不能让启动补齐的 outfit.skin=8 覆盖玩家在机台设置里选的皮肤。
      // 仅当 meta 没有 skin 时才回退 outfit（兼容即玩写入）。
      var srcSkin=(typeof d.skin!=="undefined")?d.skin:of.skin;
      var srcCoin=(typeof d.coin!=="undefined")?d.coin:of.coin;
      var skin=normSkin(srcSkin);
      var coin=normCoin(srcCoin);
      // 写回 outfit（保证即玩与正式游戏当前穿戴一致）
      jset(OUTFIT,JSON.stringify({skin:skin,coin:coin,machines:mach,coins:coins}));
      // 并集写回 meta（保证 meta.machines 含当前 skin 的 bit，过校验）
      d.skin=skin; d.coin=coin; d.machines=mach; d.coins=coins;
      // 注意：合法 v4 的 purchases=0 是有效值，强制置位会破坏 U() 校验导致皮肤回退默认，故不再改写。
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
    var meta=o.meta;
    // 始终重建为 SDK 认可的合法 7 字段：v,slot,revision,balance,spent,rewardClaimed,accessGranted。
    // 不能带 deposits/lastWinAt/progress 等多余字段：w>7 会触发 save_invalid，
    // 导致钱包余额显示「—」且无法进入游戏。balance/spent/revision 从存档提取，缺则用 o 的权威值兜底。
    var ps=null;
    try{ ps=JSON.parse(typeof o.solo==="string"?o.solo:"null"); }catch(e){}
    ps=ps&&typeof ps==="object"?ps:{};
    var sb=(typeof ps.balance==="number"&&isFinite(ps.balance)&&ps.balance>=0)?Math.floor(ps.balance):o.balance;
    var ss=(typeof ps.spent==="number"&&isFinite(ps.spent)&&ps.spent>=0)?Math.floor(ps.spent):0;
    var sr=(typeof ps.revision==="number"&&isFinite(ps.revision)&&ps.revision>=1)?Math.floor(ps.revision):o.revision;
    var soloObj={v:2,slot:o.slot,revision:sr,balance:sb,spent:ss,
      rewardClaimed:true,accessGranted:true};
    // 透传游戏自己写入的 progress（图案分数等进度）：读取时必须带回，否则每次重进推币机分数都会回到初始10。
    // SDK 校验器接受形状合法的 progress（v2 允许该可选字段）；此前失败是因为给了空对象 {}。
    // 防御：仅当 progress 是带 rules.scores 的对象时才透传，形状异常时省略以避免 save_invalid。
    if(ps.progress && typeof ps.progress==="object" && ps.progress.rules && ps.progress.rules.scores){
      soloObj.progress=ps.progress;
    }
    var solo=JSON.stringify(soloObj);
    if(typeof meta!=="string"||!meta){
      meta=JSON.stringify({slot:o.slot,data:{}});
    }
    meta=syncOutfit(meta); // 即玩↔游戏皮肤已购并集互通
    return {"moyu_solo_v1":solo,"moyu_meta_v1":meta};
  }
  // 隐身身份：固定「摸鱼玩家」+ 隐身头像(mask:8，右上角仅显示该头像)
  var INCOG={nickname:"摸鱼玩家", avatar:"mask:8"};
  // 注意：官方 SDK 的钱包写入校验 U() 只认 hdslb face URL，hallProfile.avatar 必须是合法格式，
  // 否则 wallet/read 解析抛 save_invalid -> 余额显示「—」、无法进游戏。
  // 这里给一个合法的伪 URL（不会被真正加载）；视觉头像由 ui-tweaks 用本地图集覆盖。
  var HALL_FACE_URL="https://i0.hdslb.com/bfs/face/00000000000000000000000000000000.jpg";
  // FACE_URL 供榜单/真实身份用内置 mask:N（本地图集渲染，离线不裂图）
  var FACE_URL="mask:8";
  function validAvatar(){return HALL_FACE_URL}
  // 真实身份：持久化、可通过「更新资料」修改（wallet/profile）
  function realProfileOf(o){
    var r=o&&o.realProfile;
    return (r&&r.nickname) ? {nickname:r.nickname, avatar:r.avatar||FACE_URL}
                           : {nickname:"本地玩家", avatar:FACE_URL};
  }
  // 大厅资料卡头像：必须返回合法 hdslb URL 通过 SDK 校验；视觉由 ui-tweaks 按 mask:N 画本地图集
  function hallAvatar(av){return HALL_FACE_URL}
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
  function pick(a){return a[Math.floor(Math.random()*a.length)]}
  // 官方 Oe() 生成器：随机填充 9 格，把目标三连的格子写成对应符号，
  // 并保证其余 LINES 不会误形成三连（最多重试 32 次，失败则回退纯随机）。
  function makeGrid(result){
    // result: {sym, cells, kind} 或 null(空转)
    var target=result&&result.cells;
    var sym=result&&result.sym;
    var isAll=result&&result.kind==="all"; // 全盘：9 格同符号(JP ALL)
    var fillPool=isAll?POOL_NOBOSS:POOL_ALL;
    // 全盘结果直接 9 格同符号，无需校验三连冲突
    if(isAll){var g=[];for(var w=0;w<9;w++)g[w]=sym;return g;}
    for(var k=0;k<32;k++){
      var a=[];for(var n=0;n<9;n++)a[n]=pick(fillPool);
      if(target&&sym)for(var q=0;q<target.length;q++)a[target[q]]=sym;
      var ok=LINES.every(function(L){
        if(target&&L.cells===target)return true;              // 目标线允许三连
        var c=L.cells;return a[c[0]]!==a[c[1]]||a[c[1]]!==a[c[2]]; // 其他线不可三连
      });
      if(ok)return a;
    }
    var f=[];for(var m=0;m<9;m++)f[m]=pick(POOL_ALL);
    if(target&&sym)for(var z=0;z<target.length;z++)f[target[z]]=sym;
    return f;
  }

  function reply(body){
    return new Response(JSON.stringify(body),{status:200,headers:{"Content-Type":"application/json"}});
  }

  /* ===== 第 10 张「电玩城」卡专用：线上新版权重抽盘算法（pusher-guide-3E6JPXLY.js i=true 分支）
   * 依据线上原版常量：
   *  - ordinary:1100 fish:680 boss:520 focusRate:500 focusExtra:3600（单位 1/10000）
   *    正常每格：8 普通各 11%、黄金鱼 6.8%、老板 5.2%；分值/余额/连空次数不改变出图概率。
   *  - 5% 聚焦盘面：随机选一种普通图案，该图案每格 42.5%，其余七种各 6.5%，鱼/老板不变。
   *  - 老板查岗冷却 cooldownSpins=30：查岗后 30 次 SPIN 老板 0%，八种普通各 +0.65 个百分点。
   *  - 九格独立按权重抽取，按盘面判奖（三横×1 / 两斜×2，多线连中各算一次；
   *    黄金鱼先判十字和双斜线，再判横排 JP，最后判单斜线；老板查岗；普通全盘只领 ALL）。
   *  - JP 奖池：初始 500/1000/2000/3000，每实投 100 枚各 +1，
   *    起始命中率 0.025%/0.012%/0.006%/0.0025%，达 700/1300/2400/3500 下次必出，命中后回初始分。
   * 输出结构与旧 draw 完全一致，前端 viewer 无需改动即可渲染派奖。 */
  function weightedDraw(body,id){
    var O=1100,F=680,B=520,FR=500,FE=3600; // 万分比
    var COOL=30; // 老板巡逻冷却转数
    var JPBASE=[500,1000,2000,3000],JPCAP=[700,1300,2400,3500];
    var JPSTART=[2.5e-4,1.2e-4,6e-5,2.5e-5]; // JP1/JP2/JP3/ALL 起始命中率
    var ROWS=[[0,1,2],[3,4,5],[6,7,8]],DIAG=[[0,4,8],[2,4,6]];
    var HAPPY=[1,3,4,5,7],CLEAR=[0,2,4,6,8];
    /* pts 顺序 [JP1,JP2,JP3,ALL]（线上 Y 表）；前端 viewer 的 J 表顺序 [JP2,JP1,JP3,ALL]。
     * ROW_PTS: 行 -> pts 索引；ROW_JP: 行 -> 前端 jackpotIndices 索引。
     * 行0上排=JP2, 行1中排=JP1, 行2下排=JP3。 */
    var ROW_PTS=[1,0,2], ROW_JP=[0,1,2];
    var SYMVAL={coffee:8,paper:6,phone:12,headphones:10,tea:9,gamepad:15,pillow:7,clock:11};
    function same(cells){var v=grid[cells[0]];for(var k=1;k<cells.length;k++)if(grid[cells[k]]!==v)return null;return v}
    function allFish(cells){for(var k=0;k<cells.length;k++)if(grid[cells[k]]!==FISH)return false;return true}
    function cellScore(v){var sc=body.scores&&body.scores[BASE8.indexOf(v)];return(typeof sc==="number"&&isFinite(sc)&&sc>0&&sc<1e14)?Math.round(sc):(SYMVAL[v]||8)}

    // 老板巡逻冷却 & 奖池分（会话/本地持久化）
    var cool=0;try{cool=Number(jget("moyu_w_cool_v1","0"))||0}catch(e){}
    var pts=jparse(jget("moyu_w_jppts_v1",""),null);
    if(!Array.isArray(pts)||pts.length!==4)pts=JPBASE.slice();
    // 公共奖池与实投增量（沿用旧口径）
    var pub=jparse(jget("moyu_public_pool_v1",""),null);
    if(!pub||typeof pub!=="object")pub={pool:10000,spent:0};
    pub.pool=Number(pub.pool);if(!isFinite(pub.pool)||pub.pool<10000)pub.pool=10000;
    pub.spent=Number(pub.spent)||0;
    var curSpent=pub.spent;
    try{
      var ws=jparse(jget(WSTATE,""),null);
      var soloStr=(ws&&typeof ws.solo==="string")?ws.solo:null;
      if(!soloStr){var cl=jparse(jget("moyu_local_cloud_v1",""),null);if(cl&&typeof cl.moyu_solo_v1==="string")soloStr=cl.moyu_solo_v1}
      var so=soloStr?jparse(soloStr,null):null;
      if(so&&typeof so.spent==="number"&&isFinite(so.spent)&&so.spent>=curSpent)curSpent=so.spent;
    }catch(e){}
    var prevSpent=pub.spent;
    if(curSpent<=prevSpent)curSpent=prevSpent+100;
    var gainedHundreds=Math.floor(curSpent/100)-Math.floor(prevSpent/100);
    pub.pool+=gainedHundreds;pub.spent=curSpent;
    for(var pi=0;pi<4;pi++)pts[pi]=Math.min(JPCAP[pi],(Number(pts[pi])||JPBASE[pi])+gainedHundreds);

    // 每格权重表（10 项：BASE8 + fish + boss）
    var bossOff=cool>0;
    var focusIdx=Math.random()<FR/1e4?Math.floor(Math.random()*8):-1;
    var w=[],add=bossOff?(B/100/8)/1e4:0; // 老板 0% 时普通各 +0.65 个百分点
    for(var k=0;k<8;k++){
      var p=O/1e4+add;
      if(focusIdx>=0)p=k===focusIdx?(O+FE*7/8)/1e4+add:(O-FE/8)/1e4+add;
      w.push(p);
    }
    w.push(F/1e4);w.push(bossOff?0:B/1e4);
    var SYMS10=BASE8.concat([FISH,BOSS]);
    function drawCell(){var r=Math.random(),a=0;for(var k=0;k<w.length;k++){a+=w[k];if(r<a)return SYMS10[k]}return SYMS10[7]}
    var grid=[];for(var c=0;c<9;c++)grid[c]=drawCell();

    // 奖池达标必出：按 JP1->JP2->JP3->ALL 顺序逐项开出
    var due=-1;for(var d=0;d<4;d++){if(pts[d]>=JPCAP[d]){due=d;break}}
    if(due>=0){
      if(due===3){var s9=pick(BASE8);for(var a=0;a<9;a++)grid[a]=s9}
      else{var row=ROWS[due===0?1:due===1?0:2];for(var t=0;t<3;t++)grid[row[t]]=FISH}
      pts[due]=JPBASE[due];
    }

    // 按盘面判奖
    var pay={coins:0,winningCells:[],winningLines:[],jackpotIndices:[],multipliers:[]};
    var bonus=null;
    function addLine(cells,jpIdx){
      pay.winningLines.push(cells.slice());
      for(var k=0;k<cells.length;k++)if(pay.winningCells.indexOf(cells[k])<0)pay.winningCells.push(cells[k]);
      if(jpIdx!==undefined&&pay.jackpotIndices.indexOf(jpIdx)<0)pay.jackpotIndices.push(jpIdx);
    }
    if(allFish(CLEAR)){
      // 一推到底：四角+中心全鱼，领公共奖池，不叠加 JP/水果轮/叠叠乐
      pay.fullBoard=true;pay.gp=true;pay.coins=Math.floor(pub.pool);
      pay.winningCells=CLEAR.slice();pay.winningLines=[CLEAR.slice()];pay.jackpotIndices=[3];
      pub.pool=10000;
    }else if(allFish(HAPPY)){
      // 开心30S：五鱼十字，不叠加 JP1
      pay.happy30=true;pay.winningCells=HAPPY.slice();pay.winningLines=[ROWS[1].slice(),[1,4,7]];
    }else{
      var lineTotal=0,bossHit=false,normalLines=0;
      for(var r=0;r<3;r++){
        var v=same(ROWS[r]);
        if(v===FISH){addLine(ROWS[r],ROW_JP[r]);pts[ROW_PTS[r]]=JPBASE[ROW_PTS[r]]}
        else if(v===BOSS){addLine(ROWS[r]);bossHit=true}
        else if(v&&BASE8.indexOf(v)>=0){lineTotal+=cellScore(v);addLine(ROWS[r]);normalLines++}
      }
      for(var d2=0;d2<2;d2++){
        var dv=same(DIAG[d2]);
        if(dv===FISH){addLine(DIAG[d2]);bonus=d2===0?"fruit":"stack"}
        else if(dv===BOSS){addLine(DIAG[d2]);bossHit=true}
        else if(dv&&BASE8.indexOf(dv)>=0){lineTotal+=cellScore(dv)*2;addLine(DIAG[d2]);normalLines++}
      }
      var all9=same([0,1,2,3,4,5,6,7,8]);
      if(all9&&BASE8.indexOf(all9)>=0){
        // 同一种普通图案填满九格只领 ALL
        pay.jackpotIndices=[3];pay.coins=0;pay.winningCells=[0,1,2,3,4,5,6,7,8];
        pay.winningLines=ROWS.map(function(R){return R.slice()});bonus=null;pts[3]=JPBASE[3];
      }else{
        pay.coins=lineTotal;
        // 老板查岗：若其他横排/普通线同时中奖，优先派奖免查岗
        if(bossHit&&!pay.jackpotIndices.length&&!normalLines&&!bonus){pay.boss=true;cool=COOL}
      }
    }
    if(cool>0)cool--;
    try{jset("moyu_w_cool_v1",String(cool))}catch(e){}
    try{jset("moyu_w_jppts_v1",JSON.stringify(pts))}catch(e){}
    try{jset("moyu_public_pool_v1",JSON.stringify(pub))}catch(e){}
    return reply({id:id,grid:grid,luck:{dry:0,first:0},bonus:bonus,pay:pay,publicPool:Math.floor(pub.pool)});
  }

  function handle(url,init){
    var body={};try{body=JSON.parse(init.body||"{}")}catch(e){}
    var p=url.replace(/^https?:\/\/bz\.api\.cd2\.cn\/sbmyj\/play\//,"").replace(/^\//,"");
    window.__BACKEND_LOG__=window.__BACKEND_LOG__||[];
    window.__BACKEND_LOG__.push({ep:p,body:body});
    if(p==="session"){return reply({session:SESSION,expiresAt:EXPIRES});}
    if(p==="notice"){return reply({notice:{title:"摸鱼电玩城重大更新公告",body:"离线版本地运行，新增摸鱼赛马、带薪暴富机、下班转盘、摸鱼金、彩票与刮刮乐，全部离线可玩。游戏币为虚拟道具，仅供娱乐。",updatedAt:new Date().toISOString()}});}
    if(p==="open"){return reply({seat:hex32()});}
    if(p==="draw"){
      var id=body.id||hex32();
      /* 仅第 10 张「电玩城」卡（sessionStorage.moyu_pusher_algo==="new"）走线上新版权重抽盘算法；
       * 第 1 张「推币机」卡及默认全部保持下方原版权威算法，互不干扰。 */
      var ALGO="old";try{ALGO=jget("moyu_pusher_algo","old")||"old"}catch(e){}
      if(ALGO==="new")return weightedDraw(body,id);
      /* ===== 推币机难度：easy(简单/宽松) / normal(中等/原版权威) =====
       * 读取资料设置里的难度标志 moyu_difficulty（默认 normal=原版权威概率，完全对齐线上原版）。
       *  - easy：宽松概率，仅当用户主动选择时启用（JP 放大 2.5~4×、三连 base .05、循环保底）。
       *  - normal：原版权威常量（chunk-5PQTEAVP.js / 官方玩法说明）：
       *        JP1/JP2/JP3/ALL = [6e-4,12e-5,3e-5,3e-5]；
       *        三连 base .035、step .0016、threshold 6、ceiling .3；
       *        首奖保底仅一次(first 归零后 seen=1，不再重置)。 */
      var NORM=(function(){try{return localStorage.getItem("moyu_difficulty")!=="easy"}catch(e){return true}})();
      var JPV=NORM?[6e-4,12e-5,3e-5,3e-5]:[.0015,.00045,.00012,.00003];
      var lineBase=NORM?.035:.05, lineStep=NORM?.0016:.02, lineThreshold=NORM?6:8, lineCeiling=.3;
      var JPBASE=[500,1000,2000,3000], JPME=[30,40,55,80];
      /* luck: dry=连续空转数, first=当前保底剩余(0=无), seen=首奖保底是否已消耗(原版只保一次) */
      var luck={dry:0,first:0,seen:0};
      try{var lr=jparse(sessionStorage.getItem("moyu_luck_v1"),null);if(lr&&typeof lr==="object")luck={dry:Number(lr.dry)||0,first:Number(lr.first)||0,seen:Number(lr.seen)||0};}catch(e){}
      // 保底只在「未消耗」时掷：easy 每次中奖会把 seen 清零 -> 循环保底；normal 首奖后 seen=1 -> 不再掷
      if(luck.first<=0 && !luck.seen)luck.first=5+Math.floor(Math.random()*4); // 5~8 抽保底
      var dry=luck.dry, first=luck.first;
      var forced=(first>0 && dry+1>=first); // 保底：本次必中(line)
      var lineP=forced?1:Math.min(lineCeiling, lineBase+lineStep*Math.max(0,dry-lineThreshold+1));
      /* 奖池累计 ke()：概率随超出 base 的部分 Q 放大，系数 = 1 + .25*Q/(me+Q)，最多 +25%；中奖后对应奖池重置回 base。
       * 顺序 [JP1,JP2,JP3,ALL]：base=[500,1000,2000,3000] me=[30,40,55,80]。 */
      var pool=jparse(jget("moyu_jackpot_v1",""),null);
      if(!Array.isArray(pool)||pool.length!==4)pool=JPBASE.slice();
      for(var _pi=0;_pi<4;_pi++){pool[_pi]=Number(pool[_pi]);if(!isFinite(pool[_pi])||pool[_pi]<JPBASE[_pi])pool[_pi]=JPBASE[_pi];pool[_pi]+=1;}
      var jpw=JPBASE.map(function(base,A){var Q=Math.max(0,pool[A]-base);return JPV[A]*(1+.25*Q/(JPME[A]+Q));});
      /* ===== 公共奖池（原版：底金 1 万，实投每满 100 枚划入 1 枚）=====
       * 独立池 moyu_public_pool_v1，与 JP1~ALL 四个奖池无关。累计投币取 solo.spent 的增量，
       * 每满 100 枚划 1 枚入池；即玩(无存档)按每次 draw 视作 100 枚体验投币累计。 */
      var PUBBASE=10000;
      var pub=jparse(jget("moyu_public_pool_v1",""),null);
      if(!pub||typeof pub!=="object")pub={pool:PUBBASE,spent:0};
      pub.pool=Number(pub.pool); if(!isFinite(pub.pool)||pub.pool<PUBBASE)pub.pool=PUBBASE;
      pub.spent=Number(pub.spent)||0;
      // 读取当前累计投币 spent（正式存档在 solo；读不到则用 draw 计数近似）
      var curSpent=pub.spent;
      try{
        var ws=jparse(jget(WSTATE,""),null);
        var soloStr=(ws&&typeof ws.solo==="string")?ws.solo:null;
        if(!soloStr){var cl=jparse(jget("moyu_local_cloud_v1",""),null);if(cl&&typeof cl.moyu_solo_v1==="string")soloStr=cl.moyu_solo_v1;}
        var so=soloStr?jparse(soloStr,null):null;
        if(so&&typeof so.spent==="number"&&isFinite(so.spent)&&so.spent>=curSpent)curSpent=so.spent;
      }catch(e){}
      var prevSpent=pub.spent;
      if(curSpent<=prevSpent){curSpent=prevSpent+100;} // 无 spent 增量时按一次投币循环(100 枚)计
      var spinCoins=Math.max(1,curSpent-prevSpent); // 本次 draw 对应的实投币增量
      var wholeBefore=Math.floor(prevSpent/100), wholeNow=Math.floor(curSpent/100);
      pub.pool+=(wholeNow-wholeBefore); // 每满 100 投币划 1 枚
      pub.spent=curSpent;
      /* 全盘金鱼 GP：原版极低概率——每实投 1 枚有 250 万分之一独立机会（与带薪暴富机同量级）。
       * 本次 draw 的投币增量做独立判定；即玩一次 draw 视作约 100 枚，概率约 1/25000。 */
      var gpP=Math.min(0.02, spinCoins/2500000); // 封顶 2%，避免极端注入
      var isGP=Math.random()<gpP;
      var weights=[jpw[0],jpw[1],jpw[2],jpw[3],.006,.004,.015,.01,lineP];
      var kinds=["JP1","JP2","JP3","ALL","fruit","stack","boss","happy30","line"];
      var kind, r=Math.random();
      if(isGP){ kind="GP"; }
      else if(forced){ kind="line"; }
      else{
        var acc=0,i;for(i=0;i<weights.length;i++){acc+=weights[i];if(r<acc)break;}
        kind=kinds[Math.min(i,kinds.length-1)]; // 落到剩余=空转
        if(r>=acc)kind="blank";
      }
      // 概率表总和 <1，上面逐级累加，未命中即 blank（空转）
      var result=null, pay={coins:0,winningCells:[],winningLines:[],jackpotIndices:[],multipliers:[]};
      var bonus=null;
      if(kind==="boss"){
        result={cells:LINES[Math.floor(Math.random()*5)].cells,sym:BOSS,kind:"boss"}; pay.boss=true;
      }else if(kind==="happy30"){
        // 开心30S：官方从 3 行里随机一行做海豚三连
        result={cells:LINES[Math.floor(Math.random()*3)].cells,sym:HAPPY,kind:"happy30"}; pay.happy30=true;
      }else if(kind==="fruit"){
        result={cells:LINES[3].cells,sym:FISH,kind:"fruit"}; bonus="fruit";
      }else if(kind==="stack"){
        result={cells:LINES[4].cells,sym:FISH,kind:"stack"}; bonus="stack";
      }else if(kind==="JP1"||kind==="JP2"||kind==="JP3"){
        var ji={JP1:1,JP2:0,JP3:2}[kind];
        var jpIdx={JP1:1,JP2:0,JP3:2}[kind]; // 官方 jackpot 编号 0..2
        result={cells:LINES[ji].cells,sym:FISH,kind:"jp"}; // fish 填满一行=JP
        // pt() 要求 jackpotIndices 为 0..3 的编号且总数<=1；coins 按 JP 分值给
        pay.jackpotIndices=[jpIdx];
        pay.coins=JPDEF[jpIdx].base;
        pool[({JP1:0,JP2:1,JP3:2})[kind]]=JPBASE[({JP1:0,JP2:1,JP3:2})[kind]]; // 该奖池重置
      }else if(kind==="ALL"){
        // 普通全盘：普通图案或开心秒表填满九格，只领 ALL（不含 fish，fish 全盘归 GP）
        result={cells:[0,1,2,3,4,5,6,7,8],sym:pick(BASE8.concat([HAPPY])),kind:"all"};
        pay.jackpotIndices=[3];  // ALL=编号3
        pay.coins=JPDEF[3].base; // 3000
        pool[3]=JPBASE[3]; // ALL 奖池重置
      }else if(kind==="GP"){
        // 全盘黄金鱼：九格全 fish，领走当前公共奖池，直接入钱包；不叠加 ALL/JP/斜线。
        result={cells:[0,1,2,3,4,5,6,7,8],sym:FISH,kind:"all"};
        pay.jackpotIndices=[3];       // 编号3=全盘（viewer 显示 ALL 全盘动画）
        pay.coins=Math.floor(pub.pool); // 领走整个公共奖池
        pay.fullBoard=true; pay.gp=true; // 标记全盘金鱼 GP
        pub.pool=PUBBASE;             // 中奖后奖池补回底金 1 万
      }else if(kind==="line"){
        var L=pick(LINES.slice(0,3));
        var sym=pick(BASE8);
        result={cells:L.cells,sym:sym,kind:"line"};
        /* 官方规则：普通三连按停盘时下方对应图案的当前分数发币（横排 1 倍）。
         * 前端 draw 请求体里带 scores（BASE8 顺序的图案分数数组），命中符号的分数即应发枚数。
         * 无 scores / 异常时回退到按符号的固定小额值，保证离线始终合法。 */
        var SYMVAL={coffee:8,paper:6,phone:12,headphones:10,tea:9,gamepad:15,pillow:7,clock:11};
        var sc=body.scores&&body.scores[BASE8.indexOf(sym)];
        pay.coins=(typeof sc==="number"&&isFinite(sc)&&sc>0&&sc<1e14)?Math.round(sc):(SYMVAL[sym]||8);
        pay.lineSym=sym;
      }
      if(result&&result.cells.length===3){
        pay.winningCells=result.cells.slice();pay.winningLines=[result.cells.slice()];
      }
      // 更新 luck：
      //  - easy：中奖后归零 {dry:0,first:0,seen:0}，下一抽重掷 5~8，形成循环保底（更容易中奖）。
      //  - normal：首奖中奖后 {dry:0,first:0,seen:1}，保底永久消耗，之后只靠 dry 递增概率（原版）。
      if(kind==="blank"){
        luck.dry=Math.min(30,dry+1);
      }else{
        luck.dry=0;luck.first=0;
        if(NORM)luck.seen=1;
      }
      try{sessionStorage.setItem("moyu_luck_v1",JSON.stringify(luck));}catch(e){}
      try{jset("moyu_jackpot_v1",JSON.stringify(pool));}catch(e){}
      try{jset("moyu_public_pool_v1",JSON.stringify(pub));}catch(e){}
      var grid=makeGrid(result);
      // GP 时强制九格全 fish（makeGrid 的 all 分支已按 sym 填满，这里冗余确保）
      if(isGP){for(var gi=0;gi<9;gi++)grid[gi]=FISH;}
      return reply({id:id,grid:grid,luck:{dry:luck.dry,first:luck.first},bonus:bonus,pay:pay,
        publicPool:Math.floor(pub.pool)});
    }
    if(p==="fruit"){
      // 客户端 N() 校验：g=round===1?2*h:h（h=Q.length=20），要求 steps-g ∈[0,h-1]。
      // 旧值 floor(random*16) 第一轮必越界 -> P("invalid") -> 弹「机台暂时连不上」。
      // 水果轮与叠叠乐共用本接口，修复后两者都能正常免费转。
      var FH=20, fg=(Number(body.round)===1?2*FH:FH);
      return reply({id:body.id,round:body.round,steps:fg+Math.floor(Math.random()*FH)});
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
      if(sub==="mining"){
        /* ---------- 挖矿存档（存档模式：与共用钱包打通） ----------
         * 协议：openMine 读 → body 仅 {account}；写 → {account, action:{type,index}, revision, operation}。
         * 返回 {save,available,now,revision}，save 形状与 chunk-4BFQHIO3 的 A()/j() 一致。
         * available 直接取钱包余额 o.balance，操作 delta 同步回钱包。 */
        var MKEY="moyu_mining_state_v1";
        var LAND=[20,230,550,1100,2200,4000], LPrice=function(n){return n<LAND.length?LAND[n]:Math.round(LAND[5]*Math.pow(1.35,n-5))}, MACH=50, UP=[0,25,125,450,1250,3200],
            RATE=[0,6,9,14,20,27,36], MAXLV=6, OREP=1, TICK=6e4, CAP=10;
        function mIsInt(r){return Number.isSafeInteger(r)&&r>=0;}
        function mSum(pl){var t=0;for(var i=0;i<pl.length;i++)t+=(RATE[pl[i]]??0);return t;}
        function mCap(rate){return Math.max(RATE[1],rate)*CAP;}
        function mFresh(){return {v:1,plots:[-2,0,-1,-1,-1,-1],stock:0,ore:0,carry:0,vault:0,at:Date.now()};}
        function mValid(r){
          if(!r||r.v!==1||!Array.isArray(r.plots)||r.plots.length<6||r.plots.length>60||!mIsInt(r.at)||!mIsInt(r.ore)||!mIsInt(r.carry)||r.carry>=TICK||!mIsInt(r.stock)||!mIsInt(r.vault))return false;
          for(var i=0;i<r.plots.length;i++){var e=r.plots[i];if(!Number.isInteger(e)||e<-2||e>MAXLV)return false;}
          var t=mSum(r.plots),n=mCap(t),empty=0;for(var j=0;j<r.plots.length;j++)if(r.plots[j]===0)empty++;
          return r.stock<=empty&&r.ore<=n&&(!r.carry||r.ore<n)&&(t>0||(!r.ore&&!r.carry));
        }
        function mRead(save,now){
          var rate=mSum(save.plots),cap=mCap(rate);
          var f=Math.max(0,now-save.at);
          var u=save.carry+f*rate,L=Math.floor(u/TICK),J=u%TICK,total=save.ore+L,cy=Math.floor(total/cap),c=total%cap;
          return {ore:c,carry:J,vault:(save.vault||0)+cy*cap};
        }
        function mApply(save,available,action,now){
          if(!mValid(save)||!mIsInt(available)||!mIsInt(now))throw{type:"save_invalid"};
          var type=action&&action.type,index=action&&action.index;
          if(["land","buy","place","upgrade","sell","collect"].indexOf(type)<0)throw Error("未知操作");
          var withIdx=["land","place","upgrade"].indexOf(type)>=0;
          if(Object.keys(action).length!==(withIdx?2:1)||withIdx&&!(mIsInt(index)&&index<=save.plots.length))throw Error("请选择矿区地块");
          var cur=mRead(save,now),plots=save.plots.slice(),prev=plots[index];
          var ns=Object.assign({},save,{plots:plots,ore:cur.ore,carry:cur.carry,vault:cur.vault,at:Math.max(now,save.at)}),delta=0;
          var owned=0,empty=0;for(var k=0;k<plots.length;k++){if(plots[k]>=0)owned++;if(plots[k]===0)empty++;}
          switch(type){
            case "land": if(index===plots.length){plots.push(-1);prev=-1;} if(prev!==-1)throw Error("已经买下这块地了"); delta=-LPrice(owned); plots[index]=0; break;
            case "buy": if(save.stock>=empty)throw Error("先买一块空地吧"); delta=-MACH; ns.stock++; break;
            case "place": if(prev!==0)throw Error("请选择已购买的空地"); if(!save.stock)throw Error("先买一台矿机吧"); ns.stock--; plots[index]=1; break;
            case "upgrade": if(!(prev>0))throw Error("请先放置矿机"); if(prev>=MAXLV)throw Error("矿机已满级"); delta=-UP[prev]; plots[index]=prev+1; break;
            case "sell": if(!cur.ore)throw Error("还没有晶矿可卖"); delta=cur.ore*OREP; ns.ore=0; break;
            case "collect": if(!cur.vault)throw Error("银行还没有晶矿"); delta=cur.vault*OREP; ns.vault=0; break;
          }
          if(available+delta<0)throw Error("还差 "+(-delta-available)+" 枚摸鱼币");
          if(!mIsInt(available+delta))throw Error("钱包已满");
          return {save:ns,delta:delta};
        }
        var st=jparse(jget(MKEY,"null"),null);
        if(!st||!mValid(st.save)||!mIsInt(st.available)||!mIsInt(st.now)||!mIsInt(st.revision)){
          st={save:mFresh(),available:o.balance,now:Date.now(),revision:0};
        }
        // 第一格固定为银行：老存档若第0格不是银行，补正并持久化（不影响其他地块结构）。
        if(st.save.plots[0]!==-2){
          st.save.plots[0]=-2;
          var emptyCnt=st.save.plots.filter(function(v){return v===0;}).length;
          if((st.save.stock||0)<emptyCnt)st.save.stock=(st.save.stock||0)+1;
          jset(MKEY,JSON.stringify(st));
        }
        if(typeof st.save.vault!=="number"){st.save.vault=0;jset(MKEY,JSON.stringify(st));}
        // 余额始终与钱包保持一致（推币机等其他玩法可能已改变余额）
        var bal=mIsInt(o.balance)?o.balance:st.available;
        var action=body&&body.action;
        if(action){
          var now=Date.now();
          try{
            var r=mApply(st.save,bal,action,now);
            var nb=bal+r.delta;
            st={save:r.save,available:nb,now:now,revision:(mIsInt(body.revision)?body.revision:st.revision)+1};
            jset(MKEY,JSON.stringify(st));
            // 同步钱包余额（solo.balance 为权威值）
            o.balance=nb;o.revision=(Number(o.revision)||0)+1;
            try{var ps=JSON.parse(typeof o.solo==="string"?o.solo:"null");if(ps&&typeof ps.balance==="number"){ps.balance=nb;o.solo=JSON.stringify(ps);}}catch(e){}
            try{var all=JSON.parse(jget("moyu_local_cloud_v1","null"));if(all&&typeof all.moyu_solo_v1==="string"){var cs=JSON.parse(all.moyu_solo_v1);if(cs&&typeof cs.balance==="number"){cs.balance=nb;all.moyu_solo_v1=JSON.stringify(cs);jset("moyu_local_cloud_v1",JSON.stringify(all));}}}catch(e){}
            wsave(o);
          }catch(e){
            if(e&&e.type)throw e;
            return reply({error:true,message:(e&&e.message)||"操作失败"});
          }
          return reply({save:st.save,available:st.available,now:Date.now(),revision:st.revision});
        }
        // 读：把当前钱包余额同步进存档
        st.available=bal;jset(MKEY,JSON.stringify(st));
        return reply({save:st.save,available:st.available,now:Date.now(),revision:st.revision});
      }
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
