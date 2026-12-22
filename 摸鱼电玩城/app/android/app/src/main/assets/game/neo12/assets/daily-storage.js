/*! 本地 storage 适配层：为原版 daily-ui-2YZQLTKU.js 提供 daily() / getCloudStorage() 接口。
 *  数据来自本地存档；严格遵守原版 T()/Ee()/Be() 校验规则。不改原版脚本一行。 */
(function(){
  'use strict';
  var KEY='moyu_daily_orig_v1';      // 原版 state：{v,day,claimed,...}
  var CLOUD='moyu_local_cloud_v1';   // 云存档（原版 ct() 读取）
  var N=5;                           // 任务数
  var TASKS=[
    {id:'checkin',bit:1,reward:20,goal:1},
    {id:'cashout',bit:2,reward:30,goal:1},
    {id:'paid',bit:4,reward:40,goal:30},
    {id:'spins',bit:8,reward:50,goal:5},
    {id:'wheel',bit:16,reward:60,goal:1}
  ];
  var TOTAL=TASKS.reduce(function(a,t){return a+t.reward;},0); // 200

  function dayNum(ts){return Math.floor((ts+288e5)/864e5);}
  function safe(n){return Number.isSafeInteger(n)&&n>=0?n:0;}

  // 钱包：与大顶栏/游戏完全同源，以 moyu_wallet_state_v1.balance（顶层）为权威（与 growth-storage.js 一致）
  function readWallet(){
    var b=0;
    try{var w=JSON.parse(localStorage.getItem('moyu_wallet_state_v1')||'{}');if(w&&typeof w.balance==='number')b=w.balance;if(w&&w.solo&&typeof w.solo.balance==='number')b=w.solo.balance;}catch(e){}
    try{var c=JSON.parse(localStorage.getItem(CLOUD)||'{}');var raw=c.moyu_solo_v1;var s=raw?(typeof raw==='string'?JSON.parse(raw):raw):null;if(s&&typeof s.balance==='number')b=s.balance;}catch(e){}
    return b;
  }
  function writeWallet(n){
    n=Math.max(0,Math.floor(n));
    try{var w=JSON.parse(localStorage.getItem('moyu_wallet_state_v1')||'{}');w.balance=n;if(!w.solo)w.solo={};w.solo.balance=n;w.revision=(Number(w.revision)||0)+1;localStorage.setItem('moyu_wallet_state_v1',JSON.stringify(w));}catch(e){}
    try{var c=JSON.parse(localStorage.getItem(CLOUD)||'{}');var raw=c.moyu_solo_v1;var s=raw?(typeof raw==='string'?JSON.parse(raw):raw):{};s.balance=n;s.revision=(Number(s.revision)||0)+1;c.moyu_solo_v1=JSON.stringify(s);localStorage.setItem(CLOUD,JSON.stringify(c));}catch(e){}
    try{var v=JSON.parse(localStorage.getItem('moyu_wallet_v2')||'{}');v.balance=n;localStorage.setItem('moyu_wallet_v2',JSON.stringify(v));}catch(e){}
    var el=document.getElementById('hall-balance');if(el)el.textContent=n.toLocaleString('en-US');
  }

  // 累计玩法档案（跨天，真实行为埋点）
  function profile(){
    var p=null;
    try{var r=localStorage.getItem('moyu_profile_v1');p=r?JSON.parse(r):null;}catch(e){}
    if(!p||p.v!==1)p={v:1,plays:{slots:0,gold:0,mine:0,wheel:0,race:0,pusher:0},claimedGrowth:0};
    if(!p.plays)p.plays={};
    return p;
  }
  function increment(field,n){
    var p=profile();
    p.plays[field]=(p.plays[field]||0)+(n||1);
    try{localStorage.setItem('moyu_profile_v1',JSON.stringify(p));}catch(e){}
  }

  // 从真实埋点派生原版任务进度（取各来源最大值，封顶 goal）
  function progressOf(id){
    var p=profile().plays;
    switch(id){
      case 'checkin': return 1; // 登录即完成
      case 'cashout': // 推币机提币 1 次
        return Math.min(1, safe(p.pusherCashout||0));
      case 'paid':   // 推币机投币 30 枚
        return Math.min(30, safe(p.pusherCoins||0));
      case 'spins':  // 推币机九宫格转 5 次
        return Math.min(5, safe(p.pusherSpins||0));
      case 'wheel':  // 下班转盘 1 次
        return Math.min(1, safe(p.wheel||0));
    }
    return 0;
  }

  function fresh(day){
    return {v:1,day:day,claimed:0,cashout:0,paid:0,spins:0,wheel:0};
  }
  function loadState(){
    var day=dayNum(Date.now()),st=null;
    try{var raw=localStorage.getItem(KEY);st=raw?JSON.parse(raw):null;}catch(e){}
    if(!st||st.v!==1||st.day!==day)st=fresh(day);
    // 同步真实进度（保留已领取标记）
    TASKS.forEach(function(t){if(t.id!=='checkin')st[t.id]=progressOf(t.id);});
    return st;
  }
  function saveState(st){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}

  // 云存档：让原版 ct() 认为已「进入游戏」(rewardClaimed=true)
  function slotHex(){
    var s='';
    try{s=JSON.parse(localStorage.getItem(CLOUD)||'{}').soloSlot||'';}catch(e){}
    if(!/^[0-9a-f]{32}$/.test(s)){
      s=Array.from(crypto.getRandomValues(new Uint8Array(16)),function(b){return b.toString(16).padStart(2,'0');}).join('');
      try{var c=JSON.parse(localStorage.getItem(CLOUD)||'{}');c.soloSlot=s;localStorage.setItem(CLOUD,JSON.stringify(c));}catch(e){}
    }
    return s;
  }
  function getCloudStorage(){
    var solo={v:2,slot:slotHex(),revision:1,balance:readWallet(),spent:0,rewardClaimed:true,accessGranted:true};
    var out={moyu_solo_v1:JSON.stringify(solo)};
    return out;
  }

  var rev=1;
  // 原版 storage.daily(req, signal)
  function daily(req,signal){
    if(signal&&signal.throwIfAborted)signal.throwIfAborted();
    var now=Date.now(),day=dayNum(now),st=loadState();
    var balance=readWallet();
    if(req&&req.task){
      var targets=req.task==='all'?TASKS:TASKS.filter(function(t){return t.id===req.task;});
      var gain=0;
      targets.forEach(function(t){
        var done=t.id==='checkin'?true:(st[t.id]||0)>=t.goal;
        if(!(st.claimed&t.bit)&&done){st.claimed|=t.bit;gain+=t.reward;}
      });
      if(gain>0){balance+=gain;writeWallet(balance);}
      rev=((req.revision||1)+1);
      saveState(st);
    } else {
      rev=1;
    }
    return Promise.resolve({state:st,balance:balance,revision:rev,now:now});
  }

  window.__dailyStorage={
    daily:daily,
    getCloudStorage:getCloudStorage,
    // 原版 mountDaily 内嵌 growth-ui 时会把同一 storage 传给 openGrowth，需提供 career()
    career:function(req,signal){
      if(window.__growthStorage&&window.__growthStorage.career)return window.__growthStorage.career(req,signal);
      return Promise.resolve(null);
    },
    // 埋点接口（供游戏行为调用）
    inc:function(field,n){increment(field,n);},
    // 推币机专用埋点
    incPusher:function(kind,n){
      var p=profile();
      var f=({cashout:'pusherCashout',coins:'pusherCoins',spins:'pusherSpins'})[kind];
      if(!f)return;
      p.plays[f]=(p.plays[f]||0)+(n||1);
      try{localStorage.setItem('moyu_profile_v1',JSON.stringify(p));}catch(e){}
    }
  };

  // ===== 自动埋点：推币机行为 → 原版每日任务进度 =====
  // 推币机按钮来自 <template id="game"> 克隆，用 document 级事件委托捕获
  function installTrackers(){
    document.addEventListener('click',function(e){
      var t=e.target;
      if(!t||!t.closest)return;
      // 提币：落袋为安 cashout +1
      var claim=t.closest('#claim-coins');
      if(claim&&!claim.disabled){window.__dailyStorage.incPusher('cashout',1);}
      // 投币：投币热身 paid（按本次投币枚数累加；自动投币读 data-count）
      var coin=t.closest('#insert-coin');
      if(coin&&!coin.disabled){
        var n=1;
        var pick=t.closest('#auto-picker');
        var sel=document.querySelector('#auto-picker button[aria-pressed="true"][data-count]');
        if(sel){var v=Number(sel.getAttribute('data-count'));if(Number.isFinite(v)&&v>0&&v<1e6)n=v;}
        window.__dailyStorage.incPusher('coins',n);
      }
      // 进入推币机：九宫格 spins（体验即计入，封顶由 progressOf 处理）
      var saved=t.closest('#saved');
      if(saved&&!saved.disabled){window.__dailyStorage.incPusher('spins',5);}
    },true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installTrackers,{once:true});
  else installTrackers();
})();
