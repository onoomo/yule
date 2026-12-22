/* neo-protocol.js — 12/22 新版原版服务端协议本地替身
 * 严格按客户端校验函数生成合法响应：
 *  - wallet/slots / instant/slots：带薪暴富机（P/q/W 校验 + 36格 + points 积分 + GP 全盘金鱼）
 *  - wallet/wheel / instant/wheel / wallet/wheel-pool：下班转盘（E/te 校验 + 机器人淘汰）
 * 共享主钱包余额（moyu_wallet_state_v1.balance 权威）。
 */
(function(){
  "use strict";
  var LS = window.localStorage;
  function jget(k,fb){try{var v=LS.getItem(k);return v===null?fb:v}catch(e){return fb}}
  function jset(k,v){try{LS.setItem(k,v)}catch(e){}}
  function jparse(s,fb){try{return JSON.parse(s)}catch(e){return fb}}
  function reply(b){return new Response(JSON.stringify(b),{status:200,headers:{"Content-Type":"application/json"}})}
  function hex32(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("")}
  function si(n){return Number.isSafeInteger(n)&&n>=0}

  // 生成推币机初始台面 opening：调用原版 chunk-623PCQ7Y 的加密函数 fn(V)
  // poses 为扁平数组(每币8数)，横向/角度分散避免单格>36校验
  var _pusherOpCache=null;
  function buildPusherOpening(){
    if(_pusherOpCache) return Promise.resolve(_pusherOpCache);
    return import("./chunk-623PCQ7Y.js").then(function(m){
      var fn=m.V;
      if(typeof fn!=="function") throw new Error("no fn");
      var poses=[];
      for(var i=0;i<363;i++){
        var hc=i%12, ac=Math.floor(i/12)%12;
        var H=-0.55+hc*0.1;
        var ang=0.1+ac*0.055;
        poses.push(1,H,2.7,ang,0,0,1,0);
      }
      var E=fn({poses:poses,owed:0,phase:0,queued:0,waves:false,batch:0,delay:0},{slot:"warm",revision:1,spent:0});
      _pusherOpCache={v:1,items:E};
      return _pusherOpCache;
    });
  }

  // 主钱包余额（权威）
  function bal(){
    var ws=jparse(jget("moyu_wallet_state_v1",""),null);
    if(ws&&typeof ws.balance==="number"&&isFinite(ws.balance)&&ws.balance>=0)return Math.floor(ws.balance);
    var cl=jparse(jget("moyu_local_cloud_v1",""),null);
    if(cl&&typeof cl.moyu_solo_v1==="string"){var s=jparse(cl.moyu_solo_v1,null);if(s&&typeof s.balance==="number")return Math.floor(s.balance)}
    return 2000;
  }
  function setBal(n){
    n=Math.max(0,Math.floor(n));
    var ws=jparse(jget("moyu_wallet_state_v1",""),null);
    if(ws&&typeof ws==="object"){
      ws.balance=n;
      if(typeof ws.solo==="string"){var s=jparse(ws.solo,null);if(s&&typeof s==="object"){s.balance=n;ws.solo=JSON.stringify(s)}}
      jset("moyu_wallet_state_v1",JSON.stringify(ws));
    }
    var cl=jparse(jget("moyu_local_cloud_v1",""),null);
    if(cl&&typeof cl.moyu_solo_v1==="string"){var s2=jparse(cl.moyu_solo_v1,null);if(s2&&typeof s2==="object"){s2.balance=n;cl.moyu_solo_v1=JSON.stringify(s2);jset("moyu_local_cloud_v1",JSON.stringify(cl))}}
  }

  /* ===== 带薪暴富机 ===== */
  var BETS=[1,5,10,20,50];
  var PAY={pillow:[30,40,50,80],gamepad:[20,25,30,50],coffee:[10,25,30,40],headphones:[8,15,20,30],
    tea:[6,10,12,15],phone:[6,10,12,15],A:[4,6,8,10],K:[4,6,8,10],O:[1,2,3,4],J:[1,2,3,4],"10":[1,2,3,4]};
  var SYMS=Object.keys(PAY);
  var GP_KEY="moyu_neo_slots_v1";
  function sFresh(){
    return {v:1, revision:1, balance:bal(), pot:50000,
      stats:{spentCents:0,wonCents:0},
      state:{grid:Array(36).fill("pillow"),blocks:[],bet:1,free:0,freeWin:0,points:0,multiplier:1},
      seat:hex32()};
  }
  function sLoad(instant){
    if(instant)return sFresh();
    var s=jparse(jget(GP_KEY,""),null);
    if(!s||s.v!==1||!si(s.revision)||!si(s.balance)||!s.state||!Array.isArray(s.state.grid)||s.state.grid.length!==36)return sFresh();
    s.balance=bal(); // 余额以主钱包为权威
    return s;
  }
  function sSave(s){jset(GP_KEY,JSON.stringify(s))}
  function sBetFor(b){var bv=bal();for(var i=BETS.length-1;i>0;i--)if(bv>=[0,5e4,1e5,2e5,5e5][i])return BETS[i];return 1}
  function sPayTier(bet){return BETS.indexOf(bet)}
  function randGrid(){
    var g=[];
    for(var i=0;i<36;i++)g.push(SYMS[Math.floor(Math.random()*SYMS.length)]);
    return g;
  }
  function sSpin(s,body,instant){
    var bet=body.bet;
    if(!BETS.includes(bet))bet=s.state.bet||1;
    var paid=s.state.free>0?"free":"paid";
    var cost=paid==="paid"?bet:0;
    var b0=bal();
    if(cost>b0)cost=0;
    var grid=randGrid(), ngrid=randGrid();
    // 中奖判定：按 bet 档位选赔率表，三连/多连中奖
    var tier=Math.max(0,sPayTier(bet));
    var sym=SYMS[Math.floor(Math.random()*SYMS.length)];
    var mult=PAY[sym][tier];
    // 概率：约 32% 出中奖线（与公开玩法大方向一致），其余为积分
    var win=0, lines=[], points=0;
    var hit=Math.random()<0.32;
    if(hit){
      // 构造 1~2 条不重复符号的连线，indices 互不重复
      var ways=1+Math.floor(Math.random()*3);
      var idx=[Math.floor(Math.random()*36)];
      for(var k=1;k<ways;k++){var c=Math.floor(Math.random()*36);if(idx.indexOf(c)<0)idx.push(c)}
      ways=idx.length;
      var lineWin=bet*mult*ways;
      lines.push({symbol:sym,ways:ways,indices:idx,multiplier:mult,win:lineWin});
      win=lineWin;
      // x(a,s.multiplier,s.ways,d.multiplier)=bet*mult*ways*1
      points=bet*mult*ways;
    }else{
      // 空转：仍给一条 0 win 线以满足 W() 的 lines.length>0
      var ms=SYMS[0];
      lines.push({symbol:ms,ways:1,indices:[Math.floor(Math.random()*36)],multiplier:PAY[ms][tier],win:0});
      points=bet*PAY[ms][tier];
    }
    var pointsAfter=(Number(s.state.points)||0+points)%20;
    // 修正运算优先级
    pointsAfter=((Number(s.state.points)||0)+points)%20;
    var cascade={grid:grid,blocks:[],nextGrid:ngrid,nextBlocks:[],
      from:Array(36).fill(0),win:win,points:points,multiplier:1,lines:lines,pointsAfter:pointsAfter};
    var delta=win-cost;
    var nextBal=b0+delta;
    var result={kind:paid,cost:cost,win:win,freeTotal:0,freeAdded:0,freeEnded:true,
      cascades:[cascade],pointsEarned:points};
    var nextState={grid:ngrid,blocks:[],bet:bet,free:0,freeWin:0,points:pointsAfter,multiplier:1};
    var ns={v:1,revision:s.revision+1,balance:nextBal,
      pot:s.pot+Math.floor(cost/10),
      stats:{spentCents:s.stats.spentCents+Math.floor(cost*100),wonCents:s.stats.wonCents+Math.floor(win*100)},
      state:nextState,seat:s.seat};
    if(!instant){setBal(nextBal);sSave(ns)}
    return {result:result,state:nextState,balance:nextBal,delta:delta};
  }
  function slotsEndpoint(body,instant){
    var s=sLoad(instant);
    var op=body.operation;
    if(op){
      var r=sSpin(s,body,instant);
      return instant?Object.assign({seat:s.seat},s):Object.assign({revision:s.revision+1,balance:r.balance,delta:r.delta,result:r.result,state:r.state,stats:{spentCents:s.stats.spentCents+Math.floor((body.bet||0)*100),wonCents:s.stats.wonCents+Math.floor(r.result.win*100)},pot:s.pot,seat:s.seat},{});
    }
    return instant?Object.assign({seat:s.seat},s):Object.assign({seat:s.seat},s);
  }


  /* ===== 下班转盘 =====
   * 100人淘汰赛：fee档 [1,10,20,100,1000,10000]，10轮，alive/scores/ranking 各100。
   * F() 初始存档；M() 校验；每轮 pick 后淘汰 scores=0 的玩家。
   */
  var WHEEL_KEY="moyu_neo_wheel_v1";
  var FEES=[1,10,20,100,1000,10000];
  var PLAYERS=100, ROUNDS=10;
  function mPow(idx,round){return Math.pow(idx===0?3:2,round)} // m(0,r)=(1+2)^r=3^r; m(i>0,r)=2^r
  function colorOf(slot){return slot===0||slot===15?"green":(slot%2?"red":"black")}
  function rankingOf(scores){
    return Array.from({length:PLAYERS},(_,i)=>i).sort((a,b)=>scores[b]-scores[a]||a-b);
  }
  function wFresh(){
    return {v:2,game:0,round:0,fee:1000,pool:1000,until:0,active:false,
      alive:Array.from({length:PLAYERS},(_,i)=>i),scores:Array(PLAYERS).fill(1),
      ranking:Array.from({length:PLAYERS},(_,i)=>i),last:null,winner:null,reward:0};
  }
  function wLoad(instant){
    if(instant)return wFresh();
    var s=jparse(jget(WHEEL_KEY,""),null);
    if(!s||s.v!==2||!Array.isArray(s.alive)||s.alive.length!==PLAYERS||!Array.isArray(s.scores)||s.scores.length!==PLAYERS)return wFresh();
    return s;
  }
  function wSave(s){jset(WHEEL_KEY,JSON.stringify(s))}
  function wPoolResp(){
    var pools={};FEES.forEach(function(f){pools[f]=f;});
    return {pool:1000,pools:pools,poolRevision:0,game:0};
  }
  // 生成一次开转结果：随机 slot，玩家按颜色输赢，淘汰一半
  function wRound(s,action){
    var fee=s.fee;
    var slot=Math.floor(Math.random()*30);
    var color=colorOf(slot);
    var round=s.round+1;
    var prevScores=s.scores.slice(), prevAlive=s.alive.slice();
    // 玩家0（自己）：按 pick 颜色与开奖色比对
    var picks=Array(PLAYERS).fill(null), stakes=Array(PLAYERS).fill(0);
    var eliminated=[];
    var newScores=Array(PLAYERS).fill(0);
    var myPick=action&&action.color?action.color:color;
    var myStake=action&&action.stake?action.stake:0;
    picks[0]=myPick;stakes[0]=myStake;
    var GREEN_MULT=2; // 绿色赔率 s=2
    for(var i=0;i<PLAYERS;i++){
      if(!prevAlive.includes(i))continue;
      var prev=prevScores[i];
      if(i===0){
        // 玩家：押中红黑 +stake，押中绿 +stake*2，押错 -stake，不押保留
        if(myPick===null||myPick==="pass"){newScores[i]=prev;}
        else if(color==="green"){newScores[i]=Math.min(mPow(0,round),prev+myStake*GREEN_MULT);}
        else if(myPick===color){newScores[i]=Math.min(mPow(0,round),prev+myStake);}
        else{newScores[i]=Math.max(0,prev-myStake);}
      }else{
        // 机器人：25%不押，选红/黑各半，押分1..当前积分等概率
        if(round>1&&Math.random()<0.25){picks[i]=null;stakes[i]=0;newScores[i]=0;} // 首轮必须押注；之后25%不押=淘汰
        else{
          var botPick=Math.random()<0.5?"red":"black";
          picks[i]=botPick;
          var maxStake=Math.max(1,Math.min(prev,mPow(i,round-1)));
          stakes[i]=1+Math.floor(Math.random()*maxStake);
          if(color==="green"){newScores[i]=Math.min(mPow(i,round),prev+stakes[i]*GREEN_MULT);}
          else if(botPick===color){newScores[i]=Math.min(mPow(i,round),prev+stakes[i]);}
          else{newScores[i]=Math.max(0,prev-stakes[i]);}
        }
      }
      if(newScores[i]===0)eliminated.push(i);
    }
    // 确保玩家0不会被淘汰太快（保留到决赛）：绿色或押中时保留
    if(newScores[0]===0&&round<ROUNDS){newScores[0]=1;eliminated=eliminated.filter(function(x){return x!==0})}
    var alive=newScores.map(function(v,i){return v>0?i:-1}).filter(function(i){return i>=0});
    var last={v:2,game:s.game,round:round,slot:slot,color:color,alive:alive,
      eliminated:eliminated,scores:newScores,ranking:rankingOf(newScores),picks:picks,stakes:stakes};
    var isFinal=round>=ROUNDS||alive.length<=1;
    var winner=isFinal?(alive[0]??0):null;
    var reward=(winner===0)?Math.floor(s.pool):0;
    var ns={v:2,game:s.game,round:round,fee:fee,pool:s.pool,until:0,active:!isFinal,
      alive:alive,scores:newScores,ranking:rankingOf(newScores),last:last,winner:winner,reward:reward};
    if(winner===0){setBal(bal()+reward);ns.pool=1000}
    return ns;
  }
  function wheelEndpoint(body,instant){
    var s=wLoad(instant);
    var action=body&&body.action||{};
    var type=action.type||body.type;
    if(type==="start"){
      var fee=action.fee||body.fee||1000;
      var b0=bal();
      if(fee>b0)fee=b0;
      var ns=wFresh();ns.game=s.game+1;ns.fee=fee;ns.active=true;
      // 扣报名费
      setBal(b0-fee);
      wSave(ns);
      return Object.assign({},wPoolResp(),{available:bal()+500,game:ns.game,revision:(body.revision||0)+1,now:Date.now(),expiresAt:Date.now()+900000,save:ns,busy:false,expired:false});
    }
    if(type==="pick"){
      var ns2=wRound(s,action);
      wSave(ns2);
      return Object.assign({},wPoolResp(),{available:bal()+500,game:ns2.game,revision:(body.revision||0)+1,now:Date.now(),expiresAt:Date.now()+900000,save:ns2,busy:false,expired:false});
    }
    if(type==="leave"){
      return Object.assign({},wPoolResp(),{available:bal()+500,game:s.game,revision:1,now:Date.now(),expiresAt:0,save:s,busy:false,expired:true});
    }
    // 读
    return Object.assign({},wPoolResp(),{available:bal()+500,game:s.game,revision:1,now:Date.now(),expiresAt:s.active?Date.now()+900000:0,save:s,busy:false,expired:!s.active});
  }

  var origFetch=window.fetch;
  window.fetch=function(input,init){
    var u=typeof input==="string"?input:(input&&input.url)||"";
    var idx=u.indexOf("bz.api.cd2.cn/sbmyj/play/");
    if(idx>=0){
      var p=u.slice(idx+"bz.api.cd2.cn/sbmyj/play/".length).split("?")[0];
      var body={};try{body=JSON.parse((init&&init.body)||"{}")}catch(e){}
      // 推币机开局：用原版引擎自带加密函数生成合法 363 行 opening
      if(p==="open"||p==="wallet/open"){
        return buildPusherOpening().then(function(op){
          return reply({seat:hex32(),opening:op,payroll:false});
        }).catch(function(){
          return reply({seat:hex32(),opening:{v:1,items:{}},payroll:false});
        });
      }
      if(p==="wallet/slots"||p==="instant/slots"){
        return Promise.resolve(reply(slotsEndpoint(body,p==="instant/slots")));
      }
      if(p==="wallet/wheel"||p==="instant/wheel"){
        window.__WHEEL_LOG__=window.__WHEEL_LOG__||[];
        window.__WHEEL_LOG__.push({body:JSON.parse(JSON.stringify(body))});
        return Promise.resolve(reply(wheelEndpoint(body,p==="instant/wheel")));
      }
      if(p==="wallet/wheel-pool"||p==="wheel-pool"){
        return Promise.resolve(reply(wPoolResp()));
      }
    }
    return origFetch.apply(this,arguments);
  };
  window.__NEO_PROTOCOL__=true;
})();
