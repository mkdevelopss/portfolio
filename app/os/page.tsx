import Link from "next/link";
import {getSiteContent} from "@/lib/content";
import {tours} from "@/data/tours";
import Desktop from "./Desktop";
import "./os.css";
export const metadata={title:"Muzammil OS · Interactive project studio",alternates:{canonical:"/os"}};
export const revalidate=600;
export default async function OS(){
 const {projects}=await getSiteContent();
 const apps=Object.keys(tours).flatMap(slug=>{
  const p=projects.find(p=>p.slug===slug);
  return p?.image?[{slug,image:p.image.src,summary:p.summary,tech:p.technologies.slice(0,4),url:p.demoUrl??"",...tours[slug]}]:[];
 });
 return apps.length?<Desktop apps={apps}/>:<Link href="/">Return to portfolio</Link>;
}
