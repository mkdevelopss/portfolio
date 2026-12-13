import { notFound } from "next/navigation";
import { film, tours } from "@/data/tours";
import Library from "../Library";

type Props = { params: Promise<{ id: string }> };
export const revalidate = 600;

export function generateStaticParams() {
  return Object.values(tours).filter(t => t.id !== "fooddora").map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const current = Object.values(tours).find(t => t.id === id);
  if (!current) notFound();
  return {
    title: current.name + " · Project films",
    description: current.prompt,
    alternates: { canonical: film(id).href },
  };
}

export default async function FilmPage({ params }: Props) {
  const { id } = await params;
  return <Library id={id} />;
}
