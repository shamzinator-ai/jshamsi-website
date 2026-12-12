(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover:hover) and (pointer:fine)');
  const hero = $('.studio-home'), portrait = $('.portrait'), figure = $('.hero-with-susie');
  const clip = $('#hero-founder-clip'), sky = $('.sky canvas'), end = $('#contact canvas');
  const icons = all('.proof canvas');
  const tau = 2 * Math.PI, {cos,sin,abs} = Math;
  const clamp = (v,a,b) => Math.max(a,Math.min(v,b));
  function surface(canvas,maxDpr=1.8) {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    const d=Math.min(maxDpr,devicePixelRatio,2450/Math.max(w,h));
    canvas.width=Math.round(w*d); canvas.height=Math.round(h*d);
    const ctx=canvas.getContext('2d');
    ctx.scale(d,d);
    return {ctx,w,h};
  }
  function circle(c,x,y,r,fill) {
    c.fillStyle=fill; c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
  }
  function glow(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,'rgba(51,12,148,0)');
    circle(c,x,y,r,g);
  }
  function star(c,x,y,r) {
    glow(c,x,y,r*2.7,'#8856ff8c');
    c.save(); c.translate(x,y); c.fillStyle='#f4efff';
    c.beginPath(); c.moveTo(0,-r*1.35);
    c.quadraticCurveTo(.05*r,-.06*r,r,0); c.quadraticCurveTo(.05*r,.06*r,0,r*1.35);
    c.quadraticCurveTo(-.05*r,.06*r,-r,0); c.quadraticCurveTo(-.05*r,-.06*r,0,-r*1.35);
    c.fill(); c.restore();
  }
  // Seeded galactic dust stays still when the browser's address bar resizes.
  function paintSky(canvas,footer=false) {
    const {ctx:c,w,h}=surface(canvas,1.6);
    let seed=313;
    function rand() { seed=seed*16807%2147483647; return seed/2147483647 }
    const mobile=w<=700;
    const bounds=canvas.getBoundingClientRect(), center=figure.getBoundingClientRect();
    const x0=footer?w*.8:center.x+center.width/2-bounds.x;
    const y0=footer?h*.8:center.y+center.height/2-bounds.y;
    c.globalCompositeOperation='lighter';
    for (let i=0;i<w*h/680;i++) {
      const x=rand()*w,y=rand()*h,r=.25+rand()**6*1.05;
      c.globalAlpha=(.16+.74*rand())*((mobile?y<y0-170:x<w*.47)?.46:1);
      circle(c,x,y,r,i%2?'#c9baff':'#ffffff');
      if(r>1.13) glow(c,x,y,5,'#8754fa99');
    }
    c.globalAlpha=1;
    if (footer) {
      const low=matchMedia('(max-width:800px)').matches;
      const x=low?w-$('.lookout').clientWidth*.81:w*.635;
      const y=low?h-$('.lookout').clientWidth*.36:h*.31;
      star(c,low?w*.88:w*.85,low?h-82:h*.21,7);
      star(c,low?x+48:w*.94,low?y+12:h*.36,4);
      glow(c,x,y,70,'#b19bff70');
      c.save();c.translate(x,y);c.rotate(-.56);
      if(low) c.scale(.72,.72);
      c.beginPath();c.arc(0,0,22,.22*Math.PI,1.53*Math.PI);
      c.bezierCurveTo(-8,-4,1,8,22*cos(.22*Math.PI),22*sin(.22*Math.PI));
      c.fillStyle='#fff3e2';c.fill();c.restore();
    } else {
      star(c,x0-center.width*.85,y0-center.height*.45,6);
      star(c,x0+center.width*.84,y0+center.height*.35,8);
      if(!mobile) star(c,w*.51,h*.18,4);
    }
    // A luminous band of fine individual strands, with a diffuse underglow.
    const radius=footer?Math.max(w*.56,430):center.width*2;
    const height=footer?h*.7:center.height;
    const path=(t,s)=>y0+height*(.51-.46*t-.57*t*t+.15*sin(4*t+.3)
      +s*(.14+.18*cos(3*t+.15))+.03*sin(7*t+s*4));
    c.save();
    const start=footer?-1.45:mobile?-1.04:-1.42;
    const band=c.createLinearGradient(x0+radius*start,0,x0+radius*1.06,0);
    ['#4c27e000','#5e47fd9c','#8b54ff','#f0abff','#886bff','#563bea00'].forEach((v,i)=>band.addColorStop(i/5,v));
    function strand(s,alpha,width) {
      c.beginPath();
      for(let t=start;t<1.12;t+=.012) c.lineTo(x0+t*radius,path(t,s));
      c.lineWidth=width;c.strokeStyle=band;c.globalAlpha=alpha;c.stroke();
    }
    for(let n=0;n<10;n++) strand(0,.026,15+n*n*2.5);
    for(let i=0;i<104;i++) {
      const s=rand()*2-1;
      strand(s,.03+.12*(1-abs(s))**4,.4+rand()*.74);
    }
    strand(.03,.4,1);strand(-.17,.24,.6);
    const count=footer?2000:mobile?4300:9600;
    for(let i=0;i<count;i++) {
      const t=start+rand()*(1.15-start),s=(rand()-.5)*rand()*2.6;
      const x=x0+t*radius,y=path(t,s)+(rand()-.5)*height*.57*rand()**2;
      c.globalAlpha=rand()**2*.8*clamp((t-start)*1.1,0,1);
      c.fillStyle=i%3?'#ae85ff':'#fff1f4';
      const size=.4+rand()**7*1.5;
      c.fillRect(x,y,size,size);
    }
    c.restore();
  }
  // Cache the lit surfaces. Only position and apparent size change with depth.
  function pearl(colors) {
    const a=document.createElement('canvas'); a.width=a.height=192;
    const c=a.getContext('2d'),g=c.createRadialGradient(55,37,0,87,85,87);
    colors.forEach((color,i)=>g.addColorStop([0,.24,.47,.7,.86,1][i],color));
    circle(c,96,96,80,g);
    c.save(); c.clip(); c.translate(96,96);c.rotate(-.62);
    const shade=c.createLinearGradient(0,-68,0,80);
    ['#ffffff00','#ffffff07','#ffffff65','#ffffff02','#fff0'].forEach((v,i)=>shade.addColorStop([0,.19,.23,.32,1][i],v));
    c.fillStyle=shade;c.fillRect(-90,-85,180,180);
    c.strokeStyle='#fff9';c.lineWidth=2;c.beginPath();c.arc(0,0,78,3.55,5.6);c.stroke();
    c.restore();
    glow(c,54,41,19,'#ffffffdc');
    return a;
  }
  const violet=pearl(['#ffffff','#decbff','#9963ff','#4611a6','#270958','#bc87ff']);
  const ice=pearl(['#fffaff','#e7e4ff','#9dadff','#4433bb','#160942','#99ddff']);
  const pink=pearl(['#ffffff','#ffe1fa','#ff99d8','#9520a0','#400960','#ffb6e7']);
  let back,front,unit;
  function orbit(t,dx,dy,travel) {

    for (const {ctx:c,w,h} of [back,front]) {
      c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(unit,unit);
    }
    // Project tilted circular trajectories through a perspective camera.
    function project(a,r,tilt,bank) {
      const x=r*cos(a), y=r*sin(a)*sin(tilt), z=r*sin(a)*cos(tilt);
      // Moving the viewpoint shifts near objects more than distant ones.
      const lens=5-.4*travel;
      const scale=lens/(lens-z);
      return [(x*cos(bank)-y*sin(bank))*scale,(x*sin(bank)+y*cos(bank)-travel*z*.095)*scale,z,scale];
    }
    for(const [i,r,tilt,roll] of [[0,1.12,.355,-.46],[1,1.21,.348,-.48],[2,1.065,.74,.65]]) {
      const angle=roll+.058*sin(t*.29+i*.4)+dx*.085+travel*.18;
      const position=a=>project(a,r,tilt+.04*cos(t*.34)+dy*.085,angle);
      for(let side=0;side<2;side++) {
        const c=(side?back:front).ctx;
        if(i===2&&!side) continue;
        c.beginPath();
        for(let j=0;j<=96;j++) {
          const [x,y]=position(Math.PI*(side+j/96));c.lineTo(x,y);
        }
        const gradient=c.createLinearGradient(-1,.5,1,-.5);
        gradient.addColorStop(0,'#b092ff');gradient.addColorStop(.38,'#fff5ff');
        gradient.addColorStop(.72,'#bf98ff');gradient.addColorStop(1,'#ffe7ff');
        c.strokeStyle=gradient;c.globalAlpha=[.84,.34,.24][i];c.lineWidth=(i===0?1.18:.84)/unit;c.stroke();
        if(i===0) {c.globalAlpha=.15;c.lineWidth=5/unit;c.strokeStyle='#c397ff';c.stroke()}
        c.globalAlpha=1;
      }
      const moons=i===0?[[2.72,.108,violet],[.27,.042,ice],[5,.025,pink]]:
                  i===1?[[3.47,.033,ice],[.94,.018,pink]]:[[5.26,.126,ice],[3.76,.025,violet]];
      for(const [start,size,texture] of moons) {
        const a=i===2?start+.17*sin(t*.31)-travel*.19:start+.31*sin(t*.32+i*.74)+travel*.29;
        const [x,y,z,scale]=position(a),radius=size*scale;
        const c=(z<0?back:front).ctx;
        glow(c,x,y,radius*1.8,'#bc78ff78');
        c.drawImage(texture,x-radius*1.2,y-radius*1.2,radius*2.4,radius*2.4);
      }
      if (i<2) {
        const a=travel*.85+t*(i?-.55:.46)+.15+i;
        for(let j=0;j<24;j++){
          const [x,y,z]=position(a+(i?1:-1)*j*.009);
          const c=(z<0?back:front).ctx;
          c.globalAlpha=1-j/24;
          if(!j) star(c,x,y,.026);
          else circle(c,x,y,.005,'#ffeaff');
          c.globalAlpha=1;
        }
      }
    }
    back.ctx.restore();front.ctx.restore();
    portrait.style.transform='translate3d('+dx*9+'px,'+(dy*7+4*sin(t*.9))+'px,'+(-54*travel)+'px) rotateY('+(-7+dx*13+travel*15)+'deg) rotateX('+(-dy*10+travel*9)+'deg) rotateZ('+(2.8+sin(t*.66)*.85)+'deg)';
  }
  // Three small rotating wire sculptures, depth-sorted before drawing.
  let models=[];
  function sculpture({ctx:c,w,h},index,t) {
    const paths=[], spin=t*.27+index*.54;
    c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(w*.46,w*.46);
    function add(points) {
      let depth=0;
      const vertices=points.map(([x,y,z])=>{
        const u=x*cos(spin)-z*sin(spin),v=x*sin(spin)+z*cos(spin);
        const b=.52+.23*sin(t*.25),py=y*cos(b)-v*sin(b),pz=y*sin(b)+v*cos(b);
        const scale=4.5/(4.5-pz);depth+=pz;
        return [(u*.9+py*.435)*scale,(py*.9-u*.435)*scale];
      });
      paths.push([depth/vertices.length,vertices]);
    }
    const n=[24,13,29][index];
    for(let i=0;i<n;i++) {
      const a=tau*i/n,ring=[];
      for(let j=0;j<=36;j++){
        const b=tau*j/36;
        if(index===0) {
          const r=.63+.35*cos(b);
          ring.push([r*cos(a),.35*sin(b),r*sin(a)]);
        } else if(index===1) {
          const k=a*.57, x=.67*Math.sign(cos(b))*abs(cos(b))**.39, z=.67*Math.sign(sin(b))*abs(sin(b))**.39;
          ring.push([x*cos(k)-z*sin(k),1.1*(i/n-.45),x*sin(k)+z*cos(k)]);
        } else {
          const r=.71+.22*cos(b);
          ring.push([r*cos(a),.32*sin(a*3)+.22*sin(b),r*sin(a)]);
        }
      }
      add(ring);
    }
    const g=c.createLinearGradient(-.5,-.8,.48,.72);
    g.addColorStop(0,'#fffaff');g.addColorStop(.34,'#c7acff');g.addColorStop(.63,'#8053fc');g.addColorStop(1,'#d6a4ff');
    c.strokeStyle=g;c.lineWidth=.038;
    for(const [depth,vertices] of paths.sort((a,b)=>a[0]-b[0])) {
      c.globalAlpha=clamp(.73+depth*.65,.22,1);
      c.beginPath();for(const p of vertices)c.lineTo(...p);
      c.closePath();c.fillStyle='#281a58b0';c.fill();c.stroke();
    }
    c.restore();
  }
  // A postcard from LA to London, drawn once at the actual display size.
  const coast = $('.coast canvas');
  function cityscape() {
    const {ctx:c,w,h}=surface(coast,2);
    c.scale(w/560,h/310);
    let seed=451;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    function rect(x,y,width,height,fill) {
      c.fillStyle=fill;c.fillRect(x,y,width,height);
    }
    function stroke(x,y,X,Y,color,width=1) {
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
    }
    function shape(path,color) {c.fillStyle=color;c.fill(new Path2D(path))}
    function grad(...stops) {
      const g=c.createLinearGradient(0,0,0,310);
      stops.forEach(([p,v])=>g.addColorStop(p,v));return g;
    }
    const ink='#110d2b',far='#3c2671',near='#20133f';
    rect(0,0,560,310,grad([0,'#100e2a'],[.3,'#41288d'],[.52,'#9b54c6'],[.7,'#ffae93'],[.75,'#a172ee'],[1,ink]));
    for(let i=0;i<172;i++) circle(c,rand()*560,rand()*166,rand()**3+.28,'#ebdef9b3');
    glow(c,148,179,166,'#ff8779');
    glow(c,388,190,193,'#805dfa');
    circle(c,147,174,40,'#ffe6bc');
    for(let i=0;i<38;i++) {
      const y=118+rand()*85;
      c.beginPath();c.ellipse(560*rand(),y,rand()*97,.3+rand()*2,-.03,0,tau);c.fillStyle=i%3?'#efadcc49':'#a581f441';c.fill();
    }
    star(c,303,78,5);star(c,448,41,3);star(c,114,74,4);
    shape('M0 153L44 138L72 160L101 155L130 168L140 166L191 186L248 166L280 174L309 172L370 191L425 175L560 181V232H0Z','#784699');
    shape('M0 174L46 163L108 194L155 176L163 181L188 176L244 197H560V232H0Z','#543584');
    function tower(x,top,width,color) {
      rect(x,top,width,232-top,color);
      for(let i=top+4;i<228;i+=5)for(let j=x+2;j<x+width-2;j+=4){
        if(rand()<.39)rect(j,i,1.8,2,rand()<.3?'#ffdcac':'#baa4fc9c');
      }
    }
    for(let i=0;i<560;i+=10) tower(i,186+rand()*36,11+rand()*13,far);
    tower(86,160,14,near);tower(113,146,18,near);tower(139,168,16,near);
    tower(162,118,17,near);tower(165,112,11,near);tower(167,109,7,near);
    stroke(170,109,170,97,near,2);tower(180,138,21,near);tower(206,159,16,near);
    shape('M223 213V152L239 142V218M467 209L484 94L493 213Z',near);
    stroke(484,110,482,199,'#ae86ff',1.4);
    const wheel='#28134a';
    c.lineWidth=3;c.strokeStyle=wheel;c.beginPath();c.arc(341,168,50,0,tau);c.stroke();
    for(let i=0;i<32;i++) {
      const x=cos(tau*i/32),y=sin(tau*i/32);
      stroke(341,168,341+50*x,168+50*y,'#503070',.68);
      circle(c,341+52*x,168+52*y,2.9,wheel);
      circle(c,341+52*x,167+52*y,1.35,'#ffeafa');
    }
    stroke(341,168,320,231,wheel,4);stroke(341,168,362,231,wheel,4);circle(c,341,168,5,'#f4b6ce');
    for(let i=0;i<560;i+=12) tower(i,204+rand()*15,13+rand()*8,near);
    shape('M405 219V134H403L408 123V112H405L412 99V91L417 66L422 91V99L429 112H426V123L431 134H429V219Z',ink);
    rect(404,133,26,29,ink);rect(409,116,16,5,'#ebb4af');
    for(let i=411;i<425;i+=4)rect(i,114,2,8,ink);
    circle(c,417,147,9.7,'#ffd29a');circle(c,417,147,8,'#fff3c6');
    stroke(417,147,417,140,ink,1.7);stroke(417,147,422,149,ink,1.4);
    for(let i=408;i<428;i+=5)rect(i,164,2.2,47,far);
    tower(428,193,84,ink);
    for(let i=432;i<510;i+=11) shape('M'+i+' 194l3 -10 3 10Z',ink);
    rect(0,227,560,7,ink);
    rect(0,234,560,76,grad([.75,'#c889db'],[.85,'#6944a4'],[1,'#1d173e']));
    for(let i=0;i<1500;i++) {
      const x=rand()*560,y=rand()*76;
      rect(x,234+y,rand()*21,rand()*1.7,abs(x-145)<rand()*83?'#ffdab67d':rand()<.3?'#d4c3ff4a':'#1b113a55');
    }
    shape('M0 198Q63 210 80 230L153 246L79 256L100 265L178 286L118 286L248 310H0ZM560 212L504 229L472 233L521 244L455 267L484 270L348 310H560Z',ink);
    function palm(x,y,k,lean) {
      c.save();c.translate(x,y);c.scale(k,k);c.rotate(lean);
      shape('M-7 0Q4 -87 -6 -155H-2Q11 -85 5 0Z',ink);
      c.translate(-4,-151);
      for(let j=0;j<10;j++) {
        c.save();c.rotate(j*tau/10+.1);
        const length=34+rand()*31;
        for(let i=0;i<length;i+=1.2){
          const u=i/length,Y=-14*sin(u*3.4),len=sin(u*3.14)*12;
          stroke(i,Y,i+5,Y+len*rand()+4,ink,2);
          stroke(i,Y,i+5,Y-len*rand()*.45,ink,1.8);
        }
        c.restore();
      }
      c.restore();
    }
    palm(30,250,1.06,.13);palm(77,254,.62,-.1);palm(545,267,.65,-.06);
    c.save();c.setLineDash([2,7]);c.strokeStyle='#fce8ff9c';c.lineWidth=1.2;
    c.beginPath();c.moveTo(184,82);c.quadraticCurveTo(287,-16,395,75);c.stroke();c.restore();
    for(const [x,y] of [[184,82],[395,75]]) {glow(c,x,y,13,'#e7c9ff');circle(c,x,y,3,'#fff')}
  }
  // A quiet, replayable trail. No audio, tracking events or additional downloads.
  const paw=$('.paw');
  paw.hidden=false;
  paw.addEventListener('click',()=>{
    all('.print').forEach(el=>el.remove());
    const stamps=reduced.matches?5:16;
    for(let i=0;i<stamps;i++){
      const a=-.25+(reduced.matches?i*.33:i*.365);
      const mark=paw.querySelector('svg').cloneNode(true);
      mark.classList.add('print');
      const x=50+cos(a)*(i%2?80:74);
      const y=50-(sin(a)*(i%2?61:63));
      const rot='rotate('+(-a*180/Math.PI-16)+'deg)';
      mark.style.cssText='top:'+y+'%;left:'+x+'%;transform:'+rot;
      figure.append(mark);
      if (reduced.matches) {setTimeout(()=>mark.remove(),1800);continue}
      const anim=mark.animate([
        {opacity:0,transform:rot+' scale(.25)'},
        {offset:.16,opacity:1,transform:rot+' scale(1.15)'},
        {offset:.36,opacity:1,transform:rot+' scale(1)'},
        {opacity:0,transform:rot+' scale(.65)'}
      ],{duration:1150,delay:i*93,fill:'both'});
      anim.onfinish=()=>mark.remove();
    }
  });
  const demo=$('.film video'), start=$('.premiere');
  function coverDemo() {
    demo.controls=false;start.hidden=false;
  }
  coverDemo();
  start.addEventListener('click',()=>{
    start.hidden=true;
    demo.controls=true;
    demo.focus({preventScroll:true});
    demo.play().catch(()=>{demo.controls=true});
  });
  demo.addEventListener('ended',()=>{demo.load();coverDemo()});
  let px=0,py=0,dx=0,dy=0,time=0,last=0,frame=0;
  const proof=$('.proof');
  let runway=1;
  let showHero=true,showProof=true,lastSculpture=-1;
  function draw() {
    if(showHero) {
      const travel=reduced.matches ? 0 : clamp(scrollY/runway,0,1);
      orbit(time,dx,dy,travel);
      sky.style.transform='translate3d('+(-dx*10)+'px,'+(travel*runway*.15-dy*9)+'px,0) scale(1.04)';
      figure.style.transform='translate3d(0,'+(travel*unit*.094)+'px,0)';
    }
    if(showProof && (time-lastSculpture>=.05 || reduced.matches)) {
      models.forEach((m,i)=>sculpture(m,i,time));
      lastSculpture=time;
    }
  }
  function tick(now) {
    frame=requestAnimationFrame(tick);
    if(now-last<31) return;
    time+=Math.min(.06,(now-last)/1000);last=now;
    dx+=(px-dx)*.11;dy+=(py-dy)*.11;
    draw();
  }
  function sync() {
    cancelAnimationFrame(frame);
    const play=!document.hidden&&!reduced.matches;
    if(play&&showHero) clip.play().catch(()=>{});
    else clip.pause();
    if(play&&(showHero||showProof)) frame=requestAnimationFrame(tick);
    else {px=py=dx=dy=0;draw()}
  }
  function resize() {
    unit=figure.clientWidth;
    runway=Math.max(1,hero.offsetHeight);
    back=surface($('.rings'));front=surface($('.satellites'));
    lastSculpture=-1;
    models=icons.map(c=>surface(c,2));paintSky(sky);paintSky(end,true);cityscape();draw();
  }
  clip.muted=true;
  resize();sync();
  if('IntersectionObserver' in window) {
    const active=new IntersectionObserver(entries=>{
      for(const entry of entries) {
        if(entry.target===hero) showHero=entry.isIntersecting;
        else showProof=entry.isIntersecting;
      }
      sync();
    });
    active.observe(hero);active.observe(proof);
    const reveal=new IntersectionObserver(entries=>{
      for(const e of entries) {
        if(!e.isIntersecting) continue;
        reveal.unobserve(e.target);
        if(!reduced.matches && e.boundingClientRect.top>100) {
          e.target.animate([{opacity:.35,transform:'perspective(1100px) translateY(22px) rotateX(4deg)'},{opacity:1,transform:'none'}],
          {duration:620,easing:'cubic-bezier(.2,.75,.22,1)'});
        }
      }
    });
    all('.studio-section-title,.section-title,.studio-work>*,.portfolio-media-grid,.career-list li,.studio-callout').forEach(el=>reveal.observe(el));
  }
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  hero.addEventListener('pointermove',e=>{
    if(!pointer.matches||reduced.matches) return;
    const b=figure.getBoundingClientRect();
    px=clamp((e.clientX-b.x-b.width/2)/b.width,-1,1);
    py=clamp((e.clientY-b.y-b.height/2)/b.height,-1,1);
  });
  hero.addEventListener('pointerleave',()=>{px=py=0});
  all('.studio-project,#writing .portfolio-media-card,.entrepreneur-card,#speaking .portfolio-media-card').forEach(card=>{
    card.addEventListener('pointermove',e=>{
      if(reduced.matches||!pointer.matches) return;
      const b=card.getBoundingClientRect();
      card.style.setProperty('--ry',((e.clientX-b.x)/b.width-.5)*6+'deg');
      card.style.setProperty('--rx',(.5-(e.clientY-b.y)/b.height)*6+'deg');
    });
    card.addEventListener('pointerleave',()=>{card.style.removeProperty('--rx');card.style.removeProperty('--ry')});
  });
  const progress=$('.reading-progress');
  // The far sky drifts behind Soozie as the contact panel enters.
  let driftFrame=0;
  function drift(){
    driftFrame=0;
    const rect=end.parentElement.getBoundingClientRect();
    const phase=clamp((innerHeight-rect.top)/(rect.height+innerHeight),0,1);
    end.style.transform=reduced.matches?'none':'translateY('+((phase-.26)*9)+'%)';
  }
  reduced.addEventListener('change',drift);
  function scrollProgress() {
    if(!driftFrame) driftFrame=requestAnimationFrame(drift);
    progress.style.setProperty('--progress',clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight),0,1));
  }
  scrollProgress();addEventListener('scroll',scrollProgress,{passive:true});
  let scheduled;
  function queueResize() {
    cancelAnimationFrame(scheduled);
    scheduled=requestAnimationFrame(()=>{resize();scrollProgress()});
  }
  if('ResizeObserver' in window) {
    const observer=new ResizeObserver(queueResize);
    [hero,proof,end].forEach(node=>observer.observe(node));
  } else addEventListener('resize',queueResize);
})();
