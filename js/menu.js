/* =====================================================================
   MENU INICIAL — lógica + pixel art procedural (JS puro, sem fetch)
   Cole em js/menu.js e carregue antes do main.js
   Atalhos: ← → ou 1/2/3 = herói · ↑ ↓ ou C = controle · Enter = iniciar
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- DADOS (derivados do jogo) ---------- */
  var CLASS_IDS = (RPG.CLASS_IDS || ['warrior', 'mage', 'archer']);
  function hexToRgb(hex) {
    var h = String(hex || '#c9a86a').replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16);
    return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
  }
  var CLASSES = CLASS_IDS.map(function (id) {
    var def = RPG.Classes[id];
    var weapon = RPG.Items.get(def.startWeapon);
    var wBonus = (weapon && weapon.bonus && weapon.bonus.damage) || 0;
    return {
      id: id,
      name: def.name,
      tag: def.tagline,
      rgb: hexToRgb(def.color),
      desc: def.description,
      stats: {
        life: def.base.hp,
        mana: def.base.mana,
        dmg: [def.base.damage[0] + wBonus, def.base.damage[1] + wBonus],
        range: def.base.range
      },
      weapon: weapon ? weapon.name + (wBonus ? ' (+' + wBonus + ')' : '') : '',
      skill: def.skill.name
    };
  });
  var MAXV = {
    life: Math.max.apply(null, CLASSES.map(function (c) { return c.stats.life; })),
    mana: Math.max.apply(null, CLASSES.map(function (c) { return c.stats.mana; })),
    dmg: Math.max.apply(null, CLASSES.map(function (c) { return c.stats.dmg[1]; })),
    range: Math.max.apply(null, CLASSES.map(function (c) { return c.stats.range; }))
  };
  var MODES = [
    { id:'both', name:'Teclado + Mouse', icon:'both',
      desc:'Ande com o teclado e use o clique para atacar e interagir. Recomendado.' },
    { id:'keyboard', name:'Teclado', icon:'kb',
      desc:'WASD ou setas para andar, E para interagir e Espaço para esquivar.' },
    { id:'mouse', name:'Mouse', icon:'ms',
      desc:'Clique no chão para andar, no inimigo para atacar e nos vendedores para interagir.' }
  ];
  var STORE_CLASS = 'rpg_menu_class';
  var STORE_MODE = 'rpg_control_mode';
  var api = RPG.Menu = { onStart:null };

  var st = { mode:'both', cls: CLASS_IDS[0] };
  try {
    var savedMode = localStorage.getItem(STORE_MODE);
    if (MODES.some(function(m){return m.id===savedMode})) st.mode = savedMode;
    var savedCls = localStorage.getItem(STORE_CLASS);
    if (CLASSES.some(function(c){return c.id===savedCls})) st.cls = savedCls;
  } catch(e){}
  function persist(){
    try {
      localStorage.setItem(STORE_CLASS, st.cls);
      localStorage.setItem(STORE_MODE, st.mode);
    } catch(e){}
  }
  var $ = function(id){ return document.getElementById(id); };
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- textura de pedra (ruído SVG) ---------- */
  (function(){
    var svg="<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' seed='7' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>";
    $('screen-menu').style.setProperty('--noise','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
  })();

  /* ---------- ícones dos modos (pixel) ---------- */
  var K = 'fill="currentColor"';
  var ICO = {
    kb:'<svg viewBox="0 0 14 14"><rect x="5" y="0" width="4" height="4" '+K+'/><rect x="0" y="5" width="4" height="4" '+K+'/><rect x="5" y="5" width="4" height="4" '+K+'/><rect x="10" y="5" width="4" height="4" '+K+'/><rect x="2" y="10" width="10" height="3" '+K+'/></svg>',
    ms:'<svg viewBox="0 0 10 14"><path d="M1 1h8v12H1z" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="1.7" y="1.7" width="3" height="4.3" '+K+'/><rect x="4.4" y="6" width="1.2" height="1" '+K+'/><path d="M1 6.4h8" stroke="currentColor" stroke-width="1"/></svg>',
    both:'<svg viewBox="0 0 24 14"><rect x="3" y="0" width="3" height="3" '+K+'/><rect x="0" y="4" width="3" height="3" '+K+'/><rect x="3" y="4" width="3" height="3" '+K+'/><rect x="6" y="4" width="3" height="3" '+K+'/><rect x="0" y="8" width="9" height="3" '+K+'/><path d="M15 1h8v12h-8z" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="15.7" y="1.7" width="3" height="4.3" '+K+'/><path d="M15 6.4h8" stroke="currentColor" stroke-width="1"/></svg>'
  };

  /* ---------- montagem do DOM ---------- */
  function build(){
    $('clsGrid').innerHTML = CLASSES.map(function(c){
      return '<button class="slot stone" role="radio" aria-checked="false" data-id="'+c.id+'" style="--c:'+c.rgb+'">'+
        '<span class="niche"><canvas class="sprite" width="48" height="64"></canvas></span>'+
        '<span class="plate"><b>'+c.name+'</b><i>'+c.tag+'</i></span></button>';
    }).join('');
    $('modeGrid').innerHTML = MODES.map(function(m){
      return '<button class="mp" role="radio" aria-checked="false" data-id="'+m.id+'">'+ICO[m.icon]+'<span>'+m.name+'</span></button>';
    }).join('');
    var rows=[['life','Vida'],['mana','Mana'],['dmg','Dano'],['range','Alcance']];
    $('dStats').innerHTML = rows.map(function(r){
      return '<div class="stat" data-k="'+r[0]+'"><span>'+r[1]+'</span><div class="bar">'+
        new Array(11).join('<s></s>')+'</div><span></span></div>';
    }).join('');
  }

  function cur(list,id){ return list.filter(function(x){return x.id===id})[0]; }
  function paint(){
    var c = cur(CLASSES,st.cls), m = cur(MODES,st.mode);
    [].forEach.call(document.querySelectorAll('#screen-menu .slot'),function(el){
      var on = el.dataset.id===st.cls; el.setAttribute('aria-checked',on); el.tabIndex=on?0:-1;
    });
    [].forEach.call(document.querySelectorAll('#screen-menu .mp'),function(el){
      var on = el.dataset.id===st.mode; el.setAttribute('aria-checked',on); el.tabIndex=on?0:-1;
    });
    var d=$('detail'); d.style.setProperty('--c',c.rgb);
    $('dName').innerHTML = c.name+'<i>'+c.tag+'</i>';
    $('dDesc').textContent = c.desc;
    $('dWeapon').textContent = c.weapon; $('dSkill').textContent = c.skill;
    [].forEach.call(document.querySelectorAll('#dStats .stat'),function(row){
      var k=row.dataset.k, v=c.stats[k], n=Math.max(1,Math.round((k==='dmg'?v[1]:v)/MAXV[k]*10));
      [].forEach.call(row.querySelectorAll('s'),function(s,i){ s.className = i<n?'on':''; s.style.transitionDelay=(i*22)+'ms'; });
      row.lastChild.textContent = k==='dmg' ? v[0]+'–'+v[1] : (k==='range'? v.toFixed(1) : v);
    });
    $('mDesc').textContent = m.desc;
    $('go').textContent = 'Entrar como '+c.name;
    if (still) drawSprites();
  }

  var screen = $('screen-menu');
  function isOpen(){ return !!screen && !screen.classList.contains('hidden'); }
  function start(){
    if (!isOpen()) return;
    if (!RPG.Game || RPG.Game.state !== 'menu') return;
    persist();
    if (RPG.Game.setControlMode) RPG.Game.setControlMode(st.mode);
    if (typeof api.onStart === 'function') api.onStart(st.mode, st.cls);
    RPG.Game.start(st.cls);
    hide();
    window.dispatchEvent(new CustomEvent('rpg:start',{detail:{mode:st.mode,classId:st.cls}}));
  }
  function show(){
    if (!screen) return;
    screen.classList.remove('hidden');
    paint();
  }
  function hide(){
    if (screen) screen.classList.add('hidden');
  }
  api.show = show;
  api.hide = hide;
  api.isOpen = isOpen;
  api.setMode = function(mode){
    if (!MODES.some(function(m){return m.id===mode;})) return;
    st.mode = mode;
    paint();
  };

  /* ---------- eventos ---------- */
  document.addEventListener('click',function(e){
    if(!isOpen()) return;
    var s=e.target.closest('.slot'); if(s){ st.cls=s.dataset.id; paint(); return; }
    var p=e.target.closest('.mp'); if(p){ st.mode=p.dataset.id; paint(); }
  });
  $('clsGrid').addEventListener('dblclick',start);
  $('go').addEventListener('click',start);
  document.addEventListener('keydown',function(e){
    if(!isOpen()||e.altKey||e.ctrlKey||e.metaKey) return;
    var k=e.key, ci=CLASSES.map(function(x){return x.id}).indexOf(st.cls), mi=MODES.map(function(x){return x.id}).indexOf(st.mode);
    if(k==='ArrowRight'||k==='d'||k==='D') ci=(ci+1)%3;
    else if(k==='ArrowLeft'||k==='a'||k==='A') ci=(ci+2)%3;
    else if(k>='1'&&k<='3') ci=+k-1;
    else if(k==='ArrowDown'||k==='c'||k==='C') mi=(mi+1)%3;
    else if(k==='ArrowUp') mi=(mi+2)%3;
    else if(k==='Enter'){ e.preventDefault(); start(); return; }
    else return;
    e.preventDefault(); st.cls=CLASSES[ci].id; st.mode=MODES[mi].id; paint();
    var f=document.querySelector((k==='ArrowDown'||k==='ArrowUp'||k==='c'||k==='C')?'.mp[aria-checked="true"]':'.slot[aria-checked="true"]');
    if(f) f.focus({preventScroll:true});
  });

  /* =====================================================================
     PIXEL ART — personagens 48x64
     ===================================================================== */
  function px(c,x,y,w,h,col){ c.fillStyle=col; c.fillRect(Math.round(x),Math.round(y),w,h); }
  function disc(c,x,y,r,col){ c.fillStyle=col; for(var j=-r;j<=r;j++){ var w=Math.floor(Math.sqrt(r*r+r-j*j+.25)); c.fillRect(x-w,y+j,2*w+1,1); } }
  function dia(c,x,y,hw,hh,col){ c.fillStyle=col; for(var j=-hh;j<=hh;j++){ var w=Math.round(hw*(1-Math.abs(j)/hh)); c.fillRect(x-w,y+j,w*2,1); } }
  function pedestal(c){
    dia(c,24,55,22,9,'#0d0907'); dia(c,24,52,22,9,'#6a5f52'); dia(c,24,52,21,8,'#4d443a');
    dia(c,24,52,16,6,'#3f372f');
    px(c,24,44,1,17,'rgba(0,0,0,.25)');             /* rejunte */
    c.globalAlpha=.55; dia(c,24,51,12,3,'#000'); c.globalAlpha=1;
  }

  function warrior(c,t){
    var b=(t/12|0)%2;
    pedestal(c);
    px(c,18,41,5,10,'#4a4f59');px(c,25,41,5,10,'#4a4f59');px(c,18,41,1,10,'#8c929c');px(c,25,41,1,10,'#7a808a');
    px(c,22,43,1,6,'#2e3138');px(c,27,45,1,3,'#2e3138');
    px(c,17,49,6,3,'#2a1b11');px(c,25,49,6,3,'#2a1b11');px(c,17,49,6,1,'#4a3322');px(c,25,49,6,1,'#4a3322');
    c.save(); c.translate(0,b);
    /* espada */
    px(c,35,5,3,30,'#c6cbd3');px(c,37,5,1,30,'#8a909a');px(c,35,5,1,30,'#eef1f5');px(c,36,3,1,2,'#d9dde3');
    px(c,32,35,9,2,'#c9a45c');px(c,32,35,9,1,'#e6cd92');px(c,34,39,3,4,'#3a2415');px(c,35,43,3,2,'#c9a45c');
    /* braço direito */
    px(c,33,27,4,10,'#6e747e');px(c,36,27,1,10,'#4a4f59');px(c,34,36,4,4,'#2a1b11');
    /* torso */
    px(c,15,24,18,16,'#8c929c');px(c,15,24,4,16,'#b4bac3');px(c,30,24,3,16,'#555a64');
    px(c,23,25,2,12,'#4a4f59');px(c,16,31,16,1,'#6e747e');
    px(c,15,37,18,3,'#4a2f1d');px(c,15,37,18,1,'#6e4a2e');px(c,22,37,4,3,'#c9a45c');
    px(c,18,40,12,3,'#3d2a1c'); /* saiote */
    /* gorjal e ombreiras */
    px(c,20,21,8,3,'#555a64');
    px(c,10,22,7,6,'#aeb4bd');px(c,10,22,7,1,'#e2e6ec');px(c,10,27,7,1,'#555a64');
    px(c,31,22,7,6,'#7a808a');px(c,31,22,7,1,'#b4bac3');px(c,31,27,7,1,'#3d4048');
    /* escudo */
    px(c,12,28,4,9,'#555a64');
    disc(c,9,37,9,'#3a3e46'); disc(c,9,37,8,'#9aa0aa'); disc(c,9,37,7,'#7a2518'); disc(c,9,37,6,'#962f20');
    px(c,8,30,3,15,'#c9a45c');px(c,2,36,15,3,'#c9a45c');px(c,8,30,1,15,'#e6cd92');px(c,2,36,15,1,'#e6cd92');
    disc(c,9,37,2,'#e6cd92'); disc(c,9,37,1,'#8a6a2f');
    /* elmo */
    px(c,18,9,12,13,'#8c929c');px(c,18,9,3,13,'#b4bac3');px(c,27,9,3,13,'#555a64');px(c,19,8,10,1,'#b4bac3');
    px(c,20,15,8,3,'#0a0808');px(c,23,12,2,10,'#555a64');
    px(c,21,16,2,1,'#f0b24a');px(c,25,16,2,1,'#f0b24a');
    px(c,22,4,4,5,'#a8372a');px(c,23,2,2,2,'#a8372a');px(c,22,4,1,5,'#d05a46');px(c,25,5,1,4,'#6e1f16');
    c.restore();
  }

  function mage(c,t){
    var b=(t/12|0)%2, ph=(t%24)/24, pulse=.5+.5*Math.sin(ph*6.283);
    pedestal(c);
    px(c,18,50,5,2,'#241a14');px(c,26,50,5,2,'#241a14');
    c.save(); c.translate(0,b);
    /* cajado */
    px(c,38,12,2,40,'#6a4a2b');px(c,38,12,1,40,'#8a6540');px(c,39,12,1,40,'#4a321c');
    px(c,36,11,6,2,'#3b2a1a');px(c,36,8,1,4,'#3b2a1a');px(c,41,8,1,4,'#3b2a1a');
    c.globalAlpha=.10+.12*pulse; disc(c,39,8,9,'#7fc4ff');
    c.globalAlpha=.18+.15*pulse; disc(c,39,8,6,'#7fc4ff'); c.globalAlpha=1;
    disc(c,39,8,3,'#3a8ae0'); disc(c,39,8,2,'#a9dcff'); px(c,38,7,1,1,'#fff');
    /* túnica */
    for(var y=24;y<=51;y++){
      var hw=Math.round(7+(y-24)*.30);
      px(c,24-hw,y,hw*2,1,'#3f5fa8');
      px(c,24-hw,y,2,1,'#6788d4'); px(c,24+hw-3,y,3,1,'#2a3f78');
      if(y>28 && (y%2===0)){ px(c,20,y,1,1,'#2e4686'); px(c,28,y,1,1,'#2e4686'); }
    }
    px(c,23,26,2,25,'#2f4a8c');
    px(c,11,49,26,3,'#c9a45c');px(c,11,49,26,1,'#e6cd92');
    px(c,17,33,14,3,'#5a3a1c');px(c,22,33,4,3,'#c9a45c');
    /* mangas e mãos */
    px(c,12,26,5,11,'#3f5fa8');px(c,12,26,1,11,'#6788d4');px(c,13,36,4,2,'#d9a877');
    px(c,31,26,5,8,'#2e4686');px(c,34,31,6,3,'#2e4686');px(c,37,33,3,3,'#d9a877');
    /* rosto e barba */
    px(c,20,17,8,8,'#d9a877');px(c,20,17,1,8,'#eac093');
    px(c,21,20,2,1,'#1b1410');px(c,25,20,2,1,'#1b1410');
    px(c,19,23,10,8,'#dcdcd0');px(c,21,29,6,3,'#dcdcd0');px(c,22,32,4,1,'#b4b4a8');px(c,19,23,2,6,'#f2f2e8');px(c,22,22,4,1,'#c4c4b8');
    /* chapéu */
    px(c,13,16,22,3,'#26397a');px(c,13,16,22,1,'#3f5fa8');
    for(var i=0;i<12;i++){ var w=Math.round(2+i*.75); px(c,24-w,4+i,w*2,1,'#33509a'); px(c,24-w,4+i,1,1,'#5b7fd0'); px(c,24+w-2,4+i,2,1,'#22356f'); }
    px(c,24,2,4,3,'#33509a');px(c,27,1,3,2,'#26397a');
    px(c,16,14,16,2,'#c9a45c');px(c,22,14,4,2,'#e6cd92');
    c.restore();
  }

  function archer(c,t){
    var b=(t/12|0)%2;
    pedestal(c);
    px(c,18,41,5,10,'#4a3a28');px(c,26,41,5,10,'#4a3a28');px(c,18,41,1,10,'#6e5640');
    px(c,17,49,6,3,'#241810');px(c,26,49,6,3,'#241810');px(c,17,49,6,1,'#43301f');
    c.save(); c.translate(0,b);
    /* aljava */
    px(c,31,15,5,15,'#5a3a1f');px(c,31,15,1,15,'#7a5230');px(c,35,15,1,15,'#3a2412');
    px(c,32,11,1,5,'#e2dcc2');px(c,34,12,1,4,'#b04a3a');px(c,33,10,1,6,'#e2dcc2');
    /* túnica e capa */
    px(c,16,26,16,15,'#6f5a36');px(c,16,26,2,15,'#8a7246');px(c,30,26,2,15,'#4e3e25');
    px(c,16,37,16,3,'#3d2a18');px(c,22,37,4,3,'#c9a45c');
    px(c,16,40,16,3,'#3f7a4e');px(c,16,40,16,1,'#5da56e');
    px(c,12,22,24,5,'#3f7a4e');px(c,12,22,24,1,'#6bb77d');px(c,12,26,24,1,'#274a30');px(c,34,22,2,5,'#2a5438');
    px(c,13,27,3,12,'#35693f');px(c,32,27,3,12,'#2a5438');
    /* capuz */
    px(c,18,10,12,13,'#2f5a3a');px(c,19,8,10,2,'#2f5a3a');px(c,21,6,6,2,'#2f5a3a');
    px(c,18,10,2,13,'#4a8a5a');px(c,28,10,2,13,'#20402a');px(c,21,6,6,1,'#4a8a5a');
    px(c,20,13,8,9,'#120d09');px(c,22,19,4,3,'#c99a6a');px(c,22,19,4,1,'#e0b384');
    px(c,22,16,1,1,'#d8e8a0');px(c,25,16,1,1,'#d8e8a0');
    /* arco */
    for(var s=-18;s<=18;s++){ var u=s/18, x=14-Math.round(7*(1-u*u)); px(c,x,32+s,2,1,'#7a5230'); px(c,x,32+s,1,1,'#a07242'); }
    px(c,14,14,1,36,'#e2dcc2');
    px(c,12,29,5,6,'#6f5a36');px(c,12,30,4,4,'#c99a6a');
    /* flecha na mão direita */
    px(c,36,20,1,19,'#c9b890');px(c,35,17,3,3,'#9aa0aa');px(c,36,16,1,1,'#d9dde3');px(c,35,38,3,2,'#b04a3a');
    px(c,33,32,4,6,'#6f5a36');px(c,35,34,3,3,'#c99a6a');
    c.restore();
  }
  var SPRITES = { warrior:warrior, mage:mage, archer:archer };
  var tick = 0;
  function drawSprites(){
    [].forEach.call(document.querySelectorAll('#screen-menu .slot'),function(el){
      var cv=el.querySelector('canvas'), c=cv.getContext('2d');
      c.clearRect(0,0,48,64); SPRITES[el.dataset.id](c, tick);
    });
  }

  /* =====================================================================
     CENA — parede de pedra, chão isométrico, tochas (pixel, 4x)
     ===================================================================== */
  var cv=$('menu-scene'), cx=cv.getContext('2d'), S=4, W=0, H=0, wall=null, dark=null, dx=null, torches=[], sparks=[];
  function rng(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

  function buildWall(){
    wall=document.createElement('canvas'); wall.width=W; wall.height=H;
    var c=wall.getContext('2d'), r=rng(11), BH=8, BW=17, floorY=Math.floor(H*.84);
    c.fillStyle='#0d0a08'; c.fillRect(0,0,W,H);
    for(var row=0,y=0;y<floorY;row++,y+=BH){
      var off=(row%2)*Math.floor(BW/2)-BW;
      for(var x=off;x<W;x+=BW){
        var bw=BW-1+((r()*3)|0)-1, l=24+r()*9;
        var h=22+((r()*4)|0), col='hsl('+h+',13%,'+l+'%)';
        c.fillStyle=col; c.fillRect(x+1,y+1,bw-1,BH-1);
        c.fillStyle='rgba(255,235,200,.10)'; c.fillRect(x+1,y+1,bw-1,1); c.fillRect(x+1,y+1,1,BH-1);
        c.fillStyle='rgba(0,0,0,.28)'; c.fillRect(x+1,y+BH-1,bw-1,1); c.fillRect(x+bw-1,y+1,1,BH-1);
        for(var k=0;k<5;k++){ c.fillStyle=r()>.5?'rgba(0,0,0,.18)':'rgba(255,235,200,.07)'; c.fillRect(x+2+((r()*(bw-3))|0),y+2+((r()*(BH-3))|0),1,1); }
      }
    }
    /* rodapé */
    c.fillStyle='#0a0705'; c.fillRect(0,floorY-1,W,2);
    /* chão isométrico */
    var TW=26, TH=13, fy=floorY+1;
    c.fillStyle='#14100d'; c.fillRect(0,fy,W,H-fy);
    for(var ry=0,yy=fy-TH/2;yy<H+TH;ry++,yy+=TH/2){
      for(var xx=(ry%2)*TW/2-TW;xx<W+TW;xx+=TW){
        var lv=20+r()*7; c.fillStyle='hsl(24,10%,'+lv+'%)';
        for(var j=-TH/2;j<=TH/2;j++){ var w=Math.round((TW/2)*(1-Math.abs(j)/(TH/2))); c.fillRect(Math.round(xx+TW/2-w+1),Math.round(yy+j),Math.max(0,w*2-1),1); }
        c.fillStyle='rgba(0,0,0,.35)';
        for(var j2=-TH/2;j2<=TH/2;j2++){ var w2=Math.round((TW/2)*(1-Math.abs(j2)/(TH/2))); c.fillRect(Math.round(xx+TW/2-w2),Math.round(yy+j2),1,1); c.fillRect(Math.round(xx+TW/2+w2-1),Math.round(yy+j2),1,1); }
      }
    }
    dark=document.createElement('canvas'); dark.width=W; dark.height=H; dx=dark.getContext('2d');
  }
  function layoutTorches(){
    var ty=Math.round(H*.46), side=Math.max(12,Math.round(W*.055));
    torches=[{x:side,y:ty,p:[]},{x:W-side,y:ty,p:[]}];
  }
  function resize(){
    W=cv.width=Math.ceil(innerWidth/S); H=cv.height=Math.ceil(innerHeight/S);
    buildWall(); layoutTorches(); frame(performance.now(),true);
  }
  function fcol(a){ return a<.18?'#fff4b8':a<.4?'#ffc542':a<.68?'#ee7a1e':'#912810'; }
  function frame(now,force){
    var f=.80+.13*Math.sin(now*.011)+.07*Math.sin(now*.029+1.3)+(Math.random()-.5)*(still?0:.07);
    if(still) f=.85;
    /* escuridão com buracos de luz */
    dx.globalCompositeOperation='source-over'; dx.fillStyle='rgba(3,2,2,.975)'; dx.fillRect(0,0,W,H);
    dx.globalCompositeOperation='destination-out';
    var g, R=Math.max(W*.36,80);
    torches.forEach(function(t){
      g=dx.createRadialGradient(t.x,t.y,1,t.x,t.y,R);
      g.addColorStop(0,'rgba(0,0,0,'+Math.min(1,f*1.05)+')'); g.addColorStop(.35,'rgba(0,0,0,'+(.62*f)+')'); g.addColorStop(1,'rgba(0,0,0,0)');
      dx.fillStyle=g; dx.fillRect(0,0,W,H);
    });
    g=dx.createRadialGradient(W/2,H*.5,4,W/2,H*.5,W*.55);
    g.addColorStop(0,'rgba(0,0,0,.20)'); g.addColorStop(1,'rgba(0,0,0,0)'); dx.fillStyle=g; dx.fillRect(0,0,W,H);
    cx.globalCompositeOperation='source-over';
    cx.drawImage(wall,0,0); cx.drawImage(dark,0,0);
    /* tom quente */
    cx.globalCompositeOperation='lighter';
    torches.forEach(function(t){
      g=cx.createRadialGradient(t.x,t.y,1,t.x,t.y,R*.8);
      g.addColorStop(0,'rgba(255,120,30,'+(.30*f)+')'); g.addColorStop(1,'rgba(255,90,20,0)');
      cx.fillStyle=g; cx.fillRect(0,0,W,H);
    });
    cx.globalCompositeOperation='source-over';
    /* vinheta */
    g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);
    g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.55)'); cx.fillStyle=g; cx.fillRect(0,0,W,H);
    /* tochas */
    torches.forEach(function(t,ti){
      cx.fillStyle='#1c1613'; cx.fillRect(t.x-1,t.y+1,3,13); cx.fillStyle='#2e2622'; cx.fillRect(t.x-1,t.y+1,1,13);
      cx.fillStyle='#3a312b'; cx.fillRect(t.x-4,t.y-1,9,3); cx.fillStyle='#4f443b'; cx.fillRect(t.x-4,t.y-1,9,1);
      cx.fillStyle='#14100e'; cx.fillRect(t.x-3,t.y+2,7,2);
      cx.fillStyle='#14100e'; cx.fillRect(t.x-3,t.y+13,7,2);
      if(!still){
        for(var n=0;n<6;n++){ var sx=(Math.random()*7-3.5); t.p.push({x:t.x+sx,y:t.y-1,vx:-sx*.04+(Math.random()-.5)*.2,vy:-(.6+Math.random()*.9),a:0,m:14+Math.random()*14}); }
        if(Math.random()<.12) t.p.push({x:t.x+(Math.random()*4-2),y:t.y-3,vx:(Math.random()-.5)*.8,vy:-(.8+Math.random()*.9),a:0,m:34+Math.random()*26,e:1});
      } else if(!t.p.length){ for(var q=0;q<40;q++) t.p.push({x:t.x+(Math.random()*5-2.5),y:t.y-1-Math.random()*13,vx:0,vy:0,a:Math.random()*.8,m:20});}
      t.p=t.p.filter(function(p){ return p.a<1; });
      t.p.forEach(function(p){
        if(!still){ p.a+=1/p.m; p.x+=p.vx+Math.sin((p.y+ti*7)*.4)*.12; p.y+=p.vy; if(!p.e){ p.vy*=.985; } }
        if(p.e){ cx.fillStyle=p.a<.6?'#ffb347':'#c4541c'; cx.fillRect(Math.round(p.x),Math.round(p.y),1,1); }
        else { cx.fillStyle=fcol(p.a); var sz=p.a<.5?3:p.a<.8?2:1; cx.fillRect(Math.round(p.x)-(sz>1?1:0),Math.round(p.y),sz,sz); }
      });
    });
    var ti=document.querySelector('#screen-menu .title'); if(ti) ti.style.filter='brightness('+(0.88+.18*f).toFixed(3)+')';
  }
  var last=0;
  function loop(now){
    if(now-last>=50){ last=now; if(isOpen()){ tick++; frame(now); drawSprites(); } }
    requestAnimationFrame(loop);
  }

  /* ---------- início ---------- */
  build(); paint(); resize();
  addEventListener('resize',function(){ clearTimeout(resize.t); resize.t=setTimeout(resize,120); });
  drawSprites();
  if(!still) requestAnimationFrame(loop);

})();
