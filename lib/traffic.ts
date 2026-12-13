import "server-only";
import { getCache } from "@vercel/functions";
export const metrics = ["home","recruiter","project","cv","demo","email","assistant","film","pilot","brief"] as const;
export type Metric = typeof metrics[number];
const day = (offset:number) => new Date(Date.now()+5*3600000-offset*86400000).toISOString().slice(0,10);
const key = (date:string) => "portfolio-views-v1-"+date;
const local=globalThis as typeof globalThis & {mkCache?:ReturnType<typeof getCache>};
const cache=process.env.VERCEL ? getCache() : (local.mkCache??=getCache());
type Totals = Partial<Record<Metric,number>>;
async function read(date:string){
  return (await cache.get(key(date)) ?? {}) as Totals;
}
// Approximate counters only. Never cache paths, search terms, visitor IDs or contact details.
export async function count(event: Metric){
  const date=day(0);
  const totals=await read(date);
  totals[event]=(totals[event]??0)+1;
  await cache.set(key(date),totals,{ttl:7*86400});
}
export async function week(){
 return Promise.all(Array.from({length:7},async (_,i)=>{
   const date=day(i);
   return {date, totals:await read(date)};
 }));
}
