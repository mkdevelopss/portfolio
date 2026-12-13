"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import css from "./pilot.module.css";

const plans:Record<string,{title:string;task:string;unit:string;steps:string[];proof:string;stop:string}>={
 fooddora:{title:"One table, one shift",task:"Follow a QR order from a guest’s phone to a kitchen ticket and a test receipt.",unit:"test orders",steps:["Verify menu items and prices","Scan a test QR and retry one order","Match each accepted order to its ticket and bill"],proof:"Count missing or duplicate tickets and time from order to ready.",stop:"Pause on any wrong price, duplicate ticket or missing order. Keep waiter service available."},
 distribution:{title:"One route, one ledger",task:"Check an opening balance, a field delivery and the matching collection for one territory.",unit:"sample invoices",steps:["Prepare a redacted ledger export","Match invoices to deliveries and receipts","Review totals and every unexplained difference"],proof:"Track unmatched invoices and the difference in rupees against the ledger.",stop:"Stop if balances differ or a user can see another territory. Keep the original ledger authoritative."},
 inkwell:{title:"One support queue",task:"Test answers to real support questions against a small set of approved documents.",unit:"sample questions",steps:["Select non-sensitive policy excerpts","Ask both supported and unanswerable questions","Review cited passages with a support lead"],proof:"Count supported answers, incorrect citations and correct referrals to a person.",stop:"Pause on an unsupported policy claim or any restricted document appearing in results."}
};
type Product={id:string;name:string;slug:string;film:string};
export default function Planner({options,email}:{options:Product[];email:string}){
 const [id,pick]=useState(options[0].id);
 const [days,setDays]=useState(7);
 const [qty,setQty]=useState(20);
 useEffect(()=>{
   function sync(){
    const option=options.find(o=>o.id===new URLSearchParams(location.search).get("product"));
    pick(option?.id??options[0].id);
   }
   sync();window.addEventListener("popstate",sync);return()=>window.removeEventListener("popstate",sync);
 },[options]);
 const current=options.find(o=>o.id===id)??options[0],plan=plans[current.id];
 const subject=current.name+" pilot · "+days+" days";
 const draft=[subject,plan.title,plan.task,"",qty+" "+plan.unit+" across "+days+" days.","",...plan.steps.map((s,i)=>(i+1)+". "+s),"",plan.proof,plan.stop,"","Please confirm scope, data access, dates and fees before starting. No live payment or production access is assumed."].join("\n");
 function download(){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([draft],{type:"text/plain;charset=utf-8"}));
  a.download=current.id+"-pilot.txt";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 }
 return <>
  <div className={css.tabs} role="group" aria-label="Product">
    {options.map(o=><button type="button" key={o.id} aria-pressed={o.id===id} onClick={()=>{
      if(o.id===id)return;
      pick(o.id);history.pushState(null,"","/pilot?product="+o.id);
    }}>{o.name}</button>)}
  </div>
  <div className={css.board}>
   <section className={css.plan} key={id}><small>02 / WORKFLOW</small>
    <h2>{plan.title}</h2><p>{plan.task}</p>
    <ol>{plan.steps.map((step,i)=><li key={step}><b>0{i+1}</b>{step}</li>)}</ol>
    <div className={css.links}><Link href={current.film} prefetch={false}>Watch the film ↗</Link><Link href={"/projects/"+current.slug+"#flow"} prefetch={false}>Try the example ↗</Link></div>
   </section>
   <section className={css.sheet}><small>03 / YOUR TRIAL</small>
    <label>Duration <b>{days} days</b><input type="range" min={2} max={30} value={days} onChange={e=>setDays(+e.target.value)}/></label>
    <label>Total {plan.unit} <b>{qty}</b><input type="range" min={5} max={100} step={5} value={qty} onChange={e=>setQty(+e.target.value)}/></label>
    <h3>What to measure</h3><p>{plan.proof}</p>
    <h3>When to stop</h3><p>{plan.stop}</p>
    <div className={css.links}><button data-save-brief onClick={download}>Save brief ↓</button>
    {email&&<a href={"mailto:"+email+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(draft)}>Open email draft ↗</a>}</div>
   </section>
  </div>
  <footer>Planning only. No account, purchase or commitment. You decide whether to send the draft.</footer>
 </>;
}
