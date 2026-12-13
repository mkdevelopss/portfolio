export const tours:Record<string,{id:string;name:string;steps:[string,string,string];prompt:string}>={
 "fooddora":{id:"fooddora",name:"FoodDora",steps:["Explore and reserve","Order, split and play","Serve, settle and report"],prompt:"Follow Table 7 from a QR scan to the kitchen, a game of Ludo and a paid receipt."},
 "support-rag-chatbot":{id:"inkwell",name:"Inkwell",steps:["Company documents", "Policy question", "Cited passage"],prompt:"Ask about a return policy, then open the source passage to check the answer."},
 "marketbid":{id:"marketbid",name:"MarketBid",steps:["Repair wizard", "Shop offers and warranties", "Parts and resale"],prompt:"Request a repair, compare shop quotes and decide whether to repair or sell."},
 "jazan-contractor":{id:"jazan",name:"Jazan Contractor",steps:["Project gallery", "Cost and contingency", "Quote and site visit"],prompt:"Explore the project gallery, compare building costs and prepare a site visit request."},
 "hal-pk":{id:"hal",name:"Hal.pk",steps:["Search and shortlist", "Shipping and discounts", "Gift checkout"],prompt:"Search the catalogue, check delivery costs and apply a discount to a gift order."},
 "groq-chatbot":{id:"groq",name:"Groq Chat",steps:["Prompt suggestions", "Streaming and search", "Assistant settings"],prompt:"Refine a prompt, follow a streaming reply and adjust how the assistant responds."},
 "brief-to-tickets":{id:"brief",name:"Brief to Jira",steps:["Client brief", "Questions and source checks", "Export options"],prompt:"Turn a checkout brief into tickets, flag missing details and trace each item to its source."},
 "ai-pr-reviewer":{id:"reviewer",name:"AI PR Reviewer",steps:["Review trends", "Triage and findings", "Dry-run setup"],prompt:"Sort the review queue, inspect missing acceptance criteria and configure a dry run."},
 "repo-analyzer":{id:"analyzer",name:"Repo Analyzer",steps:["Stack and complexity", "Package warnings", "Activity and export"],prompt:"Inspect the stack, explain the complexity score and find an outdated dependency."},
 "distributionos":{id:"distribution",name:"DistributionOS",steps:["Territories and stock", "Field orders and deliveries", "Collections and accounting"],prompt:"Trace a distributor’s day through stock, sales, delivery, collections and the books."}
};

const durations: Record<string, string> = {
  "fooddora": "02:10",
  "distribution": "02:12",
  "inkwell": "00:25",
  "groq": "00:29",
  "analyzer": "00:30",
  "marketbid": "01:19",
  "jazan": "01:03",
  "brief": "00:35",
  "reviewer": "00:33",
  "hal": "01:09"
};

const notes: Record<string, string> = {
  "fooddora": "Vorzo’s public menu and a demo shift at The Olive Table. The camera feed is simulated and checkout uses a test card.",
  "distribution": "Demo records from a local DistributionOS database. No customer accounts were used.",
  "inkwell": "The document library and streamed reply use sample data.",
  "groq": "The conversation history and streamed answer use sample data.",
  "analyzer": "A sample repository report is shown in the analyzer.",
  "marketbid": "Sample requests, prices and part records in MarketBid’s interface. No offers were sent.",
  "jazan": "Illustrative rates. The forms are shown before submission.",
  "brief": "Sample brief and generated-ticket fixtures. No tickets were sent to Jira.",
  "reviewer": "Sample reviews and a dry-run form. No pull requests were modified.",
  "hal": "Recorded with a local catalogue and a sample checkout. Prices may change."
};

export function film(id: string) {
  return {
    path: "/films/" + id + (id === "fooddora" ? "-feature" : "-tour"),
    href: id === "fooddora" ? "/cinema" : "/cinema/" + id,
    duration: durations[id],
    note: notes[id],
  };
}
