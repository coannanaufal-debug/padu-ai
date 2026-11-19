"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Compass,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "@/components/app-provider";
import { OpportunityCard } from "@/components/opportunity-card";
import {
  Badge,
  Button,
  ButtonLink,
  Callout,
  EmptyState,
  Eyebrow,
  Input,
  Select,
} from "@/components/ui";
import { OPPORTUNITIES, SAMPLE_PROFILE } from "@/lib/data";
import { evaluateOpportunity } from "@/lib/matching";
import type {
  DegreeLevel,
  Funding,
  OpportunityType,
} from "@/lib/types";
import { daysUntil } from "@/lib/utils";

type TypeFilter = "Semua" | OpportunityType;
type LevelFilter = "Semua" | DegreeLevel;
type FundingFilter = "Semua" | Funding;
type SortOption = "deadline" | "relevan" | "judul";

const countries = [
  "Semua",
  ...Array.from(new Set(OPPORTUNITIES.map((opportunity) => opportunity.country))),
];

export default function OpportunitiesPage() {
  const { profile, setProfile, hydrated, saved } = useApp();
  const [search, setSearch] = useState("");
  const [type, setType] = useState<TypeFilter>("Semua");
  const [level, setLevel] = useState<LevelFilter>("Semua");
  const [country, setCountry] = useState("Semua");
  const [funding, setFunding] = useState<FundingFilter>("Semua");
  const [sort, setSort] = useState<SortOption>("deadline");

  const decorated = useMemo(
    () =>
      OPPORTUNITIES.map((opportunity) => ({
        opportunity,
        match: profile ? evaluateOpportunity(profile, opportunity) : null,
      })),
    [profile],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = decorated.filter(({ opportunity }) => {
      const matchesSearch =
        !query ||
        opportunity.title.toLowerCase().includes(query) ||
        opportunity.organizer.toLowerCase().includes(query) ||
        opportunity.country.toLowerCase().includes(query) ||
        opportunity.tags.some((tag) => tag.toLowerCase().includes(query)) ||
        opportunity.fields.some((field) => field.toLowerCase().includes(query));
      const matchesType = type === "Semua" || opportunity.type === type;
      const matchesLevel =
        level === "Semua" || opportunity.levels.includes(level);
      const matchesCountry =
        country === "Semua" || opportunity.country === country;
      const matchesFunding =
        funding === "Semua" || opportunity.funding === funding;
      return (
        matchesSearch &&
        matchesType &&
        matchesLevel &&
        matchesCountry &&
        matchesFunding
      );
    });

    if (sort === "judul") {
      return result.sort((a, b) =>
        a.opportunity.title.localeCompare(b.opportunity.title, "id"),
      );
    }
    if (sort === "relevan" && profile) {
      const order = { eligible: 0, "needs-action": 1, "not-eligible": 2 };
      return result.sort((a, b) => {
        const left = a.match!;
        const right = b.match!;
        const status = order[left.status] - order[right.status];
        if (status !== 0) return status;
        if (right.score !== left.score) return right.score - left.score;
        return left.daysLeft - right.daysLeft;
      });
    }
    return result.sort(
      (a, b) => daysUntil(a.opportunity.deadline) - daysUntil(b.opportunity.deadline),
    );
  }, [decorated, search, type, level, country, funding, sort, profile]);

  const activeFilters =
    (search ? 1 : 0) +
    (type !== "Semua" ? 1 : 0) +
    (level !== "Semua" ? 1 : 0) +
    (country !== "Semua" ? 1 : 0) +
    (funding !== "Semua" ? 1 : 0);

  function resetFilters() {
    setSearch("");
    setType("Semua");
    setLevel("Semua");
    setCountry("Semua");
    setFunding("Semua");
  }

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-9 sm:py-11">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Eyebrow>Direktori</Eyebrow>
                <Badge tone="amber">Data contoh</Badge>
              </div>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Semua peluang, dengan syarat yang bisa dibaca.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                {profile
                  ? "Status kelayakan di bawah dihitung dari profilmu. Kamu tetap bisa menjelajahi program di luar target jenjang."
                  : "Isi profil untuk melihat status kelayakan dan alasan per peluang. Tanpa profil, direktori tetap bisa dijelajahi."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
              <span className="rounded-full bg-slate-100 px-3 py-1.5">
                {OPPORTUNITIES.length} peluang contoh
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5">
                {saved.length} disimpan
              </span>
            </div>
          </div>

          {!profile && hydrated && (
            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-brand-900">
                    Status kelayakan belum aktif.
                  </p>
                  <p className="text-xs leading-relaxed text-brand-800">
                    Isi profil tiga menit, atau pakai data contoh untuk melihat
                    cara kerjanya.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setProfile(SAMPLE_PROFILE)}
                >
                  Data contoh
                </Button>
                <ButtonLink href="/assessment" size="sm">
                  Isi profil
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="container-page py-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <p className="text-sm font-bold text-slate-800">Filter</p>
            {activeFilters > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Hapus {activeFilters} filter
              </button>
            )}
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,0.7fr))]">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari beasiswa, negara, atau penyelenggara"
                className="pl-9"
                aria-label="Cari peluang"
              />
            </div>
            <Select
              value={type}
              onChange={(event) => setType(event.target.value as TypeFilter)}
              aria-label="Filter jenis"
            >
              <option value="Semua">Semua jenis</option>
              <option value="Beasiswa">Beasiswa</option>
              <option value="Exchange">Exchange</option>
            </Select>
            <Select
              value={level}
              onChange={(event) => setLevel(event.target.value as LevelFilter)}
              aria-label="Filter jenjang"
            >
              <option value="Semua">Semua jenjang</option>
              <option value="S1">S1</option>
              <option value="S2">S2</option>
              <option value="S3">S3</option>
            </Select>
            <Select
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              aria-label="Filter negara"
            >
              {countries.map((item) => (
                <option key={item} value={item}>
                  {item === "Semua" ? "Semua negara" : item}
                </option>
              ))}
            </Select>
            <Select
              value={funding}
              onChange={(event) => setFunding(event.target.value as FundingFilter)}
              aria-label="Filter pendanaan"
            >
              <option value="Semua">Semua pendanaan</option>
              <option value="Penuh">Penuh</option>
              <option value="Sebagian">Sebagian</option>
            </Select>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-slate-500">
              {filtered.length} dari {OPPORTUNITIES.length} peluang ditampilkan
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Urutkan</span>
              <Select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="h-9 w-auto min-w-44 text-xs"
                aria-label="Urutkan peluang"
              >
                <option value="deadline">Tenggat terdekat</option>
                <option value="relevan" disabled={!profile}>
                  Relevansi {profile ? "" : "(butuh profil)"}
                </option>
                <option value="judul">Judul A–Z</option>
              </Select>
            </div>
          </div>
        </div>

        <h2 className="sr-only">Hasil peluang</h2>

        {filtered.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={<Compass className="h-6 w-6" />}
              title="Tidak ada peluang yang cocok"
              description="Coba kata kunci lain atau hapus beberapa filter. Direktori ini hanya berisi data contoh untuk prototipe."
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  Hapus semua filter
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map(({ opportunity, match }) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
                match={match}
              />
            ))}
          </div>
        )}

        <Callout tone="warning" className="mt-8">
          Data contoh untuk prototipe. Tanggal dan syarat bukan pengumuman
          resmi. Setiap kartu menyertakan tautan sumber di halaman detail.
        </Callout>
      </section>
    </>
  );
}
