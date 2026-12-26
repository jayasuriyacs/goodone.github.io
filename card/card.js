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
