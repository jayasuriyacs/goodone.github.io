(function(){
  /* Clickjacking guard: GitHub Pages cannot send X-Frame-Options, so hide the page if another site frames it. */
  try{ if(window.top !== window.self) document.documentElement.style.display = "none"; }catch(e){ document.documentElement.style.display = "none"; }
  var url = "https://c4group.co.in/card/", btn = document.getElementById("shareBtn"), toast = document.getElementById("toast");
  function say(t){ toast.textContent = t; setTimeout(function(){ toast.textContent = ""; }, 3000); }
  btn.addEventListener("click", function(){
    var msg = "Hi, here’s our digital visiting card. Save our contact and see our services:";
    var data = { title: "C4 Engineering Co", text: msg, url: url };
    if (navigator.share) { navigator.share(data).catch(function(){}); return; }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(function(){ say("Link copied"); }, function(){ location.href = "https://wa.me/?text=" + encodeURIComponent(msg + " " + url); });
    } else { location.href = "https://wa.me/?text=" + encodeURIComponent(msg + " " + url); }
  });
})();

/* =========================================================
   LIVE BACKGROUND: dusk over an industrial estate.
   A giant ventilator wheel (the logo's vanes) turns in the wind, a cutting torch runs around the
   card leaving a glowing kerf and sparks, and your cursor / finger stirs up sparks and wind.
   Pure canvas, no libraries. Pauses when the tab is hidden; one still frame for reduced motion.
   ========================================================= */
(function(){
  var cv = document.getElementById("bg"), card = document.querySelector(".card");
  if(!cv || !card || !cv.getContext) return;
  var c = cv.getContext("2d");
  if(!c) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, dpr = 1, sky = null, built = false, raf = 0, last = 0, vis = true;
  var wind = .25, ptr = 0, ang = 0, head = 0, sparks = [], embers = [], streaks = [];
  var lowQ = false, density = 1, frames = 0, perfN = 0, perfSum = 0, lastP = null;
  var VANE = typeof Path2D === "function" ? new Path2D("M48 43C45 35 50 27 59 22C53 29 51.5 36 52 43Z") : null;

  function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function sprite(r, g, b){
    var s = document.createElement("canvas"); s.width = s.height = 64; var x = s.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(" + r + "," + g + "," + b + ",1)"); gr.addColorStop(.4, "rgba(" + r + "," + g + "," + b + ",.35)"); gr.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",0)");
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return s;
  }
  var glow = sprite(255, 120, 40);

  /* ---------- static layer: sky, stars, sun glow, skyline ---------- */
  function skyline(x2, base, hmin, hmax, sc, color, seed, win, lights){
    var r = rng(seed), x = -40, i;
    x2.fillStyle = color;
    while(x < W + 60){
      var w = (50 + r() * 150) * sc, h = hmin + r() * (hmax - hmin), t = r();
      x2.beginPath();
      if(t < .5){
        var teeth = Math.max(2, Math.round(w / (40 * sc))), tw = w / teeth;
        x2.moveTo(x, base); x2.lineTo(x, base - h * .7);
        for(i = 0; i < teeth; i++){ x2.lineTo(x + i * tw, base - h); x2.lineTo(x + (i + 1) * tw, base - h * .7); }
        x2.lineTo(x + w, base); x2.closePath(); x2.fill();
      } else if(t < .8){
        x2.rect(x, base - h, w, h); x2.fill();
        var cw = Math.max(5, 9 * sc), ch = h * .55 + 14 * sc, cx = x + w * (.2 + r() * .6);
        x2.fillRect(cx, base - h - ch, cw, ch); x2.fillRect(cx - 2, base - h - ch, cw + 4, 3);
        if(lights){ x2.fillStyle = "rgba(255,90,40,.95)"; x2.fillRect(cx + cw / 2 - 1.5, base - h - ch - 5, 3, 3); x2.fillStyle = color; }
      } else {
        var tr = w * .22; x2.rect(x + w * .3, base - h * 1.05, tr * 2, h * 1.05); x2.fill();
        x2.beginPath(); x2.ellipse(x + w * .3 + tr, base - h * 1.05, tr, tr * .45, 0, Math.PI, 0); x2.fill();
      }
      if(win){
        x2.fillStyle = "rgba(255,170,70,.55)";
        for(var wy = base - h + 8; wy < base - 8; wy += 11) for(var wx = x + 5; wx < x + w - 5; wx += 10) if(r() < .15) x2.fillRect(wx, wy, 3, 2);
        x2.fillStyle = color;
      }
      x += w * (.55 + r() * .45);
    }
    x2.fillRect(0, base, W, H - base);
  }
  function paintSky(){
    sky = document.createElement("canvas"); sky.width = Math.round(W * dpr); sky.height = Math.round(H * dpr);
    var x2 = sky.getContext("2d"), g, i, r = rng(7), u = Math.min(H, 900) / 900;
    x2.setTransform(dpr, 0, 0, dpr, 0, 0);
    g = x2.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#050608"); g.addColorStop(.55, "#0d0e11"); g.addColorStop(.8, "#25140b"); g.addColorStop(.93, "#7a3512"); g.addColorStop(1, "#c4521a");
    x2.fillStyle = g; x2.fillRect(0, 0, W, H);
    for(i = 0; i < 90; i++){ x2.fillStyle = "rgba(255,255,255," + (.08 + r() * .3) + ")"; x2.fillRect(r() * W, r() * H * .62, 1.2, 1.2); }
    var sx = W * .78, sy = H * .9;
    g = x2.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * .55);
    g.addColorStop(0, "rgba(255,160,70,.55)"); g.addColorStop(.3, "rgba(255,110,30,.2)"); g.addColorStop(1, "rgba(255,90,20,0)");
    x2.fillStyle = g; x2.fillRect(0, 0, W, H);
    skyline(x2, H * .905, 28 * u, 90 * u, .7 * u, "rgba(70,38,24,.9)", 11, false, false);
    skyline(x2, H * .935, 30 * u, 110 * u, .9 * u, "#17151a", 23, true, false);
    skyline(x2, H * .965, 26 * u, 80 * u, 1.15 * u, "#0b0b0e", 41, true, true);
  }

  /* ---------- the cutting path: a rounded rectangle just outside the card ---------- */
  function perim(x, y, w, h, r){
    var sw = Math.max(1, w - 2 * r), sh = Math.max(1, h - 2 * r), arc = Math.PI * r / 2, total = 2 * sw + 2 * sh + 4 * arc;
    return {total:total, at:function(d){
      var a; d = (d % total + total) % total;
      if(d < sw) return [x + r + d, y, 0, -1];
      d -= sw; if(d < arc){ a = d / r - Math.PI / 2; return [x + w - r + Math.cos(a) * r, y + r + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }
      d -= arc; if(d < sh) return [x + w, y + r + d, 1, 0];
      d -= sh; if(d < arc){ a = d / r; return [x + w - r + Math.cos(a) * r, y + h - r + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }
      d -= arc; if(d < sw) return [x + w - r - d, y + h, 0, 1];
      d -= sw; if(d < arc){ a = d / r + Math.PI / 2; return [x + r + Math.cos(a) * r, y + h - r + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }
      d -= arc; if(d < sh) return [x, y + h - r - d, -1, 0];
      d -= sh; a = d / r + Math.PI; return [x + r + Math.cos(a) * r, y + r + Math.sin(a) * r, Math.cos(a), Math.sin(a)];
    }};
  }

  function seed(){
    var i, n = lowQ ? 10 : 18;
    streaks = []; embers = []; sparks = [];
    for(i = 0; i < n; i++) streaks.push({x:Math.random() * W, y:Math.random() * H * .8, l:50 + Math.random() * 120, s:.5 + Math.random() * .9, a:.05 + Math.random() * .1});
    for(i = 0; i < (lowQ ? 24 : 46); i++) embers.push({x:Math.random() * W, y:Math.random() * H, vy:.1 + Math.random() * .3, z:.6 + Math.random() * 1.8, tw:Math.random() * 6});
  }
  function spark(x, y, nx, ny, k){
    if(sparks.length > (lowQ ? 90 : 220)) return;
    var sp = (1 + Math.random() * 2.6) * k, tx = -ny, ty = nx, j = (Math.random() - .5) * 1.6;
    sparks.push({x:x, y:y, vx:nx * sp + tx * j + wind * .8, vy:ny * sp + ty * j - Math.random() * 1.4, l:1, d:.012 + Math.random() * .03});
  }
  function stir(x, y){
    if(lastP){
      var d = Math.abs(x - lastP[0]) + Math.abs(y - lastP[1]);
      ptr = Math.min(.8, ptr + Math.min(50, d) * .004);
      var n = Math.min(3, Math.ceil(d / 18));
      for(var i = 0; i < n; i++) spark(x, y, (Math.random() - .5) * 1.4, -.6 - Math.random(), .8);
    }
    lastP = [x, y];
  }

  function step(dt, now){
    var i, p, rect = card.getBoundingClientRect(), gap = 12, pr = perim(rect.left - gap, rect.top - gap, rect.width + gap * 2, rect.height + gap * 2, 34);
    ptr *= Math.pow(.985, dt);
    wind = Math.max(0, Math.min(1, .25 + .1 * Math.sin(now * .0006) + .06 * Math.sin(now * .0017 + 1.1) + ptr));
    ang += (.0016 + wind * .02) * dt;
    var pos = pr.at(head), off = pos[1] < -60 || pos[1] > H + 60;
    head += (off ? 2400 : 620) * dt / 60;
    pos = pr.at(head);
    if(!off){ var n = Math.round((2 + Math.random() * 3) * density * dt); for(i = 0; i < n; i++) spark(pos[0], pos[1], pos[2], pos[3], 1); }
    c.__pr = pr;
    for(i = sparks.length - 1; i >= 0; i--){
      p = sparks[i]; p.vy += .09 * dt; p.vx *= Math.pow(.992, dt); p.x += p.vx * dt; p.y += p.vy * dt; p.l -= p.d * dt;
      if(p.l <= 0 || p.y > H + 20) sparks.splice(i, 1);
    }
    var spd = .4 + wind * 7;
    streaks.forEach(function(s){ s.x += s.s * spd * dt; if(s.x - s.l > W + 20){ s.x = -s.l - Math.random() * 200; s.y = Math.random() * H * .8; } });
    embers.forEach(function(e){ e.x += (.1 + wind * 1.3) * e.z * dt; e.y -= e.vy * dt; if(e.x > W + 10) e.x = -10; if(e.y < -10){ e.y = H + 10; e.x = Math.random() * W; } e.tw += .05 * dt; });
  }

  function draw(){
    var i, p, pr = c.__pr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
    c.drawImage(sky, 0, 0, W, H);
    // giant ventilator wheel (the logo's vanes), behind the card
    if(VANE){
      var R = Math.min(W, H) * .78, k = R / 28, cx = W * .5, cy = H * .46;
      c.save(); c.translate(cx, cy); c.rotate(ang); c.scale(k, k); c.translate(-50, -50);
      c.fillStyle = "rgba(255,120,40,.085)";
      for(i = 0; i < 8; i++){ c.save(); c.translate(50, 50); c.rotate(i * Math.PI / 4); c.translate(-50, -50); c.fill(VANE); c.restore(); }
      c.restore();
      c.strokeStyle = "rgba(255,150,70,.07)"; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R * 1.04, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = "rgba(255,150,70,.04)"; c.beginPath(); c.arc(cx, cy, R * .5, 0, Math.PI * 2); c.stroke();
    }
    c.lineCap = "round"; c.lineWidth = 1.1;
    for(i = 0; i < streaks.length; i++){ var s = streaks[i]; c.strokeStyle = "rgba(255,205,160," + (s.a * (.35 + wind * 1.4)) + ")"; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.l * (.5 + wind), s.y); c.stroke(); }
    c.globalCompositeOperation = "lighter";
    for(i = 0; i < embers.length; i++){ var e = embers[i]; c.fillStyle = "rgba(255,176,80," + (.18 + .3 * Math.sin(e.tw) * Math.sin(e.tw)) + ")"; c.fillRect(e.x, e.y, e.z, e.z); }
    // the cut: a glowing kerf behind the torch
    if(pr){
      c.lineCap = "butt";
      var N = 64, step2 = 9, q0 = pr.at(head), q1;
      for(i = 1; i <= N; i++){
        q1 = pr.at(head - i * step2); var f = 1 - i / N, a = f * f;
        c.strokeStyle = "rgba(255,110,30," + (.22 * a) + ")"; c.lineWidth = 11 * f + 2; c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.stroke();
        c.strokeStyle = "rgba(255," + Math.round(150 + 90 * f) + "," + Math.round(60 + 140 * f * f) + "," + (.95 * a) + ")"; c.lineWidth = 3.2 * f + .6; c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.stroke();
        q0 = q1;
      }
      var hp = pr.at(head);
      c.globalAlpha = .95; c.drawImage(glow, hp[0] - 34, hp[1] - 34, 68, 68); c.globalAlpha = 1;
      c.fillStyle = "rgba(255,246,215,.98)"; c.beginPath(); c.arc(hp[0], hp[1], 2.8, 0, 7); c.fill();
    }
    c.lineCap = "round"; c.lineWidth = 1.5;
    for(i = 0; i < sparks.length; i++){
      p = sparks[i]; c.strokeStyle = "rgba(255," + Math.round(140 + 110 * p.l) + "," + Math.round(50 + 130 * p.l * p.l) + "," + p.l + ")";
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 1.7, p.y - p.vy * 1.7); c.stroke();
    }
    c.globalCompositeOperation = "source-over";
  }

  function frame(now){
    raf = 0; if(!vis) return;
    var ms = Math.min(50, now - (last || now)); last = now; var dt = ms / 16.667;
    if(++frames > 60){ perfN++; perfSum += ms; }
    if(perfN >= 90){ if(perfSum / perfN > 26 && !lowQ){ lowQ = true; density = .5; dpr = 1; resize(true); } perfN = 0; perfSum = 0; }
    step(dt, now); draw();
    raf = requestAnimationFrame(frame);
  }
  function resize(force){
    var w = window.innerWidth, h = window.innerHeight;
    if(!force && built && w === W && Math.abs(h - H) < 80) return;
    W = w; H = h; dpr = lowQ ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    paintSky(); seed(); built = true;
    document.documentElement.classList.add("bg-live");
    if(reduce){ head = 600; for(var i = 0; i < 90; i++) step(1, i * 16); draw(); }
    else if(!raf && vis){ last = 0; raf = requestAnimationFrame(frame); }
  }
  var rt = 0;
  window.addEventListener("resize", function(){ clearTimeout(rt); rt = setTimeout(resize, 150); });
  resize();
  if(reduce) { window.addEventListener("scroll", function(){ if(!raf) raf = requestAnimationFrame(function(){ raf = 0; var pr = c.__pr; step(0, 0); draw(); }); }, {passive:true}); return; }
  window.addEventListener("pointermove", function(e){ if(e.pointerType !== "touch") stir(e.clientX, e.clientY); }, {passive:true});
  window.addEventListener("touchmove", function(e){ var t = e.touches[0]; if(t) stir(t.clientX, t.clientY); }, {passive:true});
  window.addEventListener("touchend", function(){ lastP = null; }, {passive:true});
  document.addEventListener("visibilitychange", function(){
    vis = !document.hidden;
    if(vis && !raf && built){ last = 0; raf = requestAnimationFrame(frame); }
  });
})();

/* header spotlight follows the cursor */
(function(){
  var h = document.querySelector(".head"); if(!h) return;
  h.addEventListener("pointermove", function(e){ var r = h.getBoundingClientRect(); h.style.setProperty("--mx", (e.clientX - r.left) + "px"); h.style.setProperty("--my", (e.clientY - r.top) + "px"); }, {passive:true});
})();
