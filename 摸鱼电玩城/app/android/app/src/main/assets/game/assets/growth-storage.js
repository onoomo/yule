/*! 本地成长数据适配层：为原版 growth-ui 提供 storage.career() 接口（数据来自本地存档） */
(function(){
  var KEY='moyu_career_v2';
  var DRAW_KEY='moyu_foil_draw_v1';
  var NADV=99; // 图鉴卡总数

  // 图鉴系列与卡名（与原版 growth-ui 内置一致）
  var SERIES=[["办公日常","闪电咖啡杯 四叶纸巾 老式键盘 无线鼠标 便签日历 红色闹钟 精装文件夹 旋转椅 猫爪订书机 星光台灯 经理金印"],["摸鱼神器","爱心手机 蓝牙耳机 奶茶杯 游戏手柄 瞌睡抱枕 隐身墨镜 橘猫拖鞋 像素掌机 午睡吊床 云朵音箱 至尊按摩椅"],["推币之王","首枚代币 彩虹滑轨 招财爪 九宫幸运 水果转盘 叠叠高 黄金前槽 多线开花 一推到底 快乐时光 小金鱼"],["带薪暴富","工资信封 考勤卡 连消火花 双倍薪水 紫金百搭 免费时光 多连闪电 薪水宝箱 暴富火箭 黄金年终奖 皇冠大奖"],["赛马传奇","幸运蹄铁 赛场门票 发令枪 追风帽 甜心胡萝卜 疾风马鞍 终点旗 闪电小马 冠军花环 白银飞马 赤金赛驹"],["下班时刻","下班铃 打卡机 通勤券 旋转指针 红蓝抉择 加班便当 幸运扇区 连胜奖章 金色电梯 下班之星 自由之翼"],["摸鱼金融","零钱袋 存钱罐 小金豆 摸鱼金条 珠宝秤 行情看板 金库钥匙 吸金磁铁 纯金算盘 钻石保险箱 黄金交易所"],["算力帝国","启动按钮 办公电脑 散热风扇 内存条 双核芯片 独立显卡 水冷机箱 机架服务器 量子核心 超级计算机 云端机房"],["财富传说","第一桶金 白银钱包 珊瑚钱树 红宝石 金算盘珠 幸运锦鲤 紫钻权杖 招财金猫 富豪宝座 百万金库 摸鱼财神"]];
  var DECK=SERIES.flatMap(function(g,t){return g[1].split(' ').map(function(n,i){return {id:t*11+i,group:t,name:n,quality:i<6?'普通':i<9?'精良':i===9?'稀有':'传说'};});});
  var FIELD=['free','free','pusher','slots','race','wheel','gold','mine','rich'];

  // 原版成就（24 项，贴近原版命名风格；前 3 项对齐截图：初来乍到/换台高手/开卷有益）
  var ACH=[
    ['初来乍到','累计消费（枚）','any',1,50],
    ['换台高手','体验不同的存档玩法','all',3,200],
    ['开卷有益','已发现图鉴','codex',9,200],
    ['暴富新手','带薪暴富机玩 1 局','slots',1,50],
    ['金市初体验','摸鱼金成交 1 笔','gold',1,50],
    ['挖矿学徒','收矿 1 次','mine',1,50],
    ['赛马新秀','下注 1 场赛马','race',1,80],
    ['转盘常客','下班转盘转 1 次','wheel',1,50],
    ['推币新兵','推币机投币 10 枚','pusher',10,100],
    ['小有积蓄','余额达到 1 万枚','rich',10000,150],
    ['暴富常客','累计玩 5 局带薪暴富机','slots',5,150],
    ['交易熟手','累计摸鱼金成交 10 笔','gold',10,200],
    ['勤劳矿工','累计收矿 10 次','mine',10,200],
    ['资深马迷','累计下注 10 场赛马','race',10,250],
    ['转盘达人','累计转 10 次下班转盘','wheel',10,200],
    ['推币高手','累计投币 100 枚','pusher',100,250],
    ['图鉴收藏家','点亮 15 张图鉴','codex',15,300],
    ['暴富大师','累计玩 30 局带薪暴富机','slots',30,400],
    ['金融大鳄','累计摸鱼金成交 50 笔','gold',50,500],
    ['矿工领袖','累计收矿 50 次','mine',50,500],
    ['赛马王者','累计下注 50 场赛马','race',50,600],
    ['全能摸鱼王','五大玩法全部体验','all',5,600],
    ['图鉴大师','点亮 50 张图鉴','codex',50,800],
    ['摸鱼之神','玩家等级达到 Lv.10','level',10,1000]
  ].map(function(a,i){return {id:i,name:a[0],description:a[1],field:a[2],goal:a[3],reward:a[4]};});

  function safe(n){return Number.isSafeInteger(n)&&n>=0?n:0;}
  function load(){var c=null;try{var r=localStorage.getItem(KEY);c=r?JSON.parse(r):null;}catch(e){}if(!c||c.v!==2)c={v:2,revision:0,achClaimed:0,discFirst:[],discFoil:[],levels:new Array(NADV).fill(0)};if(!Array.isArray(c.discFirst))c.discFirst=[];if(!Array.isArray(c.discFoil))c.discFoil=[];if(!Array.isArray(c.levels)||c.levels.length!==NADV)c.levels=new Array(NADV).fill(0);return c;}
  function save(c){try{localStorage.setItem(KEY,JSON.stringify(c));}catch(e){}}

  // 北京时间日期键（UTC+8）
  function bjDay(){var d=new Date(Date.now()+8*3600*1000);return d.getUTCFullYear()+'-'+(d.getUTCMonth()+1)+'-'+d.getUTCDate();}

  // 从本地存档派生真实进度
  function plays(){
    var p={slots:0,gold:0,mine:0,wheel:0,race:0,pusher:0};
    try{var r=localStorage.getItem('moyu_profile_v1');var o=r?JSON.parse(r):null;if(o&&o.plays)p=Object.assign(p,o.plays);}catch(e){}
    try{var d=JSON.parse(localStorage.getItem('moyu_daily_v1')||'{}');['slots','gold','mine','wheel','pusher'].forEach(function(f){if((d[f]||0)>p[f])p[f]=d[f];});}catch(e){}
    try{var g=JSON.parse(localStorage.getItem('moyu_gold_state_v1')||'{}');if(g&&Array.isArray(g.trades)&&g.trades.length>p.gold)p.gold=g.trades.length;}catch(e){}
    return p;
  }
  // 余额权威：与大厅顶栏/游戏完全同源，以 moyu_wallet_state_v1.balance（顶层）为准，
  // 其次 solo.balance、云存档 moyu_solo_v1.balance。避免图鉴/任务改了余额却和大厅显示不一致。
  function balance(){var b=0;
    try{var w=JSON.parse(localStorage.getItem('moyu_wallet_state_v1')||'{}');if(w&&typeof w.balance==='number')b=w.balance;if(w&&w.solo&&typeof w.solo.balance==='number')b=w.solo.balance;}catch(e){}
    try{var c=JSON.parse(localStorage.getItem('moyu_local_cloud_v1')||'{}');var s=c.moyu_solo_v1?(typeof c.moyu_solo_v1==='string'?JSON.parse(c.moyu_solo_v1):c.moyu_solo_v1):null;if(s&&typeof s.balance==='number')b=s.balance;}catch(e){}
    return b;}
  // 同步写入所有钱包副本（顶层 balance 为权威）+ 刷新大厅顶栏，保证图鉴/任务与大厅数字一致。
  function setBalance(n){n=Math.max(0,Math.floor(n));
    try{var w=JSON.parse(localStorage.getItem('moyu_wallet_state_v1')||'{}');w.balance=n;if(!w.solo)w.solo={};w.solo.balance=n;w.revision=(Number(w.revision)||0)+1;localStorage.setItem('moyu_wallet_state_v1',JSON.stringify(w));}catch(e){}
    try{var c=JSON.parse(localStorage.getItem('moyu_local_cloud_v1')||'{}');var raw=c.moyu_solo_v1;var s=raw?(typeof raw==='string'?JSON.parse(raw):raw):{};s.balance=n;s.revision=(Number(s.revision)||0)+1;c.moyu_solo_v1=JSON.stringify(s);localStorage.setItem('moyu_local_cloud_v1',JSON.stringify(c));}catch(e){}
    try{var v=JSON.parse(localStorage.getItem('moyu_wallet_v2')||'{}');v.balance=n;localStorage.setItem('moyu_wallet_v2',JSON.stringify(v));}catch(e){}
    var el=document.getElementById('hall-balance');if(el)el.textContent=n.toLocaleString('en-US');}
  function levelOf(xp){var lv=1+Math.floor(Math.sqrt(Math.max(0,xp)/500));return {level:lv,min:500*(lv-1)*(lv-1),next:500*lv*lv};}

  function seriesCount(f,p){if(f==='free')return 11;if(f==='free2')return 11;return p[f]||0;}
  function cardGoal(i){return [2,4,10,20,30,50,100,150,200,300,500][i%11];}

  // 计算闪卡掉落率（基点）：基础10%，点亮15/50张各+0.5%，每10次升级+0.1%（最多+1%），上限12%
  function foilRate(lit,totalLevels){
    var bps=1000;
    if(lit>=15)bps+=50;
    if(lit>=50)bps+=50;
    bps+=Math.min(100,Math.floor(totalLevels/10)*10);
    return Math.min(1200,bps);
  }

  // 结算当日各玩法闪卡抽取机会（每种玩法首次有效参与各一次）
  function settleFoilDraw(c,p,lit,totalLevels){
    var day=bjDay(),draw=null;
    try{var r=localStorage.getItem(DRAW_KEY);draw=r?JSON.parse(r):null;}catch(e){}
    if(!draw||draw.day!==day)draw={day:day,drawn:{}};
    var prob=foilRate(lit,totalLevels)/10000; // 0.10 ~ 0.12
    var changed=false,got=-1;
    var playsFields=['slots','gold','mine','wheel','race','pusher'];
    for(var k=0;k<playsFields.length;k++){
      var f=playsFields[k];
      if((p[f]||0)>0&&!draw.drawn[f]){
        draw.drawn[f]=1;changed=true;
        // 本次抽取：按概率抽中
        if(Math.random()<prob){
          // 已点亮且未闪卡的候选
          var cand=[];
          for(var i=0;i<NADV;i++){
            var fld=FIELD[DECK[i].group],cnt=seriesCount(fld,p),goal=cardGoal(i);
            if(fld==='free')cnt=goal;
            if(cnt>=goal&&!safe(c.discFoil[i]))cand.push(i);
          }
          if(cand.length){
            var pick=cand[Math.floor(Math.random()*cand.length)];
            c.discFoil[pick]=Date.now();got=pick;
            try{localStorage.setItem(KEY,JSON.stringify(c));}catch(e){}
          }
        }
      }
    }
    try{localStorage.setItem(DRAW_KEY,JSON.stringify(draw));}catch(e){}
    return {changed:changed,got:got};
  }

  function buildData(){
    var c=load(),p=plays(),bal=balance();
    var any=p.slots+p.gold+p.mine+p.wheel+p.race+p.pusher;
    var all=[p.slots,p.gold,p.mine,p.wheel,p.race].filter(function(n){return n>0;}).length;
    // XP：每消费 1 枚 1 点经验，用累计行为近似
    var xp=any*12+p.gold*6;
    // 先算点亮数（决定掉落率）
    var litPre=0;
    for(var q=0;q<NADV;q++){var fq=FIELD[DECK[q].group],cq=seriesCount(fq,p),gq=cardGoal(q);if(fq==='free')cq=gq;if(cq>=gq)litPre++;}
    var levels=c.levels.slice(0,NADV).map(safe);
    var totalLevels=levels.reduce(function(a,b){return a+b;},0);
    // 结算当日闪卡抽取
    var fr=settleFoilDraw(c,p,litPre,totalLevels);
    var lit=litPre;
    // 图鉴发现进度
    var disc=DECK.map(function(card,i){
      var f=FIELD[card.group],cnt=seriesCount(f,p),goal=cardGoal(i);
      if(f==='free'){cnt=goal;}
      var first=safe(c.discFirst[i]||0);
      if(!first&&cnt>=goal){first=Date.now()-Math.floor(Math.random()*86400000*30);}
      // 原版点亮卡片即首次升级到 Lv.1，保证已发现卡显示等级徽章而非锁
      if(first&&!levels[i]){levels[i]=1;c.levels[i]=1;try{localStorage.setItem(KEY,JSON.stringify(c));}catch(e){}}
      var foil=safe(c.discFoil[i]||0);
      return {first:first,foil:foil,count:Math.min(goal,cnt),goal:goal,best:0,source:(card.name+' · '+({free:'办公签到',free2:'摸鱼日常',pusher:'推币机投币',slots:'带薪暴富机',race:'赛马下注',wheel:'下班转盘',gold:'摸鱼金成交',mine:'矿场收矿',rich:'资产成长'}[f]||'玩法')+'（枚）')};
    });
    // 成就进度
    var ach=ACH.map(function(a){
      var v=0;
      if(a.field==='any')v=any;else if(a.field==='all')v=all;else if(a.field==='codex')v=lit;else if(a.field==='level')v=levelOf(xp).level;else v=p[a.field]||0;
      if(a.field==='rich')v=bal;
      return {id:a.id,name:a.name,description:a.description,goal:Math.max(1,a.goal),count:Math.min(Math.max(0,v),a.goal),reward:a.reward,claimed:!!((c.achClaimed||0)&(1<<a.id))};
    });
    var prices=new Array(NADV).fill(0).map(function(_,i){return 100*(i%11+1);});
    return {
      v:2,xp:Math.max(0,Math.floor(xp)),balance:Math.max(0,Math.floor(bal)),revision:safe(c.revision),
      best:0,race:Math.floor((p.race||0)*100),foilBps:foilRate(lit,totalLevels),
      tickets:{slots:0,pusher:0},grand:{machine:'pusher',day:Math.floor((Date.now()+288e5)/864e5),amount:0},guest:false,ready:true,
      levels:levels,prices:prices,discoveries:disc,achievements:ach
    };
  }

  function commit(req){
    var c=load();
    if(req&&req.action){
      if(req.action==='claim'&&Number.isInteger(req.id)&&req.id>=0&&req.id<ACH.length){
        var bit=1<<req.id;
        if(!(c.achClaimed&bit)){
          var d=buildData(),a=d.achievements[req.id];
          if(a&&a.count>=a.goal){
            c.achClaimed|=bit;
            setBalance(balance()+a.reward);
          }
        }
      } else if(req.action==='upgrade'&&Number.isInteger(req.id)&&req.id>=0&&req.id<NADV){
        var price=100*(req.id%11+1);
        if(balance()>=price){setBalance(balance()-price);c.levels[req.id]=(c.levels[req.id]||0)+1;}
      }
      c.revision=safe(req.revision)+1;
      save(c);
    }
    return buildData();
  }

  window.__growthStorage={
    career:function(req,signal){
      if(signal&&signal.throwIfAborted)signal.throwIfAborted();
      if(req&&req.brief){var d0=buildData();return Promise.resolve({xp:d0.xp,ready:true});}
      return Promise.resolve(commit(req));
    },
    // 供调试/手动触发：重置当日抽取记录
    resetFoilDraw:function(){try{localStorage.removeItem(DRAW_KEY);}catch(e){}}
  };
  window.__growthDeck=DECK;
})();
