import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OpportunityDetail } from "@/components/opportunity-detail";
import { OPPORTUNITIES } from "@/lib/data";
import { getOpportunityById } from "@/lib/db/opportunities";

export const dynamic = "force-dynamic";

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
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const opportunity = await resolveOpportunity(id);
  if (!opportunity) return { title: "Peluang tidak ditemukan — UDream AI" };
  return {
    title: `${opportunity.title} — UDream AI`,
    description: opportunity.summary,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const opportunity = await resolveOpportunity(id);
  if (!opportunity) notFound();
  return <OpportunityDetail id={id} initialOpportunity={opportunity} />;
}
