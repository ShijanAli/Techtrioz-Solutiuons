(()=>{
/* ---- config ----
   Contact forms: leave FORM_ENDPOINT empty to open the visitor's email app with the
   message pre-filled to info@techtrioz.com. To send straight from the site, set it to
   a form service URL (e.g. 'https://formspree.io/f/xxxx') or your own API route. */
const FORM_ENDPOINT='';
const FORM_EMAIL='info@techtrioz.com';

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const desktop=()=>innerWidth>900;

/* split headings into masked words */
$$('[data-split]').forEach(el=>{
  let n=0;
  const walk=node=>[...node.childNodes].forEach(c=>{
    if(c.nodeType===3){
      const f=document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(t=>{
        if(!t)return;
        if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(' '));return}
        const w=document.createElement('span');w.className='w';
        const i=document.createElement('span');i.className='i';i.style.setProperty('--i',n++);i.textContent=t;
        w.appendChild(i);f.appendChild(w);
      });
      c.replaceWith(f);
    }else if(c.nodeType===1)walk(c);
  });
  walk(el);
});

/* reveal on scroll; [data-now] items animate on load */
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}
}),{threshold:.15});
$$('.rv,[data-split]').forEach(el=>{if(!el.hasAttribute('data-now'))io.observe(el)});
setTimeout(()=>$$('[data-now]').forEach(el=>el.classList.add('show')),120);

/* count-up numbers */
const co=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  const el=e.target,to=+el.dataset.to,suf=el.dataset.suffix||'',t0=performance.now(),dur=1700;
  const tick=t=>{const p=clamp((t-t0)/dur);el.textContent=Math.round(to*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(tick)};
  requestAnimationFrame(tick);co.unobserve(el);
}),{threshold:.6});
$$('[data-to]').forEach(el=>co.observe(el));

/* mobile menu */
const nav=$('nav');
$('.burger')?.addEventListener('click',()=>nav.classList.toggle('open'));
$$('.links a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));

/* horizontal pinned services */
const hp=$('#services.hpin'),htrack=hp&&$('.htrack',hp),hbar=$('#hp');
let dist=0;
function sizeH(){
  if(!hp)return;
  if(!desktop()){hp.style.setProperty('--h','auto');dist=0;return}
  dist=Math.max(0,htrack.scrollWidth-innerWidth);
  hp.style.setProperty('--h',(dist+innerHeight)+'px');
}
sizeH();addEventListener('resize',sizeH);addEventListener('load',sizeH);

const cards=$$('.pcard'),tl=$('#tl'),fill=$('#fill'),steps=$$('.st'),bar=$('#bar');
function onScroll(){
  const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
  bar.style.transform=`scaleX(${max>0?y/max:0})`;

  if(hp&&desktop()&&!reduce){
    const r=hp.getBoundingClientRect(),span=r.height-innerHeight;
    const p=span>0?clamp(-r.top/span):0;
    htrack.style.transform=`translate3d(${-p*dist}px,0,0)`;
    if(hbar)hbar.style.transform=`scaleX(${p})`;
  }
  /* project cards slide into each other */
  cards.forEach((c,i)=>{
    const nx=cards[i+1];
    if(!nx||reduce)return;
    const top=nx.getBoundingClientRect().top;
    const stickyTop=100+(i+1)*(innerWidth>900?26:16);
    const p=clamp((innerHeight*.9-top)/(innerHeight*.9-stickyTop));
    c.style.transform=`scale(${1-p*.07})`;
    c.style.filter=`brightness(${1-p*.38})`;
  });
  /* process timeline */
  if(tl){
    const tr=tl.getBoundingClientRect();
    fill.style.height=(clamp((innerHeight*.6-tr.top)/tr.height)*(tr.height-16))+'px';
    steps.forEach(s=>s.classList.toggle('on',s.getBoundingClientRect().top<innerHeight*.62));
  }
}
let tick=false;
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{onScroll();tick=false})}},{passive:true});
addEventListener('resize',onScroll);onScroll();

/* testimonials slider */
const slides=$$('.slide'),dots=$$('#dots button');let si=0,timer;
function go(n){
  si=(n+slides.length)%slides.length;
  slides.forEach((s,i)=>s.classList.toggle('on',i===si));
  dots.forEach((d,i)=>{d.classList.remove('on');void d.offsetWidth;d.classList.toggle('on',i===si)});
  clearTimeout(timer);timer=setTimeout(()=>go(si+1),6000);
}
if(slides.length){dots.forEach((d,i)=>d.addEventListener('click',()=>go(i)));go(0)}

/* category filters (portfolio, blog) */
$$('.filters[data-target]').forEach(fs=>{
  const items=$$('.fi',$(fs.dataset.target));
  $$('button',fs).forEach(b=>b.addEventListener('click',()=>{
    $$('button',fs).forEach(x=>x.classList.toggle('on',x===b));
    items.forEach(it=>it.classList.toggle('hide',b.dataset.f!=='all'&&it.dataset.c!==b.dataset.f));
  }));
});

/* forms */
$$('form[data-form]').forEach(f=>f.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!f.checkValidity()){f.reportValidity();return}
  const d=Object.fromEntries(new FormData(f));
  const done=()=>{f.classList.add('sent');f.reset()};
  if(FORM_ENDPOINT){
    try{
      const r=await fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d)});
      if(r.ok)done();else alert('Sorry, something went wrong. Please email '+FORM_EMAIL);
    }catch(_){alert('Sorry, something went wrong. Please email '+FORM_EMAIL)}
    return;
  }
  if(f.dataset.form==='contact'){
    const body=Object.entries(d).map(([k,v])=>k+': '+v).join('\n');
    location.href='mailto:'+FORM_EMAIL+'?subject='+encodeURIComponent('Website enquiry from '+(d.name||''))+'&body='+encodeURIComponent(body);
  }
  done();
}));

/* pointer effects: cursor, magnetic buttons, hero parallax (mouse only) */
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduce){
  const cur=$('#cur'),ring=$('#ring');let mx=0,my=0,rx=0,ry=0;
  addEventListener('pointermove',e=>{
    mx=e.clientX;my=e.clientY;cur.style.opacity=1;ring.style.opacity=1;
    cur.style.transform=`translate(${mx}px,${my}px)`;
  });
  (function loop(){rx+=(mx-rx)*.16;ry+=(my-ry)*.16;ring.style.transform=`translate(${rx}px,${ry}px)`;requestAnimationFrame(loop)})();
  $$('a,button,summary').forEach(el=>{
    el.addEventListener('pointerenter',()=>ring.classList.add('big'));
    el.addEventListener('pointerleave',()=>ring.classList.remove('big'));
  });
  $$('.mag').forEach(b=>{
    b.addEventListener('pointermove',e=>{
      const r=b.getBoundingClientRect();
      b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.28}px,${(e.clientY-r.top-r.height/2)*.4}px)`;
    });
    b.addEventListener('pointerleave',()=>b.style.transform='');
  });
  const hero=$('.hero'),layers=$$('[data-depth]');
  if(hero){
    hero.addEventListener('pointermove',e=>{
      const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
      layers.forEach(l=>{const d=+l.dataset.depth;l.style.transform=`translate(${x*d*2}px,${y*d*2}px)`});
    });
    hero.addEventListener('pointerleave',()=>layers.forEach(l=>l.style.transform=''));
  }
}
})();
