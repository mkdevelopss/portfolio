import snapshot from "@/data/github-days.json";
import Activity from "./Activity";
type Day = [string, number];
async function contributions() {
  try {
    const res = await fetch("https://github.com/users/mkdevelopss/contributions", {
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return;
    const html = await res.text();
    const counts = new Map(
      Array.from(
        html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>(No|\d+) contribution/g),
        (m) => [m[1], m[2] === "No" ? 0 : Number(m[2])],
      ),
    );
    const days: Day[] = [];
    for (const [, date, id] of html.matchAll(
      /data-date="([\d-]+)" id="(contribution-day-component-[\d-]+)"/g,
    )) {
      const n = counts.get(id);
      if (n === undefined) return;
      days.push([date, n]);
    }
    if (days.length >= 364) return days.sort(([a], [b]) => a.localeCompare(b));
  } catch {
    return;
  }
}
export default async function Calendar() {
  const days = await contributions();
  return <Activity days={days ?? (snapshot as Day[])} backup={!days} />;
}
