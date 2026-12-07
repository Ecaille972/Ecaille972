/* ÉCAILLE · Ouverture de plusieurs boosters d'un coup (×10)
   1) les boosters arrivent l'un après l'autre
   2) on les découpe tous en même temps (glisser ou toucher)
   3) toutes les cartes se révèlent l'une après l'autre (« Tout révéler » pour aller vite)
   Chaque booster passe par eco_open, comme une ouverture normale. */
(function(){
'use strict';
var MO=null;
var stockOf=function(th){try{return (S.bs&&S.bs[th])||0}catch(e){return 0}};
var countFor=function(th){return Math.min(10,stockOf(th))};
var RK={C:0,R:1,E:2,L:3};
var esc=function(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};

function addButton(){
  var o=document.getElementById('u-open');if(!o)return;
  var th=S.theme||'large',n=countFor(th),b=document.getElementById('u-open10');
  var lock=false;try{lock=window.S1&&S1.unl&&!S1.unl().includes(th)}catch(e){}
  if(n<2||lock||!ecoOn()){if(b)b.remove();return}
  if(!b){b=document.createElement('button');b.id='u-open10';b.type='button';b.className='ghostb mo-btn';o.insertAdjacentElement('afterend',b)}
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="9" height="13" rx="2" transform="rotate(-10 7 12)"/><rect x="8" y="5" width="9" height="13" rx="2"/><rect x="13" y="6" width="9" height="13" rx="2" transform="rotate(10 17 12)"/></svg>Ouvrir ×'+n+' d’un coup';
  b.disabled=!!opening;
}

function stage(html){$('veil-in').innerHTML='<div class="stage mo">'+html+'</div>';$('veil').hidden=false;$('veil').scrollTop=0}

function openMany(){
  if(opening||MO)return;var th=S.theme||'large',n=countFor(th);if(n<2)return;
  opening=true;themeFx(th);
  var lv0=S.lvR||1,alb0=Object.assign({},S.alb||{});
  MO={th:th,n:n,packs:[],ready:false,cut:false,shown:false,idx:0,timer:null};
  stage('<h2>'+n+' boosters '+esc(THEMES[th])+'</h2><p class="lede" id="mo-l">Tes boosters arrivent…</p>'+
    '<div class="mo-packs" id="mo-packs">'+Array.from({length:n},function(_,i){return '<div class="mo-p" style="--i:'+i+'"><span class="im" style="background-image:url(pack-'+th+'.webp)"></span><span class="mo-zip"></span></div>'}).join('')+'</div>'+
    '<div class="row" style="justify-content:center"><button class="btn" id="mo-cut" disabled>Découper les '+n+' boosters</button></div>');
  setTimeout(function(){MO&&(MO.shown=true);ready()},rm()?0:n*160+500);
  // ouvertures côté serveur, l'une après l'autre
  var cards=[],bonus=0,i=0;
  (function next(){
    if(!MO)return;
    if(i>=n){MO.cards=cards;MO.bonus=bonus;MO.ready=true;done();return}
    ecoCall('eco_open',{p_theme:th}).then(function(r){
      if(r.err){if(!cards.length){toast(r.err);abort();return}MO.n=i;i=n;return next()}
      var j=r.j;(j.cards||[]).forEach(function(c){cards.push({id:c.id,nac:!!c.nac,isNew:!!c.isNew,pk:i})});bonus+=j.bonus||0;i++;next()})
  })();
  function done(){
    S.nc=S.nc||{};cards.forEach(function(c){if(c.isNew)S.nc[c.id]=1});
    S.recent=cards.slice(-6).map(function(c){return[c.id,c.nac?1:0]}).concat(S.recent||[]).slice(0,6);
    for(var L=lv0+1;L<=(S.lvR||1);L++){var rw=lvReward(L);toast('Niveau '+L+' ! +'+rw.p+' perles'+(rw.b?' +'+rw.b+' booster'+(rw.b>1?'s':''):''),2600)}
    SETS.forEach(function(x){if(S.alb&&S.alb[x.id]&&!alb0[x.id])toast('Album « '+x.n+' » complété !',3200)});
    save();ready()}
}
function abort(){MO=null;opening=false;closeVeil()}
function ready(){
  if(!MO||!MO.ready||!MO.shown)return;
  var packs=document.querySelectorAll('#mo-packs .mo-p');
  if(MO.n<packs.length)for(var k=MO.n;k<packs.length;k++)packs[k].remove();
  var b=$('mo-cut');if(b){b.disabled=false;b.textContent='Découper les '+MO.n+' boosters'}
  var l=$('mo-l');if(l)l.textContent='Glisse le doigt sur les boosters, ou touche le bouton, pour tous les découper.';
  var box=$('mo-packs');if(box){var sx=null;
    box.onpointerdown=function(e){sx=e.clientX};
    box.onpointermove=function(e){if(sx!==null&&Math.abs(e.clientX-sx)>Math.min(160,box.clientWidth*.35))cutAll()};
    box.onpointerup=function(){sx=null};
    box.onclick=function(){cutAll()}}
}
function cutAll(){
  if(!MO||!MO.ready||MO.cut)return;MO.cut=true;
  var best='C';MO.cards.forEach(function(c){var r=F[c.id].r;if(RK[r]>RK[best])best=r});
  document.querySelectorAll('#mo-packs .mo-p').forEach(function(p){p.classList.add('cut')});
  try{buzz([30,40,30])}catch(e){}
  var box=$('mo-packs');if(box&&!rm()){var r=box.getBoundingClientRect();burstFx(r.left+r.width/2,r.top+r.height*.4,best)}
  setTimeout(showCards,rm()?0:1300)
}
function showCards(){
  if(!MO)return;var c=MO.cards;
  stage('<h2 id="mo-h">Carte 0 sur '+c.length+'</h2><p class="lede">Les cartes se révèlent une par une.</p>'+
    '<div class="mo-grid" id="mo-grid">'+c.map(function(x,k){return '<div class="mo-c'+(k%5===0?' mo-first':'')+'" data-k="'+k+'"><div class="inner"><div class="dos"></div><div class="front">'+cardHTML(F[x.id],{force:1,nac:x.nac,isNew:x.isNew})+'</div></div></div>'}).join('')+'</div>'+
    '<div class="row" style="justify-content:center" id="mo-act"><button class="btn ghost" id="mo-all">Tout révéler</button></div>');
  MO.idx=0;step()
}
function flip(k){var el=document.querySelector('.mo-c[data-k="'+k+'"]');if(!el)return null;el.classList.add('on');return el}
function step(){
  if(!MO)return;var c=MO.cards,k=MO.idx;
  if(k>=c.length)return finish();
  var r=F[c[k].id].r,el=flip(k);MO.idx++;
  var h=$('mo-h');if(h)h.textContent='Carte '+MO.idx+' sur '+c.length;
  if(el&&(k%5===0)&&!rm())el.scrollIntoView({block:'nearest',behavior:'smooth'});
  var wait=rm()?0:170;
  if(el&&(r==='E'||r==='L')&&!rm()){el.classList.add('hit','h'+r);var b=el.getBoundingClientRect();setTimeout(function(){burstFx(b.left+b.width/2,b.top+b.height/2,r)},250);wait=r==='L'?1500:1000;try{buzz(r==='L'?[40,60,40,60,40]:[30,50,30])}catch(e){}}
  MO.timer=setTimeout(step,wait)
}
function revealAll(){if(!MO)return;clearTimeout(MO.timer);for(var k=MO.idx;k<MO.cards.length;k++)flip(k);MO.idx=MO.cards.length;finish()}
function finish(){
  if(!MO||MO.fin)return;MO.fin=true;opening=false;
  var c=MO.cards,nw=c.filter(function(x){return x.isNew}).length,cnt={C:0,R:0,E:0,L:0};c.forEach(function(x){cnt[F[x.id].r]++});
  var h=$('mo-h');if(h)h.textContent='Ta pêche : '+c.length+' cartes';
  var left=countFor(MO.th),act=$('mo-act');
  if(act)act.innerHTML='<p class="mo-sum">'+[['L','Légendaire'],['E','Épique'],['R','Rare'],['C','Commune']].filter(function(x){return cnt[x[0]]}).map(function(x){return '<b style="color:'+GEM[x[0]]+'">'+cnt[x[0]]+' '+x[1]+(cnt[x[0]]>1?'s':'')+'</b>'}).join(' · ')+
    (nw?' · '+nw+' nouvelle'+(nw>1?'s':''):'')+(MO.bonus?' · nacrées : +'+MO.bonus+' perles':'')+'</p>'+
    (left>=2?'<button class="btn" id="mo-again">Encore ×'+left+'</button>':'')+'<button class="btn ghost" id="mo-close">Fermer</button>';
  renderAll()
}
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='u-open10')return openMany();
  if(t.id==='mo-cut')return cutAll();
  if(t.id==='mo-all')return revealAll();
  if(t.id==='mo-close'){MO=null;return closeVeil()}
  if(t.id==='mo-again'){MO=null;return openMany()}
});
// le bouton suit le booster choisi et le stock
['renderAll','renderUI'].forEach(function(k){var f=window[k];if(typeof f!=='function')return;window[k]=function(){var r=f.apply(this,arguments);try{addButton()}catch(e){}return r}});
setInterval(function(){try{if(!document.getElementById('u-open10')&&document.getElementById('u-open'))addButton()}catch(e){}},800);
// fermer pendant l'animation : on montre quand même les cartes déjà gagnées
var _cv=window.closeVeil;window.closeVeil=function(){if(MO&&MO.ready&&!MO.fin){if(!MO.cut){MO.cut=true;return showCards()}return revealAll()}MO=null;return _cv.apply(this,arguments)};
try{addButton()}catch(e){}
var css=document.createElement('style');css.id='mo-css';css.textContent=
'.mo-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:10px;min-height:44px;font-weight:800}.mo-btn svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6}'+
'.stage.mo{text-align:center;padding-bottom:30px}'+
'.mo-packs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;max-width:620px;margin:18px auto 22px;touch-action:pan-y;cursor:pointer;user-select:none}'+
'.mo-p{position:relative;aspect-ratio:5/7.4;animation:moIn .45s calc(var(--i)*160ms) both cubic-bezier(.2,1.3,.4,1);filter:drop-shadow(0 10px 14px rgba(0,0,0,.55))}'+
'.mo-p .im{position:absolute;inset:0;background:center/contain no-repeat;transition:transform .5s,opacity .5s}'+
'.mo-p .mo-zip{position:absolute;left:4%;right:4%;top:9%;height:3px;border-radius:3px;background:#fff;box-shadow:0 0 12px #fff,0 0 22px var(--rc,#6fc8ff);transform:scaleX(0);transform-origin:left}'+
'.mo-p.cut .mo-zip{animation:moZip .35s forwards}.mo-p.cut .im{animation:moTear .9s .3s forwards}'+
'@keyframes moIn{from{opacity:0;transform:translateY(60px) scale(.6) rotate(-12deg)}to{opacity:1;transform:none}}'+
'@keyframes moZip{to{transform:scaleX(1)}}@keyframes moTear{40%{transform:translateY(-6px) scale(1.04)}100%{transform:translateY(-30px) scale(1.08);opacity:0}}'+
'.mo-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;max-width:620px;margin:14px auto 18px}'+
'.mo-c{perspective:800px}.mo-c .inner{display:grid;transform-style:preserve-3d;transition:transform .45s cubic-bezier(.3,1.3,.5,1)}'+
'.mo-c .inner>*{grid-area:1/1;backface-visibility:hidden;-webkit-backface-visibility:hidden}.mo-c .front{transform:rotateY(180deg)}.mo-c.on .inner{transform:rotateY(180deg)}'+
'.mo-c .dos{border-radius:10px;aspect-ratio:5/7}.mo-c .front>*{width:100%}'+
'.mo-c.mo-first{grid-column-start:1}'+
'.mo-c.hit.hE .front{filter:drop-shadow(0 0 12px #c05cff)}.mo-c.hit.hL .front{filter:drop-shadow(0 0 16px #ffb020)}'+
'.mo-c.hit{animation:moHit .9s}@keyframes moHit{30%{transform:scale(1.18);z-index:3}100%{transform:none}}'+
'.mo-sum{width:100%;margin:0 0 12px;font-size:15px;line-height:1.5}'+
'@media(max-width:560px){.mo-packs{gap:8px}.mo-grid{gap:6px}}'+
'@media(prefers-reduced-motion:reduce){.mo-p,.mo-c .inner,.mo-p.cut .im{animation:none!important;transition:none!important}}';
document.head.appendChild(css);
})();
