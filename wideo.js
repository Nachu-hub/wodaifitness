/* Filmy w nagłówku i z Kacprem: przycisk „Odtwórz”, gdy telefon nie włączy ich sam.
   iPhone w trybie oszczędzania baterii, „Ogranicz ruch”, oszczędzanie danych
   i część przeglądarek w aplikacjach blokują autostart. Wtedy zostawało samo zdjęcie.
   Teraz pojawia się przycisk i film rusza po dotknięciu. */
(function(){
  "use strict";
  var vids=document.querySelectorAll(".hero-video, .pupil-media video");
  if(!vids.length) return;

  var st=document.createElement("style");
  st.textContent=".wf-play{position:absolute;right:12px;bottom:12px;z-index:3;display:none;align-items:center;gap:8px;padding:10px 16px 10px 12px;border:0;border-radius:999px;background:rgba(8,22,46,.82);color:#fff;font-family:inherit;font-size:.9rem;font-weight:600;line-height:1.2;cursor:pointer;-webkit-tap-highlight-color:transparent}"+
    ".wf-play.show{display:inline-flex}.wf-play svg{width:18px;height:18px;flex:none}"+
    ".wf-play:focus-visible{outline:3px solid #1CB2F5;outline-offset:3px}"+
    ".pupil-media .wf-play{bottom:auto;top:12px}";
  document.head.appendChild(st);

  function src(v){
    return v.canPlayType('video/mp4; codecs="avc1.640028"')?v.getAttribute("data-mp4"):
      (v.canPlayType('video/webm; codecs="vp9"')?v.getAttribute("data-webm"):"");
  }
  function playing(v){ return v.classList.contains("on") && !v.paused; }

  vids.forEach(function(v){
    var box=v.parentNode; if(!box) return;
    var b=document.createElement("button");
    b.type="button"; b.className="wf-play"; b.setAttribute("aria-label","Odtwórz film");
    b.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11L13.5 8z" fill="currentColor"/></svg>Odtwórz';
    box.appendChild(b);

    var seen=false;
    v.addEventListener("playing",function(){ v.classList.add("on"); b.classList.remove("show"); });
    v.addEventListener("pause",function(){ if(seen) b.classList.add("show"); });

    b.addEventListener("click",function(e){
      e.preventDefault(); e.stopPropagation();
      if(!v.getAttribute("src")){ var s=src(v); if(!s) return; v.src=s; }
      v.muted=true; v.setAttribute("playsinline",""); v.loop=true;
      var q=v.play(); if(q&&q.catch) q.catch(function(){ b.classList.add("show"); });
    });

    /* film widać od 2,5 s i nadal stoi = autostart zablokowany */
    var t=null;
    function check(){ if(!playing(v)) b.classList.add("show"); }
    if("IntersectionObserver" in window){
      new IntersectionObserver(function(es){ es.forEach(function(e){
        seen=e.isIntersecting && e.intersectionRatio>=.5;
        clearTimeout(t); if(seen) t=setTimeout(check,2500);
      }); },{threshold:[0,.5,1]}).observe(box);
    } else { setTimeout(check,4000); seen=true; }
  });
})();
