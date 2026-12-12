if ("IntersectionObserver" in window) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const entrance = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entrance.unobserve(entry.target);
      if (motion.matches || entry.boundingClientRect.top < 150) continue;
      entry.target.animate(
        [{ opacity: .64, transform: "translateY(12px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 410, easing: "cubic-bezier(.17,.8,.3,1)" }
      );
    }
  }, { threshold: .06 });
  document.querySelectorAll(".studio-section, .studio-pr, .studio-callout").forEach((section) => entrance.observe(section));
}

// Nonessential artwork is separate from content, forms and navigation.
(() => {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const tau=2*Math.PI,{cos,sin,abs}=Math;
  const clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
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
  const header=document.querySelector('.studio-hero,.banner,.enquiry-card');
  if(!header)return;
  function canvas(parent,cls){
    const el=document.createElement('canvas');
    el.className=cls;el.setAttribute('aria-hidden','true');parent.prepend(el);return el;
  }
  const title=header.querySelector("h1");
  if(title && title.childElementCount===0){
    const tail=["the work.","James","AI help."].find(s=>title.textContent.endsWith(s));
    if(tail){const accent=document.createElement("em");accent.textContent=tail;title.textContent=title.textContent.slice(0,-tail.length);title.append(accent)}
  }
  const sky=canvas(document.body,'stars');
  const photo=header.querySelector('.studio-hero-photo:not(.charity-field) img');
  if(photo && location.pathname.split('/').includes('training')) photo.src=new URL('james-speaking-workshop.webp',document.currentScript.src).href;
  const pieces=Array.from(document.querySelectorAll('.studio-grid article'),el=>canvas(el,'model'));
  if(header.matches('.banner:not(.with-image)'))pieces.unshift(canvas(header,'constellation'));
  function backdrop(){
    const h=Math.min(930,header.offsetHeight+210);
    sky.style.height=h+'px';
    const {ctx:c,w}=surface(sky,1.4);
    let seed=325;
    const rand=()=> (seed=16807*seed%2147483647)/2147483647;
    for(let i=0;i<w*h/820;i++){
      const x=rand()*w,y=rand()*h;
      c.globalAlpha=(1-y/h)*(.25+.75*rand());
      circle(c,x,y,.35+rand()**4,'#d8c6ff');
    }
    c.globalAlpha=.9;
    const target=header.querySelector('.studio-hero-photo img,.banner-image,.constellation');
    if(!target)return;
    const b=target.getBoundingClientRect(),r=b.width;
    if(w<=850 && r>110){c.beginPath();c.rect(0,b.y+scrollY-24,w,b.height+48);c.clip()}
    c.translate(b.x+scrollX+r/2,b.y+scrollY+b.height/2);
    c.rotate(-.42);
    for(let i=0;i<3;i++){
      const a=r*(.64+i*.056),v=r*(.30+i*.037);
      c.beginPath();c.ellipse(0,0,a,v,0,0,tau);c.strokeStyle=['#bc9dff7a','#b07dff55','#d6baff26'][i];c.stroke();
      if(i===1){star(c,-a,0,7);star(c,a*.88,v*.475,5)}
    }
  }
  const visible=new Set(),models=new Map();
  let frame,last=0;
  function animate(t){
    if(t-last>54){
      visible.forEach(el=>sculpture(models.get(el),pieces.indexOf(el)%3,t/1000));
      last=t;
    }
    frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(visible.size&&!motion.matches&&!document.hidden) frame=requestAnimationFrame(animate);
  }
  // Respect native scrolling and leave text, links and controls in normal flow.
  const subject=header.querySelector('.studio-hero-photo img,.banner-image,.constellation');
  let pending=0,range=1;
  function parallax(){
    pending=0;
    const phase=motion.matches?0:clamp(scrollY/range,0,1);
    sky.style.transform='translate3d(0,'+(phase*range*.105)+'px,0)';
    if(subject){
      subject.style.translate='0 '+(phase*Math.min(23,range*.034))+'px';
      subject.style.rotate='x '+(phase*8)+'deg';
    }
  }
  function onScroll(){
    if(!pending&&!motion.matches) pending=requestAnimationFrame(parallax);
  }
  addEventListener('scroll',onScroll,{passive:true});
  motion.addEventListener('change',parallax);
  function resize(){
    range=Math.max(1,header.offsetHeight);
    if(subject){subject.style.translate='none';subject.style.rotate='none'}
    sky.style.transform='none';
    backdrop();parallax();
    pieces.forEach((el,i)=>{
      models.set(el,surface(el,2));sculpture(models.get(el),i%3,1);
    });
  }
  resize();
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));sync();
    });
    pieces.forEach(el=>observer.observe(el));
  }
  motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  if('ResizeObserver' in window) new ResizeObserver(resize).observe(header);
  else addEventListener('resize',resize);
})();
