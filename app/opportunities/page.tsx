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
  Chip,
  EmptyState,
  Eyebrow,
  Input,
  Select,
} from "@/components/ui";
import { CATEGORY_META, OPPORTUNITY_CATEGORIES } from "@/lib/categories";
import { SAMPLE_PROFILE } from "@/lib/data";
import { evaluateOpportunity } from "@/lib/matching";
import type {
  ApplicationStatus,
  DegreeLevel,
  Funding,
  OpportunityCategory,
} from "@/lib/types";
import { useOpportunities } from "@/lib/use-opportunities";
import { cn } from "@/lib/utils";

type CategoryFilter = "Semua" | OpportunityCategory;
type LevelFilter = "Semua" | DegreeLevel;
type FundingFilter = "Semua" | Funding;
type SortOption = "deadline" | "relevan" | "judul";
type StatusFilter = "Semua" | ApplicationStatus;

const STATUS_FILTER_ORDER: ApplicationStatus[] = [
  "buka",
  "perlu-cek",
  "ditutup",
];

const STATUS_FILTER_LABEL: Record<StatusFilter, string> = {
  Semua: "Semua",
  buka: "Dibuka",
  "perlu-cek": "Belum pasti",
  ditutup: "Ditutup",
};

export default function OpportunitiesPage() {
  const { profile, setProfile, hydrated, saved } = useApp();
  const { opportunities } = useOpportunities();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("Semua");
  const [level, setLevel] = useState<LevelFilter>("Semua");
  const [country, setCountry] = useState("Semua");
  const [funding, setFunding] = useState<FundingFilter>("Semua");
  const [sort, setSort] = useState<SortOption>("deadline");
  const [status, setStatus] = useState<StatusFilter>("Semua");

  const countries = useMemo(
    () => [
      "Semua",
      ...Array.from(
        new Set(opportunities.map((opportunity) => opportunity.country)),
      ),
    ],
    [opportunities],
  );

  const decorated = useMemo(
    () =>
      opportunities.map((opportunity) => ({
        opportunity,
        match: profile ? evaluateOpportunity(profile, opportunity) : null,
      })),
    [profile, opportunities],
  );

  const statusBase = useMemo(() => {
    const query = search.trim().toLowerCase();
    return decorated.filter(({ opportunity }) => {
      const matchesSearch =
        !query ||
        opportunity.title.toLowerCase().includes(query) ||
        opportunity.organizer.toLowerCase().includes(query) ||
        opportunity.country.toLowerCase().includes(query) ||
        opportunity.category.toLowerCase().includes(query) ||
        opportunity.tags.some((tag) => tag.toLowerCase().includes(query)) ||
        opportunity.fields.some((field) => field.toLowerCase().includes(query));
      const matchesLevel =
        level === "Semua" || opportunity.levels.includes(level);
      const matchesCountry =
        country === "Semua" || opportunity.country === country;
      const matchesFunding =
        funding === "Semua" || opportunity.funding === funding;
      return matchesSearch && matchesLevel && matchesCountry && matchesFunding;
    });
  }, [decorated, search, level, country, funding]);

  const baseFiltered = useMemo(
    () =>
      statusBase.filter(
        ({ opportunity }) =>
          status === "Semua" || opportunity.applicationStatus === status,
      ),
    [statusBase, status],
  );

  // Katalog campuran: sebagian besar baris sudah bersumber resmi, jadi
  // menyebut semuanya "contoh" akan meremehkan data yang sudah diverifikasi.
  const resmiCount = useMemo(
    () => opportunities.filter((o) => o.dataKind === "resmi").length,
    [opportunities],
  );

  const categoryCounts = useMemo(() => {
    const counts = { all: baseFiltered.length } as {
      all: number;
    } & Record<OpportunityCategory, number>;
    for (const item of OPPORTUNITY_CATEGORIES) counts[item] = 0;
    for (const { opportunity } of baseFiltered) {
      counts[opportunity.category] += 1;
    }
    return counts;
  }, [baseFiltered]);

  const filtered = useMemo(() => {
    const result = baseFiltered.filter(
      ({ opportunity }) =>
        category === "Semua" || opportunity.category === category,
    );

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
    // Tenggat yang sudah lewat jangan naik ke atas hanya karena hitungannya
    // di-clamp ke 0. Program yang masih buka didahulukan; yang sudah tutup
    // tetap tampil, diurutkan dari yang paling baru tutup.
    const deadlineKey = (value: string) => {
      const trimmed = value.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return Number.POSITIVE_INFINITY;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const target = new Date(`${trimmed}T00:00:00`);
      const raw = Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
      return raw >= 0 ? raw : 100_000 - raw;
    };
    return result.sort(
      (a, b) =>
        deadlineKey(a.opportunity.deadline) -
        deadlineKey(b.opportunity.deadline),
    );
  }, [baseFiltered, category, sort, profile]);

  const activeFilters =
    (search ? 1 : 0) +
    (category !== "Semua" ? 1 : 0) +
    (level !== "Semua" ? 1 : 0) +
    (country !== "Semua" ? 1 : 0) +
    (funding !== "Semua" ? 1 : 0) +
    (status !== "Semua" ? 1 : 0);

  function resetFilters() {
    setSearch("");
    setCategory("Semua");
    setLevel("Semua");
    setCountry("Semua");
    setFunding("Semua");
    setStatus("Semua");
  }

  return (
    <>
      <section className="container-page pt-9 sm:pt-12">
        <div className="animate-fade-in">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Eyebrow>Direktori</Eyebrow>
                <Badge tone="amber">Direktori</Badge>
              </div>
              <h1 className="mt-3 max-w-3xl text-balance font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Semua peluang, dengan syarat yang bisa dibaca.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                {profile
                  ? "Status kelayakan di bawah dihitung dari profilmu. Kamu tetap bisa menjelajahi program di luar target jenjang."
                  : "Isi profil untuk melihat status kelayakan dan alasan per peluang. Tanpa profil, direktori tetap bisa dijelajahi."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-semibold text-ink-muted">
              <span className="rounded-full bg-surface px-3 py-2 ring-1 ring-inset ring-line shadow-sm">
                {resmiCount > 0 && resmiCount < opportunities.length
                  ? `${opportunities.length} peluang · ${resmiCount} resmi`
                  : resmiCount === opportunities.length
                    ? `${opportunities.length} peluang resmi`
                    : `${opportunities.length} peluang contoh`}
              </span>
              <span className="rounded-full bg-surface px-3 py-2 ring-1 ring-inset ring-line shadow-sm">
                {saved.length} disimpan
              </span>
            </div>
          </div>

          {!profile && hydrated && (
            <div className="mt-7 flex flex-col gap-4 rounded-card border border-brand-100 bg-brand-50 p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-brand-600 shadow-sm">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-brand-900">
                    Status kelayakan belum aktif.
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-brand-800 sm:text-sm">
                    Isi profil tiga menit, atau pakai data contoh untuk melihat
                    cara kerjanya.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="min-h-10"
                  onClick={() => setProfile(SAMPLE_PROFILE)}
                >
                  Data contoh
                </Button>
                <ButtonLink href="/assessment" size="sm" className="min-h-10">
                  Isi profil
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="container-page py-8">
        <div className="animate-stage-in surface-card p-4 sm:p-5">
          <div className="flex items-center gap-3 border-b border-line pb-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface2 text-ink-muted">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="text-sm font-bold text-ink">Filter</p>
            {activeFilters > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-50"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Hapus {activeFilters} filter
              </button>
            )}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,0.7fr))]">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari beasiswa, negara, atau penyelenggara"
                className="pl-10"
                aria-label="Cari peluang"
              />
            </div>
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
              className="sm:col-span-2 lg:col-span-1"
              aria-label="Filter pendanaan"
            >
              <option value="Semua">Semua pendanaan</option>
              <option value="Penuh">Penuh</option>
              <option value="Sebagian">Sebagian</option>
            </Select>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-ink-muted">
              {filtered.length} dari {opportunities.length} peluang ditampilkan
            </p>
            <div className="flex items-center gap-3">
              <span className="shrink-0 text-xs font-medium text-ink-muted">
                Urutkan
              </span>
              <Select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="min-w-0 flex-1 sm:w-48 sm:flex-none"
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

        <div
          className="mt-4 flex flex-wrap items-center gap-3"
          role="group"
          aria-label="Filter status siklus"
        >
          <span className="text-xs font-semibold text-ink-muted">Status</span>
          <div className="inline-flex max-w-full min-w-0 flex-wrap gap-1 rounded-xl border border-line bg-surface2 p-1">
            {(["Semua", ...STATUS_FILTER_ORDER] as StatusFilter[]).map(
              (option) => {
                const isActive = status === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setStatus(option)}
                    className={cn(
                      "inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                      isActive
                        ? "bg-ink text-white shadow-sm"
                        : "text-ink-muted hover:bg-surface hover:text-ink",
                    )}
                  >
                    {STATUS_FILTER_LABEL[option]}
                  </button>
                );
              },
            )}
          </div>
        </div>

        <div
          className="no-scrollbar mt-4 flex max-w-full gap-1.5 overflow-x-auto py-1"
          role="group"
          aria-label="Filter kategori"
        >
          <Chip
            selected={category === "Semua"}
            onClick={() => setCategory("Semua")}
            className="shrink-0"
          >
            Semua
            <span
              className={cn(
                "tabular-nums",
                category === "Semua" ? "text-white/70" : "text-ink-faint",
              )}
            >
              {categoryCounts.all}
            </span>
          </Chip>
          {OPPORTUNITY_CATEGORIES.map((item) => {
            const isActive = category === item;
            return (
              <Chip
                key={item}
                selected={isActive}
                onClick={() => setCategory(item)}
                className="shrink-0"
              >
                {CATEGORY_META[item].short}
                <span
                  className={cn(
                    "tabular-nums",
                    isActive ? "text-white/70" : "text-ink-faint",
                  )}
                >
                  {categoryCounts[item]}
                </span>
              </Chip>
            );
          })}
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
            {filtered.map(({ opportunity, match }, index) => (
              <div
                key={opportunity.id}
                className="animate-stage-in"
                style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
              >
                <OpportunityCard
                  opportunity={opportunity}
                  match={match}
                  className="h-full"
                />
              </div>
            ))}
          </div>
        )}

        <Callout tone="warning" className="mt-8">
          Label Resmi atau Data contoh ada di setiap kartu. Data contoh bukan pengumuman resmi. Setiap kartu menyertakan tautan sumber di halaman detail.
        </Callout>
      </section>
    </>
  );
}
