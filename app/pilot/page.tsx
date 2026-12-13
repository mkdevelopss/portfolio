import Link from "next/link";
import {profile} from "@/data/profile";
import {getSiteContent} from "@/lib/content";
import {tours,film} from "@/data/tours";
import Planner from "./Planner";
import css from "./pilot.module.css";

export const metadata={title:"Plan a product pilot",description:"Design a small restaurant, distribution or document search trial with Muzammil Khalid.",alternates:{canonical:"/pilot"}};
export const revalidate=600;
export default async function Pilot(){
 const {projects}=await getSiteContent();
 const options=["fooddora","distributionos","support-rag-chatbot"].filter(slug=>projects.some(p=>p.slug===slug)).map(slug=>{
   const {id,name}=tours[slug];return {id,name,slug,film:film(id).href};
 });
 return <main className={css.page}><div className={css.shell}>
   <nav><Link href="/">← Muzammil Khalid</Link><Link href="/cinema">Watch product films ↗</Link></nav>
   <header><small>01 / DISCOVERY　 •　 PRODUCT PILOTS</small>
   <h1>Start with one <em>real task.</em></h1>
   <p>Choose a workflow and decide what would make a trial worthwhile. Leave with a brief your team can review.</p></header>
   {options.length?<Planner email={profile.links.email??""} options={options}/>:<Link href="/#contact">Contact Muzammil</Link>}
 </div></main>;
}
