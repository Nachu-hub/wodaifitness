/* Akceptacja Regulaminu przed przejściem do kalendarza rezerwacji.
   Jeden plik na wszystkie podstrony. Wymaga dwóch zaznaczeń, zapamiętuje
   zgodę w tej przeglądarce (localStorage, bez cookies). */
(function(){
  "use strict";
  var KEY="wf_regulamin_2026-11"+(document.documentElement.getAttribute("data-oferta")==="diagnostyka"?"-diag":""), INSTR={oh15gMd5uZZ4uTGr5:"Jakub Nachyła",XdePtHMeZuQZpZiy5:"Kuba Strządała",LEUizwAQN2vpZLUg6:"Izabela Kusak"};
  var KUP="wf_regulamin_2026-12-kup"; /* płatność online: osobna zgoda na każdy rodzaj zakupu, obejmuje też późniejszą rezerwację */
  function kluczKup(k){ return KUP+(k==="d"?"-diag":k.charAt(0)==="l"?"-lekcja":""); } /* data-kup: "45"/"60" pakiet, "l45"/"l60" lekcja, "d" diagnostyka */
  var pending=null, pendingKup=null, modal=null;

  function ok(k){ k=k||KEY; try{ return !!localStorage.getItem(k) || !!sessionStorage.getItem(k); }catch(e){ return false; } }
  function remember(kup){ var v=new Date().toISOString(); (kup?[KEY,kluczKup(kup)]:[KEY]).forEach(function(k){ try{ localStorage.setItem(k,v); }catch(e){} try{ sessionStorage.setItem(k,v); }catch(e){} }); }
  function who(href){ for(var k in INSTR){ if(href.indexOf(k)>-1) return INSTR[k]; } return null; }

  function css(){
    if(document.getElementById("wf-gate-css")) return;
    var s=document.createElement("style"); s.id="wf-gate-css";
    s.textContent=
      ".wf-gate{position:fixed;inset:0;z-index:9999;background:rgba(8,22,46,.72);display:flex;align-items:center;justify-content:center;padding:16px}"+
      ".wf-gate[hidden]{display:none}"+
      ".wf-box{background:#fff;color:#0B1A33;max-width:560px;width:100%;max-height:92vh;overflow:auto;border-radius:16px;padding:24px 22px;box-shadow:0 20px 60px rgba(0,0,0,.35);font-family:\"Instrument Sans\",system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;font-size:1rem;line-height:1.5}"+
      ".wf-box h2,.wf-inline h2{font-family:\"Archivo\",\"Arial Narrow\",Arial,sans-serif;font-stretch:68%;font-weight:800;text-transform:uppercase;font-size:1.7rem;line-height:1;margin:0 0 6px}"+
      ".wf-box .wf-who,.wf-inline .wf-who{color:#56657C;margin:0 0 14px}"+
      ".wf-box ul,.wf-inline ul{margin:0 0 14px;padding-left:1.15em}.wf-box li,.wf-inline li{margin:3px 0}"+
      ".wf-box label,.wf-inline label{display:flex;gap:10px;align-items:flex-start;margin:10px 0;cursor:pointer;font-weight:400}.wf-box input,.wf-inline input{width:20px;height:20px;flex:none;margin-top:2px;accent-color:#1CB2F5}"+
      ".wf-box a,.wf-inline a{color:#1B56D6;text-underline-offset:3px}"+
      ".wf-act{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}"+
      ".wf-act button{font:inherit;font-weight:700;border:0;border-radius:999px;padding:12px 20px;cursor:pointer}"+
      ".wf-go{background:#08162E;color:#F2F5F9}.wf-go[disabled]{opacity:.45;cursor:not-allowed}.wf-no{background:#E1E6ED;color:#0B1A33}"+
      ".wf-inline{border:1px solid #E1E6ED;border-radius:14px;padding:18px;margin:8px 0 16px;color:#0B1A33;background:#fff}";
    document.head.appendChild(s);
  }

  /* Strona testów (<html data-oferta="diagnostyka">) ma własne zasady: diagnostyka i abonament, nie lekcje. */
  function diag(){ return document.documentElement.getAttribute("data-oferta")==="diagnostyka"; }

  /* U Kuby i Izy nie ma płatności online: gotówka albo przelew na konto Jakuba. */
  var U_KUBY_I_IZY='U Kuby i Izy płacisz gotówką na miejscu albo przelewem na konto <span style="white-space:nowrap">PL73 2910 0006 0000 0000 1057 0998</span> (Jakub Nachyła – Woda &amp; Fitness).';
  function platnosc(instr){
    if(instr==="Kuba Strządała"||instr==="Izabela Kusak") return U_KUBY_I_IZY+' Płacisz przed lekcją.';
    return 'Płatność przelewem albo gotówką na miejscu, przed lekcją. Lekcja albo pakiet z Jakubem także online: kartą albo BLIK-iem.'+(instr?'':' '+U_KUBY_I_IZY);
  }

  function form(instr){
    var d=diag();
    return '<h2>Zanim zarezerwujesz</h2>'+
      '<p class="wf-who">'+(instr?'Stroną umowy będzie '+instr+'. ':'')+'Rezerwacja w kalendarzu oznacza zawarcie umowy na '+(d?'diagnostykę':'lekcję')+'.</p>'+
      (d?
      '<ul>'+
      '<li>Diagnostyka 280 zł za 2 spotkania: wszystkie próby z Twojego testu i plan przygotowań. Płatna jednorazowo. Potem abonament od 430 zł miesięcznie, od 2 spotkań.</li>'+
      '<li>Odwołanie co najmniej 24 h przed spotkaniem: spotkanie nie przepada. Później albo nieobecność: spotkanie jest wykorzystane. Odwołuje trener: umawiamy inny termin.</li>'+
      '<li>Płatność online (karta, BLIK), przelewem albo gotówką na miejscu. Jeśli w Twoim teście jest pływanie, bilet na basen kupujesz osobno.</li>'+
      '<li>Przy zakupie na odległość masz 14 dni na odstąpienie od umowy (nie dotyczy spotkań z ustalonym terminem).</li>'+
      '</ul>':
      '<ul>'+
      '<li>Lekcja 45 min 120 zł, 60 min 140 zł. Pakiet 5 lekcji: 550 zł (45 min) lub 650 zł (60 min), ważny 10 tygodni, potem voucher na 90 dni.</li>'+
      '<li>Odwołanie do 24 h przed lekcją jest bezpłatne. Później lekcja jest płatna. Nagła choroba lub wypadek zgłoszone przed lekcją: bez opłaty.</li>'+
      '<li>'+platnosc(instr)+' Bilet na basen kupujesz osobno.</li>'+
      '<li>Z pakietu możesz zrezygnować w każdej chwili ze zwrotem za niewykorzystane lekcje. Przy zakupie na odległość masz też 14 dni na odstąpienie od umowy (nie dotyczy lekcji z ustalonym terminem).</li>'+
      '</ul>')+
      '<label><input type="checkbox" class="wf-c1"><span>Przeczytałem/-am <a href="regulamin.html" target="_blank" rel="noopener">Regulamin</a> i <a href="polityka-prywatnosci.html" target="_blank" rel="noopener">Politykę prywatności</a> i akceptuję Regulamin.</span></label>'+
      '<label><input type="checkbox" class="wf-c2"><span>'+(d?'Chcę zacząć przed upływem 14 dni od rezerwacji. Wiem, że po odbytym spotkaniu tracę prawo odstąpienia w jego zakresie.':'Chcę zacząć zajęcia przed upływem 14 dni od rezerwacji. Wiem, że po odbytej lekcji tracę prawo odstąpienia w jej zakresie, a przy odstąpieniu od pakietu w trakcie płacę za odbyte lekcje proporcjonalnie.')+'</span></label>'+
      '<div class="wf-act"><button type="button" class="wf-go" disabled>Przejdź do kalendarza</button><button type="button" class="wf-no">Wróć</button></div>';
  }

  /* Okno przed płatnością za jedną lekcję albo diagnostykę. */
  function oknoKup(tytul,kto,punkty,zgoda){
    return '<h2>'+tytul+'</h2><p class="wf-who">'+kto+'</p><ul><li>'+punkty.join('</li><li>')+'</li></ul>'+
      '<label><input type="checkbox" class="wf-c1"><span>Przeczytałem/-am <a href="regulamin.html" target="_blank" rel="noopener">Regulamin</a> i <a href="polityka-prywatnosci.html" target="_blank" rel="noopener">Politykę prywatności</a> i akceptuję Regulamin.</span></label>'+
      '<label><input type="checkbox" class="wf-c2"><span>'+zgoda+'</span></label>'+
      '<div class="wf-act"><button type="button" class="wf-go" disabled>Przejdź do płatności</button><button type="button" class="wf-no">Wróć</button></div>';
  }

  /* Płatność online (linki z data-kup): wszystko prowadzi Jakub. */
  function formKup(m){
    if(m==="l45"||m==="l60") return oknoKup('Zanim zapłacisz za lekcję','Umowę zawierasz z Jakubem Nachyłą. To Jakub prowadzi tę lekcję.',[
      (m==="l60"?'Lekcja 60 min: 140 zł.':'Lekcja 45 min: 120 zł.')+' Termin wybierasz w kalendarzu: przed zapłatą albo zaraz po niej.',
      'Odwołanie do 24 h przed lekcją jest bezpłatne: pieniądze wracają tym samym sposobem albo przechodzą na kolejny termin. Później lekcja jest płatna. Nagła choroba lub wypadek zgłoszone przed lekcją: przekładamy ją bez opłaty.',
      'Masz też 14 dni na odstąpienie od umowy (nie dotyczy lekcji z ustalonym terminem).',
      'Bilet na basen kupujesz osobno.'],
      'Chcę zacząć zajęcia przed upływem 14 dni od zakupu. Wiem, że po odbytej lekcji tracę prawo odstąpienia.');
    if(m==="d") return oknoKup('Zanim zapłacisz za diagnostykę','Umowę zawierasz z Jakubem Nachyłą. To Jakub prowadzi diagnostykę.',[
      'Diagnostyka 280 zł za 2 spotkania: wszystkie próby z Twojego testu i plan przygotowań. Płatna jednorazowo. Potem abonament od 430 zł miesięcznie, od 2 spotkań.',
      'Termin wybierasz w kalendarzu: przed zapłatą albo zaraz po niej.',
      'Odwołanie co najmniej 24 h przed spotkaniem: spotkanie nie przepada. Później albo nieobecność: spotkanie jest wykorzystane. Odwołuje trener: umawiamy inny termin.',
      'Masz 14 dni na odstąpienie od umowy (nie dotyczy spotkań z ustalonym terminem).',
      'Jeśli w Twoim teście jest pływanie, bilet na basen kupujesz osobno.'],
      'Chcę zacząć przed upływem 14 dni od zakupu. Wiem, że po odbytym spotkaniu tracę prawo odstąpienia w jego zakresie.');
    return '<h2>Zanim kupisz pakiet</h2>'+
      '<p class="wf-who">Umowę zawierasz z Jakubem Nachyłą. To Jakub prowadzi lekcje z tego pakietu.</p>'+
      '<ul>'+
      '<li>'+(m==="60"?'5 lekcji po 60 min: 650 zł.':'5 lekcji po 45 min: 550 zł.')+' Pakiet jest ważny 10 tygodni od pierwszej lekcji, potem voucher na 90 dni.</li>'+
      '<li>Po zapłacie rezerwujesz pierwszą lekcję w kalendarzu. Kolejne terminy ustalacie na zajęciach.</li>'+
      '<li>Odwołanie do 24 h przed lekcją jest bezpłatne. Później lekcja z pakietu jest wykorzystana. Nagła choroba lub wypadek zgłoszone przed lekcją: lekcja nie przepada.</li>'+
      '<li>Możesz zrezygnować w każdej chwili. Pieniądze za niewykorzystane lekcje wracają tym samym sposobem, którym płacisz. Masz też 14 dni na odstąpienie od umowy.</li>'+
      '<li>Bilet na basen kupujesz osobno.</li>'+
      '</ul>'+
      '<label><input type="checkbox" class="wf-c1"><span>Przeczytałem/-am <a href="regulamin.html" target="_blank" rel="noopener">Regulamin</a> i <a href="polityka-prywatnosci.html" target="_blank" rel="noopener">Politykę prywatności</a> i akceptuję Regulamin.</span></label>'+
      '<label><input type="checkbox" class="wf-c2"><span>Chcę zacząć zajęcia przed upływem 14 dni od zakupu. Wiem, że po wykorzystaniu całego pakietu tracę prawo odstąpienia, a przy odstąpieniu w trakcie płacę za odbyte lekcje proporcjonalnie.</span></label>'+
      '<div class="wf-act"><button type="button" class="wf-go" disabled>Przejdź do płatności</button><button type="button" class="wf-no">Wróć</button></div>';
  }

  function wire(root,onGo,onNo,kup){
    var c1=root.querySelector(".wf-c1"), c2=root.querySelector(".wf-c2"), go=root.querySelector(".wf-go"), no=root.querySelector(".wf-no");
    function upd(){ go.disabled=!(c1.checked&&c2.checked); }
    c1.addEventListener("change",upd); c2.addEventListener("change",upd);
    go.addEventListener("click",function(){ remember(kup); onGo(); });
    if(no) no.addEventListener("click",onNo);
    setTimeout(function(){ c1.focus(); },30);
  }

  function open(href,kup){
    css(); pending=href; pendingKup=kup||null;
    if(!modal){
      modal=document.createElement("div"); modal.className="wf-gate"; modal.setAttribute("role","dialog"); modal.setAttribute("aria-modal","true"); modal.setAttribute("aria-label","Akceptacja Regulaminu");
      document.body.appendChild(modal);
      modal.addEventListener("click",function(e){ if(e.target===modal) close(); });
      document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!modal.hidden) close(); });
    }
    modal.innerHTML='<div class="wf-box">'+(kup?formKup(kup):form(who(href)))+'</div>';
    modal.hidden=false; document.body.style.overflow="hidden";
    wire(modal,function(){ var h=pending, p=pendingKup; close(); if(p) location.href=h; else window.open(h,"_blank","noopener"); },close,kup);
  }
  function close(){ if(modal){ modal.hidden=true; } document.body.style.overflow=""; pending=null; }

  /* Wersja osadzona (np. zamiast iframe'u z kalendarzem na komputerze). */
  function inline(container,instr,onGo){
    css(); container.innerHTML='<div class="wf-inline">'+form(instr)+'</div>';
    var no=container.querySelector(".wf-no"); if(no) no.remove(); container.querySelector(".wf-go").textContent="Pokaż wolne terminy";
    wire(container,onGo,null);
  }

  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("a[data-kup]");
    if(b){ var k=b.getAttribute("data-kup"); if(!ok(kluczKup(k))){ e.preventDefault(); e.stopPropagation(); open(b.href,k); } return; }
    var a=e.target.closest&&e.target.closest('a[href*="calendar.app.google"]');
    if(!a||ok()) return;
    e.preventDefault(); e.stopPropagation(); open(a.href);
  },true);

  window.WF_GATE={ok:function(){ return ok(); },open:open,inline:inline,who:who};
})();
