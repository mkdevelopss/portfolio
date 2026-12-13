import {metrics,week} from "@/lib/traffic";
const labels={home:"Homepage views",project:"Case study views",recruiter:"Recruiter views",email:"Email clicks",cv:"CV clicks",demo:"Demo clicks",assistant:"Questions",film:"Film starts",pilot:"Pilot views",brief:"Brief saves"};
export async function TrafficReport(){
 const days=await week().catch(()=>null);
 if(!days)return <p>Recent counters are unavailable. Refresh to retry.</p>;
 return <section className="admin-card">
 <h2>Last seven days</h2>
 <p className="admin-help">Pakistan time · Approximate activity, including repeat views. Counters can reset if the cache clears. Clicks do not confirm downloads or messages.</p>
 <div className="admin-table-wrap"><table className="admin-table">
 <thead><tr><th>Date</th>{metrics.map(m=><th key={m}>{labels[m]}</th>)}</tr></thead>
 <tbody>{days.map(d=><tr key={d.date}><th>{d.date}</th>{metrics.map(m=><td key={m}>{d.totals[m]??0}</td>)}</tr>)}</tbody>
 <tfoot><tr><th>Total</th>{metrics.map(m=><th key={m}>{days.reduce((sum,d)=>sum+(d.totals[m]??0),0)}</th>)}</tr></tfoot>
 </table></div>
 </section>
}
