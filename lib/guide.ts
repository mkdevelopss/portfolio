import "server-only";
import {tours} from "@/data/tours";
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

const aliases: Record<string, string[]> = {
  "jazan-contractor":["jazan","construction site","construction website"],
  "fooddora":["food dora","foodora"], "marketbid":["market bid"],
  "support-rag-chatbot":["inkwell","rag bot"], "distributionos":["distribution os"],
  "brief-to-tickets":["brief to jira"], "spanscalenet":["span scale net"],
  "groq-chatbot":["groq chatbot"], "gan-vs-dcgan":["dcgan"]
};
function match(text:string,projects:Project[]) {
  const clean = (s:string) => " "+s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim()+" ";
  return projects.filter(p=>[p.title,p.slug,...(aliases[p.slug]??[])].some(term=>clean(text).includes(clean(term))));
}
export function guide(q:string,projects:Project[],context:Chunk[],history:string[]=[],page?:string,focus="Projects"){
 const question=q.toLowerCase();
 const intent=predict(question);
 const named=match(q,projects);
 const ranked=context.map(c=>projects.find(p=>c.id==="project-"+p.slug)).filter((p):p is Project=>!!p);
 const result=(reply:string,links:{label:string;href:string}[])=>({reply,links,sources:links.map(l=>l.label),mode:"local"});
 const link=(p:Project)=>({label:p.title,href:"/projects/"+p.slug});
 const live=projects.filter(p=>p.demoUrl);
 if (/pilot|commercial trial|onboard my|project proposal|pricing plan/.test(question)) {
  return result("Start with one table, one route or one approved document set. Choose a test period and define a stop condition before connecting live systems.",[{label:"Build a pilot brief",href:"/pilot"}]);
 }
 if (/job description|interview|hiring criteria|match (a |my )?role/.test(question)) {
  return result("Use the recruiter view to compare the required technologies with Muzammil’s projects. You can also ask me about his internship, education or a specific project.",[{label:"Match a role",href:"/recruiter"}]);
 }
 const actions = (p:Project) => [
   link(p),
   ...(p.demoUrl ? [{label:"Visit "+p.title,href:p.demoUrl}] : []),
   ...(p.repoUrl ? [{label:"Source code",href:p.repoUrl}] : []),
   ...(p.slug === "fooddora" ? [{label:"Try a practice order",href:"https://fooddora.app/for-restaurants#demo"}] : []),
 ];
 if (/\b(video|watch|film|walkthrough|trailer|showreel|3d|muzammil os)\b/.test(question)) {
   const pick=named[0]??projects.find(p=>p.slug===page);
   if(pick && tours[pick.slug])return result(tours[pick.slug].prompt,[{label:"Play "+tours[pick.slug].name,href:"/projects/"+pick.slug+"#walkthrough"},{label:"More films",href:"/os"}]);
   return result("Open Muzammil OS to browse the project films. Use the arrow keys or swipe between apps.",[{label:"Explore Muzammil OS",href:"/os"}]);
 }
 if (/architectur|data flow|how does .* work/.test(question) && named[0] && tours[named[0].slug]){
  const p=named[0];
  return result(tours[p.slug].steps.join(" → ")+". "+(p.solution||p.summary),[link(p),{label:"Watch the workflow",href:"/projects/"+p.slug+"#walkthrough"}]);
 }
 if (/recommend|best fit|shortlist|which projects? (for|should)|where should i start/.test(question)){
  const ids=/restaurant|order|retail|business|commerce/.test(question)?["fooddora","distributionos","marketbid"]:/front.end|frontend|design|interface|web/.test(question)?["marketbid","jazan-contractor","hal-pk"]:/ml|machine learning|vision|research/.test(question)?["gan-vs-dcgan","cats-vs-dogs","insurance-claim-prediction"]:["support-rag-chatbot","brief-to-tickets","ai-pr-reviewer"];
  const picks=ids.flatMap(id=>projects.filter(p=>p.slug===id));
  if(picks.length)return result(picks.map(p=>p.title+" — "+(tours[p.slug]?.prompt??p.summary)).join("\n\n"),[...picks.map(link),{label:"Filter by role",href:"/recruiter"}]);
 }
 const contact = [{label:"Email Muzammil",href:"mailto:"+profile.links.email},{label:"Contact details",href:"/#contact"}];
 if (focus==="Freelance" && /brief|prepare a request|start a project/.test(question) && !named.length) {
   const template = "Goal: \nAudience: \nKey features: \nDeadline: \nBudget range: ";
   return result("Tell Muzammil who will use your product, the main task they need to finish and your deadline. The email draft includes space for a budget and feature list.",
     [{label:"Draft a project email",href:"mailto:"+profile.links.email+"?subject=Project%20brief&body="+encodeURIComponent(template)}]);
 }
 if (focus==="Hiring" && /summary|overview|background/.test(question) && !named.length) {
   return result(profile.title+". "+profile.availability.text+".",[{label:"Hiring summary",href:"/recruiter"},{label:"Experience",href:"/#experience"}]);
 }
 if (/\b(cv|resume|résumé|recruiter)\b/.test(question)) {
   return result("Here’s Muzammil’s CV and a short overview of his experience, education and projects.",
    [{label:"Open CV",href:profile.links.resume!},{label:"Recruiter view",href:"/recruiter"}]);
 }
 if (/\b(quote|pricing|cost|fees?|rate|charges?|budget|how much|build me|need a website|website for|contractor website)\b/.test(question) && !/repair quote|compare quotes/.test(question) && !named.length) {
   return result("For a contractor website, the estimate starts at Rs 19,500 for one page or Rs 29,500 for three pages. You can choose a package and prepare a brief. For other work, send Muzammil your goal and timeline.",
   [{label:"Estimate a website",href:"https://mk-contractor-websites.hhdcga.workers.dev/"},...contact]);
 }
 if (/\bprivate|password|secret|cnic|salary|cgpa|gpa|phone number|date of birth|how old|home address/.test(question)) {
   return result("I can only share published portfolio details. You can reach Muzammil directly by email.",contact);
 }
 if (/\b(contact|reach him|email|hire|available|freelance|availability|hiring)\b/.test(question) && !named.length) {
   return result("Muzammil is open to internships, remote roles and freelance projects. Share the role or project, timeline and budget at "+profile.links.email+".",contact);
 }
 if (/\b(github|repositories|repos)\b/.test(question) && !named.length && !/\bit(s)?\b/.test(question)) {
   return result("Explore Muzammil’s public repositories on GitHub or open a project case study to see the design decisions.",[{label:"GitHub",href:profile.links.github!},{label:"Case studies",href:"/#projects"}]);
 }
 if (/\b(he|muzammil|you)\b/.test(question) && /who (is|are)|introduce|tell me about (him|yourself|muzammil)$/.test(question) && !named.length) {
   return result("Muzammil Khalid is a software engineering student at UMT in Lahore. He interned in AI/ML at Devsinc and builds full-stack products and machine learning models.",[{label:"About",href:"/#about"},{label:"Recruiter view",href:"/recruiter"}]);
 }
 const followUp = /\b(it|its|this|that|those|them|more|stack|technologies|built with|features|demo|show me|challenges|link|source|how does)\b/.test(question);
 const previous = history.slice().reverse().map(q=>match(q,projects)).find(items=>items.length);
 const current = projects.find(p=>p.slug===page);
 const selected = named.length ? named : followUp && !/\b(all|sites|websites|projects|education|devsinc|other)\b/.test(question) ? previous ?? (current ? [current] : []) : [];
 if (selected.length) {
   const picks = selected.slice(0,2);
   const reply = picks.map(p=>{
     if (/stack|technolog|language|built with|framework/.test(question)) return p.title+" uses "+p.technologies.join(", ")+".";
     if (/challenge|problem|solution|how|more|role|contribut|feature|explain/.test(question)) {
       return [p.title+" — "+(p.problem || p.summary),p.solution,p.contribution,p.features.slice(0,3).join(" · ")].filter(Boolean).join("\n");
     }
     if (/live|demo|visit|open|link|try it/.test(question)) return p.demoUrl ? "Open "+p.title+" below." : "The portfolio lists a case study for "+p.title+" without a public demo.";
     return p.title+" — "+p.summary+" Built with "+p.technologies.slice(0,4).join(", ")+".";
   }).join("\n\n");
   return result(reply,picks.flatMap(actions));
 }
 const technologies = [...new Set(projects.flatMap(p=>p.technologies))].filter(t=>t.length>=3 && question.includes(t.toLowerCase()));
 if (technologies.length && /projects|examples|show|use|built|work/.test(question)) {
   const matches = projects.filter(p=>p.status!=="planned" && technologies.every(t=>p.technologies.includes(t)));
   if(matches.length) return result(matches.slice(0,3).map(p=>p.title+" — "+p.summary).join("\n\n"),matches.slice(0,3).map(link));
 }
 if (/\b(ai|ml|machine learning|deep learning)\b/.test(question) && !/experience|intern|devsinc/.test(question)) {
   const matches = projects.filter(p=>p.category==="ai" && p.status!=="planned").slice(0,3);
   if(matches.length) return result(matches.map(p=>p.title+" — "+p.summary).join("\n\n"),matches.map(link));
 }
 if(intent==="contact")return result(profile.availability.text+". Email "+profile.name+" at "+profile.links.email+".",[{label:"Contact details",href:"/#contact"},{label:"Recruiter view",href:"/recruiter"}]);
 if(intent==="experience"||/devsinc/.test(question))return result(experience.map(e=>e.role+" at "+e.organization+" ("+e.dates+"). "+e.responsibilities?.join(" ")).join("\n"),[{label:"Experience",href:"/#experience"}]);
 if(intent==="education")return result(profile.education.map(e=>e.degree+" "+e.field+" at "+e.institution+". "+e.dates+". Coursework includes "+e.coursework.slice(0,4).join(", ")+".").join("\n"),[{label:"Education",href:"/recruiter"}]);
 if(intent==="demo" && live.length)return result("You can visit "+live.map(p=>p.title).join(", ")+". Try a restaurant order or compare repair quotes in the interactive demos.",[{label:"Try the demos",href:"/#lab"},...live.map(p=>({label:p.title,href:p.demoUrl!}))]);
 if(intent==="skills")return result("His AI work uses Python, PyTorch, TensorFlow and FastAPI. For web projects he uses React, Next.js, TypeScript and PostgreSQL.",[{label:"Skills",href:"/#skills"},{label:"Selected work",href:"/#projects"}]);
 if(intent==="about"&&!/projects|llm|python|built|model/.test(question))return result(profile.name+" is based in "+profile.location+". "+profile.headline+" "+profile.now.map(n=>n.label+" "+n.value).join(". ")+".",[{label:"About",href:"/#about"}]);
 const picks=/\bllms?\b|language model/.test(question)?projects.filter(p=>["groq-chatbot","support-rag-chatbot","brief-to-tickets"].includes(p.slug)):ranked.slice(0,2);
 if(picks.length)return result(picks.map(p=>p.title+" — "+p.summary).join("\n\n"),picks.map(link));
 return result("I can help with Muzammil’s projects, education and experience. Try asking which projects use LLMs, or how to reach him.",[{label:"View projects",href:"/#projects"}]);
}
