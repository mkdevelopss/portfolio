import type { CSSProperties } from "react";
const looks: Record<string, [string, string]> = {
  fooddora: ["#ffad76", "Restaurant operations"],
  distribution: ["#65efd4", "Distribution & finance"],
  hal: ["#ff9865", "Shopping & delivery"],
  marketbid: ["#ccabff", "Repair marketplace"],
  inkwell: ["#87cdff", "Document intelligence"],
  reviewer: ["#8ce5c4", "Code review"],
  jazan: ["#ffbd70", "Construction & estimates"],
  brief: ["#fcdb80", "Product planning"],
  groq: ["#ff9582", "Conversational AI"],
  analyzer: ["#85ebd8", "Developer tools"],
};
export function palette(id: string) {
  return { "--tint": looks[id]?.[0] ?? "#baabff" } as CSSProperties;
}
export function field(id: string) {
  return looks[id]?.[1];
}
