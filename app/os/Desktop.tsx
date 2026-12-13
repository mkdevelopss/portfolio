"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import Image from "next/image";
import {profile} from "@/data/profile";
import {experience} from "@/data/experience";
import type {tours} from "@/data/tours";
type App=typeof tours[string] & {slug:string;image:string;summary:string;tech:string[];url:string};
const panels=["Films","Journey","Work with me"] as const;
type Panel=typeof panels[number];
export default function Desktop({apps}:{apps:App[]}){
 const [turn,select]=useState(0),[windowName,show]=useState<Panel>("Films"),[grid,toggle]=useState(false);
 const modal=useRef<HTMLDialogElement>(null),start=useRef(0),video=useRef<HTMLVideoElement>(null);
 const n=apps.length,index=(turn%n+n)%n,app=apps[index];
 function open(panel:Panel){show(panel);modal.current?.showModal();
  if(panel==="Films")requestAnimationFrame(()=>{if(modal.current?.open)void video.current?.play().catch(()=>{})})}
 function move(d:number){select(i=>i+d)}
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(modal.current?.open||document.querySelector("dialog[open]")||e.metaKey||e.ctrlKey||e.altKey)return;
   if(e.key==="ArrowLeft")select(i=>i-1);
   if(e.key==="ArrowRight")select(i=>i+1);
  }
  document.addEventListener("keydown",key);return ()=>document.removeEventListener("keydown",key);
 },[n]);
 return <main className="mk-os">
  <nav><Link href="/">← Portfolio</Link><b>Muzammil OS</b><Link href="/recruiter">Recruiter →</Link></nav>
  <div className="os-heading"><span>PROJECT LIBRARY　/　{String(index+1).padStart(2,"0")} OF {n}</span>
   <button onClick={()=>toggle(!grid)}>{grid?"3D view":"All apps"}</button></div>
  {grid?<div className="os-grid">{apps.map((a,i)=><button key={a.id} onClick={()=>{select(i);toggle(false)}}><Image src={a.image} alt="" width={360} height={225} unoptimized/>{a.name}</button>)}</div>:
  <div className="os-space" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-start.current;if(Math.abs(dx)>48)move(dx<0?1:-1)}}>
   <div className="os-ring" style={{transform:"translateZ(calc(-1 * var(--radius))) rotateY("+(-360*turn/n)+"deg)"}}>
   {apps.map((a,i)=>{
    const d=Math.min(Math.abs(i-index),n-Math.abs(i-index));
    return <button key={a.id} aria-label={d?a.name:"Play "+a.name} tabIndex={d?-1:0} className="os-card" style={{transform:"rotateY("+360*i/n+"deg) translateZ(var(--radius))",opacity:d>2?0:d===2?.23:d?.56:1,pointerEvents:d>1?"none":"auto"}} onClick={()=>d?move((i-index+n)%n===1?1:-1):open("Films")}>
     <Image src={a.image} loading={d<=1?"eager":"lazy"} unoptimized alt="" width={800} height={500} draggable={false}/><span>▶　{a.name}　/　00:20</span>
    </button>
   })}</div>
  </div>}
  <div className="os-title"><button aria-label="Previous project" onClick={()=>move(-1)}>←</button><h1 aria-live="polite">{app.name}</h1><button aria-label="Next project" onClick={()=>move(1)}>→</button></div>
  <p>{app.prompt}</p>
  <div className="os-actions"><button onClick={()=>open("Films")}>▶　Play film</button><Link href={"/projects/"+app.slug}>Case study →</Link>{app.url&&<a href={app.url}>Live site →</a>}</div>
  <footer>{panels.slice(1).map(panel=><button key={panel} onClick={()=>open(panel)}>{panel}</button>)}<a href={profile.links.resume} download>CV ↓</a><a href="#assistant">Ask AI</a></footer>
  <dialog ref={modal} aria-label={windowName} onCancel={()=>video.current?.pause()} onClose={()=>video.current?.pause()} onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
   <article><header>{windowName}<button autoFocus aria-label="Close window" onClick={()=>modal.current?.close()}>×</button></header>
   {windowName==="Films"?<div className="os-movie">
    <video key={app.id} ref={video} controls playsInline preload="none" poster={"/films/"+app.id+".jpg"} src={"/films/"+app.id+".mp4"} />
    <div><h2>{app.name}</h2><p>{app.summary}</p><small>{app.id==="fooddora"?"Recorded on FoodDora · Vorzo menu":"Recorded walkthrough · Sample data"}</small>
    <ol>{app.steps.map(s=><li key={s}>{s}</li>)}</ol><Link href={"/projects/"+app.slug}>Explore the build →</Link></div>
   </div>:windowName==="Journey"?<><h2>From Lahore to the lab</h2>{experience.map(e=><section key={e.role}><small>{e.dates}</small><h3>{e.role} · {e.organization}</h3><p>{e.description}</p></section>)}<h3>Now at UMT</h3><p>{profile.about[0]}</p><Link href="/recruiter">Explore my experience →</Link></>:<><h2>Work with me</h2><p>{profile.availability.text}. Tell me what you’re building and when you need it.</p><a href={"mailto:"+profile.links.email}>{profile.links.email}</a><p><Link href="/#contact">Open contact form →</Link></p></>}
   </article>
  </dialog>
 </main>
}
