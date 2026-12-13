"use client";
import { useState } from "react";
import Link from "next/link";
import flows from "@/data/flows.json";
import styles from "./flow.module.css";

function Exercise({ id }: { id: string }) {
  const [n, set] = useState(id==="distribution" ? 28750 : id==="marketbid" ? 9500 : 3);
  const [option, change] = useState(false);
  const money = (amount:number) => "Rs " + amount.toLocaleString("en-PK");
  if (id === "inkwell") return <div>
    <p>Sample policy · Items can be returned unused within 30 days with a receipt.</p>
    <button type="button" aria-pressed={!option} onClick={()=>change(false)}>Return window?</button>
    <button type="button" aria-pressed={option} onClick={()=>change(true)}>Who pays shipping?</button>
    <output>{option ? "No evidence in this passage. Ask support before promising free shipping." : "30 days. The policy also requires an unused item and a receipt."}</output>
  </div>;
  const demo = {
    fooddora: {label:"People sharing a bill of Rs 2,650",max:10,min:1,step:1,
      text:()=>{const a=Math.floor(2650/n),r=2650%n;return r ? r+" × "+money(a+1)+" + "+(n-r)+" × "+money(a) : n+" × "+money(a)}},
    distribution: {label:"Counted receipts against Rs 30,000 posted",max:34000,min:26000,step:250,
      text:()=> n===30000?"Totals match. Check the individual entries.":money(Math.abs(30000-n))+(n<30000?" short":" extra")+" · Review the receipts before closing."},
    marketbid: {label:"Repair budget",max:13000,min:5000,step:500,
      text:()=>{const match=[[6500,30],[9000,90],[11500,180]].find(([cost,days])=>cost<=n&&days>=(option?90:0));return match?money(match[0])+" · "+match[1]+" days of cover":"No quote meets both conditions."}},
  }[id];
  if (!demo) return null;
  return <div>
    <label>{demo.label} <b>{id==="fooddora"?n:money(n)}</b>
      <input type="range" min={demo.min} max={demo.max} step={demo.step} value={n} onChange={e=>set(+e.target.value)} />
    </label>
    {id==="marketbid" && <button type="button" aria-pressed={option} onClick={()=>change(!option)}>Require 90 days of cover</button>}
    <output>{demo.text()}</output>
  </div>;
}

export function Flow({id}:{id:string}){
  const [index, select]=useState(0);
  const steps=flows[id as keyof typeof flows];
  if (!steps) return null;
  return <section className="cs-section" id="flow">
    <h2>How it works</h2>
    <div className={styles.flow}>
      <div className={styles.path} role="group" aria-label="Workflow">
        {steps.map(([title],i)=><button type="button" onClick={()=>select(i)} aria-pressed={i===index} key={title}><small>0{i+1}</small>{title}</button>)}
      </div>
      <div aria-live="polite"><p key={index}>{steps[index][1]}</p></div>
      {["fooddora","distribution","marketbid","inkwell"].includes(id)&&<div className={styles.demo}>
        <small>Try an example · sample data</small>
        <Exercise key={id} id={id}/>
      </div>}
      {["fooddora","distribution","inkwell"].includes(id)&&<Link href={"/pilot?product="+id} prefetch={false}>Plan a small pilot →</Link>}
    </div>
  </section>
}
