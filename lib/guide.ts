import "server-only";
import type {Chunk} from "./knowledge";
import type {Project} from "@/data/types";
import {profile} from "@/data/profile";
import {experience} from "@/data/experience";

// Multinomial naive Bayes trained on short example questions. Rank specific
// projects with the site's existing BM25 index, then assemble factual answers.
const samples={
 contact:"email message reach him contact get in touch hire available freelance remote hiring availability collaboration work together job offers phone",
 experience:"intern interned internships internship devsinc experience roles employer worked company previous work professional background responsibilities industry",
 education:"graduation graduate degree student education university umt courses studies studying college academic semester school",
 demo:"live projects demos deployed launch working websites try apps links visit demo sites published running online deployments",
 skills:"skills stack frameworks languages technologies tools programming technical knows knows coding languages strengths",
 about:"hello hi who introduction location lahore based city goals learning currently right now building interests summary overview background",
 projects:"project portfolio example projects examples product case study compare research built build software application llms ai machine learning deep neural networks models",
};
type Intent=keyof typeof samples;
const words=(s:string)=>s.toLowerCase().match(/[a-z0-9+#]+/g)??[];
const training=Object.entries(samples).map(([name,s])=>({name:name as Intent,tokens:words(s)}));
const vocab=new Set(training.flatMap(x=>x.tokens));
function predict(question:string){
 const q=words(question).filter(w=>vocab.has(w));
 if(!q.length)return null;
 return training.map(({name,tokens})=>({name,score:q.reduce((n,w)=>n+Math.log((1+tokens.filter(x=>w===x).length)/(tokens.length+vocab.size)),0)})).sort((a,b)=>b.score-a.score)[0].name;
}

export function guide(q:string,projects:Project[],context:Chunk[]){
 const question=q.toLowerCase();
 const intent=predict(question);
 const named=projects.filter(p=>[p.title,p.slug.replaceAll("-"," "),p.title.split(" · ")[0]].some(s=>question.includes(s.toLowerCase())));
 const ranked=context.map(c=>projects.find(p=>c.id==="project-"+p.slug)).filter((p):p is Project=>!!p);
 const result=(reply:string,links:{label:string;href:string}[])=>({reply,links,sources:links.map(l=>l.label),mode:"local"});
 const link=(p:Project)=>({label:p.title,href:"/projects/"+p.slug});
 const live=projects.filter(p=>p.demoUrl);
 if(named.length){
  const selected=named.slice(0,2);
  return result(selected.map(p=>p.summary+" Stack: "+p.technologies.slice(0,4).join(", ")+".").join("\n\n"),selected.flatMap(p=>[link(p),...(p.demoUrl?[{label:"Visit "+p.title,href:p.demoUrl}]:[])]));
 }
 if(intent==="contact")return result(profile.availability.text+". Email "+profile.name+" at "+profile.links.email+".",[{label:"Contact details",href:"/#contact"},{label:"Recruiter view",href:"/recruiter"}]);
 if(intent==="experience"||/devsinc/.test(question))return result(experience.map(e=>e.role+" at "+e.organization+" ("+e.dates+"). "+e.responsibilities?.join(" ")).join("\n"),[{label:"Experience",href:"/#experience"}]);
 if(intent==="education")return result(profile.education.map(e=>e.degree+" "+e.field+" at "+e.institution+". "+e.dates+". Coursework includes "+e.coursework.slice(0,4).join(", ")+".").join("\n"),[{label:"Education",href:"/recruiter"}]);
 if(intent==="demo" && live.length)return result("You can visit "+live.map(p=>p.title).join(", ")+". Try a restaurant order or compare repair quotes in the interactive demos.",[{label:"Try the demos",href:"/#lab"},...live.map(p=>({label:p.title,href:p.demoUrl!}))]);
 if(intent==="skills")return result(profile.intro,[{label:"Skills",href:"/#skills"},{label:"Selected work",href:"/#projects"}]);
 if(intent==="about"&&!/projects|llm|python|built|model/.test(question))return result(profile.name+" is based in "+profile.location+". "+profile.headline+" "+profile.now.map(n=>n.label+" "+n.value).join(". ")+".",[{label:"About",href:"/#about"}]);
 const picks=/\bllms?\b|language model/.test(question)?projects.filter(p=>["groq-chatbot","support-rag-chatbot","brief-to-tickets"].includes(p.slug)):ranked.slice(0,2);
 if(picks.length)return result(picks.map(p=>p.title+" — "+p.summary).join("\n\n"),picks.map(link));
 return result("I can help with Muzammil’s projects, education and experience. Try asking which projects use LLMs, or how to reach him.",[{label:"View projects",href:"/#projects"}]);
}
