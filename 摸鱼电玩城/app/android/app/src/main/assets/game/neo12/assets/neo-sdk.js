/* 新版原版离线 SDK 桩：补齐授权态、关注/三连校验、身份令牌 */
(function(){
  var toy = window.toy || (window.toy = {});
  // 跳过新手引导：预设各 scope 的 seen 标记
  try{
    var _gi=localStorage.getItem.bind(localStorage);
    localStorage.getItem=function(k){ if(k&&k.indexOf('moyu:hall-tour:2:')===0)return '1'; return _gi(k); };
  }catch(e){}
  toy.getAuthorRelation = function(){ return Promise.resolve({status:"ok", data:{isFollowing:true}}); };
  toy.getVideoUserActions = function(){ return Promise.resolve({items:[{bvid:"BV1local0001", status:"ok", liked:true, favorited:true, coinCount:1}]}); };
  toy.getUserProfile = function(){ return Promise.resolve({nickname:"摸鱼玩家", avatar:"mask:0"}); };
  toy.isSupport = function(){ return Promise.resolve(false); };
  toy.getCloudStorage = function(){ return Promise.resolve({}); };
  toy.setCloudStorage = function(){ return Promise.resolve(); };
  window.__NEO_SDK__ = true;
})();
