/* 关于页人像：半色调点阵背景，光标附近圆点膨胀并显示真实照片
   参考 reactbits.dev/animations/halftone-reveal 的 halftone reveal 效果 */
(function () {
  'use strict';

  var canvas = document.getElementById('aboutHalftone');
  if (!canvas || !canvas.getContext) return;
  var host = canvas.closest('.page-head--about') || canvas.parentElement;
  var ctx = canvas.getContext('2d');
  var img = new Image();

  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var cell = 7;        // 网点间距（CSS px）
  var radius = 170;    // 光标影响半径（CSS px）

  var W = 0, H = 0, ready = false, sized = false, needsDraw = true;
  var src = document.createElement('canvas'), sctx = src.getContext('2d');
  var still = document.createElement('canvas'), stctx = still.getContext('2d');
  var reveal = document.createElement('canvas'), rctx = reveal.getContext('2d');
  var pixels = null;

  var tx = -999, ty = -999, cx = -999, cy = -999, ts = 0, cs = 0;

  function resize() {
    var r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    W = Math.round(r.width);
    H = Math.round(r.height);
    // 尺寸未变时不要重设 canvas.width，否则会清空已绘制内容
    if (sized && canvas.width === Math.round(W * dpr) && canvas.height === Math.round(H * dpr)) {
      needsDraw = true;
      return;
    }
    sized = true;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    src.width = still.width = reveal.width = canvas.width;
    src.height = still.height = reveal.height = canvas.height;
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (ready) build();
    needsDraw = true;
  }

  function pick(x, y) {
    var ix = Math.floor(x * dpr), iy = Math.floor(y * dpr);
    if (ix < 0 || iy < 0 || ix >= src.width || iy >= src.height) return null;
    var i = (iy * src.width + ix) * 4;
    return [pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3]];
  }

  function build() {
    sctx.clearRect(0, 0, W, H);
    // 人像放大并靠右铺满背景区域，完整保留头顶，避免压到左侧文字
    var scale = Math.min(W / img.naturalWidth, (H * 0.96) / img.naturalHeight) * 1.06;
    var iw = img.naturalWidth * scale, ih = img.naturalHeight * scale;
    sctx.drawImage(img, W - iw - Math.min(24, W * 0.04), (H - ih) / 2, iw, ih);
    pixels = sctx.getImageData(0, 0, src.width, src.height).data;

    stctx.clearRect(0, 0, W, H);
    for (var y = cell / 2; y < H; y += cell) {
      for (var x = cell / 2; x < W; x += cell) {
        var p = pick(x, y);
        if (!p || p[3] < 24) continue;
        var lum = (p[0] * 0.299 + p[1] * 0.587 + p[2] * 0.114) / 255;
        var d = 1 - lum;
        stctx.beginPath();
        stctx.arc(x, y, cell * (0.16 + 0.52 * d), 0, Math.PI * 2);
        stctx.fillStyle = 'rgba(236,236,240,' + (0.32 + 0.55 * d).toFixed(3) + ')';
        stctx.fill();
      }
    }
    needsDraw = true;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(still, 0, 0, still.width, still.height, 0, 0, W, H);

    if (cs > 0.015 && pixels) {
      // 光标附近：半色调网点替换为彩色圆点并放大，与周围灰白点阵形成清晰对比
      var x0 = Math.max(0, cx - radius), y0 = Math.max(0, cy - radius);
      var x1 = Math.min(W, cx + radius), y1 = Math.min(H, cy + radius);
      var bw = x1 - x0, bh = y1 - y0;
      if (bw > 0 && bh > 0) {
        // 先用静态网点填满该区域，覆盖全局绘制的网点
        ctx.drawImage(still, x0 * dpr, y0 * dpr, bw * dpr, bh * dpr, x0, y0, bw, bh);
        // 垫一层局部彩色照片（径向渐变淡出），让该区域整体透出真实色彩
        rctx.setTransform(1, 0, 0, 1, 0, 0);
        rctx.clearRect(0, 0, reveal.width, reveal.height);
        rctx.globalCompositeOperation = 'source-over';
        rctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        rctx.drawImage(src, 0, 0, src.width, src.height, 0, 0, W, H);
        rctx.globalCompositeOperation = 'destination-in';
        var grad = rctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        grad.addColorStop(0, 'rgba(0,0,0,' + (cs * 0.55).toFixed(3) + ')');
        grad.addColorStop(0.6, 'rgba(0,0,0,' + (cs * 0.35).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        rctx.fillStyle = grad;
        rctx.fillRect(x0, y0, bw, bh);
        rctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(reveal, x0 * dpr, y0 * dpr, bw * dpr, bh * dpr, x0, y0, bw, bh);
        for (var y = Math.floor(y0 / cell) * cell + cell / 2; y < y1; y += cell) {
          for (var x = Math.floor(x0 / cell) * cell + cell / 2; x < x1; x += cell) {
            var p = pick(x, y);
            if (!p || p[3] < 24) continue;
            var dist = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
            if (dist > radius) continue;
            var k = 1 - dist / radius;
            k = k * k * (3 - 2 * k);
            var t = cs * k;
            if (t < 0.02) continue;
            // 先按 t 擦掉原来的灰白网点，再画彩色圆点
            ctx.beginPath();
            ctx.arc(x, y, cell * 0.78, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(17,17,19,' + t.toFixed(3) + ')';
            ctx.fill();
            var lum = (p[0] * 0.299 + p[1] * 0.587 + p[2] * 0.114) / 255;
            var base = cell * (0.16 + 0.52 * (1 - lum));
            var r = base + (cell * 0.92 - base) * t;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',' + (0.35 + 0.65 * t).toFixed(3) + ')';
            ctx.fill();
          }
        }
      }
    }
  }

  function frame() {
    var dx = tx - cx, dy = ty - cy;
    if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1 || Math.abs(ts - cs) > 0.003) {
      cx += dx * 0.18;
      cy += dy * 0.18;
      cs += (ts - cs) * 0.14;
      draw();
    } else if (needsDraw) {
      draw();
      needsDraw = false;
    }
    requestAnimationFrame(frame);
  }

  function move(e) {
    var r = canvas.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    if (x < 0 || y < 0 || x > W || y > H) { ts = 0; return; }
    tx = x;
    ty = y;
    ts = 1;
    if (cx < -500) { cx = x; cy = y; }
  }

  host.addEventListener('mousemove', move);
  host.addEventListener('mouseleave', function () { ts = 0; });
  host.addEventListener('touchmove', function (e) {
    if (e.touches[0]) move(e.touches[0]);
  }, { passive: true });
  host.addEventListener('touchend', function () { ts = 0; });
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(host);

  function start() {
    if (ready) return;
    ready = true;
    resize();
    build();
    draw();
    needsDraw = false;
    // 交互式 Canvas 绘制完成后，隐藏静态半色调兜底图
    var fallback = document.getElementById('aboutHalftoneStatic');
    if (fallback) fallback.style.display = 'none';
  }
  img.onload = start;
  img.src = 'assets/portrait-cutout.png?v=20261207e';
  // 图片可能来自缓存并已完成加载，轮询兜底确保 init 一定会跑
  var tries = 0;
  (function wait() {
    if (ready || img.complete) { start(); return; }
    if (++tries < 100) setTimeout(wait, 50);
  })();
  resize();
  requestAnimationFrame(frame);
})();
