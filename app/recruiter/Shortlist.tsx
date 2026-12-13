"use client";
import {useState} from "react";
import Link from "next/link";
import {film, tours} from "@/data/tours";
import type {Project} from "@/data/types";
const paths={
 "AI engineering":["support-rag-chatbot","brief-to-tickets","ai-pr-reviewer","groq-chatbot"],
 "Full stack":["fooddora","marketbid","distributionos","jazan-contractor"],
 "Machine learning":["gan-vs-dcgan","cats-vs-dogs","insurance-claim-prediction","spanscalenet"]
};
export default function Shortlist({projects}:{projects:Pick<Project,"title"|"slug"|"technologies"|"summary">[]}){
 const [role,select]=useState<keyof typeof paths>("AI engineering");
 return <section><h2>Explore by role</h2><div className="role-picker">
 {(Object.keys(paths) as (keyof typeof paths)[]).map(k=><button key={k} aria-pressed={role===k} onClick={()=>select(k)}>{k}</button>)}
 </div><div aria-live="polite">{paths[role].map(slug=>{
  const p=projects.find(p=>p.slug===slug);if(!p)return null;
  return <div key={slug}><Link href={"/projects/"+slug}>{p.title} ↗</Link><small>{p.technologies.join(" · ")}</small><p>{p.summary}</p>
   {tours[slug]&&<Link href={"/projects/"+slug+"#walkthrough"}>▶ Watch demo · {film(tours[slug].id).duration}</Link>}</div>
 })}</div></section>
}
