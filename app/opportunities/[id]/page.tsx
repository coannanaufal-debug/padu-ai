import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OpportunityDetail } from "@/components/opportunity-detail";
import { OPPORTUNITIES } from "@/lib/data";
import { getOpportunityById } from "@/lib/db/opportunities";

export const dynamic =
  process.env.STATIC_EXPORT === "1" ? "force-static" : "force-dynamic";

export function generateStaticParams() {
  return process.env.STATIC_EXPORT === "1"
    ? OPPORTUNITIES.map((opportunity) => ({ id: opportunity.id }))
    : [];
}

async function resolveOpportunity(id: string) {
  if (process.env.STATIC_EXPORT === "1") {
    return OPPORTUNITIES.find((item) => item.id === id) ?? null;
  }
  const { opportunity } = await getOpportunityById(id);
  return opportunity;
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const opportunity = await resolveOpportunity(params.id);
  if (!opportunity) return { title: "Peluang tidak ditemukan — UDream AI" };
  return {
    title: `${opportunity.title} — UDream AI`,
    description: opportunity.summary,
  };
}

export default async function Page({ params }: { params: { id: string } }) {
  const opportunity = await resolveOpportunity(params.id);
  if (!opportunity) notFound();
  return <OpportunityDetail id={params.id} initialOpportunity={opportunity} />;
}
