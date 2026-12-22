/*! 引导层：原样调用原版 daily-ui-2YZQLTKU.js 的 mountDaily() 接管任务中心外壳。
 *  外壳（任务中心标题栏 + tabs + 每日/成长）完全由原版逻辑管理，不改原版脚本。 */
(function(){
  var center=document.getElementById('task-center');
  var taskBtn=document.getElementById('hall-tasks-btn');
  if(!center||!taskBtn)return;

  var mounted=false,ctrl=null,mountPromise=null;

  function onBalance(info){
    try{
      var bal=info&&info.balance!=null?info.balance:null;
      if(bal==null)return;
      var el=document.getElementById('hall-balance');
      if(el)el.textContent=Number(bal).toLocaleString('en-US');
      // 同步给成长存储侧的余额显示
      if(window.__growthStorage&&window.__growthStorage.syncBalance){window.__growthStorage.syncBalance(bal);}
    }catch(e){}
  }

  // 原版 onGo：传入的是 CSS selector（如 #saved / [data-office="1"] / #hall-level-btn）
  function onGo(sel){
    var el=null;
    try{el=document.querySelector(sel);}catch(e){}
    if(!el)return;
    // 图鉴/成就/等级：交给 growth-boot 的全屏页
    var open=window.__growthOpen;
    if(typeof open==='function'){
      // 传入底栏对应按钮，进入全屏页时高亮正确的导航项
      if(sel.indexOf('data-office="1"')>=0||el.id==='growth-go-album'){open('album',document.getElementById('office-codex-btn'));return;}
      if(sel.indexOf('data-office="2"')>=0||el.id==='growth-go-ach'){open('achievements',document.getElementById('office-ach-btn'));return;}
      if(sel.indexOf('hall-level-btn')>=0){open('level',document.getElementById('hall-tasks-btn'));return;}
    }
    // 进入游戏：点击对应的游戏入口
    try{el.focus({preventScroll:true});}catch(e){}
    setTimeout(function(){try{el.click();}catch(e){}},0);
  }

  function mount(){
    if(mounted)return mountPromise||Promise.resolve();
    mounted=true;
    mountPromise=import('./daily-ui-2YZQLTKU.js').then(function(mod){
      ctrl=new AbortController();
      mod.mountDaily({
        root:center,
        storage:window.__dailyStorage,
        button:taskBtn,
        signal:ctrl.signal,
        onBalance:onBalance,
        onGo:onGo
      });
    }).catch(function(err){console.error('mountDaily failed',err);});
    return mountPromise;
  }

  // 首次进入任务中心时挂载；此后原版模块持续管理（含 tabs 切换）
  taskBtn.addEventListener('click',function(){mount();},{once:false});

  window.__dailyMount=mount;
})();
