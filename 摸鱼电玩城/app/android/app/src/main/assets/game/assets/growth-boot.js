/*! 原版成长中心引导模块：直接调用原版 growth-ui 的 openGrowth */
import { openGrowth } from './growth-ui-SFMLXHYR.js';

(function(){
  var root=document.getElementById('growth-center');
  if(!root)return;
  var taskWrap=document.getElementById('neo-task-wrap');
  var navHome=document.getElementById('hall-home-btn');
  var navTask=document.getElementById('hall-tasks-btn');
  var navCodex=document.getElementById('office-codex-btn');
  var navAch=document.getElementById('office-ach-btn');
  var ctrl=null,active='home';

  function closeGrowth(){
    if(ctrl){try{ctrl.abort();}catch(e){}ctrl=null;}
    root.hidden=true;root.replaceChildren();
  }
  function showView(v){
    active=v;
    var onGrowth=(v==='growth'),onTask=(v==='task');
    root.hidden=!onGrowth;
    if(taskWrap)taskWrap.style.display=onTask?'block':'none';
    try{var hi=document.querySelector('.hall-inner');var a=hi&&hi.querySelector('.game-list');var b=hi&&hi.querySelector('.games-title');var c=document.querySelector('.hall-panorama');[a,b,c].forEach(function(x){if(x)x.style.display=((onTask||onGrowth)?'none':'');});}catch(e){}
    [navHome,navTask,navCodex,navAch].forEach(function(x){if(x)x.removeAttribute('aria-current');});
    var cur=onGrowth?growthBtn:(onTask?navTask:navHome);if(cur)cur.setAttribute('aria-current','page');
    try{var sc=document.querySelector('.hall-scroll');if(sc)sc.scrollTop=0;}catch(e){}
  }
  var growthBtn=null;
  function open(page,btn){
    closeGrowth();
    growthBtn=btn||null;
    showView('growth');
    ctrl=new AbortController();
    var signal=ctrl.signal;
    try{
      openGrowth({
        root:root,button:btn||navTask,storage:window.__growthStorage,signal:signal,
        onBalance:function(info){
          try{
            var bal=(info&&info.balance!=null)?info.balance:null;
            if(bal!=null){var el=document.getElementById('hall-balance');if(el)el.textContent=Number(bal).toLocaleString('en-US');}
          }catch(e){}
        },
        onGo:function(sel){
          var el=document.querySelector(sel);
          if(!el)return;
          try{var sc=document.querySelector('.hall-scroll');if(sc)sc.scrollTop=0;}catch(e){}
          // 原版把页内跳转委托为点击对应入口按钮；模拟该点击以触发 open()
          setTimeout(function(){try{el.click();}catch(e){}},0);
        },
        page:page
      });
    }catch(e){console.error('growth open failed',e);}
  }
  function home(){closeGrowth();showView('home');}
  function task(){closeGrowth();showView('task');}

  if(navHome)navHome.addEventListener('click',home);
  if(navTask)navTask.addEventListener('click',task);
  if(navCodex)navCodex.addEventListener('click',function(){open('album',navCodex);});
  if(navAch)navAch.addEventListener('click',function(){open('achievements',navAch);});
  // 原版 data-go 跳转目标锚点（隐藏 span，避免被主程序 [data-office]:enabled 覆盖）
  var goAlbum=document.getElementById('growth-go-album');if(goAlbum)goAlbum.addEventListener('click',function(){open('album',navCodex);});
  var goAch=document.getElementById('growth-go-ach');if(goAch)goAch.addEventListener('click',function(){open('achievements',navAch);});
  var lvl=document.getElementById('hall-level-btn');if(lvl)lvl.addEventListener('click',function(){open('level',lvl);});

  // 任务中心 tab：每日任务 / 成长任务（成长任务用原版 growth-ui 的 tasks 页）
  if(taskWrap){
    var tabs=taskWrap.querySelectorAll('[data-task-tab]');
    tabs.forEach(function(b){
      b.addEventListener('click',function(){
        var t=b.getAttribute('data-task-tab');
        if(t==='growth'){
          tabs.forEach(function(x){x.setAttribute('aria-pressed','false');});
          b.setAttribute('aria-pressed','true');
          open('tasks',navTask);
          return;
        }
        if(active==='growth'){home();}
        tabs.forEach(function(x){x.setAttribute('aria-pressed','false');});
        b.setAttribute('aria-pressed','true');
        taskWrap.querySelectorAll('[data-task-panel]').forEach(function(el){el.style.display=(el.getAttribute('data-task-panel')==='daily')?'':'none';});
      });
    });
  }

  var prev=window.__neoTaskBack;
  window.__neoTaskBack=function(){if(active!=='home'){home();return true;}return prev?prev():false;};
  window.__growthOpen=open;
})();
