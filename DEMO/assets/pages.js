/* 作品 / 理念 / 关于 三个页面共用的轻量脚本：等比缩放、筛选、入场动效 */
(function(){
  var root=document.documentElement;
  function setScale(){ root.style.setProperty('--k', String(Math.min(1, innerWidth/1920))); }
  setScale();
  addEventListener('resize', setScale, {passive:true});

  /* 页头滚动加深（与首页导航栏一致）：滚过 8px 后加 .is-stuck 让底色变深，
     保证压在浅色/纸面区块上时导航与 logo 仍可读 */
  var headerEl=document.querySelector('.site-header');
  if(headerEl){
    var onScroll=function(){
      var y=window.pageYOffset||document.documentElement.scrollTop||0;
      headerEl.classList.toggle('is-stuck', y>8);
    };
    onScroll();
    addEventListener('scroll', onScroll, {passive:true});
  }

  /* ≤900px 汉堡菜单：与首页同款交互（点击开合 / 点链接 / 点外部 / Esc / 回到 >900px 自动收起） */
  var navBtn=document.getElementById('navToggle');
  var siteNav=document.getElementById('siteNav');
  if(headerEl&&navBtn&&siteNav){
    var navMq=matchMedia('(max-width:900px)');
    function setNavOpen(open){
      headerEl.classList.toggle('menu-open',open);
      navBtn.setAttribute('aria-expanded',open?'true':'false');
      navBtn.setAttribute('aria-label',open?'关闭导航菜单':'打开导航菜单');
    }
    navBtn.addEventListener('click',function(e){
      e.stopPropagation();
      setNavOpen(!headerEl.classList.contains('menu-open'));
    });
    siteNav.addEventListener('click',function(e){ if(e.target.closest('a')) setNavOpen(false); });
    document.addEventListener('click',function(e){ if(!headerEl.contains(e.target)) setNavOpen(false); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape') setNavOpen(false); });
    navMq.addEventListener('change',function(){ if(!navMq.matches) setNavOpen(false); });
  }

  /* 作品页分类筛选：默认「全部 ALL」，点击后只显示对应 data-cat 的卡片
     data-cat 支持空格分隔的多个分类，例如 "b 0to1" */
  var filters=[].slice.call(document.querySelectorAll('.filter'));
  if(filters.length){
    var cards=[].slice.call(document.querySelectorAll('.work-grid .card'));
    var count=document.getElementById('workCount');
    filters.forEach(function(btn){
      btn.addEventListener('click',function(){
        var cat=btn.dataset.cat||'all';
        filters.forEach(function(b){ b.classList.toggle('is-active', b===btn); });
        var shown=0;
        cards.forEach(function(card){
          var cats=(card.dataset.cat||'').split(/\s+/);
          var hit=(cat==='all'||cats.indexOf(cat)>-1);
          card.classList.toggle('is-hidden', !hit);
          if(hit) shown++;
        });
        if(count) count.textContent=String(shown).padStart(2,'0');
      });
    });
  }

  /* 滚动入场：无 IntersectionObserver / 减少动效时直接显示 */
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items=[].slice.call(document.querySelectorAll('[data-reveal]'));
  if(reduce||!('IntersectionObserver' in window)){
    items.forEach(function(el){ el.classList.add('is-in'); });
  }else{
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    },{rootMargin:'0px 0px -8% 0px',threshold:.06});
    items.forEach(function(el){ io.observe(el); });
  }
})();
