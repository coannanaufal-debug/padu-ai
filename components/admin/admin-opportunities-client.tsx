"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { AuthButton } from "@/components/auth-button";
import {
  Badge,
  Button,
  ButtonLink,
  Callout,
  Card,
  EmptyState,
  Eyebrow,
  Field,
  Input,
  Select,
  Skeleton,
  Textarea,
} from "@/components/ui";
import { adminFetch, isCurrentUserAdmin } from "@/lib/admin-client";
import { CATEGORY_META, OPPORTUNITY_CATEGORIES } from "@/lib/categories";
import { DATA_NOTICE } from "@/lib/data";
import type {
  AdminOpportunity,
  OpportunityStatus,
  VerificationLogEntry,
} from "@/lib/opportunity-schema";
import { getSupabaseBrowser } from "@/lib/supabase-browser";
import type { Funding, OpportunityCategory, OpportunityType } from "@/lib/types";
import { cn, formatShortDate } from "@/lib/utils";

interface EditorForm {
  title: string;
  organizer: string;
  category: OpportunityCategory;
  type: OpportunityType;
  country: string;
  funding: Funding;
  status: OpportunityStatus;
  deadline: string;
  verifiedAt: string;
  sourceUrl: string;
  gpaMin: string;
  semesterMin: string;
  semesterMax: string;
  languageLabel: string;
  nomination: boolean;
  summary: string;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function defaultFlagForCountry(country: string): string {
  const normalized = country.trim().toLowerCase();
  if (normalized.includes("indonesia")) return "🇮🇩";
  if (normalized.includes("korea")) return "🇰🇷";
  if (normalized.includes("jepang")) return "🇯🇵";
  if (normalized.includes("jerman")) return "🇩🇪";
  if (normalized.includes("inggris")) return "🇬🇧";
  if (normalized.includes("australia")) return "🇦🇺";
  if (normalized.includes("amerika")) return "🇺🇸";
  if (normalized.includes("swiss")) return "🇨🇭";
  if (normalized.includes("hungaria")) return "🇭🇺";
  if (normalized.includes("türkiye") || normalized.includes("turki")) return "🇹🇷";
  return "🌐";
}

function slugifyId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const stamp = Date.now().toString(36);
  return `${base || "peluang"}-${stamp}`;
}

function toEditorForm(item: AdminOpportunity): EditorForm {
  return {
    title: item.title,
    organizer: item.organizer,
    category: item.category,
    type: item.type,
    country: item.country,
    funding: item.funding,
    status: item.status,
    deadline: item.deadline,
    verifiedAt: item.verifiedAt,
    sourceUrl: item.sourceUrl,
    gpaMin: String(item.requirements.gpaMin),
    semesterMin: String(item.requirements.semesterMin),
    semesterMax: String(item.requirements.semesterMax),
    languageLabel: item.requirements.language?.label ?? "",
    nomination: item.requirements.nomination,
    summary: item.summary,
  };
}

function blankCreateForm(): EditorForm {
  return {
    title: "",
    organizer: "Penyelenggara resmi",
    category: "Beasiswa Nasional",
    type: "Beasiswa",
    country: "Indonesia",
    funding: "Penuh",
    status: "draft",
    deadline: todayIso(),
    verifiedAt: todayIso(),
    sourceUrl: "https://",
    gpaMin: "3.0",
    semesterMin: "1",
    semesterMax: "8",
    languageLabel: "",
    nomination: false,
    summary: "",
  };
}

function truncateText(value: string | null, max = 96): string {
  if (!value) return "—";
  const compact = value.replace(/\s+/g, " ").trim();
  if (compact.length <= max) return compact;
  return `${compact.slice(0, max - 1)}…`;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function AdminOpportunitiesClient() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [opportunities, setOpportunities] = useState<AdminOpportunity[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [statusFilter, setStatusFilter] = useState<string>("Semua");

  const [mode, setMode] = useState<"edit" | "create">("edit");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<EditorForm>(blankCreateForm);
  const [initialForm, setInitialForm] = useState<EditorForm | null>(null);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "warning";
    message: string;
  } | null>(null);

  const [logs, setLogs] = useState<VerificationLogEntry[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);

  const loadOpportunities = useCallback(async (preferredId?: string | null) => {
    setLoadingList(true);
    setListError(null);
    try {
      const data = await adminFetch<{ opportunities: AdminOpportunity[] }>(
        "/api/admin/opportunities",
      );
      setOpportunities(data.opportunities);
      if (data.opportunities.length > 0) {
        const target =
          (preferredId &&
            data.opportunities.find((item) => item.id === preferredId)) ||
          data.opportunities[0];
        setSelectedId(target.id);
        const nextForm = toEditorForm(target);
        setForm(nextForm);
        setInitialForm(nextForm);
        setMode("edit");
      } else {
        setSelectedId(null);
        setMode("create");
        setForm(blankCreateForm());
        setInitialForm(null);
      }
    } catch (error) {
      setListError(
        error instanceof Error ? error.message : "Gagal memuat daftar peluang.",
      );
    } finally {
      setLoadingList(false);
    }
  }, []);

  const loadLogs = useCallback(async (opportunityId: string) => {
    setLoadingLogs(true);
    setLogsError(null);
    try {
      const data = await adminFetch<{ logs: VerificationLogEntry[] }>(
        `/api/admin/logs?opportunityId=${encodeURIComponent(opportunityId)}`,
      );
      setLogs(data.logs);
    } catch (error) {
      setLogsError(
        error instanceof Error
          ? error.message
          : "Gagal memuat riwayat verifikasi.",
      );
      setLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  const checkAuthAndLoad = useCallback(async () => {
    setCheckingAuth(true);
    const admin = await isCurrentUserAdmin();
    setIsAdmin(admin);
    setCheckingAuth(false);
    if (admin) {
      await loadOpportunities();
    } else {
      setOpportunities([]);
    }
  }, [loadOpportunities]);

  useEffect(() => {
    void checkAuthAndLoad();

    const supabase = getSupabaseBrowser();
    if (!supabase) return;

    const { data } = supabase.auth.onAuthStateChange(() => {
      void checkAuthAndLoad();
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, [checkAuthAndLoad]);

  useEffect(() => {
    if (isAdmin && mode === "edit" && selectedId) {
      void loadLogs(selectedId);
    } else {
      setLogs([]);
      setLogsError(null);
    }
  }, [isAdmin, mode, selectedId, loadLogs]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return opportunities.filter((item) => {
      if (categoryFilter !== "Semua" && item.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== "Semua" && item.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.organizer.toLowerCase().includes(query) ||
        item.country.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query)
      );
    });
  }, [opportunities, search, categoryFilter, statusFilter]);

  const selectedOpportunity = useMemo(
    () => opportunities.find((item) => item.id === selectedId) ?? null,
    [opportunities, selectedId],
  );

  function scrollToEditorIfMobile() {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    editorRef.current?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  }

  function handleSelectItem(item: AdminOpportunity) {
    setMode("edit");
    setSelectedId(item.id);
    const nextForm = toEditorForm(item);
    setForm(nextForm);
    setInitialForm(nextForm);
    setFeedback(null);
    scrollToEditorIfMobile();
  }

  function handleStartCreate() {
    setMode("create");
    setForm(blankCreateForm());
    setInitialForm(null);
    setFeedback(null);
    scrollToEditorIfMobile();
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setFeedback(null);

    const gpaMin = Number(form.gpaMin);
    const semesterMin = Number(form.semesterMin);
    const semesterMax = Number(form.semesterMax);

    if (!Number.isFinite(gpaMin) || gpaMin < 0 || gpaMin > 4) {
      setFeedback({
        tone: "warning",
        message: "IPK minimum harus angka antara 0.00 dan 4.00.",
      });
      return;
    }
    if (
      !Number.isInteger(semesterMin) ||
      !Number.isInteger(semesterMax) ||
      semesterMin < 1 ||
      semesterMax > 14 ||
      semesterMax < semesterMin
    ) {
      setFeedback({
        tone: "warning",
        message: "Rentang semester tidak valid (maksimal >= minimal).",
      });
      return;
    }

    const trimmedTitle = form.title.trim();
    const trimmedSummary = form.summary.trim();
    const trimmedSource = form.sourceUrl.trim();

    if (trimmedTitle.length < 2) {
      setFeedback({
        tone: "warning",
        message: "Judul program minimal 2 karakter.",
      });
      return;
    }
    if (trimmedSummary.length < 5) {
      setFeedback({
        tone: "warning",
        message: "Ringkasan program minimal 5 karakter.",
      });
      return;
    }
    if (!/^https?:\/\/.+/i.test(trimmedSource)) {
      setFeedback({
        tone: "warning",
        message: "Tautan sumber harus diawali http:// atau https://.",
      });
      return;
    }

    setSaving(true);
    try {
      if (mode === "create") {
        const id = slugifyId(trimmedTitle);
        const languageLabel = form.languageLabel.trim();
        const payload = {
          id,
          title: trimmedTitle,
          organizer: form.organizer.trim() || "Penyelenggara resmi",
          type: form.type,
          category: form.category,
          country: form.country.trim() || "Indonesia",
          flag: defaultFlagForCountry(form.country),
          levels: ["S1"] as const,
          funding: form.funding,
          deadline: form.deadline,
          fields: ["Semua bidang"],
          summary: trimmedSummary,
          description: trimmedSummary,
          benefits: ["Pendanaan sesuai ketentuan resmi penyelenggara"],
          requirements: {
            gpaMin,
            semesterMin,
            semesterMax,
            language: languageLabel
              ? { levelMin: 3 as const, label: languageLabel }
              : null,
            nomination: form.nomination,
            workYears: 0,
          },
          documents: ["CV / Resume", "Transkrip nilai"],
          sourceUrl: trimmedSource,
          verifiedAt: form.verifiedAt || todayIso(),
          tags: [],
          featured: false,
          status: form.status,
          sortOrder: opportunities.length + 1,
        };

        const result = await adminFetch<{ opportunity: AdminOpportunity }>(
          "/api/admin/opportunities",
          {
            method: "POST",
            body: JSON.stringify(payload),
          },
        );

        await loadOpportunities(result.opportunity.id);
        setFeedback({
          tone: "success",
          message: `Peluang "${result.opportunity.title}" berhasil ditambahkan.`,
        });
      } else if (selectedOpportunity && initialForm) {
        const patch: Record<string, unknown> = {};

        if (trimmedTitle !== initialForm.title) patch.title = trimmedTitle;
        if (form.organizer.trim() !== initialForm.organizer) {
          patch.organizer = form.organizer.trim();
        }
        if (form.category !== initialForm.category) {
          patch.category = form.category;
        }
        if (form.type !== initialForm.type) patch.type = form.type;
        if (form.country.trim() !== initialForm.country) {
          patch.country = form.country.trim();
          patch.flag = defaultFlagForCountry(form.country);
        }
        if (form.funding !== initialForm.funding) patch.funding = form.funding;
        if (form.status !== initialForm.status) patch.status = form.status;
        if (form.deadline !== initialForm.deadline) patch.deadline = form.deadline;
        if (form.verifiedAt !== initialForm.verifiedAt) {
          patch.verifiedAt = form.verifiedAt;
        }
        if (trimmedSource !== initialForm.sourceUrl) {
          patch.sourceUrl = trimmedSource;
        }
        if (trimmedSummary !== initialForm.summary) {
          patch.summary = trimmedSummary;
        }

        const reqPatch: Record<string, unknown> = {};
        if (form.gpaMin !== initialForm.gpaMin) reqPatch.gpaMin = gpaMin;
        if (form.semesterMin !== initialForm.semesterMin) {
          reqPatch.semesterMin = semesterMin;
        }
        if (form.semesterMax !== initialForm.semesterMax) {
          reqPatch.semesterMax = semesterMax;
        }
        if (form.nomination !== initialForm.nomination) {
          reqPatch.nomination = form.nomination;
        }
        if (form.languageLabel.trim() !== initialForm.languageLabel.trim()) {
          const cleanLang = form.languageLabel.trim();
          reqPatch.language = cleanLang
            ? {
                levelMin:
                  selectedOpportunity.requirements.language?.levelMin ?? 3,
                label: cleanLang,
              }
            : null;
        }
        if (Object.keys(reqPatch).length > 0) {
          patch.requirements = reqPatch;
        }

        if (Object.keys(patch).length === 0) {
          setFeedback({
            tone: "warning",
            message: "Belum ada perubahan untuk disimpan.",
          });
          setSaving(false);
          return;
        }

        const result = await adminFetch<{ opportunity: AdminOpportunity }>(
          `/api/admin/opportunities/${encodeURIComponent(selectedOpportunity.id)}`,
          {
            method: "PATCH",
            body: JSON.stringify(patch),
          },
        );

        await loadOpportunities(result.opportunity.id);
        await loadLogs(result.opportunity.id);
        setFeedback({
          tone: "success",
          message: `Perubahan pada "${result.opportunity.title}" tersimpan.`,
        });
      }
    } catch (error) {
      setFeedback({
        tone: "warning",
        message:
          error instanceof Error
            ? error.message
            : "Gagal menyimpan perubahan.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedOpportunity) return;
    const confirmed = window.confirm(
      `Hapus peluang "${selectedOpportunity.title}" dari database?`,
    );
    if (!confirmed) return;

    setDeleting(true);
    setFeedback(null);
    try {
      await adminFetch<{ ok: boolean }>(
        `/api/admin/opportunities/${encodeURIComponent(selectedOpportunity.id)}`,
        { method: "DELETE" },
      );
      await loadOpportunities(null);
      setFeedback({
        tone: "success",
        message: `Peluang "${selectedOpportunity.title}" dihapus.`,
      });
    } catch (error) {
      setFeedback({
        tone: "warning",
        message:
          error instanceof Error ? error.message : "Gagal menghapus peluang.",
      });
    } finally {
      setDeleting(false);
    }
  }

  if (checkingAuth) {
    return (
      <section className="container-page py-12">
        <h1 className="sr-only">Kelola peluang</h1>
        <Skeleton className="h-6 w-32" />
        <Skeleton className="mt-3 h-10 w-72 max-w-full" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_440px]">
          <Skeleton className="h-96 rounded-stage" />
          <Skeleton className="h-96 rounded-stage" />
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="container-page py-16">
        <div className="mx-auto max-w-2xl">
          <h1 className="sr-only">Kelola peluang</h1>
          <EmptyState
            icon={<ShieldAlert className="h-6 w-6" />}
            title="Akses admin diperlukan"
            description="Halaman ini hanya dapat dibuka oleh akun admin terverifikasi untuk mengelola katalog peluang dan log verifikasi."
            action={
              <div className="flex flex-col items-center gap-3 sm:flex-row">
                <AuthButton className="items-center" />
                <ButtonLink href="/opportunities" variant="secondary" size="sm">
                  Kembali ke direktori
                </ButtonLink>
              </div>
            }
          />
        </div>
      </section>
    );
  }

  return (
    <section className="container-page py-10 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Eyebrow>Panel Admin</Eyebrow>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Kelola peluang
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Perbarui syarat kelayakan, status publikasi, tanggal verifikasi, dan
            pantau audit log perubahan.
          </p>
        </div>
        <div className="shrink-0">
          <Button type="button" onClick={handleStartCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah peluang
          </Button>
        </div>
      </div>

      <Callout tone="slate" className="mt-6">
        {DATA_NOTICE}
      </Callout>

      {listError && (
        <Callout tone="warning" title="Gagal memuat data" className="mt-4">
          {listError}
        </Callout>
      )}

      <div className="mt-6 grid gap-3 rounded-card border border-line bg-surface p-4 sm:grid-cols-3">
        <Field label="Cari program" htmlFor="admin-search">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
              aria-hidden="true"
            />
            <Input
              id="admin-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Judul, negara, atau ID..."
              className="pl-9"
            />
          </div>
        </Field>

        <Field label="Kategori" htmlFor="admin-filter-category">
          <Select
            id="admin-filter-category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="Semua">Semua kategori</option>
            {OPPORTUNITY_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Status" htmlFor="admin-filter-status">
          <Select
            id="admin-filter-status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="Semua">Semua status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </Select>
        </Field>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start">
        <div className="min-w-0 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-faint">
            <span>
              Menampilkan {filtered.length} dari {opportunities.length} peluang
            </span>
          </div>

          {loadingList ? (
            <div className="space-y-3">
              <Skeleton className="h-24 rounded-card" />
              <Skeleton className="h-24 rounded-card" />
              <Skeleton className="h-24 rounded-card" />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="Tidak ada peluang cocok"
              description="Coba ubah kata kunci pencarian atau filter kategori/status."
            />
          ) : (
            <div className="space-y-2.5">
              {filtered.map((item) => {
                const active = mode === "edit" && selectedId === item.id;
                const meta = CATEGORY_META[item.category];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    aria-pressed={active}
                    className={cn(
                      "w-full rounded-card border bg-surface p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
                      active
                        ? "border-brand-600 ring-1 ring-brand-600 shadow-lift"
                        : "border-line hover:border-ink/25",
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-base font-bold text-ink">
                          {item.flag} {item.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-muted">
                          {item.organizer} · {item.country}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={meta.tone}>{meta.short}</Badge>
                        <Badge
                          tone={
                            item.status === "published" ? "emerald" : "slate"
                          }
                        >
                          {item.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-2.5 text-xs text-ink-faint">
                      <span>Tenggat: {formatShortDate(item.deadline)}</span>
                      <span>
                        Diverifikasi: {formatShortDate(item.verifiedAt)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div ref={editorRef} id="admin-editor" className="min-w-0 space-y-6">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Eyebrow>
                  {mode === "create" ? "Entri baru" : "Editor peluang"}
                </Eyebrow>
                <h2 className="mt-1 font-display text-xl font-bold text-ink">
                  {mode === "create"
                    ? "Tambah peluang"
                    : selectedOpportunity?.title ?? "Pilih peluang"}
                </h2>
              </div>
              {mode === "edit" && selectedOpportunity && (
                <LinkButtonExternal href={selectedOpportunity.sourceUrl} />
              )}
            </div>

            {feedback && (
              <Callout
                tone={feedback.tone}
                className="mt-4"
              >
                {feedback.message}
              </Callout>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <Field label="Judul program" htmlFor="editor-title">
                <Input
                  id="editor-title"
                  value={form.title}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                  required
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Kategori" htmlFor="editor-category">
                  <Select
                    id="editor-category"
                    value={form.category}
                    onChange={(event) => {
                      const nextCategory = event.target
                        .value as OpportunityCategory;
                      const inferredType: OpportunityType =
                        nextCategory === "Exchange"
                          ? "Exchange"
                          : nextCategory === "Magang"
                            ? "Magang"
                            : "Beasiswa";
                      setForm((prev) => ({
                        ...prev,
                        category: nextCategory,
                        type: mode === "create" ? inferredType : prev.type,
                      }));
                    }}
                  >
                    {OPPORTUNITY_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Status publikasi" htmlFor="editor-status">
                  <Select
                    id="editor-status"
                    value={form.status}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        status: event.target.value as OpportunityStatus,
                      }))
                    }
                  >
                    <option value="published">published</option>
                    <option value="draft">draft</option>
                  </Select>
                </Field>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Tenggat pendaftaran" htmlFor="editor-deadline">
                  <Input
                    id="editor-deadline"
                    type="date"
                    value={form.deadline}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        deadline: event.target.value,
                      }))
                    }
                    required
                  />
                </Field>

                <Field label="Tanggal verifikasi" htmlFor="editor-verified-at">
                  <Input
                    id="editor-verified-at"
                    type="date"
                    value={form.verifiedAt}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        verifiedAt: event.target.value,
                      }))
                    }
                    required
                  />
                </Field>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Penyelenggara" htmlFor="editor-organizer">
                  <Input
                    id="editor-organizer"
                    value={form.organizer}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        organizer: event.target.value,
                      }))
                    }
                  />
                </Field>

                <Field label="Negara" htmlFor="editor-country">
                  <Input
                    id="editor-country"
                    value={form.country}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        country: event.target.value,
                      }))
                    }
                  />
                </Field>
              </div>

              <Field label="Tautan sumber resmi" htmlFor="editor-source-url">
                <Input
                  id="editor-source-url"
                  type="url"
                  value={form.sourceUrl}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      sourceUrl: event.target.value,
                    }))
                  }
                  placeholder="https://..."
                  required
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="IPK minimum" htmlFor="editor-gpa-min">
                  <Input
                    id="editor-gpa-min"
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    value={form.gpaMin}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        gpaMin: event.target.value,
                      }))
                    }
                  />
                </Field>

                <Field label="Semester min" htmlFor="editor-sem-min">
                  <Input
                    id="editor-sem-min"
                    type="number"
                    min="1"
                    max="14"
                    value={form.semesterMin}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        semesterMin: event.target.value,
                      }))
                    }
                  />
                </Field>

                <Field label="Semester maks" htmlFor="editor-sem-max">
                  <Input
                    id="editor-sem-max"
                    type="number"
                    min="1"
                    max="14"
                    value={form.semesterMax}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        semesterMax: event.target.value,
                      }))
                    }
                  />
                </Field>
              </div>

              <Field
                label="Syarat bahasa Inggris"
                htmlFor="editor-language"
                hint="Kosongkan bila program tidak mensyaratkan skor bahasa."
              >
                <Input
                  id="editor-language"
                  value={form.languageLabel}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      languageLabel: event.target.value,
                    }))
                  }
                  placeholder="Contoh: IELTS 6.0 / TOEFL iBT 80"
                />
              </Field>

              <div className="flex items-center gap-2.5 rounded-xl border border-line bg-surface2/60 px-3.5 py-2.5">
                <input
                  id="editor-nomination"
                  type="checkbox"
                  checked={form.nomination}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      nomination: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-line text-brand-600 focus:ring-brand-600"
                />
                <label
                  htmlFor="editor-nomination"
                  className="text-sm font-medium text-ink"
                >
                  Wajib nominasi kampus
                </label>
              </div>

              <Field label="Ringkasan program" htmlFor="editor-summary">
                <Textarea
                  id="editor-summary"
                  value={form.summary}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      summary: event.target.value,
                    }))
                  }
                  rows={3}
                  required
                />
              </Field>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Button type="submit" disabled={saving || deleting}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {saving
                    ? "Menyimpan..."
                    : mode === "create"
                      ? "Simpan peluang baru"
                      : "Simpan perubahan"}
                </Button>

                {mode === "edit" && selectedOpportunity ? (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleDelete}
                    disabled={saving || deleting}
                    className="text-rose-700 hover:border-rose-200 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    {deleting ? "Menghapus..." : "Hapus"}
                  </Button>
                ) : (
                  opportunities.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => handleSelectItem(opportunities[0])}
                    >
                      Batal
                    </Button>
                  )
                )}
              </div>
            </form>
          </Card>

          {mode === "edit" && selectedOpportunity && (
            <Card className="p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <History
                  className="h-4 w-4 text-brand-600"
                  aria-hidden="true"
                />
                <h3 className="font-display text-base font-bold text-ink">
                  Riwayat verifikasi
                </h3>
              </div>
              <p className="mt-1 text-xs text-ink-faint">
                Audit otomatis dari perubahan pada{" "}
                <span className="font-semibold text-ink-muted">
                  {selectedOpportunity.id}
                </span>
                .
              </p>

              {loadingLogs ? (
                <div className="mt-4 space-y-2">
                  <Skeleton className="h-14 rounded-xl" />
                  <Skeleton className="h-14 rounded-xl" />
                </div>
              ) : logsError ? (
                <p className="mt-4 text-xs text-rose-700">{logsError}</p>
              ) : logs.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-line px-3 py-4 text-center text-xs text-ink-faint">
                  Belum ada riwayat perubahan untuk program ini.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {logs.map((entry) => (
                    <li
                      key={entry.id}
                      className="rounded-xl border border-line bg-surface2/50 p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-ink-faint">
                        <span className="inline-flex items-center gap-1 font-semibold text-ink-muted">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {formatDateTime(entry.changedAt)}
                        </span>
                        <span className="truncate font-medium">
                          {entry.changedByLabel ?? "Sistem"}
                        </span>
                      </div>
                      <p className="mt-1.5 font-semibold text-ink">
                        Field: {entry.field}
                      </p>
                      <p className="mt-1 break-words text-ink-muted">
                        <span className="text-ink-faint">Lama:</span>{" "}
                        {truncateText(entry.oldValue)}
                      </p>
                      <p className="mt-0.5 break-words text-ink-muted">
                        <span className="text-ink-faint">Baru:</span>{" "}
                        {truncateText(entry.newValue)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}

function LinkButtonExternal({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs font-semibold text-ink-muted transition-colors hover:border-ink/25 hover:text-ink"
    >
      Sumber
      <ExternalLink className="h-3 w-3" aria-hidden="true" />
    </a>
  );
}
