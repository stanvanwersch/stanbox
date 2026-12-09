/* Gimmick 'de stanbox loopt vast' (#vastloper), net als de andere onderbrekingen gekoppeld
   aan het scrollen. Komt de sectie in beeld, dan neemt dit script de plek van de echte
   stanbox over (via window.vastloperPlek in js/01-…):
   1. de stanbox zwiert in steeds grotere halen over het scherm en laat een spoor van
      kopieën achter (licht, met dunne randjes, zoals een vastgelopen venster);
   2. is het scherm bijna vol, dan trekt de staart zich terug naar de stanbox;
   3. daarna glijdt de stanbox terug naar zijn gewone zwerfplek.
   Alles hangt aan de scrollpositie, dus terugscrollen speelt het ook terug. */
(function(){
  var sec = document.getElementById('vastloper'), cv = sec && sec.querySelector('canvas');
  if(!cv || !cv.getContext || !window.stanboxMaat) return;
  var ctx = cv.getContext('2d');
  var C = { zwart:'#1A1A1A', perzik:'#F7C9A9', licht:'#FBE3D2', koraal:'#E5603F' };
  var VUL = .66, TERUG = .9, N = 1100, U = 14;   /* fases (deel van de sectie), aantal kopieën, lengte van de baan */
  function glad(a, b, x){ x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x*x*(3 - 2*x); }

  var W = 0, H = 0, dpr = 1, bw = 0, bh = 0, SPOOR = null, start = null;
  function rondRect(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x+r, y); c.lineTo(x+w-r, y); c.quadraticCurveTo(x+w, y, x+w, y+r); c.lineTo(x+w, y+h-r); c.quadraticCurveTo(x+w, y+h, x+w-r, y+h); c.lineTo(x+r, y+h); c.quadraticCurveTo(x, y+h, x, y+h-r); c.lineTo(x, y+r); c.quadraticCurveTo(x, y, x+r, y); c.closePath(); }
  function golf(c, w, h, basis, amp, fase){ c.beginPath(); c.moveTo(0, h); for(var i=0;i<=24;i++) c.lineTo(w*i/24, basis + Math.sin(i/24*Math.PI*2 + fase) * amp); c.lineTo(w, h); c.closePath(); }
  /* één kopie in het spoor: lichte bak met de twee golven, dunne rand en het zwarte label */
  function maakSpoor(){
    var m = window.stanboxMaat(); bw = m.w; bh = m.h;
    var c = document.createElement('canvas'); c.width = Math.round(bw*dpr); c.height = Math.round(bh*dpr);
    var g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.save(); rondRect(g, 0, 0, bw, bh, 12); g.clip();
    g.fillStyle = C.licht; g.fillRect(0, 0, bw, bh);
    g.fillStyle = C.perzik; golf(g, bw, bh, bh*.6, 4, 2.8); g.fill();
    g.fillStyle = C.koraal; golf(g, bw, bh, bh*.8, 3, 6); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(26,26,26,.5)'; g.lineWidth = 1; rondRect(g, .5, .5, bw-1, bh-1, 12); g.stroke();
    var tw = bw*.48, th = bh*.15, tx = (bw - tw)/2, ty = bh*.12;
    g.fillStyle = C.zwart; rondRect(g, tx, ty, tw, th, 7); g.fill();
    g.fillStyle = C.perzik; g.font = '600 ' + Math.round(bh*.075) + 'px Inter, system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('Open the stanbox', bw/2, ty + th*.68);
    SPOOR = c;
  }
  /* Op een telefoon schuift de adresbalk tijdens het scrollen weg en terug; de hoogte van het
     venster verandert dan steeds een beetje. Baan en spoor rekenen daarom met een vaste maat,
     die alleen verandert als de breedte verandert (telefoon gedraaid). Het tekenvlak volgt zijn
     eigen werkelijke maat (1 op 1 met het scherm), zodat het spoor niet uitgerekt wordt. */
  var vasteBreedte = 0;
  function maat(){
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if(window.innerWidth !== vasteBreedte){
      vasteBreedte = window.innerWidth;
      W = window.innerWidth; H = window.innerHeight;
      start = null; maakSpoor();
    }
    cv.width = Math.round((cv.clientWidth || W) * dpr); cv.height = Math.round((cv.clientHeight || H) * dpr);
  }

  function voortgang(){
    var r = sec.getBoundingClientRect(), bereik = sec.offsetHeight - H;
    return -r.top / Math.max(1, bereik);
  }
  /* de baan: grote halen over het hele scherm, vanaf de plek waar de stanbox binnenkwam */
  function baan(u){
    var a = .35 + .65 * Math.min(1, u / 5);
    var midX = (W - bw) / 2, midY = (H - bh) / 2 + 30;
    var x = midX + Math.sin(u * 1.3) * ((W - bw) / 2 - 12) * a;
    var y = midY + Math.sin(u * 2.2 + .5) * ((H - bh) / 2 - 42) * a;
    var e = glad(0, 1.2, u);
    return { x: start.x + (x - start.x) * e, y: start.y + (y - start.y) * e };
  }
  function punt(i){ return baan(U * i / (N - 1)); }

  /* aangeroepen door js/01-… bij elke zwerfstap: geeft de overgenomen plek, of niets */
  window.vastloperPlek = function(normaal){
    var p = voortgang();
    if(p <= 0 || p >= 1){ start = null; return null; }
    if(!start) start = { x: normaal.x, y: normaal.y };
    if(p < VUL) return punt(Math.floor((N - 1) * p / VUL));
    var eind = punt(N - 1);
    if(p < TERUG) return eind;
    var e = glad(TERUG, 1, p);
    return { x: eind.x + (normaal.x - eind.x) * e, y: eind.y + (normaal.y - eind.y) * e };
  };

  function teken(){
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    var p = voortgang();
    if(p <= 0 || p >= 1) return;
    if(!start){   /* nog geen beginplek bekend (bv. direct na laden midden in het stuk): neem de huidige plek */
      var bx = document.getElementById('sandbox');
      start = { x: parseFloat(bx.style.left) || (W - bw) / 2, y: parseFloat(bx.style.top) || (H - bh) / 2 };
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var tot = p < VUL ? Math.floor((N - 1) * p / VUL) : N - 1;
    var van = p < VUL ? 0 : Math.floor((N - 1) * glad(VUL, TERUG, p));   /* staart trekt in vanaf het oudste eind */
    for(var i = van; i < tot; i++){ var q = punt(i); ctx.drawImage(SPOOR, q.x, q.y, bw, bh); }
  }

  var raf = 0;
  function vraag(){ if(!raf) raf = requestAnimationFrame(function(){ raf = 0; teken(); }); }
  window.addEventListener('scroll', vraag, { passive:true });
  window.addEventListener('resize', function(){ maat(); vraag(); });   /* adresbalk: niets weggooien, alleen opnieuw tekenen */
  maat(); teken();
})();
