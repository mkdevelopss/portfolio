import Library from "./Library";

export const metadata = {
  title: "Project films",
  description: "Watch FoodDora, DistributionOS, MarketBid and more projects in action.",
  alternates: { canonical: "/cinema" },
};

export const revalidate = 600;

export default function Cinema() {
  return <Library />;
}
