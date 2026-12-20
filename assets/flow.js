/* Every ring on the ribbon is an ellipse projected from the same 3D curve.
   Interpolate the curve itself, so a change of shape never crossfades. */
const shapes=[
  // radius, section axes, lift, twist phase, orientation, lift harmonics
  [172,125,47,75,.25,.70,.30,-.85,1,0,.45],
  [158,122,87,66,0,.75,.13,.90,0,1,0],
  [176,109,68,115,0,.91,-.25,-.60,1,0,0]
];
const {sin,cos,hypot,sqrt,atan2,PI,exp}=Math;
const clamp=(v,limit=1)=>Math.max(-limit,Math.min(limit,v));
function contours(shape,seconds,hand,emit){
  const [radius,wide,thin,lift,offset,rx,ry,rz,two,three,phaseZ]=shape;
  const phase=seconds*.32,wave=sin(phase);
  const ax=rx+.13*wave-.42*hand.y,ay=ry+.17*sin(phase*.75)+.52*hand.x;
  const az=rz+.095*sin(phase*.5)+.22*hand.x;
  const cx=cos(ax),sx=sin(ax),cy=cos(ay),sy=sin(ay),cz=cos(az),sz=sin(az);
  const Xx=cy*cz, Xy=sx*sy*cz-cx*sz, Xz=cx*sy*cz+sx*sz;
  const Yx=cy*sz, Yy=sx*sy*sz+cx*cz, Yz=cx*sy*sz-sx*cz;
  const bend=phaseZ+.36*sin(phase*.8)+hand.x*.85;
  for(let i=0;i<230;i++){
    const t=i*2*PI/230;
    const dx=Xx*cos(t)+Xy*sin(t),dy=Yx*cos(t)+Yy*sin(t);
    const z=lift*(two*sin(2*t+bend)+three*sin(3*t+bend));
    let x=radius*dx+z*Xz,y=radius*dy+z*Yz;
    // The closest cross sections lift and turn towards the hand. Rings
    // further along the tube lag behind, like tension passing through wire.
    const px=hand.x*244-x,py=hand.y*244-y;
    const pull=hand.strength*exp(-(px*px+py*py)/25200);
    x+=.47*px*pull;y+=.47*py*pull;
    const w=1.5*t+offset+.24*wave+.46*hand.y+.85*pull;
    const u=wide*(1-.18*pull),v=thin*(1+.18*pull);
    const ux=u*(cos(w)*dx+sin(w)*Xz),uy=u*(cos(w)*dy+sin(w)*Yz);
    const vx=v*(-sin(w)*dx+cos(w)*Xz),vy=v*(-sin(w)*dy+cos(w)*Yz);
    const m=ux*ux+vx*vx,n=uy*uy+vy*vy,k=2*(ux*uy+vx*vy);
    const h=hypot(m-n,k);
    emit(x,y,sqrt((m+n+h)*.5),sqrt(Math.max(.0001,(m+n-h)*.5)),.5*atan2(k,m-n));
  }
}

function createSculpture(){
  const canvas=document.querySelector('.art canvas'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const optOut=document.querySelector('#motion-off'),next=document.querySelector('.next');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const hand={x:0,y:0,strength:0},goal={...hand};
  // The wire moves on its own. Slow its rhythm for reduced motion and
  // honour a visitor's explicit stop for the remainder of this page view.
  let visible=true,frame,last=0,seconds=0,form=0;
  let shape=shapes[0],from=shape,mix=1,touchEnd=0;
  function paint(){
    const s=canvas.width/640;
    ctx.setTransform(s,0,0,s,canvas.width*.5,canvas.height*.5);
    ctx.clearRect(-321,-321,642,642);
    ctx.strokeStyle='#173ef1';
    ctx.lineWidth=1.48;
    ctx.beginPath();
    contours(shape,seconds,hand,(x,y,a,b,r)=>{
      ctx.moveTo(x+a*cos(r),y+a*sin(r));
      ctx.ellipse(x,y,a,b,r,0,PI*2);
    });
    ctx.stroke();
  }
  function resize(){
    const width=Math.round(Math.min(1740,canvas.getBoundingClientRect().width*Math.max(1.65,Math.min(2.35,window.devicePixelRatio))));
    if(width>0&&canvas.width!==width)canvas.width=canvas.height=width;
    paint();
  }
  function relax(){goal.x=goal.y=goal.strength=touchEnd=0}
  function point(e){
    if(optOut.checked||!visible||e.buttons>0)return;
    const x=e.clientX,y=e.clientY;
    const box=canvas.getBoundingClientRect();
    const u=(x-box.left)/box.width-.5,v=(y-box.top)/box.height-.5;
    goal.strength=Math.max(0,clamp((.59-hypot(u,v))*5.2));
    goal.x=clamp(2.65*u)*goal.strength;
    goal.y=clamp(2.65*v)*goal.strength;
    if(e.pointerType==='touch')touchEnd=performance.now()+460;
  }
  function tick(now){
    const active=goal.strength||hand.strength>.01||mix<1;
    if(!last||now-last>=(active?15:32)){
      const dt=last?Math.min(.075,(now-last)/1000):0;
      if(touchEnd&&now>touchEnd)relax();
      const spring=1-exp(-dt*(goal.strength?12:5.8));
      for(const k in hand)hand[k]+=(goal[k]-hand[k])*spring;
      if(mix<1){
        mix=Math.min(1,mix+dt/.84);
        const f=mix*mix*(3-2*mix);
        shape=from.map((v,i)=>v+(shapes[form][i]-v)*f);
      }
      last=now;seconds+=dt*(reduced.matches ? .52 : 1);paint();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    if(visible&&!optOut.checked&&!document.hidden)frame=requestAnimationFrame(tick);
    else relax();
  }
  canvas.addEventListener('pointermove',point,{passive:true});
  canvas.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')relax()});
  canvas.addEventListener('pointerup',e=>{if(e.pointerType==='touch')point(e)},{passive:true});
  canvas.addEventListener('pointercancel',relax);
  window.addEventListener('blur',relax);
  optOut.addEventListener('change',sync);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&visible&&!e.defaultPrevented&&!document.querySelector('.menu[aria-expanded="true"]')){
      optOut.checked=true;
      sync();
    }
  },true);
  next.addEventListener('click',()=>{
    form=(form+1)%shapes.length;
    from=shape;mix=0;
    if(optOut.checked||reduced.matches){
      mix=1;shape=shapes[form];seconds=0;
      hand.x=hand.y=hand.strength=0;paint();
    }
  });
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  resize();sync();
  next.hidden=false;
  optOut.closest('label').hidden=false;
  canvas.classList.add('painted');
  document.querySelector('.art img').hidden=true;
}
createSculpture();
