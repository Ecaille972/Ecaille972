/* ÉCAILLE · Ouvrir plusieurs boosters d'un coup (×10)
   Même animation qu'un booster seul (découpe au doigt, puis cartes une par une),
   avec les autres boosters empilés en 3D derrière, découpés en même temps.
   Chaque booster passe par eco_open, comme une ouverture normale. */
(function(){
'use strict';
var stockOf=function(th){try{return (S.bs&&S.bs[th])||0}catch(e){return 0}};
var countFor=function(th){return Math.min(10,stockOf(th))};
var busy=false;

function addButton(){
  var o=document.getElementById('u-open');if(!o)return;
  var th=S.theme||'large',n=countFor(th),b=document.getElementById('u-open10');
  var lock=false;try{lock=window.S1&&S1.unl&&S1.unl().indexOf(th)<0}catch(e){}
  if(n<2||lock||!ecoOn()){if(b)b.remove();return}
  if(!b){b=document.createElement('button');b.id='u-open10';b.type='button';b.className='ghostb mo-btn';o.insertAdjacentElement('afterend',b)}
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="9" height="13" rx="2" transform="rotate(-10 7 12)"/><rect x="8" y="5" width="9" height="13" rx="2"/><rect x="13" y="6" width="9" height="13" rx="2" transform="rotate(10 17 12)"/></svg>Ouvrir ×'+n+' d’un coup';
  b.disabled=!!opening||busy;
}

function openMany(){
  if(opening||busy)return;var th=S.theme||'large',n=countFor(th);if(n<2)return;
  opening=true;busy=true;snap=null;themeFx(th);
  var lv0=S.lvR||1,alb0=Object.assign({},S.alb||{}),cards=[],bonus=0,got=0;
  $('veil-in').innerHTML='<div class="stage"><h2>'+n+' boosters</h2><p class="lede">Préparation de tes boosters…</p></div>';
  $('veil').hidden=false;$('veil').scrollTop=0;
  (function next(){
    if(got>=n)return done();
    ecoCall('eco_open',{p_theme:th}).then(function(r){
      if(r.err){if(!got){busy=false;opening=false;toast(r.err);closeVeil();return}n=got;return done()}
      var j=r.j;(j.cards||[]).forEach(function(c){cards.push({id:c.id,nac:!!c.nac,isNew:!!c.isNew,on:false,pk:got})});
      bonus+=j.bonus||0;got++;next()})
  })();
  function done(){
    busy=false;
    S.nc=S.nc||{};cards.forEach(function(c){if(c.isNew)S.nc[c.id]=1});
    S.recent=cards.slice(-6).map(function(c){return[c.id,c.nac?1:0]}).concat(S.recent||[]).slice(0,6);
    for(var L=lv0+1;L<=(S.lvR||1);L++){var rw=lvReward(L),nu=F.filter(function(f){return f.minL===L}).length;toast('Niveau '+L+' ! +'+rw.p+' perles'+(rw.b?' +'+rw.b+' booster'+(rw.b>1?'s':''):'')+(nu?' · '+nu+' nouvelles cartes à pêcher':''),2600)}
    SETS.forEach(function(x){if(S.alb&&S.alb[x.id]&&!alb0[x.id])toast('Album « '+x.n+' » complété !',3200)});
    reveal={cards:cards,bonus:bonus,idx:0,th:th,multi:n};forceL=false;
    try{$('u-leg').setAttribute('aria-pressed','false')}catch(e){}
    save();renderAll();
    if(rm())return showReveal(true);
    zipEl=null;$('veil-in').innerHTML='';showCut();$('veil').hidden=false;$('veil').scrollTop=0;
  }
}

/* Écran de découpe : on ajoute les boosters du fond, en 3D */
var _cut=window.showCut;
window.showCut=function(){
  var r=_cut.apply(this,arguments);
  try{
    if(!reveal||!reveal.multi)return r;
    var n=reveal.multi,t=$('tear');if(!t||t.querySelector('.mo-bks'))return r;
    var h=document.querySelector('#veil-in h2'),l=document.querySelector('#veil-in .lede');
    if(h)h.textContent='Découpe tes '+n+' boosters';
    if(l)l.textContent='Glisse le doigt en haut du booster de devant : les '+n+' s’ouvrent en même temps.';
    var bk='',th=reveal.th;
    for(var k=n-1;k>=1;k--)bk+='<span class="mo-bk" style="--k:'+k+';--a:'+((n-1-k)*110)+'ms"><span class="t" style="background-image:url(pack-'+th+'.webp)"></span><span class="b" style="background-image:url(pack-'+th+'.webp)"></span><span class="z"></span></span>';
    var w=document.createElement('span');w.className='mo-bks';w.innerHTML=bk;t.insertBefore(w,t.firstChild);
    t.classList.add('mo-front');t.style.setProperty('--fa',((n-1)*110)+'ms');
    var c=document.createElement('span');c.className='mo-cnt';c.textContent='×'+n;t.appendChild(c);
  }catch(e){}
  return r};

/* Révélation : même pile de cartes, avec le n° du booster */
var _rv=window.showReveal;
window.showReveal=function(first){
  try{
    var R=reveal,i0=R&&R.idx||0;
    if(R&&R.multi&&i0>0&&i0<R.cards.length&&R.cards[i0].pk!==R.cards[i0-1].pk&&R.betweenPk!==R.cards[i0].pk){
      var pk=R.cards[i0].pk;R.betweenPk=pk;R.dealPk=pk;
      $('veil').dataset.fx='';
      $('veil-in').innerHTML='<div class="stage mo-between"><p class="mo-done">✓ Booster '+pk+' terminé</p><h2>Booster '+(pk+1)+' sur '+R.multi+'</h2>'+
        '<div class="mo-np"><span class="t" style="background-image:url(pack-'+R.th+'.webp)"></span><span class="b" style="background-image:url(pack-'+R.th+'.webp)"></span></div>'+
        '<div class="row" style="justify-content:center"><button class="btn ghost" id="mo-next">Continuer</button><button class="btn ghost" id="rv-all">Tout révéler</button></div></div>';
      $('veil').hidden=false;
      R.btimer=setTimeout(function(){if(reveal===R&&R.idx===i0)window.showReveal(false)},rm()?0:1500);
      return;
    }
  }catch(e){}
  var r=_rv.apply(this,arguments);
  try{
    if(!reveal||!reveal.multi)return r;
    var cs=reveal.cards,i=reveal.idx||0,h=document.querySelector('#veil-in h2');
    if(i<cs.length){
      var pk=cs[i].pk,inPk=cs.slice(0,i+1).filter(function(c){return c.pk===pk}).length,tot=cs.filter(function(c){return c.pk===pk}).length,left=tot-inPk;
      if(h)h.innerHTML='Booster '+(pk+1)+' sur '+reveal.multi+' <small class="mo-sub">· carte '+inPk+' sur '+tot+'</small>';
      var st=document.querySelector('#veil-in .stack');
      if(st){st.querySelectorAll('.under').forEach(function(u){if(+u.style.getPropertyValue('--d')>left)u.remove()});
        if(reveal.dealPk===pk){reveal.dealPk=null;st.classList.add('mo-deal')}}
    }else{
      document.querySelectorAll('#veil-in .reveal .deal').forEach(function(d,k){d.style.animationDelay=(k*45)+'ms'});
      var cnt={C:0,R:0,E:0,L:0};cs.forEach(function(c){cnt[F[c.id].r]++});
      var lede=document.querySelector('#veil-in .lede');
      if(lede){var p=document.createElement('p');p.className='mo-sum';
        p.innerHTML=cs.length+' cartes : '+[['L','Légendaire'],['E','Épique'],['R','Rare'],['C','Commune']].filter(function(x){return cnt[x[0]]}).map(function(x){return '<b style="color:'+GEM[x[0]]+'">'+cnt[x[0]]+' '+x[1]+(cnt[x[0]]>1?'s':'')+'</b>'}).join(' · ');
        lede.insertAdjacentElement('afterend',p)}
      var left=countFor(reveal.th),row=document.querySelector('#veil-in .row');
      if(row&&left>=2){var b=document.createElement('button');b.className='btn';b.id='mo-again';b.textContent='Encore ×'+left;row.insertBefore(b,row.firstChild)}
    }
  }catch(e){}
  return r};

document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='u-open10')return openMany();
  if(t.id==='mo-next'&&reveal){clearTimeout(reveal.btimer);return window.showReveal(false)}
  if(t.id==='rv-all'&&reveal&&reveal.btimer)clearTimeout(reveal.btimer);
  if(t.id==='mo-again'){reveal=null;zipEl=null;opening=false;return openMany()}
});
['renderAll','renderUI'].forEach(function(k){var f=window[k];if(typeof f!=='function')return;window[k]=function(){var r=f.apply(this,arguments);try{addButton()}catch(e){}return r}});
setInterval(function(){try{if(!document.getElementById('u-open10')&&document.getElementById('u-open'))addButton()}catch(e){}},800);
try{addButton()}catch(e){}

var css=document.createElement('style');css.id='mo-css';css.textContent=
'.mo-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:10px;min-height:44px;font-weight:800}.mo-btn svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6}'+
'#tear.mo-front{overflow:visible}'+
'#tear.mo-front>.bp-top,#tear.mo-front>.bp-body,#tear.mo-front>.riser,#tear.mo-front>.flow,#tear.mo-front>.zip{z-index:2}'+
'#tear.mo-front.enter{animation:enter .45s var(--fa,0ms) both cubic-bezier(.2,1.3,.4,1)}'+
'.mo-bks{position:absolute;inset:0;z-index:0;pointer-events:none}'+
'.mo-bk{position:absolute;inset:0;transform:perspective(1100px) translate3d(calc(var(--k)*26px),calc(var(--k)*-16px),calc(var(--k)*-70px)) rotateY(-24deg) rotateZ(calc(var(--k)*1.5deg));filter:brightness(calc(1 - var(--k)*.055)) drop-shadow(-6px 6px 10px rgba(0,0,0,.6));animation:moIn .5s var(--a) both cubic-bezier(.2,1.3,.4,1)}'+
'.mo-bk .t,.mo-bk .b{position:absolute;inset:0;background:center/100% 100% no-repeat}'+
'.mo-bk .t{clip-path:inset(0 0 89% 0);transform-origin:100% 11%;transform:rotate(calc(var(--p,0)*-7deg)) translateY(calc(var(--p,0)*-5px))}.mo-bk .b{clip-path:inset(11% 0 0 0)}'+
'.mo-bk .z{position:absolute;left:4%;right:4%;top:10.5%;height:3px;border-radius:3px;background:#fff;box-shadow:0 0 10px #fff,0 0 20px #ffd45e;transform:scaleX(var(--p,0));transform-origin:left}'+
'@keyframes moIn{from{opacity:0;transform:perspective(1100px) translate3d(calc(var(--k)*26px + 300px),calc(var(--k)*-16px - 60px),-700px) rotateY(-50deg)}}'+
'#tear.torn .mo-bk .z{transform:scaleX(1);opacity:0;transition:opacity .6s .3s}'+
'#tear.torn .mo-bk .t{animation:moRip .9s .25s forwards cubic-bezier(.3,0,.6,1)}'+
'#tear.torn .mo-bk .b{animation:moSink 1.1s .9s forwards}'+
'@keyframes moZip{to{transform:scaleX(1)}}'+
'@keyframes moRip{from{transform:rotate(-7deg) translateY(-5px)}to{transform:translate(40px,-70px) rotate(-28deg);opacity:0}}'+
'@keyframes moSink{to{transform:translateY(60px);opacity:0}}'+
'.mo-cnt{position:absolute;right:-14px;bottom:-10px;z-index:3;background:linear-gradient(#ffe27a,#f0a20c);color:#2a1600;font-weight:900;font-size:18px;padding:4px 11px;border-radius:999px;box-shadow:0 4px 12px rgba(0,0,0,.5);pointer-events:none}'+
'#tear.torn .mo-cnt{opacity:0;transition:opacity .3s}'+
'.stage.mo-between{display:flex!important;flex-direction:column;align-items:center;text-align:center}.mo-done{display:block;width:max-content;margin:30px auto 10px;padding:4px 12px;border-radius:999px;background:rgba(80,220,140,.16);color:#7dffb0;font-weight:800;font-size:14px;animation:moFade .4s both}'+
'.mo-between h2{animation:moBan .5s .1s both cubic-bezier(.2,1.3,.4,1)}'+
'.mo-np{position:relative;width:min(52vw,230px);aspect-ratio:var(--pa,.491);margin:50px auto 34px;filter:drop-shadow(0 0 4px #ffc83a) drop-shadow(0 0 20px rgba(255,170,30,.6)) drop-shadow(0 14px 16px rgba(0,0,0,.6));animation:moDrop .55s .15s both cubic-bezier(.2,1.3,.4,1)}'+
'.mo-np .t,.mo-np .b{position:absolute;inset:0;background:center/100% 100% no-repeat}.mo-np .t{clip-path:inset(0 0 89% 0);transform-origin:100% 11%;animation:moRip .7s .85s forwards cubic-bezier(.3,0,.6,1)}.mo-np .b{clip-path:inset(11% 0 0 0);animation:moSink .6s 1.05s forwards}'+
'@keyframes moFade{from{opacity:0;transform:translateY(-8px)}}@keyframes moBan{from{opacity:0;transform:scale(.6)}}@keyframes moDrop{from{opacity:0;transform:translateY(-120px) rotate(-12deg) scale(.7)}}'+
'.stack.mo-deal>*{animation:moDeal .35s both cubic-bezier(.2,1.2,.4,1)}.stack.mo-deal>.under{animation-delay:calc((5 - var(--d))*45ms)}.stack.mo-deal>.flip.top{animation-delay:200ms}'+
'@keyframes moDeal{from{opacity:0;transform:translate(-60px,-260px) rotate(-25deg) scale(.6)}}'+
'.mo-sub{font-size:.55em;opacity:.8;font-style:normal;letter-spacing:0}'+
'.mo-sum{margin:-4px 0 12px;font-size:15px;line-height:1.5}'+
'@media(prefers-reduced-motion:reduce){.mo-bk{animation:none!important}}';
document.head.appendChild(css);
})();
