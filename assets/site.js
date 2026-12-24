/* KoraLab : comportements communs à toutes les pages */
(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var APERCU=!!window.KL_APERCU;
  var euro=function(n){return n.toLocaleString('fr-FR')+'\u00a0€';};

  /* Menu mobile : se ferme après un clic */
  var burger=$('.burger');
  if(burger){$$('a',burger).forEach(function(a){a.addEventListener('click',function(){burger.open=false;});});
    document.addEventListener('click',function(e){if(burger.open&&!burger.contains(e.target))burger.open=false;});}

  /* Barre du bas : après l'ouverture de la page, cachée sur l'appel final */
  var barre=$('.barre'),fin=$('.fin');
  if(barre){var pay=$('#r-payer'),maj=function(){var f=fin?fin.getBoundingClientRect().top<innerHeight*.7:false,p=pay?pay.getBoundingClientRect():null;barre.classList.toggle('vu',(p?(p.bottom<0||(p.top>innerHeight&&innerWidth<=760)):scrollY>520)&&!f);};
    addEventListener('scroll',maj,{passive:true});maj();}

  /* Dates réelles : aujourd'hui + n jours */
  $$('[data-jours]').forEach(function(e){var d=new Date();d.setDate(d.getDate()+(+e.dataset.jours));e.textContent=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});});

  /* À sa place : page de liens ou vrai site */
  var place=$('.place');
  if(place){var T={avant:[["C'est pour moi ?","Six boutons, et aucun ne le dit."],["Combien ça coûte ?","Il faut t'écrire pour le savoir."],["Comment je réserve ?","Elle cherche. Puis elle ferme."]],
      apres:[["C'est pour moi ?","La première phrase lui répond."],["Combien ça coûte ?","Le tarif est affiché, sans question."],["Comment je réserve ?","Un bouton, toujours sous son pouce."]]};
    $$('.bascule button').forEach(function(b){b.addEventListener('click',function(){
      var ap=b.dataset.v==='apres';place.classList.toggle('apres',ap);
      $$('.bascule button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      $$('.pense li').forEach(function(li,i){$('span',li).textContent=T[b.dataset.v][i][1];});});});}

  /* Carrousels sur téléphone : départ centré et points */
  $$('.swipe').forEach(function(c){var z=document.createElement('div');z.className='points';c.after(z);
    var vis=function(){return [].filter.call(c.children,function(k){return !k.hidden;});},va=function(k,doux){c.scrollTo({left:k.offsetLeft-c.offsetLeft-(c.clientWidth-k.offsetWidth)/2,behavior:doux?'smooth':'auto'});};
    var suivi=function(){var m=c.scrollLeft+c.clientWidth/2,n=0,d=1e9;vis().forEach(function(k,i){var e=Math.abs(k.offsetLeft-c.offsetLeft+k.offsetWidth/2-m);if(e<d){d=e;n=i;}});$$('button',z).forEach(function(b,i){b.setAttribute('aria-current',i===n?'true':'false');});};
    c.points=function(){z.innerHTML='';vis().forEach(function(k,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Voir la carte '+(i+1));b.innerHTML='<i></i>';b.addEventListener('click',function(){va(k,true);});z.appendChild(b);});suivi();};
    c.points();c.addEventListener('scroll',suivi,{passive:true});
    var d=+c.dataset.depart||0;if(d&&c.scrollWidth>c.clientWidth+4){c.style.scrollSnapType='none';va(c.children[d]);requestAnimationFrame(function(){c.style.scrollSnapType='';});}});

  /* Catalogue d'outils : filtre */
  $$('[data-f]').forEach(function(b){b.addEventListener('click',function(){$$('[data-f]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});$$('.outil').forEach(function(o){o.hidden=!!b.dataset.f&&o.dataset.c!==b.dataset.f;});var s=$('.outils');s.scrollLeft=0;s.points();});});

  /* Blog : filtre par thème */
  $$('[data-b]').forEach(function(b){b.addEventListener('click',function(){$$('[data-b]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});$('#arts').classList.add('tous');var s=$('.plus-art');if(s)s.remove();$$('#arts .art').forEach(function(o){o.hidden=!!b.dataset.b&&o.dataset.c!==b.dataset.b;});});});

  /* Blog : la suite des articles sur téléphone */
  var pa=$('.plus-art');if(pa)pa.addEventListener('click',function(){$('#arts').classList.add('tous');pa.remove();});

  /* Calcul : combien de séances pour rembourser */
  $$('[data-calcul]').forEach(function(c){var r=$('input',c),f=function(){var n=Math.ceil(+c.dataset.calcul/+r.value);$('.val',c).textContent=euro(+r.value);$('output',c).textContent=n;$('.ph b',c).textContent=n>1?'séances':'séance';};r.addEventListener('input',f);c.recalcul=f;f();
    $$('[data-p]',c).forEach(function(b){b.addEventListener('click',function(){c.dataset.calcul=b.dataset.p;$$('[data-p]',c).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});f();});});});

  /* Envoi des formulaires (Web3Forms) */
  var CLE='fea83f91-3e74-41fd-a684-ecf889100110';
  function envoyer(data,sujet,ok,ko){
    if(APERCU){setTimeout(ok,500);return;}
    data.append('access_key',CLE);data.append('subject',sujet);data.append('from_name','Site KoraLab');
    fetch('https://api.web3forms.com/submit',{method:'POST',body:data}).then(function(r){return r.json();}).then(function(j){if(!j.success)throw 0;if(window.gtag)gtag('event','generate_lead');if(window.fbq)fbq('track','Lead');ok();}).catch(ko);
  }
  function telOk(v){return /^(\+33|0033|0)[1-9]\d{8}$/.test(v.replace(/[\s.\-]/g,''));}
  function mailOk(v){return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);}
  function coordOk(type,v){v=v.trim();if(!v)return 'Il manque ton contact.';if(type==='WhatsApp'&&!telOk(v))return 'Le numéro ne semble pas complet : 10 chiffres, par exemple 06 12 34 56 78.';if(type==='E-mail'&&!mailOk(v))return "L'adresse e-mail ne semble pas valide.";return '';}
  var CANAL={'WhatsApp':['Ton numéro WhatsApp','06 12 34 56 78','tel','tel'],'Instagram':['Ton compte Instagram','@toncompte','text','off'],'E-mail':['Ton adresse e-mail','toi@exemple.fr','email','email']};
  /* Choix du canal de réponse : change le champ de contact */
  $$('[data-canal]').forEach(function(z){var i=$('input',z.parentNode.querySelector('.champ-canal')),l=$('label',z.parentNode.querySelector('.champ-canal'));
    $$('button',z).forEach(function(b){b.addEventListener('click',function(){z.dataset.canal=b.dataset.v;$$('button',z).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});var c=CANAL[b.dataset.v];l.textContent=c[0];i.placeholder=c[1];i.type=c[2];i.autocomplete=c[3];});});});

  /* Questionnaire maquette gratuite */
  var mq=$('#mq');
  if(mq){var rep={},q=1,erreur=function(n,t){var p=$('.qs[data-q="'+n+'"] .err');p.hidden=!t;p.textContent=t||'';};
    var aller=function(n,focus){q=n;$$('.qs',mq).forEach(function(x){x.classList.toggle('on',+x.dataset.q===n);});$('.prog i').style.width=(n*25)+'%';$('#mq-etape').textContent='Question '+n+' sur 4';var i=$('.qs.on input');if(focus&&i)setTimeout(function(){i.focus({preventScroll:true});},60);};
    $$('[data-metier] button').forEach(function(b){b.addEventListener('click',function(){rep.metier=b.textContent;$$('[data-metier] button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});setTimeout(function(){aller(2,true);},180);});});
    $$('[data-retour]').forEach(function(b){b.addEventListener('click',function(){aller(q-1);});});
    $$('[data-suite]').forEach(function(b){b.addEventListener('click',function(){
      if(q===2&&!$('#mq-ville').value.trim()){erreur(2,'Indique ta ville.');return;}erreur(q,'');aller(q+1,true);});});
    mq.addEventListener('submit',function(e){e.preventDefault();
      if(q<4){var s=$('.qs.on [data-suite]');if(s)s.click();return;}
      var canal=$('[data-canal]',mq).dataset.canal,co=$('#mq-contact').value,pr=$('#mq-prenom').value.trim();
      var m=!pr?'Il manque ton prénom.':coordOk(canal,co);erreur(4,m);if(m)return;
      if($('.piege',mq).checked)return;
      var d=new FormData();d.append('metier',rep.metier||'');d.append('ville',$('#mq-ville').value.trim());d.append('instagram_ou_site',$('#mq-insta').value.trim());d.append('prenom',pr);d.append('repondre_par',canal);d.append('contact',co.trim());if(canal==='E-mail')d.append('email',co.trim());
      try{var u=new URLSearchParams(location.search),so=['utm_source','utm_campaign','utm_content'].map(function(k){return u.get(k)?k+'='+u.get(k):'';}).filter(Boolean).join(' ');d.append('source',so||(u.get('fbclid')?'facebook ou instagram':'direct'));}catch(x){}
      var b=$('#mq-envoi');b.disabled=true;b.textContent='Envoi…';
      envoyer(d,'Demande de maquette : '+(rep.metier||'?')+' à '+$('#mq-ville').value.trim(),function(){mq.hidden=true;$('#mq-ok').hidden=false;$('#mq-ok').scrollIntoView({block:'center'});},function(){erreur(4,"L'envoi n'a pas marché. Écris-moi directement sur WhatsApp au 07 80 93 51 28.");b.disabled=false;b.textContent='Recevoir ma maquette gratuite';});});}

  /* Petits formulaires : contact et outil sur mesure */
  $$('form[data-sujet]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();
    var p=$('.err',f),z=$('[data-canal]',f),co=$('[name=contact]',f),pr=$('[name=prenom]',f);
    var m=!pr.value.trim()?'Il manque ton prénom.':coordOk(z.dataset.canal,co.value);p.hidden=!m;p.textContent=m;if(m)return;
    if($('.piege',f).checked)return;
    var d=new FormData(f);d.append('repondre_par',z.dataset.canal);if(z.dataset.canal==='E-mail')d.append('email',co.value.trim());
    var b=$('[type=submit]',f),t=b.textContent;b.disabled=true;b.textContent='Envoi…';
    envoyer(d,f.dataset.sujet+' : '+pr.value.trim(),function(){f.hidden=true;var o=f.nextElementSibling;o.hidden=false;o.scrollIntoView({block:'center'});},function(){p.hidden=false;p.textContent="L'envoi n'a pas marché. Écris-moi sur WhatsApp au 07 80 93 51 28 ou à contact@kora-lab.fr.";b.disabled=false;b.textContent=t;});});});

  /* Tarifs : formule, maintenance et lien de paiement */
  var conf=$('#conf');
  if(conf){var F={vitrine:['Vitrine',190,'https://buy.stripe.com/7sY00k7JsbrlbZV5kV1oI00'],complet:['Complet',390,'https://buy.stripe.com/cNiaEY3tc0MHe838x71oI01'],max:['Max',590,'https://buy.stripe.com/9B600k6Fobrl4xt28J1oI02']};
    var per='mois',lire=function(n){return $('input[name='+n+']:checked',conf).value;};
    var recap=function(){var k=lire('formule'),m=lire('maintenance'),x=F[k],ac=Math.round(x[1]*.3);
      document.body.dataset.pack=k;$$('[data-pour]').forEach(function(e){e.hidden=e.dataset.pour.split(' ').indexOf(k)<0;});
      $('#i-nom').textContent=x[0];$('#r-solde').textContent=euro(x[1]-ac);$('#r-ac').textContent=euro(ac);
      $('#r-maint').textContent=m==='0'?'Aucune':(m==='10'?'Essentielle, ':'Confort, ')+(per==='an'?euro(+m*10)+'/an':euro(+m)+'/mois');
      var ref=k+'_'+(m==='0'?'sans-maintenance':(m==='10'?'essentielle':'confort')+'_'+per),url=x[2]+'?client_reference_id='+encodeURIComponent(ref);
      $('#r-payer').href=$('#b-payer').href=url;$('#r-payer').textContent='Commander le '+x[0];$('#b-nom').textContent=x[0]+', '+euro(x[1]);$('#b-ac').textContent=euro(ac)+" aujourd'hui";
      var cp=$('#calc-pack');cp.dataset.calcul=x[1];if(cp.recalcul)cp.recalcul();};
    conf.addEventListener('change',recap);
    $$('.periode button',conf).forEach(function(b){b.addEventListener('click',function(){per=b.dataset.v;$$('.periode button',conf).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});$$('[data-mois]',conf).forEach(function(i){i.textContent=i.dataset[per];});recap();});});
    var h=function(){var k=location.hash.slice(1),r=F[k]&&$('input[value='+k+']',conf);if(r)r.checked=true;recap();};addEventListener('hashchange',h);h();}

  /* Merci : rappelle la formule commandée */
  var mp=$('#merci-pack');
  if(mp){try{var k=new URLSearchParams(location.search).get('pack'),N={vitrine:'Vitrine',complet:'Complet',max:'Max'}[k];if(N)mp.textContent='Ton site '+N+' est lancé.';}catch(e){}}

  /* Cookies : Google Analytics seulement après accord, choix gardé 6 mois */
  var GA='G-KNCGG0G9PQ',KC='kora-cookies',ck=$('#ck');
  function lireCk(){try{var v=JSON.parse(localStorage.getItem(KC));return v&&v.date&&Date.now()-v.date<15724800000?v:null;}catch(e){return null;}}
  function effacer(p){document.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();if(n.indexOf(p)!==0)return;var d=location.hostname.replace(/^www\./,'');['','.'+d,d].forEach(function(x){document.cookie=n+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'+(x?'; domain='+x:'');});});}
  function ga(){if(window.__ga||APERCU)return;window.__ga=true;var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA;document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};gtag('js',new Date());gtag('config',GA,{allow_google_signals:false,allow_ad_personalization_signals:false});}
  function choisir(ok){try{localStorage.setItem(KC,JSON.stringify({mesure:ok,pub:false,date:Date.now()}));}catch(e){}ck.hidden=true;if(ok)ga();else{effacer('_ga');if(window.__ga)location.reload();}}
  if(ck){$('#ck-oui').addEventListener('click',function(){choisir(true);});$('#ck-non').addEventListener('click',function(){choisir(false);});
    $$('[data-cookies]').forEach(function(b){b.addEventListener('click',function(){ck.hidden=false;$('#ck-non').focus();});});
    var v=lireCk();if(v){if(v.mesure)ga();}else ck.hidden=false;}
})();
