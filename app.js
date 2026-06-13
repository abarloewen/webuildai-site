/* ============================================================
   WeBuildAI.co — shared interactions + i18n engine (EN/MS/DE)
   ------------------------------------------------------------
   i18n pattern:
   - Translatable elements carry data-i18n="unique.key".
   - English lives in the markup (it is the default language).
   - Each page defines window.I18N = { ms:{key:html}, de:{key:html} }.
   - The engine caches original English HTML on first run, then
     swaps innerHTML on language change. Choice persists in
     localStorage ("wb-lang") across pages.
   - Attribute translation: data-i18n-attr="placeholder" uses the
     same key dictionaries under I18N[lang]["@attr:"+key].
   ============================================================ */
(function(){
  'use strict';

  /* ---------- i18n ---------- */
  var LANGS=['en','ms','de'];
  var enCache=null;

  function cacheEnglish(){
    if(enCache) return;
    enCache={};
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var k=el.getAttribute('data-i18n');
      var attr=el.getAttribute('data-i18n-attr');
      enCache[k]= attr ? el.getAttribute(attr) : el.innerHTML;
    });
  }

  function applyLang(lang){
    if(LANGS.indexOf(lang)<0) lang='en';
    cacheEnglish();
    var dict=(window.I18N&&window.I18N[lang])||{};
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var k=el.getAttribute('data-i18n');
      var attr=el.getAttribute('data-i18n-attr');
      var val= lang==='en' ? enCache[k] : (dict[k]!==undefined?dict[k]:enCache[k]);
      if(val===undefined) return;
      if(attr) el.setAttribute(attr,val); else el.innerHTML=val;
    });
    document.documentElement.setAttribute('lang', lang==='ms'?'ms':(lang==='de'?'de':'en'));
    try{localStorage.setItem('wb-lang',lang);}catch(e){}
    document.querySelectorAll('.lang-switch button').forEach(function(b){
      b.classList.toggle('active', b.getAttribute('data-lang')===lang);
    });
    /* re-measure any open accordions after text swap */
    document.querySelectorAll('.acc-item.open .acc-a').forEach(function(a){
      a.style.maxHeight=a.scrollHeight+'px';
    });
  }

  window.WB_setLang=applyLang;

  /* ---------- Mobile menu ---------- */
  var burger=document.querySelector('.hamburger');
  var menu=document.querySelector('.mobile-menu');
  if(burger&&menu){
    burger.addEventListener('click',function(){
      menu.classList.toggle('open');burger.classList.toggle('open');
    });
    menu.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){menu.classList.remove('open');burger.classList.remove('open');});
    });
  }

  /* ---------- Accordions ---------- */
  document.querySelectorAll('.acc-q').forEach(function(q){
    q.addEventListener('click',function(){
      var item=q.closest('.acc-item');var a=item.querySelector('.acc-a');
      var open=item.classList.toggle('open');
      a.style.maxHeight=open?(a.scrollHeight+'px'):'0px';
    });
  });

  /* ---------- Reveal on scroll ---------- */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vis');io.unobserve(e.target);}});
    },{threshold:0.12});
    document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});
  }else{
    document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('vis');});
  }

  /* ---------- Stat count-up ---------- */
  function animate(el){
    var raw=el.getAttribute('data-num');var num=parseFloat(raw);
    if(isNaN(num)){el.textContent=raw;return;}
    var suffix=raw.replace(/^[0-9.,]+/,'');var prefix=raw.match(/^[^0-9]*/)[0];
    var dur=1300,start=performance.now();
    function tick(t){
      var p=Math.min((t-start)/dur,1);var val=num*(1-Math.pow(1-p,3));
      el.textContent=prefix+(num%1===0?Math.round(val):val.toFixed(1))+suffix;
      if(p<1)requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if('IntersectionObserver' in window){
    var sio=new IntersectionObserver(function(entries){
      entries.forEach(function(e){if(e.isIntersecting){animate(e.target);sio.unobserve(e.target);}});
    },{threshold:0.5});
    document.querySelectorAll('[data-num]').forEach(function(el){sio.observe(el);});
  }

  /* ============================================================
     Booking modal — interactive calendar, all .js-book CTAs
     Sends the request via prefilled email to hello@webuildai.co.
     To swap in Calendly/Cal.com later: replace openBooking() body
     with an embed of your scheduler link.
     ============================================================ */
  var BK_STR={
    en:{title:"Book your free discovery call",sub:"45 minutes, no pressure. Pick a slot and tell us where it hurts.",tzKL:"Kuala Lumpur",tzSY:"Sydney",pickDay:"1 · Pick a day",pickTime:"2 · Pick a time",you:"3 · Your details",name:"Your name",email:"Work email",note:"What's the messiest process you'd hand to AI? (optional)",send:"Request this slot →",sendNote:"We confirm every booking personally by email within one business day.",okT:"Request sent!",okP:"Your email app just opened with the request — hit send and we'll confirm your slot within one business day.",okAlt:"Mail app didn't open? Write to",missing:"Please pick a day, a time, and fill in your name and email."},
    ms:{title:"Tempah panggilan penemuan percuma anda",sub:"45 minit, tanpa tekanan. Pilih slot dan beritahu kami masalah anda.",tzKL:"Kuala Lumpur",tzSY:"Sydney",pickDay:"1 · Pilih hari",pickTime:"2 · Pilih masa",you:"3 · Maklumat anda",name:"Nama anda",email:"E-mel kerja",note:"Apakah proses paling bercelaru yang anda mahu serahkan kepada AI? (pilihan)",send:"Mohon slot ini →",sendNote:"Kami mengesahkan setiap tempahan secara peribadi melalui e-mel dalam satu hari bekerja.",okT:"Permohonan dihantar!",okP:"Aplikasi e-mel anda baru dibuka dengan permohonan itu — tekan hantar dan kami akan sahkan slot anda dalam satu hari bekerja.",okAlt:"Aplikasi mel tidak terbuka? Tulis ke",missing:"Sila pilih hari, masa, dan isikan nama serta e-mel anda."},
    de:{title:"Buchen Sie Ihr kostenloses Erstgespräch",sub:"45 Minuten, ohne Druck. Wählen Sie einen Termin und sagen Sie uns, wo es klemmt.",tzKL:"Kuala Lumpur",tzSY:"Sydney",pickDay:"1 · Tag wählen",pickTime:"2 · Uhrzeit wählen",you:"3 · Ihre Daten",name:"Ihr Name",email:"Geschäftliche E-Mail",note:"Welchen chaotischen Prozess würden Sie der KI übergeben? (optional)",send:"Diesen Termin anfragen →",sendNote:"Wir bestätigen jede Buchung persönlich per E-Mail innerhalb eines Werktags.",okT:"Anfrage gesendet!",okP:"Ihre E-Mail-App hat sich mit der Anfrage geöffnet — auf Senden klicken, wir bestätigen Ihren Termin innerhalb eines Werktags.",okAlt:"E-Mail-App nicht geöffnet? Schreiben Sie an",missing:"Bitte Tag, Uhrzeit, Name und E-Mail angeben."}
  };
  var SLOTS=["09:00","10:00","11:30","14:00","15:30","16:30"];
  var bkState={day:null,slot:null,tz:"Kuala Lumpur (GMT+8)"};
  var overlay=null;

  function curLang(){try{return localStorage.getItem('wb-lang')||'en';}catch(e){return 'en';}}

  function buildBooking(){
    var L=BK_STR[curLang()]||BK_STR.en;
    overlay=document.createElement('div');
    overlay.className='wb-overlay';
    var days='',d=new Date(),added=0;
    while(added<14){
      d.setDate(d.getDate()+1);
      var off=(d.getDay()===0);
      var dw=d.toLocaleDateString(curLang()==='de'?'de-DE':(curLang()==='ms'?'ms-MY':'en-AU'),{weekday:'short'});
      days+='<button type="button" class="bk-day'+(off?' off':'')+'" data-date="'+d.toDateString()+'"><span class="dw">'+dw+'</span><span class="dn">'+d.getDate()+'</span></button>';
      added++;
    }
    var slots=SLOTS.map(function(s){return '<button type="button" class="bk-slot" data-slot="'+s+'">'+s+'</button>';}).join('');
    overlay.innerHTML=
      '<div class="wb-modal" role="dialog" aria-modal="true">'+
      '<button class="wb-close" aria-label="Close">✕</button>'+
      '<h3>'+L.title+'</h3><p class="sub">'+L.sub+'</p>'+
      '<div class="bk-body">'+
      '<div class="bk-tz"><button type="button" class="active" data-tz="Kuala Lumpur (GMT+8)">🇲🇾 '+L.tzKL+'</button><button type="button" data-tz="Sydney (GMT+10)">🇦🇺 '+L.tzSY+'</button></div>'+
      '<p style="font-size:.8rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted-2);margin:0 0 8px">'+L.pickDay+'</p>'+
      '<div class="bk-days">'+days+'</div>'+
      '<p style="font-size:.8rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted-2);margin:0 0 8px">'+L.pickTime+'</p>'+
      '<div class="bk-slots">'+slots+'</div>'+
      '<p style="font-size:.8rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted-2);margin:0 0 8px">'+L.you+'</p>'+
      '<div class="field"><input type="text" class="bk-name" placeholder="'+L.name+'"></div>'+
      '<div class="field"><input type="email" class="bk-email" placeholder="'+L.email+'"></div>'+
      '<div class="field"><textarea class="bk-note" style="min-height:64px" placeholder="'+L.note+'"></textarea></div>'+
      '<button class="btn btn-primary btn-lg bk-send" style="width:100%">'+L.send+'</button>'+
      '<p style="font-size:.78rem;color:var(--muted-2);margin:10px 0 0;text-align:center">'+L.sendNote+'</p>'+
      '<p class="bk-err" style="display:none;color:#ff7a7a;font-size:.85rem;margin:10px 0 0;text-align:center">'+L.missing+'</p>'+
      '</div>'+
      '<div class="bk-ok" style="display:none"><div class="big">🎉</div><h3>'+L.okT+'</h3><p class="sub">'+L.okP+'</p><p style="font-size:.9rem">'+L.okAlt+' <a href="mailto:hello@webuildai.co" style="color:var(--accent)">hello@webuildai.co</a></p></div>'+
      '</div>';
    document.body.appendChild(overlay);

    overlay.addEventListener('click',function(e){if(e.target===overlay)closeBooking();});
    overlay.querySelector('.wb-close').addEventListener('click',closeBooking);
    overlay.querySelectorAll('.bk-tz button').forEach(function(b){
      b.addEventListener('click',function(){
        overlay.querySelectorAll('.bk-tz button').forEach(function(x){x.classList.remove('active');});
        b.classList.add('active');bkState.tz=b.getAttribute('data-tz');
      });
    });
    overlay.querySelectorAll('.bk-day').forEach(function(b){
      b.addEventListener('click',function(){
        overlay.querySelectorAll('.bk-day').forEach(function(x){x.classList.remove('sel');});
        b.classList.add('sel');bkState.day=b.getAttribute('data-date');
      });
    });
    overlay.querySelectorAll('.bk-slot').forEach(function(b){
      b.addEventListener('click',function(){
        overlay.querySelectorAll('.bk-slot').forEach(function(x){x.classList.remove('sel');});
        b.classList.add('sel');bkState.slot=b.getAttribute('data-slot');
      });
    });
    overlay.querySelector('.bk-send').addEventListener('click',function(){
      var name=overlay.querySelector('.bk-name').value.trim();
      var email=overlay.querySelector('.bk-email').value.trim();
      var note=overlay.querySelector('.bk-note').value.trim();
      if(!bkState.day||!bkState.slot||!name||!email){
        overlay.querySelector('.bk-err').style.display='block';return;
      }
      var subject='Discovery call request — '+bkState.day+' '+bkState.slot+' ('+bkState.tz+')';
      var body='Name: '+name+'\nEmail: '+email+'\nRequested slot: '+bkState.day+' at '+bkState.slot+' '+bkState.tz+'\n\nProcess to discuss:\n'+(note||'-')+'\n\n(Sent from webuildai.co booking widget)';
      window.location.href='mailto:hello@webuildai.co?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
      overlay.querySelector('.bk-body').style.display='none';
      overlay.querySelector('.bk-ok').style.display='block';
    });
  }
  function openBooking(){
    if(overlay){overlay.remove();overlay=null;}
    buildBooking();
    requestAnimationFrame(function(){requestAnimationFrame(function(){overlay.classList.add('open');});});
    document.body.style.overflow='hidden';
  }
  function closeBooking(){
    if(!overlay)return;
    overlay.classList.remove('open');
    document.body.style.overflow='';
    setTimeout(function(){if(overlay){overlay.remove();overlay=null;}},280);
  }
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeBooking();});
  window.WB_openBooking=openBooking;

  /* All booking CTAs open the modal */
  document.querySelectorAll('.js-book').forEach(function(a){
    a.addEventListener('click',function(ev){ev.preventDefault();openBooking();});
  });

  /* ---------- Tabs (generic) ---------- */
  document.querySelectorAll('.tabs').forEach(function(tabs){
    var btns=tabs.querySelectorAll('.tab');
    btns.forEach(function(b){
      b.addEventListener('click',function(){
        btns.forEach(function(x){x.classList.remove('active');});
        b.classList.add('active');
        var scope=tabs.parentElement;
        scope.querySelectorAll(':scope > .tab-pane, :scope > * > .tab-pane').forEach(function(p){p.classList.remove('active');});
        var pane=document.getElementById(b.getAttribute('data-tab'));
        if(pane)pane.classList.add('active');
      });
    });
  });

  /* ---------- Back to top (auto-injected) ---------- */
  (function(){
    var bt=document.createElement('button');
    bt.className='to-top';bt.setAttribute('aria-label','Back to top');bt.innerHTML='↑';
    bt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
    document.body.appendChild(bt);
    var ticking=false;
    window.addEventListener('scroll',function(){
      if(ticking)return;ticking=true;
      requestAnimationFrame(function(){
        bt.classList.toggle('show',window.scrollY>600);
        ticking=false;
      });
    },{passive:true});
  })();

  /* ---------- Sticky mobile CTA (auto-injected) ---------- */
  if(!document.querySelector('.sticky-cta')){
    var sc=document.createElement('div');
    sc.className='sticky-cta';
    var lbl={en:'Book a free call →',ms:'Tempah panggilan percuma →',de:'Kostenloses Gespräch buchen →'}[curLang()]||'Book a free call →';
    sc.innerHTML='<button class="btn btn-primary">'+lbl+'</button>';
    sc.querySelector('button').addEventListener('click',openBooking);
    document.body.appendChild(sc);
  }

  /* ---------- Language switcher init ---------- */
  document.querySelectorAll('.lang-switch button').forEach(function(b){
    b.addEventListener('click',function(){applyLang(b.getAttribute('data-lang'));});
  });
  var saved='en';
  try{saved=localStorage.getItem('wb-lang')||'en';}catch(e){}
  if(saved!=='en'||document.querySelector('.lang-switch button.active[data-lang]')===null){
    applyLang(saved);
  }
})();
