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
    if (!footer) {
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
  let back,front;
  function orbit(t,dx,dy) {
    const unit=figure.clientWidth;
    for (const {ctx:c,w,h} of [back,front]) {
      c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(unit,unit);
    }
    // Project tilted circular trajectories through a perspective camera.
    function project(a,r,tilt,bank) {
      const x=r*cos(a), y=r*sin(a)*sin(tilt), z=r*sin(a)*cos(tilt);
      const scale=5/(5-z);
      return [(x*cos(bank)-y*sin(bank))*scale,(x*sin(bank)+y*cos(bank))*scale,z,scale];
    }
    for(const [i,r,tilt,roll] of [[0,1.12,.355,-.46],[1,1.21,.348,-.48],[2,1.065,.74,.65]]) {
      const angle=roll+.058*sin(t*.29+i*.4)+dx*.085;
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
        const a=i===2?start+.17*sin(t*.31):start+.31*sin(t*.32+i*.74);
        const [x,y,z,scale]=position(a),radius=size*scale;
        const c=(z<0?back:front).ctx;
        glow(c,x,y,radius*1.8,'#bc78ff78');
        c.drawImage(texture,x-radius*1.2,y-radius*1.2,radius*2.4,radius*2.4);
      }
      if (i<2) {
        const a=t*(i?-.55:.46)+.15+i;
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
    portrait.style.transform='translate3d('+dx*9+'px,'+(dy*7+4*sin(t*.9))+'px,0) rotateY('+(-7+dx*13)+'deg) rotateX('+(-dy*10)+'deg) rotateZ('+(2.8+sin(t*.66)*.85)+'deg)';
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
  let px=0,py=0,dx=0,dy=0,time=0,last=0,frame=0;
  const proof=$('.proof');
  let showHero=true,showProof=true;
  function draw() {
    if(showHero) orbit(time,dx,dy);
    if(showProof) models.forEach((m,i)=>sculpture(m,i,time));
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
    back=surface($('.rings'));front=surface($('.satellites'));
    models=icons.map(c=>surface(c,2));paintSky(sky);paintSky(end,true);draw();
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
  function scrollProgress() {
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
