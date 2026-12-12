"use client";
import { useEffect, useRef } from "react";

// Project a rotating torus knot through a pinhole camera. Only animate while visible.
export function Atmosphere() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const points = Array.from({length: 1200}, (_,i) => {
      const t = (i%200)*Math.PI/100, a = Math.floor(i/200)*Math.PI/3;
      const r = 1 + .25*Math.cos(3*t) + .04*Math.cos(a);
      return [r*Math.cos(2*t), r*Math.sin(2*t), .45*Math.sin(3*t)+.04*Math.sin(a)];
    });
    let raf=0, shown=false, x=0,y=0, phase=0, last=0;
    const frame=(time:number)=>{
      if (time-last>32 || !last || media.matches) {
        if (!media.matches) phase+=Math.min(55,time-last)*.00011;
        last=time;
        const {width:w,height:h}=canvas;
        ctx.clearRect(0,0,w,h);
        const a=phase+x*.3, b=.47+y*.26, ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
        ctx.fillStyle="#a969f9";
        for(const [u,v,q] of points){
          const l=u*ca-q*sa, z=u*sa+q*ca, d=z*cb+v*sb;
          const size=(1.8+d)*w/850;
          ctx.globalAlpha=.35+d*.19;
          ctx.fillRect(w*.68+l*w*.34/(1.35-d*.31),h*.5+(v*cb-z*sb)*h*.48/(1.35-d*.31),size,size);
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
