"use client";
import { useEffect, useRef } from "react";

// Layer two flowing particle fields at different depths. Only animate while visible.
export function Atmosphere() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const stars = Array.from({length:190},(_,i)=>[Math.sin(i*83)*.5+.5,(i*.618)%1,1+i%3]);
    const colors=["#8757ff","#b794ff","#8ecaff","#e6ceff"];
    let raf=0, shown=false, x=0,y=0, phase=0, last=0;
    const frame=(time:number)=>{
      if (time-last>32 || !last || media.matches) {
        if (!media.matches) phase+=Math.min(55,time-last)*.00011;
        last=time;
        const {width:w,height:h}=canvas;
        ctx.clearRect(0,0,w,h);
        const t=phase*3;
        for(const [u,v,r] of stars){
          ctx.fillStyle="#af9dff";
          ctx.globalAlpha=.46+.28*Math.sin(11*u+t*2);
          ctx.fillRect(u*w+x*r*8,v*h+y*r*6,r,r);
        }
        for(let layer=0;layer<2;layer++){
          const count=layer?17:36;
          for(let i=0;i<count;i++){
            const z=i/count;
            ctx.fillStyle=colors[i===count-1?3:i%9===0?2:i%3===0?1:0];
            ctx.globalAlpha=(layer?.48:.88)*(.38+.62*z);
            const size=1.2+z*1.9;
            for(let j=0;j<=260;j++){
              const u=j/260;
              const wave=Math.sin(8*u+z*2.2+t*.72+x*.5)*.084
                +Math.sin(13*u-z*2.8-t*.65)*.046;
              const height=layer?.11+.14*z-.28*u+wave:.96+.15*z-.31*u+wave;
              ctx.fillRect(w*u,h*(height+y*.06*z),size,size);
            }
          }
        }
      }
      if(shown && !media.matches && !document.hidden) raf=requestAnimationFrame(frame);
    };
    const refresh=()=>{cancelAnimationFrame(raf);last=0;if(shown) frame(performance.now())};
    const io=new IntersectionObserver(([e])=>{shown=e.isIntersecting;refresh()});
    io.observe(canvas);
    const move=(e:PointerEvent)=>{ if(!media.matches){x=e.clientX/window.innerWidth-.5;y=e.clientY/window.innerHeight-.5} };
    window.addEventListener("pointermove",move,{passive:true});
    document.addEventListener("visibilitychange",refresh); media.addEventListener("change",refresh);
    return ()=>{cancelAnimationFrame(raf);io.disconnect();window.removeEventListener("pointermove",move);media.removeEventListener("change",refresh);document.removeEventListener("visibilitychange",refresh)};
  },[]);
  return <canvas ref={ref} className="constellation" width={1900} height={950} aria-hidden="true"/>;
}
