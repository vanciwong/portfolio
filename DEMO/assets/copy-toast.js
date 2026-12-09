/* 全站共用：点击复制 + 屏幕正中央黑色 toast
 * 用法：任意元素加 data-copy="要复制的文本" data-toast="成功提示"（可选）
 * 引入一次即可，样式与提示逻辑全站一致。
 */
(function(){
  // 样式只注入一次
  if(!document.getElementById('copyToastStyle')){
    var st=document.createElement('style');
    st.id='copyToastStyle';
    st.textContent='.copy-toast{position:fixed;left:50%;top:50%;z-index:300;'
      +'transform:translate(-50%,-50%) scale(.96);opacity:0;pointer-events:none;'
      +'min-width:calc(220 * var(--u));text-align:center;'
      +'padding:calc(18 * var(--u)) calc(40 * var(--u));border-radius:999px;'
      +'background:var(--ink);color:#fff;font-size:calc(18 * var(--u));letter-spacing:1px;'
      +'box-shadow:0 calc(18 * var(--u)) calc(44 * var(--u)) rgba(17,17,19,.4);'
      +'transition:opacity .25s ease,transform .25s ease;}'
      +'.copy-toast.is-visible{opacity:1;transform:translate(-50%,-50%) scale(1);}'
      +'@media (max-width:900px){.copy-toast{min-width:180px;padding:14px 24px;font-size:15px;letter-spacing:.5px;}}';
    document.head.appendChild(st);
  }
  // toast 节点只创建一次
  var toast=document.getElementById('copyToast');
  if(!toast){
    toast=document.createElement('div');
    toast.className='copy-toast';
    toast.id='copyToast';
    toast.setAttribute('role','status');
    toast.setAttribute('aria-live','polite');
    document.body.appendChild(toast);
  }
  var timer=0;
  function show(msg){
    toast.textContent=msg;
    toast.classList.add('is-visible');
    clearTimeout(timer);
    timer=setTimeout(function(){toast.classList.remove('is-visible');},2000);
  }
  function copy(text){
    if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function(resolve,reject){
      var ta=document.createElement('textarea');
      ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.top='-9999px';
      document.body.appendChild(ta);ta.select();
      try{
        var ok=document.execCommand('copy');
        document.body.removeChild(ta);
        ok?resolve():reject(new Error('copy failed'));
      }catch(e){document.body.removeChild(ta);reject(e);}
    });
  }
  document.querySelectorAll('[data-copy]').forEach(function(el){
    el.addEventListener('click',function(e){
      e.preventDefault();
      copy(el.getAttribute('data-copy'))
        .then(function(){show(el.getAttribute('data-toast')||'已复制');})
        .catch(function(){show('复制失败，请手动复制');});
    });
  });
})();
