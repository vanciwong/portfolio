/* 页面加载动画：进入/刷新时全屏显示 0→100% 进度，完成后上滑淡出。
   在 <head> 末尾同步引入，脚本立即写出覆盖层与样式，保证首帧就遮住页面、不闪烁。
   prefers-reduced-motion 开启时完全不注入，直接跳过。 */
(function(){
  'use strict';
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(document.getElementById('pageLoader')) return;

  /* 只在「本标签页首次进入站点」或「刷新」时播放；站内导航切换页面 / 前进后退 / 浏览器切回标签页 都不播。
     sessionStorage 按标签页隔离，正好表达「这个标签第一次打开站点」；navigation.type 区分刷新。 */
  var navType='navigate';
  try{
    var nav=performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if(nav && nav.type) navType=nav.type;
  }catch(e){}
  var SEEN='wb_page_loader_seen';
  var seen=false;
  try{ seen=sessionStorage.getItem(SEEN)==='1'; }catch(e){}
  if(navType==='back_forward') return;
  if(navType==='reload'){
    /* 刷新：总是播放 */
  }else if(!seen){
    /* 本标签页首次进入：播放并打标记 */
    try{ sessionStorage.setItem(SEEN,'1'); }catch(e){}
  }else{
    /* 站内导航切换（同源整页跳转）：不播放 */
    return;
  }

  var css=''
    +'#pageLoader{position:fixed;inset:0;z-index:10000;background:#111113;display:flex;flex-direction:column;'
    +'justify-content:center;padding:0 clamp(24px,8vw,160px);'
    +'transition:opacity .5s cubic-bezier(.4,0,.2,1),transform .5s cubic-bezier(.4,0,.2,1);'
    +'will-change:transform,opacity;}'
    +'#pageLoader.is-done{opacity:0;transform:translate3d(0,-101%,0);pointer-events:none;}'
    +'#pageLoader .pl-top{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;}'
    +'#pageLoader .pl-num{font-family:"Montserrat",Arial,sans-serif;font-weight:700;'
    +'font-size:clamp(72px,17vw,260px);line-height:.82;letter-spacing:-.06em;color:#f2efe9;'
    +'font-variant-numeric:tabular-nums;}'
    +'#pageLoader .pl-num i{font-style:normal;font-size:.24em;color:#E5341F;vertical-align:top;'
    +'letter-spacing:0;margin-left:.08em;}'
    +'#pageLoader .pl-meta{text-align:right;font-family:"Montserrat",Arial,sans-serif;font-size:11px;'
    +'letter-spacing:.18em;line-height:1.8;color:#8a8a8e;text-transform:uppercase;padding-bottom:8px;}'
    +'#pageLoader .pl-meta b{display:block;color:#f2efe9;font-weight:500;}'
    +'#pageLoader .pl-track{height:1px;background:rgba(255,255,255,.16);'
    +'margin-top:clamp(28px,5vw,64px);overflow:hidden;}'
    +'#pageLoader .pl-bar{height:100%;background:#E5341F;transform:scaleX(0);'
    +'transform-origin:0 50%;will-change:transform;}';

  var html='<div id="pageLoader" aria-hidden="true">'
    +'<div class="pl-top"><div class="pl-num"><span class="pl-digits">0</span><i>%</i></div>'
    +'<div class="pl-meta">Loading<b>無白設計</b></div></div>'
    +'<div class="pl-track"><div class="pl-bar"></div></div></div>';

  document.write('<style>'+css+'</style>'+html);

  function start(){
    var el=document.getElementById('pageLoader');
    if(!el) return;
    var digits=el.querySelector('.pl-digits');
    var bar=el.querySelector('.pl-bar');
    var DUR=1300, t0=0, last=-1;

    function finish(){
      el.classList.add('is-done');
      setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); },520);
    }
    function tick(now){
      if(!t0) t0=now;
      var p=Math.min(1,(now-t0)/DUR);
      var e=1-Math.pow(1-p,3);
      var v=Math.round(e*100);
      if(v!==last){ digits.textContent=v; last=v; }
      bar.style.transform='scaleX('+e.toFixed(4)+')';
      if(p<1) requestAnimationFrame(tick);
      else setTimeout(finish,160);
    }
    requestAnimationFrame(tick);
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start);
  else start();
})();
