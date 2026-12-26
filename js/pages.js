(function(){
  "use strict";
  /* Clickjacking guard: GitHub Pages cannot send X-Frame-Options, so hide the page if another site frames it. */
  try{ if(window.top !== window.self) document.documentElement.style.display = "none"; }catch(e){ document.documentElement.style.display = "none"; }
  document.body.classList.remove("no-js");
  var $ = function(s){ return document.querySelector(s); };
  var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var header = $("#header"), toTop = $("#toTop");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function onScroll(){ var y = window.scrollY || 0; if(header) header.classList.toggle("scrolled", y > 40); if(toTop) toTop.classList.toggle("show", y > 700); }
  window.addEventListener("scroll", onScroll, {passive:true}); onScroll();
  if(toTop) toTop.addEventListener("click", function(){ window.scrollTo({top:0, behavior: reduce ? "auto" : "smooth"}); });
  var burger = $("#hamburger"), links = $("#navLinks"), backdrop = $("#navBackdrop");
  if(burger && links && backdrop){
    var setMenu = function(open){
      burger.setAttribute("aria-expanded", open);
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      links.classList.toggle("open", open);
      backdrop.classList.toggle("show", open);
      document.body.style.overflow = open ? "hidden" : "";
    };
    burger.addEventListener("click", function(){ setMenu(burger.getAttribute("aria-expanded") !== "true"); });
    backdrop.addEventListener("click", function(){ setMenu(false); });
    $$("#navLinks a").forEach(function(a){ a.addEventListener("click", function(){ setMenu(false); }); });
    document.addEventListener("keydown", function(e){ if(e.key === "Escape") setMenu(false); });
  }
  var items = $$(".reveal");
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } }); }, {rootMargin:"0px 0px -8% 0px"});
    items.forEach(function(el){ io.observe(el); });
  } else items.forEach(function(el){ el.classList.add("in"); });
  var y = $("#year"); if(y) y.textContent = new Date().getFullYear();
})();
