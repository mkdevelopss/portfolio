"use client";
import Link from "next/link";
import {useState} from "react";

const bids=[{name:"Gulberg",price:6800,days:14,hours:2},{name:"Township",price:7400,days:90,hours:4},{name:"Johar Town",price:7900,days:30,hours:1}];
const modes=["Lowest price","Longest warranty","Quickest pickup"];
export function Workshop({food,market}:{food:boolean;market:boolean}){
 const [mode,setMode]=useState(0);
 const ranking=[...bids].sort((a,b)=>[a.price-b.price,b.days-a.days,a.hours-b.hours][mode]);
 if(!food&&!market)return null;
 return <section className="lab section" id="lab" aria-label="Interactive project demos">
  <div className="container">
   <p className="eyebrow">Interactive demos</p><h2>Try my work.</h2>
   <div className="experiments">
   {market && <article>
    <p className="lab-kicker">MarketBid · Sample repair quotes</p>
    <h3>Which shop gets the job?</h3>
    <p>Compare three screen repairs in Lahore. Choose the priority that matters most to you.</p>
    <div className="bid-tabs">{modes.map((s,i)=><button type="button" key={s} onClick={()=>setMode(i)} aria-pressed={i===mode}>{s}</button>)}</div>
    <div aria-live="polite">{ranking.map(b=><div className="bid" key={b.name}><b>{b.name}</b><span>{b.days} days</span><span>{b.hours}h</span><strong>Rs {b.price.toLocaleString("en-US")}</strong></div>)}</div>
    <Link href="/projects/marketbid">How I built MarketBid</Link>
   </article>}
   {food && <article className="dish">
    <p className="lab-kicker">FoodDora · Practice shift</p>
    <h3>Take table seven’s order.</h3>
    <p>Play the guest, the waiter and the kitchen. Close a sample bill without a signup or real payment.</p>
    <div className="receipt" aria-hidden="true"><strong>Table 07</strong><span>1 × Chicken karahi <b>950</b></span><span>2 × Garlic naan <b>180</b></span><span>1 × Mint lemonade <b>220</b></span><span>Subtotal <b>Rs 1,350</b></span></div>
    <a className="play" href="/demos/fooddora.html#demo">Run the order</a>
   </article>}
   </div>
  </div>
 </section>
}
