"use client";
import {usePathname} from "next/navigation";
import {useEffect} from "react";

export function Traffic(){
 const path=usePathname();
 useEffect(()=>{
  if(path.startsWith("/admin")||navigator.doNotTrack==="1"||("globalPrivacyControl" in navigator && navigator.globalPrivacyControl))return;
  const ping=(key:string)=>navigator.sendBeacon?.("/api/pulse?event="+key);
  const view=path==="/"?"home":path==="/recruiter"?"recruiter":path.startsWith("/projects/")?"project":"";
  if(view)ping(view);
  function click(e:MouseEvent){
   const a=e.target instanceof Element?e.target.closest("a"):null;
   if(!a)return;
   if(a.protocol==="mailto:")ping("email");
   else if(a.pathname.endsWith(".pdf"))ping("cv");
   else if(a.pathname.startsWith("/demos/")||a.matches(".studio-screen,.vp-demo-link,.visit,.cs-action-primary"))ping("demo");
  }
  document.addEventListener("click",click,true);
  return ()=> document.removeEventListener("click",click,true);
 },[path]);
 return null;
}
