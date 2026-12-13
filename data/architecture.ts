/** Ordered component handoffs in each product. */
export const architecture: Record<string, [string, string][]> = {
  fooddora: [
    ["React menu", "A table link identifies the dining session."],
    ["FastAPI", "The server validates items and prices before accepting the order."],
    ["PostgreSQL", "Kitchen and billing views work from shared order records."],
  ],
  distribution: [
    ["React dashboard", "The current role determines which operations are visible."],
    ["FastAPI", "Order, dispatch and collection workflows share a company context."],
    ["PostgreSQL", "Stock movements and balances feed the reporting views."],
  ],
  inkwell: [
    ["PDF ingestion", "FastAPI splits document text into searchable passages."],
    ["Vector search", "Embeddings help ChromaDB find relevant passages."],
    ["Answer stream", "The model receives matching text and the interface links back to sources."],
  ],
  hal: [
    ["Catalogue", "The browser displays product records and shipping terms."],
    ["JavaScript filters", "Search and delivery preferences narrow the choices."],
    ["Cart", "Quantity and delivery feed the checkout summary."],
  ],
  marketbid: [
    ["Next.js", "A customer describes the repair and selects a market."],
    ["Supabase", "Requests and shop responses connect through stored records."],
    ["Comparison", "The customer compares price, parts and warranty in one view."],
  ],
  jazan: [
    ["Browser", "Project filters and the estimator help visitors plan a request."],
    ["Cloudflare Workers", "The server handles enquiries separately from the public gallery."],
    ["D1", "The team can review stored requests in its inbox."],
  ],
  reviewer: [
    ["GitHub webhook", "A pull request event starts a review."],
    ["Python reviewer", "The changed lines are checked against the linked ticket."],
    ["Feedback", "Findings and status checks inform the merge decision."],
  ],
  analyzer: [
    ["GitHub API", "The analyzer reads repository metadata and files."],
    ["Python", "Manifest and configuration evidence identifies the stack."],
    ["Report", "The interface groups findings for inspection and comparison."],
  ],
  brief: [
    ["Brief", "The request supplies scope and source statements."],
    ["Drafting", "The tool proposes ticket descriptions and checks missing details."],
    ["Export", "The user can review acceptance criteria before sharing tickets."],
  ],
  groq: [
    ["Chat interface", "The browser submits a prompt and displays streaming text."],
    ["FastAPI", "The backend sends model requests to Groq."],
    ["SQLite", "Conversation records power the history view."],
  ],
};
