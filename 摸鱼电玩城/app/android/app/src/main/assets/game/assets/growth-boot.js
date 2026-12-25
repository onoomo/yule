/*! 引导层：原样调用原版 growth-ui 的 openGrowth 管理全屏页（图鉴 / 成就 / 玩家等级）。
 *  任务中心（每日/成长 tabs）已交由原版 daily-ui 的 mountDaily() 接管，见 daily-boot.js。 */
import { openGrowth } from './growth-ui-SFMLXHYR.js';

(function(){
  var root=document.getElementById('growth-center');
  if(!root)return;
  var navHome=document.getElementById('hall-home-btn');
  var navTask=document.getElementById('hall-tasks-btn');
  var navCodex=document.getElementById('office-codex-btn');
  var navAch=document.getElementById('office-ach-btn');
  var ctrl=null,active='home',growthBtn=null;

  function closeGrowth(){
    if(ctrl){try{ctrl.abort();}catch(e){}ctrl=null;}
    root.hidden=true;root.replaceChildren();
  }
  function showView(v){
    active=v;
    var onGrowth=(v==='growth');
    root.hidden=!onGrowth;
    // 任务视图与全屏成长页互斥：切到全屏成长页时隐藏任务中心；回大厅时都隐藏
    var taskWrap=document.getElementById('neo-task-wrap');
    if(taskWrap)taskWrap.style.display=(v==='task')?'block':'none';
    try{var hi=document.querySelector('.hall-inner');var a=hi&&hi.querySelector('.game-list');var b=hi&&hi.querySelector('.games-title');var c=document.querySelector('.hall-panorama');[a,b,c].forEach(function(x){if(x)x.style.display=((onGrowth||v==='task')?'none':'');});}catch(e){}
    [navHome,navTask,navCodex,navAch].forEach(function(x){if(x)x.removeAttribute('aria-current');});
    var cur=onGrowth?growthBtn:(v==='task'?navTask:navHome);if(cur)cur.setAttribute('aria-current','page');
    try{var sc=document.querySelector('.hall-scroll');if(sc)sc.scrollTop=0;}catch(e){}
  }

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
          setTimeout(function(){try{el.click();}catch(e){}},0);
        },
        page:page
      });
    }catch(e){console.error('growth open failed',e);}
  }
  function home(){closeGrowth();showView('home');}
  function task(){closeGrowth();showView('task');}

  if(navHome)navHome.addEventListener('click',home);
  // 回到任务中心：必须先关闭全屏成长页（图鉴/成就/等级），否则两层界面重叠
  if(navTask)navTask.addEventListener('click',task);
  // 图鉴/成就/等级入口
  if(navCodex)navCodex.addEventListener('click',function(){open('album',navCodex);});
  if(navAch)navAch.addEventListener('click',function(){open('achievements',navAch);});
  // 原版 onGo 跳转目标锚点（原版 data-go 映射：album->[data-office="1"], achievements->[data-office="2"], level->#hall-level-btn, play->#saved）
  var goAlbum=document.querySelector('[data-office="1"]');if(goAlbum)goAlbum.addEventListener('click',function(){open('album',navCodex);});
  var goAch=document.querySelector('[data-office="2"]');if(goAch)goAch.addEventListener('click',function(){open('achievements',navAch);});
  var lvl=document.getElementById('hall-level-btn');if(lvl)lvl.addEventListener('click',function(){open('level',lvl);});

  // 返回键：非大厅视图时先退回大厅
  var prev=window.__neoTaskBack;
  window.__neoTaskBack=function(){if(active!=='home'){home();return true;}return prev?prev():false;};
  window.__growthOpen=open;
})();
