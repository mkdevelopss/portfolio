import {count,metrics,type Metric} from "@/lib/traffic";
import {isSameOrigin} from "@/lib/request";

export async function POST(request:Request){
 if(!isSameOrigin(request)||!request.headers.has("origin")||request.headers.get("sec-fetch-site")!=="same-origin") return new Response(null,{status:403});
 const event=new URL(request.url).searchParams.get("event") as Metric;
 if(!metrics.includes(event))return new Response(null,{status:400});
 if(request.headers.get("dnt")!=="1" && request.headers.get("sec-gpc")!=="1"){
   try {await count(event)} catch {return new Response(null,{status:503})}
 }
 return new Response(null,{status:204});
}
