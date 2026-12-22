/* Coach Max's guides: short, on request, and you learn by pressing the real thing.
   MaxGuide.run({title, steps:[{sel, say, tap, before, act, pose}], again})  sel may be a function or a selector */
(function(){
const BASE=(document.currentScript&&document.currentScript.dataset.img)||'ui/max/';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,touch=matchMedia('(pointer: coarse)').matches,TAP=touch?'Tap':'Click';
const el=(t,c,h)=>{const n=document.createElement(t);if(c)n.className=c;if(h!=null)n.innerHTML=h;return n};
const wait=ms=>new Promise(r=>setTimeout(r,still?Math.min(ms,60):ms));
let G=null;
const HAND='<svg viewBox="0 0 46 54" width="46" height="54"><path d="M14 24V7a5 5 0 0 1 10 0v13l11 3c4 1 6 4 6 8v8c0 8-6 13-14 13h-3c-5 0-8-2-11-6L4 33c-2-3-1-6 1-7s5 0 6 2l3 4z" fill="#fff" stroke="#10201f" stroke-width="3.4" stroke-linejoin="round"/></svg>';
const vis=n=>n&&n.getClientRects().length>0&&getComputedStyle(n).visibility!=='hidden';
const find=s=>{const n=typeof s==='function'?s():[...document.querySelectorAll(s)].find(vis);return vis(n)?n:null};
function host(){const d=[...document.querySelectorAll('dialog[open]')].pop();return d&&d.matches(':modal')?d:document.body}
function stop(silent){if(!G)return;const g=G;G=null;cancelAnimationFrame(g.raf);g.root.remove();document.removeEventListener('click',onDoc,true);document.removeEventListener('keydown',onKey,true);if(!silent&&g.opt.end)g.opt.end();if(!silent&&g.back&&vis(g.back))g.back.focus({preventScroll:true})}
function onKey(e){if(e.key==='Escape'&&G){e.stopPropagation();e.preventDefault();stop()}}
function onDoc(e){if(!G||G.busy||!G.t)return;const s=G.steps[G.i];if(G.root.contains(e.target))return;if(s.tap&&(G.t===e.target||G.t.contains(e.target)))setTimeout(next,s.after||380)}
async function run(opt){
 stop(true);const root=el('div','mg');root.setAttribute('role','dialog');root.setAttribute('aria-label',opt.title||'Coach Max guide');
 G={opt,steps:opt.steps.slice(),i:-1,root,back:document.activeElement,t:null};
 root.innerHTML='<div class="mg-hole"></div><svg class="mg-path" aria-hidden="true"></svg><section class="mg-card" aria-live="polite"></section>';
 document.addEventListener('click',onDoc,true);document.addEventListener('keydown',onKey,true);await next();
}
async function next(){
 if(!G)return;const g=G;if(g.busy)return;g.busy=true;g.i++;
 const s=g.steps[g.i];if(!s){g.busy=false;return finish()}
 g.root.style.visibility='hidden';
 try{if(s.before)await s.before()}catch(e){}
 let t=null;for(let k=0;k<25&&!t;k++){t=s.sel?find(s.sel):null;if(!s.sel||t)break;await new Promise(r=>setTimeout(r,80))}
 if(G!==g)return;if(s.sel&&!t){g.busy=false;return next()}          // that part isn't on this screen: move on
 host().append(g.root);g.root.style.visibility='';g.t=t;
 if(t){t.scrollIntoView({block:'nearest',inline:'nearest'});const r=t.getBoundingClientRect(),pad=70;if(r.top<pad||r.bottom>innerHeight-pad)t.scrollIntoView({block:'center',inline:'center'})}
 card(s);g.key='';g.busy=false;loop();
}
function card(s){const g=G,c=g.root.querySelector('.mg-card'),n=g.steps.length;
 const pose=s.pose||(s.tap?'point':'explain');
 c.innerHTML=`<div class="mg-max"><span><img src="${BASE}max-${pose}.webp" alt="Coach Max"></span></div><div><b class="mg-tag">${s.tag||(s.tap?TAP+' here':'Look here')}</b><p>${s.say.replace(/\{tap\}/g,TAP.toLowerCase()).replace(/\{Tap\}/g,TAP)}</p><div class="mg-row">${s.tap||s.act?`<button type="button" class="go" data-a="do">Do it for me</button>`:`<button type="button" class="go" data-a="next">${g.i===n-1?'Got it':'Next'}</button>`}<button type="button" data-a="stop">Stop</button><small>${g.i+1} of ${n}</small></div></div>`;
 c.classList.remove('hop');void c.offsetWidth;c.classList.add('hop');
 c.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;e.stopPropagation();if(b.dataset.a==='stop')stop();else if(b.dataset.a==='next')next();else doIt()};
 c.querySelector('.go').focus({preventScroll:true})}
async function doIt(){const g=G,s=g.steps[g.i],t=g.t;if(g.busy||!t)return;g.busy=true;
 const r=t.getBoundingClientRect(),x=r.left+Math.min(r.width/2,r.width-14),y=r.top+Math.min(r.height/2,innerHeight/2),c=g.root.querySelector('.mg-card').getBoundingClientRect();
 const h=el('div','mg-hand',HAND);h.style.transform=`translate(${c.left+50}px,${c.top+30}px)`;g.root.append(h);void h.offsetWidth;h.style.transform=`translate(${x-18}px,${y-5}px)`;
 await wait(560);h.classList.add('press');const p=el('div','mg-pop');p.style.left=x+'px';p.style.top=y+'px';g.root.append(p);await wait(200);
 try{if(s.act)await s.act(t,h);else t.click()}catch(e){}
 await wait(s.hold||500);h.remove();p.remove();if(G!==g)return;g.busy=false;next()}
function finish(){const g=G,o=g.opt,hst=host();if(o.quiet)return stop();hst.append(g.root);g.t=null;g.key='';g.root.style.visibility='';g.root.querySelector('.mg-path').innerHTML='';
 const c=g.root.querySelector('.mg-card');c.innerHTML=`<div class="mg-max"><span><img src="${BASE}max-thumbs.webp" alt="Coach Max giving two thumbs up"></span></div><div><b class="mg-tag">Nice work</b><p>${o.done||"That's it. You've got this one."}</p><div class="mg-row"><button type="button" class="go" data-a="stop">Done</button>${o.again?`<button type="button" data-a="again">${o.againLabel||'Show me something else'}</button>`:''}</div></div>`;
 c.classList.remove('hop');void c.offsetWidth;c.classList.add('hop');c.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;stop();if(b.dataset.a==='again')o.again()};c.querySelector('.go').focus({preventScroll:true});loop()}
function loop(){if(!G)return;cancelAnimationFrame(G.raf);const f=()=>{if(!G)return;place();G.raf=requestAnimationFrame(f)};f()}
/* only the part you can see: panels scroll inside themselves */
function clip(n){const r=n.getBoundingClientRect(),o={left:r.left,top:r.top,right:r.right,bottom:r.bottom};for(let a=n.parentElement;a&&a!==document.body&&a!==document.documentElement;a=a.parentElement){if(!/auto|scroll|hidden|clip/.test(getComputedStyle(a).overflow+getComputedStyle(a).overflowY))continue;const q=a.getBoundingClientRect();o.left=Math.max(o.left,q.left);o.top=Math.max(o.top,q.top);o.right=Math.min(o.right,q.right);o.bottom=Math.min(o.bottom,q.bottom)}return o.right-o.left>8&&o.bottom-o.top>8?o:r}
function place(){const g=G,hole=g.root.querySelector('.mg-hole'),c=g.root.querySelector('.mg-card'),svg=g.root.querySelector('.mg-path'),W=innerWidth,H=innerHeight,cw=c.offsetWidth,ch=c.offsetHeight,over=28;
 if(!g.t||!vis(g.t)){const k='x'+W+H+cw+ch;if(g.key===k)return;g.key=k;Object.assign(hole.style,{left:W/2+'px',top:H/2+'px',width:0,height:0});hole.style.visibility=g.t?'hidden':'';svg.innerHTML='';c.style.left=(W-cw)/2+'px';c.style.top=Math.max(50,(H-ch)/2)+'px';return}
 const b=clip(g.t),p=6,L=Math.max(3,b.left-p),T=Math.max(3,b.top-p),R=Math.min(W-3,b.right+p),B=Math.min(H-3,b.bottom+p),k=[L,T,R,B,W,H,cw,ch].map(Math.round).join();
 if(g.key===k)return;const first=!g.key;g.key=k;hole.style.visibility='';Object.assign(hole.style,{left:L+'px',top:T+'px',width:Math.max(0,R-L)+'px',height:Math.max(0,B-T)+'px'});
 const gap=66,cl=(v,a,z)=>Math.max(a,Math.min(z,v)),mx=(L+R)/2,my=(T+B)/2;let x,y,side;
 if(H-B>=ch+gap+over){side='d';y=B+gap+over;x=mx-cw/2+(mx<W/2?60:-60)}
 else if(T>=ch+gap+over+4){side='u';y=T-gap-ch;x=mx-cw/2+(mx<W/2?60:-60)}
 else if(W-R>=cw+gap){side='r';x=R+gap;y=my-ch/2}
 else if(L>=cw+gap){side='l';x=L-gap-cw;y=my-ch/2}
 else{side='in';x=(W-cw)/2;y=my<H/2?H-ch-12:over+30;if(H-B<ch*.5&&T<ch*.5)y=H-ch-12}
 x=cl(x,10,W-cw-10);y=cl(y,over+14,H-ch-10);c.style.left=x+'px';c.style.top=y+'px';
 // the arrow: from Max to the edge of the thing
 let ax,ay,bx,by;const cx=x+cw/2,cy=y+ch/2;
 if(side==='d'){ax=cl(mx+(cx>mx?46:-46),x+30,x+cw-30);ay=y-6-(ax<x+120?over:0);bx=cl(mx,L+12,R-12);by=B+13}
 else if(side==='u'){ax=cl(mx+(cx>mx?46:-46),x+30,x+cw-30);ay=y+ch+6;bx=cl(mx,L+12,R-12);by=T-13}
 else if(side==='r'){ax=x-6;ay=cy+26;bx=R+13;by=cl(cy,T+12,B-12)}
 else if(side==='l'){ax=x+cw+6;ay=cy+26;bx=L-13;by=cl(cy,T+12,B-12)}
 else{ax=cx;ay=cy>my?y-8:y+ch+8;bx=mx;by=cy>my?Math.min(ay-54,my+10):Math.max(ay+54,my-10)}
 const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,q=side==='in'?0:Math.min(34,d*.35),sx=(ax+bx)/2+(side==='d'||side==='u'?(ax>bx?q:-q):0),sy=(ay+by)/2+(side==='r'||side==='l'?q:0);
 const vx=bx-sx,vy=by-sy,vl=Math.hypot(vx,vy)||1,ex=vx/vl,ey=vy/vl,h=21,w=15,p1=`${bx-ex*h-ey*w} ${by-ey*h+ex*w}`,p2=`${bx-ex*h+ey*w} ${by-ey*h-ex*w}`,line=`M${ax} ${ay}Q${sx} ${sy} ${bx} ${by}`,head=`M${p1}L${bx} ${by}L${p2}`;
 const dr=first?' draw':'';svg.innerHTML=`<g style="--nx:${(-ex*9).toFixed(1)}px;--ny:${(-ey*9).toFixed(1)}px"><path class="o" d="${line}"/><path class="o" d="${head}"/><path class="i${dr}" pathLength="1" d="${line}"/><path class="i" d="${head}"/></g>`;
 c.querySelector('.mg-max').classList.toggle('flip',bx>x+90)}
window.MaxGuide={run,stop,get on(){return!!G},TAP,still};
})();
