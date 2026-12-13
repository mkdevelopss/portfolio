export const tours:Record<string,{id:string;name:string;steps:[string,string,string];prompt:string}>={
 "fooddora":{id:"fooddora",name:"FoodDora",steps:["Explore and reserve","Order, split and play","Serve, settle and report"],prompt:"Follow Table 7 from a QR scan to the kitchen, a game of Ludo and a paid receipt."},
 "support-rag-chatbot":{id:"inkwell",name:"Inkwell",steps:["PDF passages","ChromaDB retrieval","Cited answer"],prompt:"Check a return policy against the exact passage."},
 "marketbid":{id:"marketbid",name:"MarketBid",steps:["Repair request","Shop quotes","Price comparison"],prompt:"Compare the cheapest repair with the longest warranty."},
 "jazan-contractor":{id:"jazan",name:"Jazan Contractor",steps:["Project gallery","Area × rate","Quote request"],prompt:"Take a construction estimate into a quote request."},
 "hal-pk":{id:"hal",name:"Hal.pk",steps:["Product catalogue","Delivery filter","Shopping cart"],prompt:"Find a product with free delivery, then save it."},
 "groq-chatbot":{id:"groq",name:"Groq Chat",steps:["Prompt","Groq stream","SQLite history"],prompt:"Watch a response arrive and find the conversation again."},
 "brief-to-tickets":{id:"brief",name:"Brief to Jira",steps:["Client brief","Draft tickets","Reviewed export"],prompt:"See which questions still need answers before export."},
 "ai-pr-reviewer":{id:"reviewer",name:"AI PR Reviewer",steps:["Pull request","Ticket criteria","Review feedback"],prompt:"Inspect a blocked pull request and the missing requirement."},
 "repo-analyzer":{id:"analyzer",name:"Repo Analyzer",steps:["GitHub metadata","Dependency checks","Activity report"],prompt:"Identify a package warning and check commit activity."},
 "distributionos":{id:"distribution",name:"DistributionOS",steps:["Sales records","Period filters","Collection report"],prompt:"Compare route sales with outstanding balances."}
};

export function film(id: string) {
  const feature = id === "fooddora";
  return {
    path: "/films/" + (feature ? "fooddora-feature" : id),
    duration: feature ? "02:10" : "00:20",
    note: feature
      ? "Vorzo’s public menu and a demo shift at The Olive Table. The camera feed is simulated and checkout uses a test card."
      : "Recorded walkthrough with sample data.",
  };
}

export const chapters = [
  [0, "Opening"],
  [4.8, "Vorzo’s menu"],
  [16.8, "Restaurant preview"],
  [21.6, "Pickup"],
  [26.4, "Book ahead"],
  [36, "Table QR"],
  [43.2, "Order & split"],
  [55.2, "Join by PIN"],
  [57.6, "Kitchen tickets"],
  [62.4, "Stack Tower"],
  [73.2, "Multiplayer Ludo"],
  [87.6, "Waiter service"],
  [93.6, "Test checkout"],
  [103.2, "Receipt"],
  [108, "Day report"],
  [112.8, "Menu editor"],
  [122.4, "Staff roles"],
] as const;
