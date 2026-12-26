// Rocks & Reasons • Neon Arcade. No game state writes or new random draws.
function createArcade(ctx, read) {
  'use strict';
  const $ = id => document.getElementById(id);
  const art = new Image(), jet = new Image();
  art.src = 'neon/orbit.webp';
  jet.src = 'neon/vector.webp';
  const sectors = [
    ["Earth’s orbit", '#59efff', '#102c93'], ['Lunar passage','#cfdbff','#506687'],
    ['Martian belt','#ff8059','#b42e38'], ['Jupiter storm','#ffca62','#b56a14'],
    ['Ice nebula','#90faff','#007ca5'], ['Toxic galaxy','#79ffb3','#008257'],
    ['Violet rift','#ee9aff','#7d1dca'], ['Supernova','#ff687d','#de3032'],
    ['Black hole','#ada0ff','#391290'], ['Event horizon','#ff577b','#ba0032']
  ];
  const chaos = {blast:['Rock blaster','#ffbb49'],brick:['Brick belt','#87adff'],
    hop:['Lane hop','#59fab5'],blade:['Blade guard','#ff69b5'],retro:['Arcade trilogy','#ffd65e'],trail:['Trail racer','#59e0ff'],rift:['Rift run','#b39bff'],boss:['Boss level','#ff5f6e']};
  const icon = path => '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
  const glyph = {
    bomb:'M12 5a8 8 0 1 0 5 3l-1-1 2-2-3-3-3 3ZM7 12q0-2 3-3M19 2l1-1m1 5h2',
    shield:'M12 2 3 5v6q1 7 9 11 8-4 9-11V5ZM8 11l3 3 5-6',
    slow:'M5 3h14M5 21h14M7 3v3q0 3 5 6-5 3-5 6v3m10-18v3q0 3-5 6 5 3 5 6v3M9 7h6m-6 11h6',
    trophy:'M6 3h12v5q0 7-6 8-6-1-6-8ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 16v5m-5 0h10',
    arrow:'M4 12h16m-7-7 7 7-7 7',
    sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3Zm13 1 6 6m0-6-6 6',
    pilot:'M12 3a4 4 0 1 0 .001 8A4 4 0 0 0 12 3ZM4 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2Z',
    help:'M12 2a10 10 0 1 0 .01 20A10 10 0 0 0 12 2ZM9 9a3 3 0 1 1 5 2.2Q12 12 12 14m0 3v.1'
  };
  const title = $('title').querySelector('.card');
  const intro = title.querySelector('p'), pilot = title.querySelector('.pilot');
  const help = document.createElement('dialog');
  help.id='guide';
  help.setAttribute('aria-labelledby','guideHeading');
  help.innerHTML='<form method="dialog"><h2 id="guideHeading">How to play</h2><button aria-label="Close instructions">×</button></form>';
  document.body.appendChild(help);
  help.append(intro,...title.querySelectorAll('.rule,.desk'),title.lastElementChild);
  title.querySelector('h1').outerHTML=`
    <div class="splash"><h1 aria-label="Rocks and Reasons"><span>Rocks <b>&amp;</b></span><strong>Reasons</strong></h1>
    <p>Fly with your reflexes. Survive with your brain.</p></div>
    <div class="hangar" aria-hidden="true"><div class="craft"><i></i><i></i><img alt="" src="neon/vector.webp"></div></div>`;
  pilot.querySelector('span').innerHTML=icon(glyph.pilot)+'Pilot';
  $('go').innerHTML='Launch · Voyage v'+document.querySelector('meta[name=application-version]').content+' '+icon(glyph.arrow);
  $('go').insertAdjacentHTML('afterend','<button id="how">'+icon(glyph.help)+' How to play</button>');
  $('how').onclick=()=>{help.showModal();help.scrollTop=0};
  $('title').insertAdjacentHTML('afterbegin','<div id="record">'+icon(glyph.trophy)+' Personal best <b></b></div>');
  $('hud').insertAdjacentHTML('beforeend','<div id="sector"></div><div id="track"><i></i></div>');
  $('st').insertAdjacentHTML('afterend','<div id="meter" aria-hidden="true"></div>');
  for(const b of $('bar').querySelectorAll('button'))b.insertAdjacentHTML('afterbegin',icon(glyph[b.dataset.k]));
  $('snd').insertAdjacentHTML('beforeend','<span id="speaker"></span>');
  $('qcat').parentNode.insertAdjacentHTML('beforebegin','<div id="protocol"></div>');
  $('qres').setAttribute('aria-live','polite');
  $('otitle').insertAdjacentHTML('beforebegin','<div class="eyebrow">Mission report</div>');
  $('over').querySelector('.stats').insertAdjacentHTML('beforeend',
    '<div><b id="accuracy"></b><span>Accuracy</span></div><div><b id="shaves"></b><span>Close calls</span></div><div><b id="rescues"></b><span>Revivals</span></div>');
  const sound=()=>{
    const s=$('snd');
    if(!$('speaker'))s.insertAdjacentHTML('beforeend','<span id="speaker"></span>');
    $('speaker').innerHTML=icon(s.getAttribute('aria-pressed')==='false'?glyph.mute:glyph.sound);
  };
  sound(); $('snd').addEventListener('click',sound);
  const pop=el=>{if(!a.calm && el.animate)el.animate([{transform:'scale(1)'},{transform:'scale(1.22)',offset:.28},{transform:'scale(1)'}],{duration:320})};
  // Motion feel: every speed effect reads one shared signal (the same smoothed value that stretches the shader stars),
  // so they rise and fall together. No state writes, no Math.random. ?motionFx=off disables all; ?motionFx=streaks,near,smear,ship keeps only those.
  const motion=(()=>{let q='';try{q=new URLSearchParams(location.search).get('motionFx')||''}catch(e){}
    const only=q&&q!=='off'?q.split(','):null;return k=>q!=='off'&&(!only||only.includes(k))})();
  const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
  let s1=0, s2=0, kickAt=-10, surgeAt=-10;
  let a=read(), prev={}, zone=0, zoneStart=-10, oldTint='', tint='', accent='', rewardAt=-10, shaveAt=-10, healAt=-10, hitAt=-10, impact=[0,0];
  function sync(){
    a=read();
    const {mode,state,score,tick,starN,lives,ot,level,period,flightT}=a;
    const active=state==='play'||state==='ready'||state==='crash'||state==='ease';
    if(state==='play' && prev.state==='play' && !mode && level>prev.level)surgeAt=tick;
    if(a.flame>prev.flame+.05)kickAt=tick;
    s1=a.calm?0:Math.min(1,Math.max(0,(a.warp||0)/1.1)+(state==='play'?.45*Math.max(0,1-(tick-surgeAt)/.9):0));
    s2=s1*s1;
    if(mode!==prev.mode)document.body.dataset.mode=mode||'';
    if(state!==prev.state){
      document.body.dataset.phase=state;
      if(state==='title'){
        $('record').querySelector('b').textContent=a.best;
        $('tstats').textContent=a.bank+' questions';
      }
      if(state==='quiz'){
        $('protocol').textContent=a.qMode==='bonus'?'Bonus transmission':'Emergency recovery';
        $('quiz').dataset.outcome='';
        $('quiz').dataset.type=a.qMode;
      }
      if(state==='crash'){hitAt=tick;impact=a.pos()}
      if(state==='ready' && prev.state==='quiz' && a.qAct==='revive')healAt=tick;
      if(state==='over'){
        const c=a.run?.c;
        $('accuracy').textContent=c?.accuracy_percent==null?'—':Math.round(c.accuracy_percent)+'%';
        $('shaves').textContent=c?.close_shaves||0;
        $('rescues').textContent=c?.revivals||0;
      }
      if((prev.state==='over'||prev.state==='title')&&state==='ready')healAt=rewardAt=shaveAt=hitAt=-10;
    }
    if(state==='quiz' && $('why').classList.contains('on') && !$('quiz').dataset.outcome){
      $('quiz').dataset.outcome=$('opts').querySelector('.no')?'miss':'right';
      $('protocol').textContent=a.qAct==='over'?'Signal lost':a.qMode==='bonus'?'Bonus result':'Systems restored';
    }
    const z=state==='title'?0:ot?9:level-1;
    if(!tint || zone!==z || mode!==prev.mode || prev.palI!==a.palI || prev.state!==state){
      const region=chaos[mode]||sectors[z];
      zone=z;
      const next=a.palI?a.P.pl[0]:mode?region[1]:region[2];
      if(tint!==next){oldTint=tint||next;tint=next;zoneStart=tick}
      accent=region[1];
      document.documentElement.style.setProperty('--beam',accent);
      $('sector').textContent=region[0];
      $('sector').hidden=$('track').hidden=!active;
    }
    if(active){
      const progress=ot?1:Math.min(1,Math.max(0,flightT/period-level+1));
      $('track').firstElementChild.style.transform='scaleX('+progress+')';
      if(score>prev.score)pop($('sc'));
      if(a.toastT>prev.toastT && a.toastMsg.startsWith('Close shave'))shaveAt=tick;
    }
    if(starN!==prev.starN || lives!==prev.lives || active!==prev.active){
      $('meter').innerHTML=Array.from({length:3},(_,i)=>'<i class="'+(starN>i?'lit':'')+'">★</i>').join('');
      if(active && (starN>prev.starN||lives>prev.lives)){
        rewardAt=tick;pop(lives>prev.lives?$('lv'):$('meter'));
      }
    }
    prev={state,mode,score,starN:active?starN:prev.starN,lives:active?lives:prev.lives,active,palI:a.palI,toastT:a.toastT,flame:a.flame,level};
  }
  // Build one small transparent planet texture per sector on demand. Keep only the current one.
  let globe, globeIndex=-1;
  function planet(i){
    if(globeIndex===i)return globe;
    globeIndex=i;
    globe=document.createElement('canvas');
    globe.width=globe.height=512;
    const g=globe.getContext('2d'), c=sectors[i][1], d=sectors[i][2], tau=2*Math.PI;
    g.translate(256,256);
    const halo=g.createRadialGradient(0,0,142,0,0,253);
    halo.addColorStop(0,c);halo.addColorStop(.22,d+'aa');halo.addColorStop(1,d+'00');
    g.fillStyle=halo;g.fillRect(-256,-256,512,512);
    if(i>=8){
      g.save();g.rotate(-.31);
      for(let j=0;j<13;j++){
        g.strokeStyle=j===5?'#fffbd2':j%2?c:d;
        g.lineWidth=j===5?5:1.8;g.beginPath();g.ellipse(0,0,170+j*6,37+j*1.5,0,0,tau);g.stroke();
      }
      g.restore();
      g.beginPath();g.arc(0,0,105,0,tau);g.fillStyle='#00000e';g.fill();
      g.lineWidth=3;g.strokeStyle=c;g.stroke();return globe;
    }
    g.beginPath();g.arc(0,0,157,0,tau);g.clip();
    const grad=g.createLinearGradient(-100,-120,80,115);
    grad.addColorStop(0,'#ffffff');grad.addColorStop(.07,c);grad.addColorStop(.61,d);grad.addColorStop(1,'#080d39');
    g.fillStyle=grad;g.fillRect(-160,-160,320,320);
    g.rotate(i*.36);
    for(let j=0;j<42;j++){
      const y=j*8-166,k=Math.sin(j*31.6)*19;
      g.beginPath();g.strokeStyle=j%3?'#18183d4f':'#f8fffb42';g.lineWidth=1+j%7;
      if(i===1||i===2){
        g.arc(Math.sin(j*171)*144,y,4+Math.abs(k),0,tau);g.fillStyle='#05072832';g.fill();
      }else{
        g.moveTo(-172,y);g.quadraticCurveTo(k,y+k*3,172,y+12);if(i===4)g.lineTo(25+k,-170);
      }
      g.stroke();
    }
    g.rotate(-i*.36);
    const shade=g.createRadialGradient(58,46,36,58,46,216);
    shade.addColorStop(0,'#060823f5');shade.addColorStop(.62,'#060822d9');shade.addColorStop(.91,'#0a133e55');shade.addColorStop(1,'#07123500');
    g.fillStyle=shade;g.fillRect(-160,-160,320,320);
    return globe;
  }
  function sky(){
    if(!art.naturalWidth)return false;
    const {W,H,fx,stars,u,calm,tick,palI,P,slowT}=a;
    const w=Math.max(W,H*art.width/art.height),h=w*art.height/art.width;
    const blend=calm?1:Math.min(1,(tick-zoneStart)/1.1);
    ctx.save();
    ctx.globalAlpha=P.light?.12:palI?.28:a.mode?.28:zone===8?.29:.49;
    const sectorMix=zone?blend:0;
    ctx.globalAlpha*=1-.76*sectorMix;
    ctx.drawImage(art,(W-w)*.86,(H-h)*.23,w,h);
    if(sectorMix && !palI && !a.mode){
      ctx.globalAlpha=.76*sectorMix;
      const size=Math.min(H*.76,W*1.04);
      ctx.save();ctx.translate(W*.77,H*.24);
      if(!calm)ctx.rotate(Math.sin(tick*.13)*.09);
      ctx.drawImage(planet(zone),-.5*size,-.5*size,size,size);
      ctx.restore();
    }
    ctx.globalAlpha=1;
    if(!P.light){
      const grad=ctx.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,'#040522b8');grad.addColorStop(.3,'#05072200');grad.addColorStop(.8,'#05072200');grad.addColorStop(1,'#030524b3');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
      for(const [c,f] of [[oldTint,1-blend],[tint,blend]]){
        if(f<=0)continue;
        const g=ctx.createLinearGradient(0,0,W,H);
        g.addColorStop(0,c+'99');g.addColorStop(.56,c+'18');g.addColorStop(1,c+'88');
        ctx.fillStyle=g;ctx.globalAlpha=f;ctx.fillRect(0,0,W,H);
      }
      ctx.globalAlpha=1;
    }
    ctx.fillStyle=P.star;
    for(const s of stars){
      const r=Math.max(.7,s.s*u*s.z);
      ctx.globalAlpha=.25+s.z;
      ctx.fillRect(s.x*u,s.y*u,r*(slowT&&!calm?10:1.25),r);
    }
    if(s2>.02 && motion('streaks'))lines(28,0,.9,1.5,4+30*s2,.2,.2+.55*s1,0);
    ctx.restore();return true;
  }
  // Speed lines sharing the game's scroll: far ones behind the rocks, a few soft near ones along the top and bottom edges.
  function lines(n,seed,par0,parK,len,thick,alpha,edge){
    const {W,H,u}=a,span=W/u+len*3+20;
    for(let i=0;i<n;i++){
      const h=hash(seed+i*3.7),par=par0+parK*hash(seed+i*1.3+5),l=len*(.5+h);
      const x=(span-((a.scroll*par+hash(seed+i*7.1+2)*span)%span)-l*1.5-10)*u;
      const y=(edge?(i%2?100-h*edge:h*edge):hash(seed+i*2.9+1)*100)*u;
      const g=ctx.createLinearGradient(x,0,x+l*u,0),c=i%3?'#ffffff':accent||'#59efff';
      g.addColorStop(0,c);g.addColorStop(1,c+'00');
      ctx.globalAlpha=alpha*(.45+.55*hash(seed+i*5.3+9));
      ctx.fillStyle=g;ctx.fillRect(x,y,l*u,Math.max(1,thick*u*(.6+.8*h)));
    }
    ctx.globalAlpha=1;
  }
  function ship(length){
    if(!jet.naturalWidth)return false;
    const on=!a.calm && motion('ship'),k=on?Math.max(0,1-(a.tick-kickAt)/.2):0,f=on?s2:0;
    ctx.scale(1+.09*k*k+.04*f,1-.07*k*k-.02*f); // thrust kick and a slight stretch at speed
    if(f>.1){
      for(const j of [2,1]){ctx.globalAlpha=.2*s1/j;ctx.drawImage(jet,-3.85-j*1.15*f,-2.12,8.11,4.24)}
      ctx.globalAlpha=1;
    }
    if(length){
      for(const y of [-.38,.38]){
        const l=a.calm?2.6:length*(1+.8*f+.5*k);
        const grad=ctx.createLinearGradient(-2.9,0,-3.2-l,0);
        grad.addColorStop(0,'#ffffff');grad.addColorStop(.23,'#46ffff');grad.addColorStop(.62,'#2f91ff');grad.addColorStop(1,'#8130ff00');
        ctx.fillStyle=grad;
        ctx.beginPath();ctx.moveTo(-2.92,y-.35);ctx.lineTo(-3.4-l,y);ctx.lineTo(-2.92,y+.35);ctx.fill();
      }
    }
    ctx.drawImage(jet,-3.85,-2.12,8.11,4.24);
    return true;
  }
  const mineral=['#141433','#231e4c','#393166','#514281','#695595','#9685be','#b1a4de','#dbd7ff'];
  const face=(points,c)=>{
    ctx.fillStyle=c;ctx.beginPath();
    for(const p of points)ctx.lineTo(...p);
    ctx.closePath();ctx.fill();
  };
  function rock(x,y,r,k){
    if(!k.cr || a.palI)return false; // retain the original prism colours
    if(x<-r*1.2||x>a.W+1.2*r||y<-1.2*r||y>a.H+r*1.2)return true;
    const outer=[],inner=[],n=k.pts.length,tau=Math.PI*2;
    if(s2>.06 && !a.mode && motion('smear')){ // faint tail on the side the rock came from
      const l=r*(1.1+1.9*s2),g=ctx.createLinearGradient(x,0,x+l,0),c=accent||'#8375d6';
      g.addColorStop(0,c+'40');g.addColorStop(.4,c+'1c');g.addColorStop(1,c+'00');
      ctx.globalAlpha=Math.min(1,s1*1.3);ctx.fillStyle=g;
      ctx.beginPath();ctx.moveTo(x,y-r*.7);ctx.lineTo(x+l,y-r*.22);ctx.lineTo(x+l,y+r*.22);ctx.lineTo(x,y+r*.7);ctx.fill();
      ctx.globalAlpha=1;
    }
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.rotate(k.rot);
    const angle=-2.28-k.rot,center=[.17*Math.cos(angle),.17*Math.sin(angle)];
    for(let i=0;i<n;i++){
      const t=i*tau/n,f=k.pts[i],d=.32+.39*(k.pts[(i+4)%n]-.55);
      outer.push([f*Math.cos(t),f*Math.sin(t)]);
      inner.push([center[0]+d*Math.cos(t+.19),center[1]+d*Math.sin(t+.19)]);
    }
    face(outer,'#241b49');
    for(let i=0;i<n;i++){
      const j=(i+1)%n,t=(i+.5)*tau/n,v=Math.cos(t-angle),f=k.pts[i];
      face([outer[i],outer[j],inner[j],inner[i]],mineral[Math.round(2.8+2.8*v)]);
      face([outer[i],outer[j],inner[i]],mineral[Math.round(2.5+2.5*v+(f-.78)*4)]);
      face([inner[i],inner[j],center],mineral[Math.round(3.4+1.4*v+(f-.9)*6)]);
      ctx.strokeStyle=v>.42?'#c4e9ff':v<-.48?'#ac68ff':'#8375d6';
      ctx.lineWidth=v>.42?.044:.028;ctx.beginPath();ctx.moveTo(...outer[i]);ctx.lineTo(...outer[j]);ctx.stroke();
    }
    for(const [cx,cy,s] of k.cr){
      ctx.beginPath();ctx.ellipse(cx,cy,s,s*.62,.75,0,tau);
      ctx.fillStyle='#141233a1';ctx.fill();ctx.beginPath();ctx.ellipse(cx,cy,s,s*.62,.75,.05,2.6);
      ctx.strokeStyle='#d4c8ff9a';ctx.lineWidth=.025;ctx.stroke();
    }
    const j=Math.floor(k.pts[1]*32)%n;
    ctx.beginPath();ctx.moveTo(...outer[j]);ctx.lineTo(...inner[j]);ctx.lineTo(...inner[(j+1)%n]);ctx.lineTo(...center);
    ctx.strokeStyle=zone>=6?'#ff8058':zone>=2?accent+'d0':'#2b2355';ctx.lineWidth=zone>=6?.044:.021;ctx.stroke();
    ctx.restore();return true;
  }
  function field(){
    const {u,tick,shieldT,calm,W,H}=a;
    if(s2>.05 && !a.mode && motion('near'))lines(7,40,2.3,1.2,10+36*s2,.34,.07+.17*s1,24);
    if(calm && !shieldT)return;
    const [x,y]=a.pos();
    ctx.save();ctx.translate(x*u,y*u);ctx.scale(u,u);
    if(shieldT>0){
      ctx.lineWidth=.17;ctx.strokeStyle='#84ffff';
      ctx.save();ctx.rotate(calm?0:tick*.7);
      for(let i=0;i<6;i++){
        ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(3.05,-1.7);
        ctx.lineTo(3.05,1.7);ctx.lineTo(4.4,2.53);ctx.stroke();
      }
      ctx.restore();
    }
    if(!calm){
      const t=tick-healAt,h=tick-hitAt,m=tick-shaveAt,q=(tick-rewardAt)/.6;
      if(t<.7){
        ctx.globalAlpha=1-t/.7;ctx.strokeStyle='#73ffdc';ctx.lineWidth=.22;
        for(let i=0;i<3;i++){
          ctx.beginPath();ctx.arc(0,0,10-10*t,t*5+i*2.094,t*5+i*2.094+1.7);ctx.stroke();
        }
        if(jet.naturalWidth){
          ctx.save();ctx.beginPath();ctx.rect(-4,-2.1,8*t/.7,4.2);ctx.clip();
          ctx.drawImage(jet,-3.65,-2,7.94,4);ctx.restore();
        }
      }
      if(h<.62){
        ctx.save();ctx.translate(impact[0]-x,impact[1]-y);
        ctx.globalAlpha=1-h/.62;
        for(let i=0;i<12;i++){
          ctx.rotate(Math.PI/6);
          const d=h*(12+i%4*4);
          face([[d,0],[d+.85,.25],[d+.32,-.55]],['#fff','#ff4b75','#60eaff'][i%3]);
        }
        ctx.restore();
      }
      if(m<.5){
        ctx.globalAlpha=1-m*2;ctx.fillStyle='#ffd65e';
        for(let i=0;i<10;i++)ctx.fillRect(-2-m*(11+i),Math.sin(i*7)*(2+m*8),1,.22);
      }
      if(q<1){
        ctx.globalAlpha=1-q*q;ctx.fillStyle='#ffdf70';ctx.textAlign='center';ctx.font='4px sans-serif';
        ctx.fillText('★',(5-x)*q,(H/u-4-y)*q-6*Math.sin(q*Math.PI));
      }
      if(a.lives>0 && q<1 && a.starN===0){
        ctx.globalAlpha=1-q*q;
        ctx.fillStyle='#ff749d';
        for(const sign of [-1,1])ctx.fillText('★',(5-x)*q+sign*(1-q)*7,(H/u-4-y)*q-7*Math.sin(q*Math.PI));
      }
    }
    ctx.restore();
  }
  return {sync,sky,ship,rock,field};
}
