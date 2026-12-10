/* 全站共用：点击时在原位置迸发 8 道红色短线（参考 imguiyu.art 的 click-spark）
 * 用法：页面 </body> 前引入一次即可，canvas 与样式由脚本自动注入。
 * 颜色取 CSS 变量 --red-bright（#E5341F）；减少动效时自动禁用。
 */
(function(){
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(document.getElementById('clickSparkCanvas')) return;

  var style=document.createElement('style');
  style.id='clickSparkStyle';
  style.textContent='.click-spark{position:fixed;inset:0;z-index:4500;display:block;width:100%;height:100%;pointer-events:none;}';
  document.head.appendChild(style);

  var canvas=document.createElement('canvas');
  canvas.className='click-spark';
  canvas.id='clickSparkCanvas';
  canvas.setAttribute('aria-hidden','true');
  document.body.appendChild(canvas);
  var ctx=canvas.getContext('2d');
  if(!ctx) return;

  var color=(getComputedStyle(document.documentElement).getPropertyValue('--red-bright')||'').trim()||'#E5341F';
  var COUNT=8, DURATION=400, RADIUS=15, SIZE=10;
  var sparks=[], raf=0, ratio=1, width=0, height=0;

  function resize(){
    ratio=Math.min(window.devicePixelRatio||1,2);
    width=window.innerWidth;
    height=window.innerHeight;
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round(height*ratio);
    canvas.style.width=width+'px';
    canvas.style.height=height+'px';
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }

  function draw(now){
    ctx.clearRect(0,0,width,height);
    for(var i=sparks.length-1;i>=0;i--){
      var s=sparks[i];
      var t=(now-s.t)/DURATION;
      if(t>=1){ sparks.splice(i,1); continue; }
      var eased=1-Math.pow(1-t,2);
      var distance=eased*RADIUS;
      var length=SIZE*(1-eased);
      var cos=Math.cos(s.angle), sin=Math.sin(s.angle);
      ctx.strokeStyle=color;
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.moveTo(s.x+distance*cos, s.y+distance*sin);
      ctx.lineTo(s.x+(distance+length)*cos, s.y+(distance+length)*sin);
      ctx.stroke();
    }
    raf=sparks.length ? requestAnimationFrame(draw) : 0;
  }

  window.addEventListener('click',function(e){
    if(e.button!==undefined && e.button!==0) return;
    var now=performance.now();
    for(var i=0;i<COUNT;i++){
      sparks.push({x:e.clientX, y:e.clientY, angle:2*Math.PI*i/COUNT, t:now});
    }
    if(!raf) raf=requestAnimationFrame(draw);
  },true);

  window.addEventListener('resize',resize);
  resize();
})();
