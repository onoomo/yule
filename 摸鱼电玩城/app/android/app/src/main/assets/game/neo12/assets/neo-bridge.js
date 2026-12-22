/* neo-bridge.js — 把新版原版入口接入离线外壳
 * 1) ?game=slots|wheel|pusher 自动进入对应玩法（跳过大厅点击）
 * 2) 游戏内「返回大厅」通过 postMessage('neo:back') 通知父页关闭覆盖层
 * 3) 隐藏大厅公告弹窗避免遮挡
 */
(function(){
  var game=new URLSearchParams(location.search).get('game');
  function back(){
    try{ if(window.parent&&window.parent!==window){ window.parent.postMessage('neo:back','*'); return; } }catch(e){}
    // 独立打开(无父页覆盖层)时，返回主大厅
    try{ location.href='../index.html'; }catch(e){}
  }
  window.__NEO_BACK__=back;
  // 监听返回按钮（多种形态）
  document.addEventListener('click',function(e){
    var t=e.target;
    if(!t||!t.closest)return;
    var b=t.closest('#back-hall,#back-modes,[aria-label="返回大厅"],.entry-back');
    if(b){ setTimeout(back,120); }
  },true);
  // 游戏加载后按参数自动进入
  function tryEnter(){
    if(!game)return;
    var sel=game==='slots'?'#slot-saved':game==='wheel'?'#wheel-saved':game==='pusher'?'#saved':null;
    if(!sel)return;
    var btn=document.querySelector(sel);
    if(!btn||btn.disabled||btn.getAttribute('aria-busy')==='true'){ setTimeout(tryEnter,300); return; }
    // 关掉遮挡弹窗
    try{ document.querySelectorAll('dialog[open]').forEach(function(d){d.close()}); }catch(e){}
    try{ btn.click(); }catch(e){}
  }
  window.addEventListener('load',function(){ setTimeout(tryEnter,1500); });
  // 入口就绪信号：等待 saved 按钮可用
  var tries=0;
  var iv=setInterval(function(){
    if(++tries>40){clearInterval(iv);return;}
    var sel=game==='slots'?'#slot-saved':game==='wheel'?'#wheel-saved':game==='pusher'?'#saved':null;
    if(sel&&document.querySelector(sel)){clearInterval(iv);setTimeout(tryEnter,600);}
  },200);
})();
