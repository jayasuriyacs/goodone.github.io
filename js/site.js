(function(){
  "use strict";
  /* Clickjacking guard: GitHub Pages cannot send X-Frame-Options, so hide the page if another site frames it. */
  try{ if(window.top !== window.self) document.documentElement.style.display = "none"; }catch(e){ document.documentElement.style.display = "none"; }
  document.body.classList.remove("no-js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var root = document.documentElement;
  var $ = function(s,c){return (c||document).querySelector(s)};
  var $$ = function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  /* Each feature runs on its own: if one fails, the rest of the page still works */
  function safe(fn){ try{ fn(); }catch(e){ if(window.console) console.error(e); } }
  var clamp = function(v,a,b){ return Math.max(a, Math.min(b, v)); };

  /* ---------- Scroll: progress line, header, back-to-top, logo spin, hero parallax, process timeline ---------- */
  safe(function(){
    $("#year").textContent = new Date().getFullYear();
    var header = $("#header"), toTop = $("#toTop"), hero = $("#home"), tl = $("#timeline");
    var steps = tl ? $$(".step", tl) : [], ticking = false;
    function update(){
      ticking = false;
      var y = window.scrollY || 0, vh = window.innerHeight;
      var max = Math.max(1, document.documentElement.scrollHeight - vh), p = Math.min(1, y / max);
      root.style.setProperty("--p", p.toFixed(4));
      root.style.setProperty("--px", (p * window.innerWidth).toFixed(1) + "px");
      root.style.setProperty("--spin", (y * .35).toFixed(1) + "deg");
      header.classList.toggle("scrolled", y > 40);
      toTop.classList.toggle("show", y > 700);
      if(y < vh * 1.3) hero.style.setProperty("--hp", Math.min(1, y / (vh * .8)).toFixed(3));
      if(tl){
        var r = tl.getBoundingClientRect(), wide = window.innerWidth >= 900;
        var pr = wide ? (vh * .92 - r.top) / (vh * .55) : (vh * .66 - r.top) / r.height;
        pr = clamp(pr, 0, 1);
        tl.style.setProperty("--tp", pr.toFixed(3));
        steps.forEach(function(s, i){ s.classList.toggle("on", pr >= (i + .25) / steps.length); });
      }
    }
    function queue(){ if(!ticking){ ticking = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", queue, {passive:true});
    window.addEventListener("resize", queue);
    update();
    toTop.addEventListener("click", function(){ window.scrollTo({top:0, behavior: reduceMotion ? "auto" : "smooth"}); });
  });

  /* ---------- Mobile menu ---------- */
  safe(function(){
    var burger = $("#hamburger"), links = $("#navLinks"), backdrop = $("#navBackdrop");
    function setMenu(open){
      burger.setAttribute("aria-expanded", open);
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      links.classList.toggle("open", open);
      backdrop.classList.toggle("show", open);
      document.body.style.overflow = open ? "hidden" : "";
    }
    burger.addEventListener("click", function(){ setMenu(burger.getAttribute("aria-expanded") !== "true"); });
    backdrop.addEventListener("click", function(){ setMenu(false); });
    $$("a", links).forEach(function(a){ a.addEventListener("click", function(){ setMenu(false); }); });
    document.addEventListener("keydown", function(e){ if(e.key === "Escape") setMenu(false); });
  });

  /* ---------- Active nav link ---------- */
  safe(function(){
    var navMap = {};
    $$(".nav-links a[href^='#']:not(.btn)").forEach(function(a){ navMap[a.getAttribute("href").slice(1)] = a; });
    if(!("IntersectionObserver" in window)) return;
    var obs = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting && navMap[en.target.id]){
          Object.keys(navMap).forEach(function(k){ navMap[k].classList.remove("active"); });
          navMap[en.target.id].classList.add("active");
        }
      });
    }, {rootMargin:"-45% 0px -50% 0px"});
    Object.keys(navMap).forEach(function(id){ var s = document.getElementById(id); if(s) obs.observe(s); });
  });

  /* ---------- Scroll reveal ---------- */
  safe(function(){
    var items = $$(".reveal");
    function show(el){ el.classList.add("in"); setTimeout(function(){ el.classList.add("done"); }, 1500); }
    if("IntersectionObserver" in window && !reduceMotion){
      var obs = new IntersectionObserver(function(entries){
        entries.forEach(function(en){ if(en.isIntersecting){ show(en.target); obs.unobserve(en.target); } });
      }, {threshold:.1, rootMargin:"0px 0px -40px 0px"});
      items.forEach(function(el){ obs.observe(el); });
    } else { items.forEach(function(el){ el.classList.add("in", "done"); }); }
  });

  /* ---------- Split-text headings: every word rises out of a mask ---------- */
  safe(function(){
    var heads = $$("[data-split]");
    if(reduceMotion || !heads.length) return;
    function split(el){
      if(el.classList.contains("split")) return;   // already split in the HTML (hero headline)
      var idx = 0;
      (function walk(node, inFlame){
        Array.prototype.slice.call(node.childNodes).forEach(function(ch){
          if(ch.nodeType === 3){
            var frag = document.createDocumentFragment();
            ch.nodeValue.split(/(\s+)/).forEach(function(t){
              if(!t) return;
              if(/^\s+$/.test(t)){ frag.appendChild(document.createTextNode(" ")); return; }
              var w = document.createElement("span"), wi = document.createElement("span");
              w.className = "w"; wi.className = "wi" + (inFlame ? " text-flame" : "");
              wi.style.setProperty("--i", idx++); wi.textContent = t;
              w.appendChild(wi); frag.appendChild(w);
            });
            node.replaceChild(frag, ch);
          } else if(ch.nodeType === 1){ walk(ch, inFlame || ch.classList.contains("text-flame")); }
        });
      })(el, false);
      el.classList.add("split");
    }
    heads.forEach(split);
    var h1 = $("#hero-title");
    function startHero(){ requestAnimationFrame(function(){ h1.classList.add("in"); }); }
    startHero();   // no waiting for fonts: the headline is the largest paint, so it must not be held back
    if("IntersectionObserver" in window){
      var obs = new IntersectionObserver(function(entries){
        entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); obs.unobserve(en.target); } });
      }, {threshold:.2});
      heads.forEach(function(el){ if(el !== h1) obs.observe(el); });
    } else heads.forEach(function(el){ el.classList.add("in"); });
  });

  /* ---------- Odometer counters ---------- */
  safe(function(){
    var counters = $$(".counter");
    var strips = [];
    counters.forEach(function(el){
      var target = +el.dataset.target, str = target.toLocaleString("en-IN"), mine = [];
      el.setAttribute("role", "img"); el.setAttribute("aria-label", str);
      el.textContent = ""; el.classList.add("odo");
      str.split("").forEach(function(ch){
        if(/\d/.test(ch)){
          var d = document.createElement("span"), s = document.createElement("span");
          d.className = "odo-d"; d.setAttribute("aria-hidden", "true"); s.className = "odo-s"; s.dataset.d = ch;
          for(var n = 0; n < 10; n++){ var c = document.createElement("span"); c.textContent = n; s.appendChild(c); }
          d.appendChild(s); el.appendChild(d); mine.push(s);
        } else {
          var sep = document.createElement("span"); sep.className = "odo-c"; sep.setAttribute("aria-hidden", "true"); sep.textContent = ch; el.appendChild(sep);
        }
      });
      strips.push({el:el, strips:mine});
    });
    function roll(item){
      item.strips.forEach(function(s, i){
        s.style.transition = reduceMotion ? "none" : "transform " + (1.5 + i * .22) + "s cubic-bezier(.16,.84,.3,1)";
        s.style.transform = "translateY(-" + (+s.dataset.d * 10) + "%)";
      });
    }
    // Numbers sit at 0 until the panel scrolls into view, then roll up to the real figure
    if("IntersectionObserver" in window){
      var obs = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if(!en.isIntersecting) return;
          strips.forEach(function(it){ if(it.el === en.target) roll(it); });
          obs.unobserve(en.target);
        });
      }, {threshold:.6});
      strips.forEach(function(it){ obs.observe(it.el); });
    } else strips.forEach(roll);
  });

  /* ---------- Pointer effects: spotlight, 3D tilt, magnetic buttons ---------- */
  safe(function(){
    if(!finePointer) return;
    $$(".spot").forEach(function(el){
      var raf = 0, tilt = el.hasAttribute("data-tilt"), max = parseFloat(el.getAttribute("data-tilt-max")) || 6;
      el.addEventListener("pointermove", function(e){
        if(e.pointerType !== "mouse") return;
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function(){
          el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
          el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
          if(tilt && !reduceMotion){
            el.classList.add("tilting");
            el.style.setProperty("--rx", ((.5 - py) * max).toFixed(2) + "deg");
            el.style.setProperty("--ry", ((px - .5) * max).toFixed(2) + "deg");
          }
        });
      });
      el.addEventListener("pointerleave", function(){
        cancelAnimationFrame(raf); el.classList.remove("tilting");
        el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
      });
    });
    if(reduceMotion) return;
    $$("[data-magnet]").forEach(function(b){
      b.addEventListener("pointermove", function(e){
        var r = b.getBoundingClientRect();
        b.style.setProperty("--tx", ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + "px");
        b.style.setProperty("--ty", ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", function(){ b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); });
    });
  });

  /* ---------- Product filter: cards glide to their new places (FLIP) ---------- */
  safe(function(){
    var filterBtns = $$(".filters .filter-btn"), products = $$(".product"), ease = "cubic-bezier(.2,.7,.2,1)";
    function applyFilter(cat, animate){
      var before = new Map();
      products.forEach(function(p){ if(!p.classList.contains("hide")) before.set(p, {x:p.offsetLeft, y:p.offsetTop}); });
      filterBtns.forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.filter === cat); });
      products.forEach(function(p){
        var show = cat === "all" || p.dataset.category === cat;
        p.classList.toggle("hide", !show);
        if(show) p.classList.add("in", "done");
      });
      if(!animate || reduceMotion || !products[0].animate) return;
      products.forEach(function(p){
        if(p.classList.contains("hide")) return;
        var old = before.get(p);
        if(old){
          var dx = old.x - p.offsetLeft, dy = old.y - p.offsetTop;
          if(dx || dy) p.animate([{translate: dx + "px " + dy + "px"}, {translate: "0 0"}], {duration:560, easing:ease});
        } else {
          p.animate([{opacity:0, scale:.88}, {opacity:1, scale:1}], {duration:520, easing:ease});
        }
      });
    }
    filterBtns.forEach(function(b){ b.addEventListener("click", function(){ applyFilter(b.dataset.filter, true); }); });
    $$("[data-filter-link]").forEach(function(a){ a.addEventListener("click", function(){ applyFilter(a.dataset.filterLink, false); }); });
  });

  /* ---------- Enquire → scroll to contact, prefill WhatsApp message ---------- */
  safe(function(){
    var waBtn = $("#waBtn"), waBase = waBtn ? waBtn.href.split("?")[0] : "";
    $$("[data-enquire]").forEach(function(btn){
      btn.addEventListener("click", function(){
        if(waBtn) waBtn.href = waBase + "?text=" + encodeURIComponent("Hello, I'd like a quote for " + btn.dataset.enquire + ".");
        document.getElementById("contact").scrollIntoView({behavior: reduceMotion ? "auto" : "smooth"});
        if(waBtn) setTimeout(function(){ waBtn.focus({preventScroll:true}); }, 700);
      });
    });
  });

  /* ---------- Specification tabs ---------- */
  safe(function(){
    var specTabs = $$('.spec-tabs [role="tab"]');
    function selectSpec(tab, focus){
      specTabs.forEach(function(t){
        var on = t === tab;
        t.setAttribute("aria-selected", on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if(focus) tab.focus();
    }
    specTabs.forEach(function(t, i){
      t.addEventListener("click", function(){ selectSpec(t); });
      t.addEventListener("keydown", function(e){
        var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if(n){ e.preventDefault(); selectSpec(specTabs[(i + n + specTabs.length) % specTabs.length], true); }
      });
    });
  });

  /* ---------- Accordion + smooth FAQ ---------- */
  safe(function(){
    $$(".acc-trigger").forEach(function(t){
      t.addEventListener("click", function(){
        var item = t.parentElement, open = !item.classList.contains("open");
        item.classList.toggle("open", open);
        t.setAttribute("aria-expanded", open);
      });
    });
    $$(".faq").forEach(function(d){
      var s = d.querySelector("summary"), anim = null;
      s.addEventListener("click", function(e){
        if(reduceMotion || !d.animate) return;
        e.preventDefault();
        if(anim) anim.cancel();
        var start = d.offsetHeight, end;
        if(!d.open){
          d.open = true; end = d.offsetHeight;
          anim = d.animate({height:[start + "px", end + "px"]}, {duration:420, easing:"cubic-bezier(.2,.7,.2,1)"});
          anim.onfinish = anim.oncancel = function(){ anim = null; };
        } else {
          end = s.offsetHeight + 2;
          anim = d.animate({height:[start + "px", end + "px"]}, {duration:320, easing:"cubic-bezier(.4,0,.2,1)"});
          anim.onfinish = function(){ d.open = false; anim = null; };
          anim.oncancel = function(){ anim = null; };
        }
      });
    });
  });

  /* ---------- Live "open now" status (Mon–Fri 9–7, Sat 9–2, India time) ---------- */
  safe(function(){
    var chips = $$(".status");
    var days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    function win(day){ return day >= 1 && day <= 5 ? [540, 1140] : day === 6 ? [540, 840] : null; }
    function t12(mn){ var h = Math.floor(mn / 60), ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + ("0" + mn % 60).slice(-2) + " " + ap; }
    function tick(){
      var o = {};
      new Intl.DateTimeFormat("en-US", {timeZone:"Asia/Kolkata", weekday:"short", hour:"2-digit", minute:"2-digit", hour12:false}).formatToParts(new Date()).forEach(function(p){ o[p.type] = p.value; });
      var d = days.indexOf(o.weekday), mins = (+o.hour % 24) * 60 + (+o.minute), w = win(d), open = !!w && mins >= w[0] && mins < w[1], text;
      if(open) text = "Open now · until " + t12(w[1]);
      else if(w && mins < w[0]) text = "Closed · opens today " + t12(w[0]);
      else {
        for(var n = 1; n <= 7; n++){ var nd = (d + n) % 7, nw = win(nd); if(nw){ text = "Closed · opens " + (n === 1 ? "tomorrow" : days[nd]) + " " + t12(nw[0]); break; } }
      }
      chips.forEach(function(c){ c.classList.toggle("closed", !open); c.querySelector("b").textContent = text; });
    }
    tick(); setInterval(tick, 60000);
  });

  /* ---------- Marquee: drifts on its own and speeds up with your scrolling ---------- */
  safe(function(){
    var band = $("#marquee");
    if(!band || reduceMotion) return;
    var rows = $$(".marquee-row", band), pos = [], widths = [], vis = false, raf = 0, lastY = window.scrollY, vel = 0;
    function measure(){
      rows.forEach(function(r, i){
        var w = r.firstElementChild.offsetWidth, was = widths[i] || 0;
        widths[i] = w;
        if(pos[i] === undefined || !was) pos[i] = r.dataset.dir === "1" ? -w : 0;
        else pos[i] = pos[i] * (w / was);
      });
    }
    function tick(){
      var y = window.scrollY, dv = y - lastY; lastY = y; vel += (dv - vel) * .1;
      var boost = Math.min(24, Math.abs(vel) * .45);
      rows.forEach(function(r, i){
        var dir = r.dataset.dir === "1" ? 1 : -1, w = widths[i];
        pos[i] += dir * ((dir < 0 ? .9 : .65) + boost);
        if(dir < 0 && pos[i] <= -w) pos[i] += w;
        if(dir > 0 && pos[i] >= 0) pos[i] -= w;
        r.style.transform = "translate3d(" + pos[i].toFixed(2) + "px,0,0)";
      });
      raf = vis ? requestAnimationFrame(tick) : 0;
    }
    measure();
    window.addEventListener("resize", measure);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if("IntersectionObserver" in window){
      new IntersectionObserver(function(en){
        vis = en[0].isIntersecting;
        if(vis && !raf){ lastY = window.scrollY; raf = requestAnimationFrame(tick); }
      }).observe(band);
    }
  });

  /* =========================================================
     HERO: dusk over an industrial estate. A corrugated roof in the foreground carries big
     turbo ventilators that spin with the wind; heat drifts up out of them. Move the cursor
     and you stir up the wind. Own photo/video? See data-photo / data-video on .hero-stage.
     Layers: #sky (skyline + roof, drawn once) → #scene (vanes, heat, wind, embers, every frame)
     ========================================================= */
  safe(function(){
    var hero = $("#home"), sky = $("#sky"), sc = $("#scene"), stage = $(".hero-stage"), windOut = $("#heroWind");
    if(!hero || !sky || !sc || !("ResizeObserver" in window)) return;
    var kc = sky.getContext("2d"), c = sc.getContext("2d");
    if(!kc || !c) return;

    var W = 0, H = 0, dpr = 1, built = false, vis = true, raf = 0, last = 0;
    var G = {}, turbos = [], streaks = [], wisps = [], embers = [], sparks = [];
    var wind = .3, ptrWind = 0, lastP = null, lastLabel = "", lastUI = 0;
    var density = 1, lowQ = false, frames = 0, perfN = 0, perfSum = 0;

    function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function lerp(a, b, t){ return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    function sprite(r, g, b){
      var s = document.createElement("canvas"); s.width = s.height = 64; var x = s.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(" + r + "," + g + "," + b + ",.9)"); gr.addColorStop(.5, "rgba(" + r + "," + g + "," + b + ",.3)"); gr.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return s;
    }
    var sprHeat = sprite(255, 130, 50);

    /* ---------- geometry: where the horizon, roof and ventilators sit ---------- */
    function layout(){
      var narrow = W < 900, defs;
      G.narrow = narrow; G.Z = Math.min(360, H * .5); G.u = narrow ? Math.min(H, 760) : H; G.off = narrow ? 70 : 0; G.hy = narrow ? H - G.Z * .66 - G.off : H * .56;
      if(narrow){ G.rfl = [-.2 * W, H - G.Z * .58 - G.off]; G.rfr = [1.2 * W, H - G.Z * .6 - G.off]; G.rnl = [-.5 * W, H + G.Z * .1 - G.off]; G.rnr = [1.5 * W, H + G.Z * .1 - G.off]; defs = [[.28, .3], [.6, .48], [.9, .78]]; }
      else { G.rfl = [.30 * W, .63 * H]; G.rfr = [1.04 * W, .585 * H]; G.rnl = [.02 * W, 1.03 * H]; G.rnr = [1.10 * W, 1.03 * H]; defs = [[.45, .2], [.68, .42], [.86, .7]]; }
      var ws = G.ws = {w:W * (narrow ? .84 : .36), h:narrow ? G.Z * .5 : H * .3, x:W * (narrow ? .08 : .58)};
      ws.b = G.hy + 16; ws.t = ws.b - ws.h;
      ws.bx0 = ws.x + ws.w * .07; ws.bx1 = ws.x + ws.w * .93; ws.by0 = ws.t + ws.h * .3; ws.by1 = ws.b;
      ws.iw = ws.bx1 - ws.bx0; ws.ih = ws.by1 - ws.by0;
      ws.ty = ws.by1 - ws.ih * .22; ws.py = ws.ty - ws.ih * .028;
      ws.cx0 = ws.bx0 + ws.iw * .4; ws.cx1 = ws.bx1 - ws.iw * .04;
      ws.beamBot = ws.by0 + ws.ih * .36; ws.tipY = ws.ty - ws.ih * .08;
      ws.hx0 = ws.cx0 + ws.iw * .1; ws.hx1 = ws.cx1 - ws.iw * .1; ws.hx = ws.hx0;
      ws.px0 = ws.bx0 + ws.iw * .08; ws.px1 = ws.bx0 + ws.iw * .27; ws.px = ws.px0;
      turbos = defs.map(function(d, i){
        var p = lerp(lerp(G.rfl, G.rfr, d[0]), lerp(G.rnl, G.rnr, d[0]), d[1]);
        return {x:p[0], y:p[1], r:narrow ? G.Z * (.045 + .09 * d[1]) : H * (.03 + .062 * d[1]), ph:i * 1.7, v:0};
      });
    }

    /* ---------- static layer: sky, sun glow, skyline, roof ---------- */
    function skyline(L){
      var r = rng(L.seed), x = -40, base = L.base, i;
      kc.fillStyle = L.color;
      while(x < W + 60){
        var w = (60 + r() * 170) * L.s, h = G.u * (L.hmin + r() * (L.hmax - L.hmin)), type = r();
        kc.beginPath();
        if(type < .5){
          var teeth = Math.max(2, Math.round(w / (46 * L.s))), tw = w / teeth;
          kc.moveTo(x, base); kc.lineTo(x, base - h * .7);
          for(i = 0; i < teeth; i++){ kc.lineTo(x + i * tw, base - h); kc.lineTo(x + (i + 1) * tw, base - h * .7); }
          kc.lineTo(x + w, base); kc.closePath(); kc.fill();
        } else if(type < .8){
          kc.rect(x, base - h, w, h); kc.fill();
          var cw = Math.max(5, 11 * L.s), ch = G.u * .07 * L.s + h * .25, cx = x + w * (.2 + r() * .6);
          kc.fillRect(cx, base - h - ch, cw, ch); kc.fillRect(cx - 2, base - h - ch, cw + 4, 4);
          if(L.lights){ kc.fillStyle = "rgba(255,90,40,.95)"; kc.fillRect(cx + cw / 2 - 1.5, base - h - ch - 5, 3, 3); kc.fillStyle = L.color; }
        } else {
          var tr = w * .22; kc.rect(x + w * .3, base - h * 1.1, tr * 2, h * 1.1); kc.fill();
          kc.beginPath(); kc.ellipse(x + w * .3 + tr, base - h * 1.1, tr, tr * .45, 0, Math.PI, 0); kc.fill();
        }
        if(L.win){
          kc.fillStyle = "rgba(255,170,70,.5)";
          for(var wy = base - h + 10; wy < base - 8; wy += 12) for(var wx = x + 6; wx < x + w - 6; wx += 11) if(r() < .16) kc.fillRect(wx, wy, 3, 2);
          kc.fillStyle = L.color;
        }
        x += w * (.55 + r() * .45);
      }
      kc.fillRect(0, base, W, H - base);
    }

    /* the workshop: an open bay lit by cutting torches, with a CNC gantry and a portable track cutter */
    function workshop(){
      var s = G.ws, x = s.x, w = s.w, h = s.h, t = s.t, b = s.b, iw = s.iw, ih = s.ih, i, g, D = "#100b09";
      g = kc.createRadialGradient(x + w * .5, b - h * .2, 0, x + w * .5, b - h * .2, w * .75);
      g.addColorStop(0, "rgba(255,120,40,.38)"); g.addColorStop(1, "rgba(255,120,40,0)");
      kc.fillStyle = g; kc.fillRect(x - w * .4, t - h * .6, w * 1.8, h * 2.2);
      kc.fillStyle = "#0b0a0d"; kc.beginPath(); kc.moveTo(x - w * .02, b); kc.lineTo(x - w * .02, t + h * .14); kc.lineTo(x + w * .5, t); kc.lineTo(x + w * 1.02, t + h * .14); kc.lineTo(x + w * 1.02, b); kc.closePath(); kc.fill();
      kc.strokeStyle = "rgba(255,150,70,.4)"; kc.lineWidth = 1.5; kc.beginPath(); kc.moveTo(x - w * .02, t + h * .14); kc.lineTo(x + w * .5, t); kc.lineTo(x + w * 1.02, t + h * .14); kc.stroke();
      kc.strokeStyle = "rgba(255,255,255,.035)"; kc.lineWidth = 1;
      for(i = 0; i < 40; i++){ var rx = x + w * (-.02 + 1.04 * i / 40); kc.beginPath(); kc.moveTo(rx, t + h * .2); kc.lineTo(rx, s.by0); kc.stroke(); }
      g = kc.createLinearGradient(0, s.by0, 0, s.by1);
      g.addColorStop(0, "#3a1808"); g.addColorStop(.55, "#a4491a"); g.addColorStop(1, "#ffa24d");
      kc.fillStyle = g; kc.fillRect(s.bx0, s.by0, iw, ih);
      // portable machine's table + plate
      kc.fillStyle = D; kc.fillRect(s.bx0 + iw * .03, s.ty, iw * .32, ih * .05);
      kc.fillRect(s.bx0 + iw * .05, s.ty, iw * .018, s.by1 - s.ty); kc.fillRect(s.bx0 + iw * .31, s.ty, iw * .018, s.by1 - s.ty);
      kc.fillStyle = "#6c625b"; kc.fillRect(s.bx0 + iw * .04, s.ty - ih * .028, iw * .3, ih * .028);
      kc.fillStyle = "rgba(255,200,140,.6)"; kc.fillRect(s.bx0 + iw * .04, s.ty - ih * .028, iw * .3, 1.3);
      // CNC table + plate
      kc.fillStyle = D; kc.fillRect(s.cx0 + iw * .02, s.ty, s.cx1 - s.cx0 - iw * .04, ih * .06);
      kc.fillRect(s.cx0 + iw * .04, s.ty, iw * .02, s.by1 - s.ty); kc.fillRect(s.cx1 - iw * .06, s.ty, iw * .02, s.by1 - s.ty);
      kc.fillStyle = "#6c625b"; kc.fillRect(s.cx0 + iw * .05, s.ty - ih * .03, s.cx1 - s.cx0 - iw * .1, ih * .03);
      kc.fillStyle = "rgba(255,200,140,.6)"; kc.fillRect(s.cx0 + iw * .05, s.ty - ih * .03, s.cx1 - s.cx0 - iw * .1, 1.3);
      // gantry: two uprights and the cross beam the torch head rides on
      kc.fillStyle = D;
      kc.fillRect(s.cx0 - iw * .015, s.by0 + ih * .1, iw * .03, s.by1 - s.by0 - ih * .1);
      kc.fillRect(s.cx1 - iw * .015, s.by0 + ih * .1, iw * .03, s.by1 - s.by0 - ih * .1);
      kc.fillRect(s.cx0 - iw * .025, s.beamBot - ih * .11, s.cx1 - s.cx0 + iw * .05, ih * .11);
      kc.fillStyle = "rgba(255,170,90,.55)"; kc.fillRect(s.cx0 - iw * .025, s.beamBot - ih * .11, s.cx1 - s.cx0 + iw * .05, 1.3);
      kc.strokeStyle = "rgba(0,0,0,.65)"; kc.lineWidth = 2; kc.strokeRect(s.bx0, s.by0, iw, ih);
      {
      var fs = Math.max(10, Math.min(19, h * .075));
      kc.font = "700 " + fs + "px 'Barlow Condensed', Impact, sans-serif"; kc.textAlign = "center"; kc.textBaseline = "middle";
      if("letterSpacing" in kc) kc.letterSpacing = Math.round(fs * .2) + "px";
      kc.fillStyle = "rgba(255,140,60,.9)"; kc.fillText("CNC & PORTABLE GAS CUTTING", x + w * .5, s.by0 - (s.by0 - (t + h * .14)) * .3);
      if("letterSpacing" in kc) kc.letterSpacing = "0px";
      kc.textAlign = "start"; kc.textBaseline = "alphabetic";
      }
    }

    function paintSky(){
      var hy = G.hy, i, g;
      kc.setTransform(dpr, 0, 0, dpr, 0, 0);
      g = kc.createLinearGradient(0, 0, 0, hy);
      g.addColorStop(0, "#050608"); g.addColorStop(.45, "#0d0f12"); g.addColorStop(.78, "#2e1a10"); g.addColorStop(.93, "#8a3d14"); g.addColorStop(1, "#ff7a28");
      kc.fillStyle = g; kc.fillRect(0, 0, W, hy + 2);
      var r = rng(77);
      for(i = 0; i < 70; i++){ kc.fillStyle = "rgba(255,255,255," + (.1 + r() * .35) + ")"; kc.fillRect(r() * W, r() * hy * .6, 1.2, 1.2); }
      var sx = W * (G.narrow ? .72 : .8);
      g = kc.createRadialGradient(sx, hy, 0, sx, hy, W * .5);
      g.addColorStop(0, "rgba(255,170,80,.7)"); g.addColorStop(.25, "rgba(255,110,30,.3)"); g.addColorStop(1, "rgba(255,90,20,0)");
      kc.fillStyle = g; kc.fillRect(0, 0, W, hy + 2);
      g = kc.createRadialGradient(sx, hy, 0, sx, hy, W * .07);
      g.addColorStop(0, "rgba(255,238,200,.95)"); g.addColorStop(1, "rgba(255,170,80,0)");
      kc.fillStyle = g; kc.fillRect(sx - W * .08, hy - W * .08, W * .16, W * .16);
      var s = G.narrow ? .7 : 1;
      skyline({base:hy + 2, hmin:.04, hmax:.12, s:.7 * s, color:"rgba(70,38,24,.92)", seed:11});
      g = kc.createLinearGradient(0, hy - H * .1, 0, hy + 8); g.addColorStop(0, "rgba(255,110,40,0)"); g.addColorStop(1, "rgba(255,110,40,.2)"); kc.fillStyle = g; kc.fillRect(0, hy - H * .1, W, H * .1 + 8);
      skyline({base:hy + 6, hmin:.05, hmax:.15, s:.9 * s, color:"#17151a", seed:23, win:true});
      skyline({base:hy + 14, hmin:.04, hmax:.1, s:1.15 * s, color:"#0b0b0e", seed:41, win:true, lights:true});
      workshop();

      // roof: corrugated sheets converging toward the horizon
      var N = G.narrow ? 24 : 36, b = G.rfl, a2 = G.rfr, n1 = G.rnl, n2 = G.rnr;
      kc.save(); kc.beginPath(); kc.moveTo(b[0], b[1]); kc.lineTo(a2[0], a2[1]); kc.lineTo(n2[0], n2[1]); kc.lineTo(n1[0], n1[1]); kc.closePath(); kc.clip();
      for(i = 0; i < N; i++){
        var t0 = i / N, t1 = (i + 1) / N, tm = t0 + (t1 - t0) * .55;
        var f = lerp(b, a2, t0), fm = lerp(b, a2, tm), f1 = lerp(b, a2, t1), nn = lerp(n1, n2, t0), nm = lerp(n1, n2, tm), n3 = lerp(n1, n2, t1);
        var br = .5 + .6 * Math.max(0, Math.min(1, (f[0] / W)));
        kc.fillStyle = "rgb(" + Math.round(46 * br) + "," + Math.round(62 * br) + "," + Math.round(100 * br) + ")";
        kc.beginPath(); kc.moveTo(f[0], f[1]); kc.lineTo(fm[0], fm[1]); kc.lineTo(nm[0], nm[1]); kc.lineTo(nn[0], nn[1]); kc.closePath(); kc.fill();
        kc.fillStyle = "rgb(" + Math.round(18 * br) + "," + Math.round(25 * br) + "," + Math.round(44 * br) + ")";
        kc.beginPath(); kc.moveTo(fm[0], fm[1]); kc.lineTo(f1[0], f1[1]); kc.lineTo(n3[0], n3[1]); kc.lineTo(nm[0], nm[1]); kc.closePath(); kc.fill();
      }
      g = kc.createLinearGradient(0, G.rfl[1], 0, H);
      g.addColorStop(0, "rgba(255,120,40,.28)"); g.addColorStop(.3, "rgba(255,120,40,.04)"); g.addColorStop(1, "rgba(0,0,0,.62)");
      kc.fillStyle = g; kc.fillRect(0, 0, W, H);
      [.34, .68].forEach(function(v){
        var p1 = lerp(lerp(b, a2, 0), lerp(n1, n2, 0), v), p2 = lerp(lerp(b, a2, 1), lerp(n1, n2, 1), v);
        kc.strokeStyle = "rgba(0,0,0,.5)"; kc.lineWidth = 3; kc.beginPath(); kc.moveTo(p1[0], p1[1]); kc.lineTo(p2[0], p2[1]); kc.stroke();
        kc.strokeStyle = "rgba(255,170,110,.14)"; kc.lineWidth = 1.2; kc.beginPath(); kc.moveTo(p1[0], p1[1] + 3); kc.lineTo(p2[0], p2[1] + 3); kc.stroke();
      });
      kc.restore();
      kc.lineCap = "round";
      kc.strokeStyle = "rgba(255,140,60,.28)"; kc.lineWidth = 11; kc.beginPath(); kc.moveTo(b[0], b[1]); kc.lineTo(a2[0], a2[1]); kc.stroke();
      kc.strokeStyle = "#c3cad1"; kc.lineWidth = 3.2; kc.beginPath(); kc.moveTo(b[0], b[1]); kc.lineTo(a2[0], a2[1]); kc.stroke();
    }

    /* ---------- dynamic layer ---------- */
    function seed(){
      var n = lowQ ? 12 : 22, i, r = Math.random;
      streaks = []; embers = []; wisps = []; sparks = [];
      for(i = 0; i < n; i++) streaks.push({x:r() * W, y:r() < .6 ? H * (.08 + r() * .46) : H * (.62 + r() * .34), l:50 + r() * 110, s:.5 + r() * .9, a:.05 + r() * .12});
      for(i = 0; i < (lowQ ? 18 : 34); i++) embers.push({x:r() * W, y:r() * H, vy:.08 + r() * .22, z:.6 + r() * 1.6, tw:r() * 6});
    }

    /* torch heads, glow and sparks (dynamic) */
    function cutters(now){
      var s = G.ws, i, p, fl = .85 + .15 * Math.sin(now * .031) * Math.sin(now * .013);
      if(!s) return;
      var k = s.ih / 190, iw = s.iw, ih = s.ih;
      c.fillStyle = "#1a1512"; c.fillRect(s.hx - iw * .022, s.beamBot, iw * .044, ih * .06);
      c.fillStyle = "#8b9198"; c.fillRect(s.hx - 1.2 * k, s.beamBot + ih * .06, 2.4 * k, s.tipY - s.beamBot - ih * .06);
      c.fillStyle = "#e0b890"; c.fillRect(s.hx - 2 * k, s.tipY - 4 * k, 4 * k, 4 * k);
      c.fillStyle = "#17120f"; c.fillRect(s.px - iw * .026, s.py - ih * .09, iw * .052, ih * .09);
      c.fillStyle = "#c26a2a"; c.fillRect(s.px - iw * .026, s.py - ih * .09, iw * .052, Math.max(1.2, 2 * k));
      c.fillStyle = "#8b9198"; c.fillRect(s.px + iw * .026, s.py - 7 * k, 1.8 * k, 7 * k);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = .13 * fl; c.drawImage(sprHeat, s.bx0 - iw * .1, s.by0 - ih * .5, iw * 1.2, ih * 2);
      c.globalAlpha = .9 * fl; c.drawImage(sprHeat, s.hx - ih * .28, s.tipY - ih * .28, ih * .56, ih * .56);
      c.globalAlpha = .75 * fl; c.drawImage(sprHeat, s.hx - ih * .26, s.ty - ih * .03 - ih * .08, ih * .52, ih * .16);
      c.globalAlpha = .8 * fl; c.drawImage(sprHeat, s.px + iw * .027 - ih * .16, s.py - ih * .16, ih * .32, ih * .32);
      c.globalAlpha = 1; c.fillStyle = "rgba(255,244,210,.95)";
      c.beginPath(); c.arc(s.hx, s.tipY + 1, 2.4 * k, 0, 7); c.fill();
      c.beginPath(); c.arc(s.px + iw * .027, s.py - 1, 1.8 * k, 0, 7); c.fill();
      c.lineCap = "round"; c.lineWidth = Math.max(1, 1.4 * k);
      for(i = 0; i < sparks.length; i++){
        p = sparks[i]; c.strokeStyle = "rgba(255," + Math.round(140 + 110 * p.l) + "," + Math.round(50 + 130 * p.l * p.l) + "," + p.l + ")";
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 1.8, p.y - p.vy * 1.8); c.stroke();
      }
      c.globalCompositeOperation = "source-over";
    }

    function turbo(tb){
      var x = tb.x, y = tb.y, r = tb.r, by = y - r * .55, n, i;
      c.fillStyle = "rgba(0,0,0,.5)"; c.beginPath(); c.ellipse(x - r * .55, y + r * .1, r * 1.5, r * .24, -.06, 0, Math.PI * 2); c.fill();
      var fg = c.createLinearGradient(x - r * 1.2, 0, x + r * 1.2, 0); fg.addColorStop(0, "#1c1f23"); fg.addColorStop(.7, "#8d949c"); fg.addColorStop(1, "#ffb070");
      c.fillStyle = "#30353b"; c.beginPath(); c.ellipse(x, y + r * .07, r * 1.18, r * .22, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = fg; c.beginPath(); c.ellipse(x, y, r * 1.18, r * .22, 0, 0, Math.PI * 2); c.fill();
      var ng = c.createLinearGradient(x - r * .5, 0, x + r * .5, 0); ng.addColorStop(0, "#14161a"); ng.addColorStop(.7, "#565d65"); ng.addColorStop(1, "#c98a5a");
      c.fillStyle = ng; c.fillRect(x - r * .5, by, r, r * .55);
      var dg = c.createLinearGradient(x - r, 0, x + r, 0); dg.addColorStop(0, "#1b1e22"); dg.addColorStop(.45, "#666d75"); dg.addColorStop(.78, "#d3d8dd"); dg.addColorStop(1, "#ffbf85");
      c.fillStyle = dg; c.beginPath(); c.ellipse(x, by, r, r * 1.05, 0, Math.PI, 0); c.closePath(); c.fill();
      n = 12;
      c.lineCap = "round";
      for(i = 0; i < n; i++){
        var th = tb.ph + i * Math.PI * 2 / n, s = Math.sin(th), cs = Math.cos(th);
        if(cs < 0) continue;
        var sx = x + s * r, hh = r * 1.05 * cs;
        c.strokeStyle = "rgba(8,9,11," + (.35 + .45 * (1 - cs)) + ")"; c.lineWidth = Math.max(1.4, r * .055);
        c.beginPath(); c.moveTo(sx, by); c.lineTo(sx, by - hh); c.stroke();
        c.strokeStyle = "rgba(255,190,130," + (.4 * cs * (s > 0 ? 1 : .25)) + ")"; c.lineWidth = Math.max(1, r * .03);
        c.beginPath(); c.moveTo(sx + r * .05, by); c.lineTo(sx + r * .05, by - hh * .97); c.stroke();
      }
      c.fillStyle = "#363b42"; c.fillRect(x - r * 1.02, by - r * .04, r * 2.04, r * .09);
      c.strokeStyle = "rgba(255,170,90,.6)"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, by, r, r * 1.05, 0, Math.PI * 1.5, Math.PI * 1.98); c.stroke();
      c.fillStyle = "#d3d8dd"; c.beginPath(); c.arc(x, by - r * 1.05 + 2, r * .07, 0, Math.PI * 2); c.fill();
    }

    function step(dt, now){
      var i, tb;
      ptrWind *= Math.pow(.985, dt);
      wind = Math.max(0, Math.min(1, .28 + .12 * Math.sin(now * .0007) + .07 * Math.sin(now * .0019 + 1.3) + ptrWind));
      for(i = 0; i < turbos.length; i++){
        tb = turbos[i];
        tb.v += ((.016 + wind * .24 * (.85 + i * .1)) - tb.v) * .03 * dt; tb.ph += tb.v * dt;
        if(Math.random() < (.07 + wind * .22) * density * dt && wisps.length < 140)
          wisps.push({x:tb.x + (Math.random() - .5) * tb.r * .6, y:tb.y - tb.r * 1.6, vx:wind * .6, vy:-(.5 + Math.random() * .5), life:1, dec:.007 + Math.random() * .01, s:tb.r * (.5 + Math.random() * .5)});
      }
      for(i = wisps.length - 1; i >= 0; i--){
        var w = wisps[i]; w.vx += wind * .03 * dt; w.vx *= Math.pow(.985, dt); w.x += w.vx * dt; w.y += w.vy * dt; w.life -= w.dec * dt;
        if(w.life <= 0) wisps.splice(i, 1);
      }
      var ws = G.ws;
      if(ws){
        var pp = .5 + .5 * Math.sin(now * .0006), kk = ws.ih / 190, nn = Math.round((2 + Math.random() * 3) * density * dt);
        pp = pp * pp * (3 - 2 * pp);
        ws.hx = ws.hx0 + (ws.hx1 - ws.hx0) * pp;
        ws.px = ws.px0 + (ws.px1 - ws.px0) * (.5 + .5 * Math.sin(now * .00042 + 1));
        for(i = 0; i < nn && sparks.length < 170; i++) sparks.push({x:ws.hx, y:ws.tipY + 2, vx:(Math.random() - .5) * 2.2 * kk + wind * .5, vy:-(.4 + Math.random() * 2.6) * kk, l:1, d:.018 + Math.random() * .03, fl:ws.ty - ws.ih * .03});
        if(Math.random() < .6 * density * dt && sparks.length < 170) sparks.push({x:ws.px + ws.iw * .027, y:ws.py, vx:(Math.random() - .35) * 1.5 * kk, vy:-(.3 + Math.random() * 1.7) * kk, l:1, d:.025 + Math.random() * .035, fl:ws.ty});
        for(i = sparks.length - 1; i >= 0; i--){
          var sp = sparks[i]; sp.vy += .11 * kk * dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt;
          if(sp.y > sp.fl){ sp.y = sp.fl; sp.vy *= -.3; sp.vx *= .6; }
          sp.l -= sp.d * dt; if(sp.l <= 0) sparks.splice(i, 1);
        }
      }
      var spd = .4 + wind * 7;
      streaks.forEach(function(s){ s.x += s.s * spd * dt; if(s.x - s.l > W + 20){ s.x = -s.l - Math.random() * 200; s.y = Math.random() < .6 ? H * (.08 + Math.random() * .46) : H * (.62 + Math.random() * .34); } });
      embers.forEach(function(e){ e.x += (.12 + wind * 1.5) * e.z * dt; e.y -= e.vy * dt; if(e.x > W + 10) e.x = -10; if(e.y < -10){ e.y = H + 10; e.x = Math.random() * W; } e.tw += .05 * dt; });
    }

    function draw(now){
      var i;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, W, H);
      c.lineCap = "round"; c.lineWidth = 1.1;
      for(i = 0; i < streaks.length; i++){ var s = streaks[i]; c.strokeStyle = "rgba(255,205,160," + (s.a * (.35 + wind * 1.4)) + ")"; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.l * (.5 + wind), s.y); c.stroke(); }
      cutters(now || 0);
      for(i = 0; i < turbos.length; i++) turbo(turbos[i]);
      c.globalCompositeOperation = "lighter";
      for(i = 0; i < wisps.length; i++){ var w = wisps[i], sz = w.s * (1.2 + (1 - w.life) * 1.6); c.globalAlpha = w.life * .16; c.drawImage(sprHeat, w.x - sz, w.y - sz, sz * 2, sz * 2); }
      c.globalAlpha = 1;
      for(i = 0; i < embers.length; i++){ var e = embers[i]; c.fillStyle = "rgba(255,176,80," + (.2 + .3 * Math.sin(e.tw) * Math.sin(e.tw)) + ")"; c.fillRect(e.x, e.y, e.z, e.z); }
      c.globalCompositeOperation = "source-over";
    }

    function updateUI(now){
      if(!windOut || now - lastUI < 200) return; lastUI = now;
      var l = wind < .18 ? "Calm" : wind < .42 ? "Light breeze" : wind < .68 ? "Breezy" : "Strong wind";
      if(l !== lastLabel){ lastLabel = l; windOut.textContent = l; }
    }

    function frame(now){
      raf = 0; if(!vis) return;
      var dtms = Math.min(50, now - (last || now)); last = now;
      var dt = dtms / 16.667;
      if(++frames > 90){ perfN++; perfSum += dtms; }
      if(perfN >= 120){ if(perfSum / perfN > 24 && !lowQ){ lowQ = true; density = .5; dpr = 1; resize(W, H, true); } perfN = 0; perfSum = 0; }
      step(dt, now); draw(now); updateUI(now);
      raf = requestAnimationFrame(frame);
    }

    function resize(w, h, force){
      if(!force && built && Math.abs(w - W) < 3 && Math.abs(h - H) < 3) return;
      W = w; H = h; dpr = lowQ ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      sky.width = sc.width = Math.round(W * dpr); sky.height = sc.height = Math.round(H * dpr);
      layout(); paintSky(); seed(); built = true;
      hero.classList.add("live");
      if(reduceMotion){ for(var i = 0; i < 160; i++) step(1, i * 16); draw(159 * 16); updateUI(1e9); }
      else if(!raf && vis){ last = 0; raf = requestAnimationFrame(frame); }
    }
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(built) paintSky(); });
    var rt = 0, nw = 0, nh = 0;
    new ResizeObserver(function(en){
      var r = en[0].contentRect; nw = Math.round(r.width); nh = Math.round(r.height);
      if(!nw || !nh) return; clearTimeout(rt); rt = setTimeout(function(){ resize(nw, nh); }, built ? 160 : 0);
    }).observe(stage);

    if(!reduceMotion){
      hero.addEventListener("pointermove", function(e){
        if(lastP){ var d = Math.abs(e.clientX - lastP[0]) + Math.abs(e.clientY - lastP[1]); ptrWind = Math.min(.7, ptrWind + Math.min(40, d) * .0035); }
        lastP = [e.clientX, e.clientY];
      });
      hero.addEventListener("pointerleave", function(){ lastP = null; });
      if("IntersectionObserver" in window){
        new IntersectionObserver(function(en){
          vis = en[0].isIntersecting;
          if(vis && !raf && built){ last = 0; raf = requestAnimationFrame(frame); }
        }).observe(hero);
      }
    }
  });

  /* ---------- Your own hero photo / video (optional) ----------
     Put the files in the /media folder, then set data-photo and/or data-video on <div class="hero-stage"> in the HTML.
     The animated scene is used until the file has loaded, and stays if the file is missing. */
  safe(function(){
    var stage = $(".hero-stage"), hero = $("#home");
    var photo = stage.getAttribute("data-photo"), video = stage.getAttribute("data-video"), poster = stage.getAttribute("data-poster");
    var saver = navigator.connection && navigator.connection.saveData;
    if(photo && (reduceMotion || !video || saver)){
      var img = new Image(); img.className = "hero-photo"; img.alt = ""; img.decoding = "async";
      img.onload = function(){ stage.insertBefore(img, stage.firstChild); requestAnimationFrame(function(){ img.classList.add("ready"); hero.classList.add("has-media"); }); };
      img.src = photo;
    }
    if(video && !reduceMotion && !saver){
      var v = document.createElement("video");
      v.className = "hero-video"; v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = "metadata"; v.setAttribute("aria-hidden", "true");
      if(poster) v.poster = poster;
      v.addEventListener("playing", function(){ v.classList.add("ready"); hero.classList.add("has-media"); });
      v.src = video; stage.insertBefore(v, stage.firstChild);
      if("IntersectionObserver" in window){
        new IntersectionObserver(function(en){ if(en[0].isIntersecting){ var p = v.play(); if(p && p.catch) p.catch(function(){}); } else v.pause(); }).observe(hero);
      }
    }
  });

  /* =========================================================
     YOUTUBE players (Videos + Shorts). The playlist ids on the buttons are the channel's own
     "Videos" and "Shorts" lists, so new uploads show up here without touching the website.
     The player is only created when someone taps play. Only one plays at a time.
     ========================================================= */
  safe(function(){
    var posters = document.querySelectorAll(".yt-poster");
    if(!posters.length) return;
    var live = [];
    function stopOthers(keep){
      live.forEach(function(o){
        if(o.frame !== keep && o.frame.parentNode){ o.frame.parentNode.replaceChild(o.poster, o.frame); }
      });
      live = live.filter(function(o){ return o.frame === keep; });
    }
    Array.prototype.forEach.call(posters, function(btn){
      if(location.protocol === "file:"){
        /* YouTube refuses to play embeds on pages opened straight from a file (Error 153), so open YouTube itself. It plays inline once the site is online or on a local server. */
        var cap = btn.querySelector(".yt-cap span"); if(cap) cap.textContent = "Opens YouTube";
      }
      btn.addEventListener("click", function(){
        if(location.protocol === "file:"){
          var fb = btn.parentNode.parentNode.querySelector(".yt-fallback a");
          if(fb) window.open(fb.href, "_blank", "noopener");
          return;
        }
        var f = document.createElement("iframe");
        f.src = "https://www.youtube-nocookie.com/embed/videoseries?list=" + encodeURIComponent(btn.getAttribute("data-yt-list")) + "&autoplay=1&rel=0&playsinline=1&modestbranding=1";
        f.title = btn.getAttribute("data-yt-title") || "YouTube video player";
        f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        f.setAttribute("allowfullscreen", "");
        f.referrerPolicy = "strict-origin-when-cross-origin";
        stopOthers(f);
        btn.parentNode.replaceChild(f, btn);
        live.push({frame:f, poster:btn});
      });
    });
  });

  /* =========================================================
     VENTILATION LAB: a cross-section of a shed. Hot air rises from the machines and pools
     under the roof unless a ventilator lets it out. Illustrative only.
     ========================================================= */
  safe(function(){
    var cv = $("#lab");
    if(!cv) return;
    var c = cv.getContext("2d");
    if(!c) return;
    var VW = 640, VH = 400, WL = 70, WR = 570, GY = 366, EAVE = 224, RY = 110, RX = 320;
    var S = {type:"none", wind:.45, louvers:false};
    var machines = [{x:150, w:84}, {x:392, w:110}];
    var VX = [262, 378];   // roof vents sit near the ridge, where the hot air collects
    var hot = [], cool = [], streaks = [], spin = 0, spinV = 0, fanPh = 0, heat = 0, k = 1, vis = false, raf = 0, last = 0, lastUI = 0, lastLabel = "";
    var back = document.createElement("canvas"), shed = document.createElement("canvas");
    var i;
    for(i = 0; i < 18; i++) streaks.push({x:Math.random() * (VW + 200) - 100, y:16 + Math.random() * 300, l:40 + Math.random() * 60, s:.6 + Math.random() * .8});

    function ro(x){ return RY + (EAVE - RY) * Math.min(1, Math.abs(x - RX) / (RX - WL)); }   // roof top surface
    function roU(x){ return RY + (EAVE - RY) * Math.abs(x - RX) / (RX - WL); }               // same, extended past the walls
    function ci(x){ return ro(x) + 9; }                                                        // ceiling (underside of roof)

    function sprite(r, g, b){
      var s = document.createElement("canvas"); s.width = s.height = 48; var x = s.getContext("2d"), gr = x.createRadialGradient(24, 24, 0, 24, 24, 24);
      gr.addColorStop(0, "rgba(" + r + "," + g + "," + b + ",.9)"); gr.addColorStop(.5, "rgba(" + r + "," + g + "," + b + ",.35)"); gr.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",0)");
      x.fillStyle = gr; x.fillRect(0, 0, 48, 48); return s;
    }
    var sprHot = sprite(255, 106, 26), sprOut = sprite(255, 176, 60), sprCool = sprite(190, 215, 240);

    function size(){
      var w = cv.clientWidth; if(!w) return false;
      var dpr = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(w * dpr), ph = Math.round(pw * VH / VW);
      if(cv.width === pw && cv.height === ph && back.width === pw) return true;
      cv.width = back.width = shed.width = pw; cv.height = back.height = shed.height = ph; k = pw / VW;
      drawBack(back.getContext("2d")); drawShed(shed.getContext("2d")); return true;
    }

    function drawBack(x){
      x.setTransform(k, 0, 0, k, 0, 0);
      var g = x.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, "#0a0b0d"); g.addColorStop(1, "#1a1d21"); x.fillStyle = g; x.fillRect(0, 0, VW, VH);
      var gg = x.createLinearGradient(0, GY, 0, VH); gg.addColorStop(0, "#2b2f35"); gg.addColorStop(1, "#0f1113"); x.fillStyle = gg; x.fillRect(0, GY, VW, VH - GY);
      x.fillStyle = "rgba(255,255,255,.1)"; x.fillRect(0, GY, VW, 1.5);
    }

    function drawShed(x){
      x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, VW, VH);
      // interior
      x.beginPath(); x.moveTo(WL, GY); x.lineTo(WL, EAVE + 9); x.lineTo(RX, RY + 9); x.lineTo(WR, EAVE + 9); x.lineTo(WR, GY); x.closePath();
      var ig = x.createLinearGradient(0, RY, 0, GY); ig.addColorStop(0, "#16181c"); ig.addColorStop(1, "#0c0d0f"); x.fillStyle = ig; x.fill();
      // back-wall panel seams
      x.strokeStyle = "rgba(255,255,255,.035)"; x.lineWidth = 1;
      for(var gx = WL + 30; gx < WR; gx += 40){ x.beginPath(); x.moveTo(gx, GY); x.lineTo(gx, ci(gx) + 2); x.stroke(); }
      // rafters
      x.strokeStyle = "rgba(255,255,255,.06)";
      for(var rx = WL + 20; rx < WR; rx += 36){ x.beginPath(); x.moveTo(rx, ci(rx)); x.lineTo(rx, ci(rx) + 7); x.stroke(); }
      // floor
      x.fillStyle = "#1c1f23"; x.fillRect(WL, GY - 3, WR - WL, 3);
      // machines
      machines.forEach(function(m){
        var mg = x.createLinearGradient(0, GY - 50, 0, GY); mg.addColorStop(0, "#30353b"); mg.addColorStop(1, "#1c1f23");
        x.fillStyle = mg; x.fillRect(m.x, GY - 50, m.w, 47);
        x.fillStyle = "#3c4249"; x.fillRect(m.x, GY - 50, m.w, 6);
        x.strokeStyle = "#454b53"; x.lineWidth = 1; x.strokeRect(m.x + .5, GY - 49.5, m.w - 1, 46);
        x.fillStyle = "rgba(255,106,26,.9)";
        for(var s = m.x + 10; s < m.x + m.w - 14; s += 15) x.fillRect(s, GY - 34, 9, 3);
        x.fillStyle = "#15171a"; x.fillRect(m.x + 6, GY - 20, m.w - 12, 12);
      });
      // walls
      [WL - 14, WR].forEach(function(wx){
        var wg = x.createLinearGradient(wx, 0, wx + 14, 0); wg.addColorStop(0, "#6a7179"); wg.addColorStop(.5, "#9aa1a9"); wg.addColorStop(1, "#4d535a");
        x.fillStyle = wg; x.fillRect(wx, EAVE + 2, 14, GY - EAVE - 2);
        x.fillStyle = "rgba(0,0,0,.28)";
        for(var wy = EAVE + 26; wy < GY; wy += 26) x.fillRect(wx, wy, 14, 1.2);
      });
      // roof sheet
      x.beginPath(); x.moveTo(WL - 28, roU(WL - 28)); x.lineTo(RX, RY); x.lineTo(WR + 28, roU(WR + 28)); x.lineTo(WR + 28, roU(WR + 28) + 9); x.lineTo(RX, RY + 9); x.lineTo(WL - 28, roU(WL - 28) + 9); x.closePath();
      var rg = x.createLinearGradient(0, RY, 0, EAVE + 20); rg.addColorStop(0, "#b4bbc2"); rg.addColorStop(1, "#5d646c"); x.fillStyle = rg; x.fill();
      x.strokeStyle = "rgba(0,0,0,.38)"; x.lineWidth = 1.2;
      for(var cx = WL - 26; cx < WR + 28; cx += 11){ x.beginPath(); x.moveTo(cx, roU(cx)); x.lineTo(cx, roU(cx) + 9); x.stroke(); }
      x.strokeStyle = "rgba(235,240,245,.6)"; x.lineWidth = 1.4; x.beginPath(); x.moveTo(WL - 28, roU(WL - 28)); x.lineTo(RX, RY); x.lineTo(WR + 28, roU(WR + 28)); x.stroke();
    }

    function ventsNow(){
      var w = S.wind;
      if(S.type === "turbo") return VX.map(function(xv){ return {x:xv, r:50, p:.012 + .05 * w + .012 * heat, top:ro(xv) - 70}; });
      if(S.type === "ridge") return [{x:RX, r:82, p:.04 + .03 * w, top:RY - 80}];
      if(S.type === "electric") return VX.map(function(xv){ return {x:xv, r:50, p:.08, top:ro(xv) - 72}; });
      return [];
    }

    function step(){
      var vs = ventsNow(), p, j, cnt = 0, v, i;
      if(hot.length < 330 && Math.random() < .62){
        var m = machines[Math.random() < .5 ? 0 : 1];
        hot.push({x:m.x + 8 + Math.random() * (m.w - 16), y:GY - 54, vx:(Math.random() - .5) * .3, vy:-.25 - Math.random() * .35, off:Math.random() * 62, age:0, a:1, s:7 + Math.random() * 7, out:false, tx:0, top:0});
      }
      for(i = hot.length - 1; i >= 0; i--){
        p = hot[i];
        if(p.out){ p.x += (p.tx - p.x) * .1; p.y += p.vy; p.a -= .01; p.s += .05; if(p.y < p.top || p.a <= 0) hot.splice(i, 1); continue; }
        p.age++;
        p.vy -= .0045; if(p.vy < -.9) p.vy = -.9;
        p.vx += (Math.random() - .5) * .05; p.vx *= .985;
        p.x += p.vx; p.y += p.vy;
        if(p.x < WL + 10){ p.x = WL + 10; p.vx = Math.abs(p.vx); } else if(p.x > WR - 10){ p.x = WR - 10; p.vx = -Math.abs(p.vx); }
        var lim = ci(p.x) + 4 + p.off;
        if(p.y < lim){ p.y = lim; p.vy = 0; }
        if(p.y < lim + 8 && Math.abs(p.x - RX) > 8) p.vx += (p.x < RX ? 1 : -1) * .011;   // hot air creeps up the slope toward the ridge
        if(p.y < lim + 46) cnt++;
        if(p.y < lim + 30){
          for(j = 0; j < vs.length; j++){
            v = vs[j];
            if(Math.abs(p.x - v.x) < v.r && Math.random() < v.p){ p.out = true; p.tx = v.x + (Math.random() - .5) * 8; p.vy = -1.15; p.top = v.top; break; }
          }
        }
        if(p.age > 1000){ p.a -= .02; if(p.a <= 0) hot.splice(i, 1); }
      }
      // fresh air through the wall louvers
      if(S.louvers){
        var rate = .05 + .1 * S.wind + (vs.length ? .12 : 0);
        for(var side = 0; side < 2; side++){
          if(Math.random() < rate && cool.length < 140){
            cool.push({x:side ? WR - 8 : WL + 8, y:GY - 90 + Math.random() * 48, vx:(side ? -1 : 1) * (.5 + .4 * S.wind + Math.random() * .3), vy:-.05, age:0});
          }
        }
      }
      for(i = cool.length - 1; i >= 0; i--){
        p = cool[i]; p.age++; p.x += p.vx; p.y += p.vy; p.vx *= .994; p.vy -= .0012;
        if(p.age > 420 || p.y < ci(p.x) + 12) cool.splice(i, 1);
      }
      heat += (clamp((cnt - 30) / 130, 0, 1) - heat) * .04;
      var tgt = S.type === "turbo" ? .02 + S.wind * .26 + heat * .04 : 0;
      spinV += (tgt - spinV) * .04; spin += spinV;
      if(S.type === "electric") fanPh += .55;
      var wv = .6 + S.wind * 5;
      streaks.forEach(function(s){ s.x += s.s * wv; if(s.x - s.l > VW + 10){ s.x = -120; s.y = 16 + Math.random() * 300; } });
    }

    function turbo(x){
      var yT = Math.min(ro(x - 24), ro(x + 24)) - 5;
      c.fillStyle = "#6b727a"; c.beginPath(); c.moveTo(x - 24, ro(x - 24) + 4); c.lineTo(x - 24, yT); c.lineTo(x + 24, yT); c.lineTo(x + 24, ro(x + 24) + 4); c.closePath(); c.fill();
      c.fillStyle = "#2b2f35"; c.fillRect(x - 14, yT - 12, 28, 12);
      var by = yT - 12, rx = 26, h = 28;
      var g = c.createLinearGradient(x - rx, 0, x + rx, 0); g.addColorStop(0, "#3b4047"); g.addColorStop(.35, "#c1c7ce"); g.addColorStop(.62, "#7d848c"); g.addColorStop(1, "#2d3136");
      c.fillStyle = g; c.beginPath(); c.ellipse(x, by, rx, h, 0, Math.PI, 0); c.closePath(); c.fill();
      var N = 10;
      for(var n = 0; n < N; n++){
        var th = spin + n * Math.PI * 2 / N, s = Math.sin(th), cs = Math.cos(th);
        if(cs < 0) continue;
        var sx = x + s * rx, hh = h * cs;
        c.strokeStyle = "rgba(15,17,20," + (.3 + .5 * (1 - cs)) + ")"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(sx, by); c.lineTo(sx, by - hh); c.stroke();
        c.strokeStyle = "rgba(255,255,255," + .2 * cs + ")"; c.lineWidth = 1; c.beginPath(); c.moveTo(sx + 1.8, by); c.lineTo(sx + 1.8, by - hh * .96); c.stroke();
      }
      c.fillStyle = "#4a5057"; c.fillRect(x - rx - 2, by - 2, rx * 2 + 4, 4);
      c.fillStyle = "#c4cad1"; c.beginPath(); c.arc(x, by - h + 1, 2.6, 0, Math.PI * 2); c.fill();
    }
    function ridge(){
      var w = 46;
      c.fillStyle = "#2a2e33"; c.beginPath(); c.moveTo(RX - w, ro(RX - w) + 2); c.lineTo(RX - w + 8, RY - 12); c.lineTo(RX + w - 8, RY - 12); c.lineTo(RX + w, ro(RX + w) + 2); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,106,26," + (.25 + heat * .5) + ")";
      c.beginPath(); c.moveTo(RX - w, ro(RX - w) + 2); c.lineTo(RX - w + 8, RY - 12); c.lineTo(RX - w + 14, RY - 12); c.lineTo(RX - w + 6, ro(RX - w + 6) + 2); c.fill();
      c.beginPath(); c.moveTo(RX + w, ro(RX + w) + 2); c.lineTo(RX + w - 8, RY - 12); c.lineTo(RX + w - 14, RY - 12); c.lineTo(RX + w - 6, ro(RX + w - 6) + 2); c.fill();
      var g = c.createLinearGradient(0, RY - 30, 0, RY - 8); g.addColorStop(0, "#c9cfd5"); g.addColorStop(1, "#6a7179");
      c.fillStyle = g; c.beginPath(); c.moveTo(RX - w - 8, RY - 12); c.lineTo(RX - 22, RY - 30); c.lineTo(RX + 22, RY - 30); c.lineTo(RX + w + 8, RY - 12); c.lineTo(RX + w - 2, RY - 8); c.lineTo(RX + 20, RY - 24); c.lineTo(RX - 20, RY - 24); c.lineTo(RX - w + 2, RY - 8); c.closePath(); c.fill();
    }
    function fan(x){
      var yT = Math.min(ro(x - 24), ro(x + 24)) - 5;
      c.fillStyle = "#6b727a"; c.beginPath(); c.moveTo(x - 24, ro(x - 24) + 4); c.lineTo(x - 24, yT); c.lineTo(x + 24, yT); c.lineTo(x + 24, ro(x + 24) + 4); c.closePath(); c.fill();
      var g = c.createLinearGradient(x - 22, 0, x + 22, 0); g.addColorStop(0, "#2a2e33"); g.addColorStop(.4, "#5a6168"); g.addColorStop(1, "#23262a");
      c.fillStyle = g; c.fillRect(x - 22, yT - 26, 44, 26);
      c.strokeStyle = "#8b939c"; c.lineWidth = 1.2; c.strokeRect(x - 21.5, yT - 25.5, 43, 25);
      var cy = yT - 26;
      c.fillStyle = "rgba(196,202,209,.18)"; c.beginPath(); c.ellipse(x, cy, 20, 5, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#c4cad1"; c.lineWidth = 3; c.lineCap = "round";
      for(var b = 0; b < 3; b++){ var a = fanPh + b * Math.PI * 2 / 3; c.beginPath(); c.moveTo(x, cy); c.lineTo(x + Math.cos(a) * 19, cy + Math.sin(a) * 4.6); c.stroke(); }
      c.fillStyle = "#15171a"; c.beginPath(); c.arc(x, cy, 3.4, 0, Math.PI * 2); c.fill();
    }

    function render(){
      var i;
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
      c.drawImage(back, 0, 0);
      c.setTransform(k, 0, 0, k, 0, 0);
      var vis = Math.round(streaks.length * S.wind);
      c.strokeStyle = "rgba(196,202,209," + (.05 + .12 * S.wind) + ")"; c.lineWidth = 1.2; c.lineCap = "round";
      for(i = 0; i < vis; i++){ var s = streaks[i]; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.l, s.y); c.stroke(); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(shed, 0, 0); c.setTransform(k, 0, 0, k, 0, 0);
      // heat glow inside the shed
      c.save(); c.beginPath(); c.moveTo(WL, GY); c.lineTo(WL, EAVE + 9); c.lineTo(RX, RY + 9); c.lineTo(WR, EAVE + 9); c.lineTo(WR, GY); c.closePath(); c.clip();
      var hg = c.createLinearGradient(0, RY, 0, GY); hg.addColorStop(0, "rgba(255,90,20," + heat * .34 + ")"); hg.addColorStop(.6, "rgba(255,90,20," + heat * .06 + ")"); hg.addColorStop(1, "rgba(255,90,20,0)");
      c.fillStyle = hg; c.fillRect(WL, RY, WR - WL, GY - RY);
      c.globalCompositeOperation = "lighter";
      var p, sz;
      for(i = 0; i < cool.length; i++){ p = cool[i]; var ca = Math.min(1, p.age / 20, (420 - p.age) / 60); c.globalAlpha = .26 * ca; sz = 9; c.drawImage(sprCool, p.x - sz, p.y - sz, sz * 2, sz * 2); }
      c.restore();
      c.save();
      // vents
      if(S.type === "turbo"){ turbo(VX[0]); turbo(VX[1]); } else if(S.type === "ridge") ridge(); else if(S.type === "electric"){ fan(VX[0]); fan(VX[1]); }
      c.globalCompositeOperation = "lighter";
      for(i = 0; i < hot.length; i++){
        p = hot[i]; c.globalAlpha = (p.out ? .55 : .34) * p.a; sz = p.s;
        c.drawImage(p.out ? sprOut : sprHot, p.x - sz, p.y - sz, sz * 2, sz * 2);
      }
      c.restore();
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
      // wall louvers
      if(S.louvers){
        c.strokeStyle = "#c4cad1"; c.lineWidth = 3; c.lineCap = "round";
        for(var l = 0; l < 5; l++){ var ly = 296 + l * 11; c.beginPath(); c.moveTo(WL - 13, ly + 6); c.lineTo(WL + 1, ly); c.stroke(); c.beginPath(); c.moveTo(WR - 1, ly); c.lineTo(WR + 13, ly + 6); c.stroke(); }
      }
    }

    function updateUI(now){
      if(now - lastUI < 160) return; lastUI = now;
      var pct = Math.round(heat * 100), label = heat < .25 ? "Low" : heat < .6 ? "Medium" : "High";
      $("#heatBar").style.width = pct + "%";
      if(label !== lastLabel){ lastLabel = label; var el = $("#heatLabel"); el.textContent = label; el.style.color = heat < .25 ? "#c4cad1" : heat < .6 ? "#ffb020" : "#ff6a1a"; }
    }

    function frame(now){
      raf = 0; if(!vis) return;
      var n = clamp(Math.round((now - (last || now)) / 16.667), 1, 3); last = now;
      for(var s = 0; s < n; s++) step();
      render(); updateUI(now);
      raf = requestAnimationFrame(frame);
    }
    function still(){            /* reduced motion: simulate ahead, draw a single frame */
      hot.length = 0; cool.length = 0; heat = 0;
      for(var s = 0; s < 650; s++) step();
      if(size()){ render(); updateUI(1e9); }
    }

    // controls
    var windIn = $("#wind"), windOut = $("#windOut");
    function windLabel(v){ return v < 15 ? "Calm" : v < 45 ? "Light breeze" : v < 75 ? "Breezy" : "Strong wind"; }
    function syncWind(){ var v = +windIn.value; S.wind = v / 100; windOut.textContent = windLabel(v); windIn.style.setProperty("--fill", v + "%"); }
    $$('input[name="vtype"]').forEach(function(r){ r.addEventListener("change", function(){ if(r.checked){ S.type = r.value; if(reduceMotion) still(); } }); });
    windIn.addEventListener("input", function(){ syncWind(); if(reduceMotion) still(); });
    $("#louv").addEventListener("change", function(e){ S.louvers = e.target.checked; if(reduceMotion) still(); });
    syncWind();

    if(!size()) { window.addEventListener("load", size); }
    for(i = 0; i < 520; i++) step();    // start with a shed that has already warmed up
    if(reduceMotion){ still(); window.addEventListener("resize", still); return; }
    if(size()) render();
    if("ResizeObserver" in window) new ResizeObserver(function(){ if(size() && !raf) render(); }).observe(cv);
    if("IntersectionObserver" in window){
      new IntersectionObserver(function(en){
        vis = en[0].isIntersecting;
        if(vis && !raf){ size(); last = 0; raf = requestAnimationFrame(frame); }
      }, {threshold:.05}).observe(cv);
    }
  });
})();
