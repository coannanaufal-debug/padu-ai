import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OpportunityDetail } from "@/components/opportunity-detail";
import { OPPORTUNITIES } from "@/lib/data";

export const dynamicParams = false;

export function generateStaticParams() {
  return OPPORTUNITIES.map((opportunity) => ({ id: opportunity.id }));
}

export function generateMetadata({
  params,
}: {
  params: { id: string };
}): Metadata {
  const opportunity = OPPORTUNITIES.find((item) => item.id === params.id);
  if (!opportunity) return { title: "Peluang tidak ditemukan — UDream AI" };
  return {
    title: `${opportunity.title} — UDream AI`,
    description: opportunity.summary,
  };
}

export default function Page({ params }: { params: { id: string } }) {
  if (!OPPORTUNITIES.some((item) => item.id === params.id)) notFound();
  return <OpportunityDetail id={params.id} />;
}
