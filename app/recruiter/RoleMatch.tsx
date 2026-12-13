"use client";
import {useState} from "react";
import Link from "next/link";
import type {Project} from "@/data/types";

export default function RoleMatch({projects}:{projects:Pick<Project,"slug"|"title"|"technologies">[]}){
  const [brief,update]=useState("");
  const text=brief.toLowerCase();
  const mentions=(term:string)=>{
    const t=term.toLowerCase();
    let at=text.indexOf(t);
    while(at!==-1){
      if(!/[a-z0-9]/.test(text[at-1]??"")&&!/[a-z0-9]/.test(text[at+t.length]??""))return true;
      at=text.indexOf(t,at+1);
    }
    return false;
  };
  const ranked=projects.map(p=>({...p,hits:p.technologies.filter(mentions)})).filter(p=>p.hits.length).sort((a,b)=>b.hits.length-a.hits.length).slice(0,4);
  return <section>
    <h2>Match a role to my work</h2>
    <p>Paste the technical requirements. This checks exact technology names in project descriptions on your device. No job text is sent or stored.</p>
    <textarea aria-label="Technical requirements" rows={3} maxLength={4000} value={brief} onChange={e=>update(e.target.value)}
      placeholder="Python, FastAPI, React, PostgreSQL…" spellCheck={false}
      style={{width:"100%",padding:16,borderRadius:16,background:"transparent",color:"inherit",border:"1px solid currentColor",font:"inherit"}}/>
    <div className="role-picker"><button onClick={()=>update("Python, FastAPI, React and PostgreSQL")}>Try a sample</button><button onClick={()=>update("")}>Clear</button></div>
    <div aria-live="polite">{brief.trim()&&(!ranked.length?<p>No exact tool names found. Try the role filters below.</p>:ranked.map(p=><div key={p.slug}>
      <Link href={"/projects/"+p.slug} prefetch={false}>{p.title} ↗</Link><small>{p.hits.join(" · ")}</small></div>))}</div>
  </section>
}
