/* The corner controls clear one row as the hero exits; returning reverses it. */
(() => {
  'use strict';
  const header = document.querySelector('.buttons-nav .site-header');
  if (!header) return;
  const body = document.body;
  const corners = [...document.querySelectorAll('.corner-brand, .corner-theme')];
  const scene = document.getElementById('cloud-scene');
  const hero = scene || document.querySelector('main .service-hero, main .enquiry-intro, main .case-intro');
  let expanded;
  let frame = 0;

  function sync() {
    frame = 0;
    const bottom = hero ? hero.getBoundingClientRect().bottom : -1;
    // A small dead band prevents repeated transitions at the hero boundary.
    const next = expanded === undefined ? bottom > 84 : bottom > (expanded ? 72 : 96);
    // Switch colour as the photograph clears the compact navigation row.
    const surface = scene && bottom > 72 ? 'hero' : 'page';
    if (header.dataset.surface !== surface) header.dataset.surface = surface;
    corners.forEach(corner => {
      if (corner.dataset.surface !== surface) corner.dataset.surface = surface;
    });
    if (next === expanded) return;
    expanded = next;
    body.dataset.navLayout = expanded ? 'expanded' : 'compact';
    corners.forEach(corner => { corner.inert = !expanded; });
    if (!expanded && corners.some(corner => corner.contains(document.activeElement))) {
      header.querySelector('a').focus({preventScroll:true});
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(sync);
  }
  sync();
  requestAnimationFrame(() => { body.dataset.navReady = 'true'; });
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule, {passive:true});
  addEventListener('pageshow', schedule);
  if (hero && 'ResizeObserver' in window) new ResizeObserver(schedule).observe(hero);
  document.fonts.ready.then(schedule);

  // One shared glass pill follows links. Position and width use separate springs,
  // so a size change eases like a droplet. No scroll work and no repeated reads.
  const nav=header.querySelector('nav');
  const links=[...nav.querySelectorAll('a[href]')];
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const narrow=matchMedia('(max-width: 760px)');
  const wide=matchMedia('(min-width: 761px)');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const pill=document.createElement('span');
  pill.className='nav-hover-pill';pill.setAttribute('aria-hidden','true');
  nav.prepend(pill);nav.dataset.glideReady='true';
  const SPRING={pull:0.16,keep:0.58};
  const now={x:0,y:0,w:100,h:44};
  const aim={x:0,y:0,w:100,h:44};
  const speed={x:0,w:0};
  let glide=0,hovered=null,focused=null;
  function draw(){
    pill.style.transform=`translate3d(${now.x}px,${now.y}px,0)`;
    pill.style.width=`${now.w}px`;
    pill.style.height=`${now.h}px`;
  }
  function hold(){
    if(glide){cancelAnimationFrame(glide);glide=0;}
    speed.x=0;speed.w=0;
  }
  function step(){
    glide=0;
    speed.x=(speed.x+(aim.x-now.x)*SPRING.pull)*SPRING.keep;
    speed.w=(speed.w+(aim.w-now.w)*SPRING.pull)*SPRING.keep;
    now.x+=speed.x;now.y=aim.y;now.w+=speed.w;now.h=aim.h;
    draw();
    if(Math.abs(aim.x-now.x)<0.3&&Math.abs(speed.x)<0.3&&Math.abs(aim.w-now.w)<0.3&&Math.abs(speed.w)<0.3){
      now.x=aim.x;now.w=aim.w;draw();hold();return;
    }
    glide=requestAnimationFrame(step);
  }
  function highlight(link,keyboard=false){
    if(!link){nav.dataset.pillVisible='false';hold();return;}
    // Phones and small tablets use the menu panel, so the pill does not show.
    if(narrow.matches){nav.dataset.pillVisible='false';hold();return;}
    const shown=nav.dataset.pillVisible==='true';
    nav.dataset.pillInput=keyboard||!shown?'instant':'pointer';
    aim.x=link.offsetLeft;aim.y=link.offsetTop;aim.w=link.offsetWidth;aim.h=link.offsetHeight;
    if(keyboard||!shown||still.matches){
      hold();Object.assign(now,aim);draw();
    }else if(!glide){
      glide=requestAnimationFrame(step);
    }
    nav.dataset.pillVisible='true';
  }
  links.forEach(link=>{
    link.addEventListener('pointerenter',()=>{if(fine.matches){hovered=link;highlight(link);}});
    link.addEventListener('focus',()=>{focused=link;if(link.matches(':focus-visible'))highlight(link,true);});
    link.addEventListener('blur',()=>{focused=null;if(!hovered)highlight(null);});
  });
  nav.addEventListener('pointerleave',()=>{hovered=null;highlight(focused, true);});
  nav.querySelectorAll('button').forEach(button=>{
    button.addEventListener('pointerenter',()=>{hovered=null;highlight(focused);});
    button.addEventListener('focus',()=>{focused=null;highlight(null);});
  });
  const resizePill=()=>highlight(hovered||focused,true);
  new ResizeObserver(resizePill).observe(nav);
  document.fonts.ready.then(resizePill);
  fine.addEventListener('change',()=>{hovered=null;highlight(focused,true);});
  narrow.addEventListener('change',()=>highlight(hovered||focused,true));
  still.addEventListener('change',()=>highlight(hovered||focused,true));

  // Small screens: one menu button opens the links in a short panel.
  const menu=header.querySelector('.nav-menu');
  if(menu){
    const setMenu=(open,keyboard=false)=>{
      header.dataset.menuOpen=String(open);
      menu.setAttribute('aria-expanded',String(open));
      menu.setAttribute('aria-label',open?'Close menu':'Open menu');
      // Keep focus in the menu while it is open.
      document.querySelectorAll('main,footer').forEach(el=>{el.inert=open;});
      if(open&&keyboard){const first=nav.querySelector('a');if(first)first.focus({preventScroll:true});}
    };
    menu.addEventListener('click',event=>setMenu(header.dataset.menuOpen!=='true',event.detail===0));
    nav.addEventListener('click',event=>{if(event.target.closest?.('a'))setMenu(false);});
    addEventListener('keydown',event=>{
      if(event.key==='Escape'&&header.dataset.menuOpen==='true'){setMenu(false);menu.focus({preventScroll:true});}
    });
    addEventListener('pointerdown',event=>{
      if(header.dataset.menuOpen==='true'&&!header.contains(event.target))setMenu(false);
    },{passive:true});
    wide.addEventListener('change',event=>{if(event.matches)setMenu(false);});
  }
})();
