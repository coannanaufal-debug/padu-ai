"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Search,
  ShieldAlert,
  UsersRound,
} from "lucide-react";
import { AuthButton } from "@/components/auth-button";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  Eyebrow,
  Field,
  Input,
  Select,
  Skeleton,
} from "@/components/ui";
import { adminFetch, isCurrentUserAdmin } from "@/lib/admin-client";
import { getSupabaseBrowser } from "@/lib/supabase-browser";
import { cn, formatTimestamp } from "@/lib/utils";

interface AdminUser {
  id: string;
  email: string | null;
  fullName: string | null;
  role: string;
  createdAt: string;
  hasProfile: boolean;
  profileUpdatedAt: string | null;
  stage: "sma" | "kuliah" | null;
  campus: string | null;
  major: string | null;
  origin: string | null;
  targetFields: string[];
}

interface ApiResponse {
  users: AdminUser[];
  summary: { total: number; filled: number };
}

type StatusFilter = "Semua" | "Sudah mengisi" | "Belum";

function displayName(user: AdminUser): string {
  return user.fullName?.trim() || user.email?.trim() || "Tamu (anonim)";
}

function stageLabel(stage: AdminUser["stage"]): string | null {
  if (stage === "sma") return "SMA";
  if (stage === "kuliah") return "Kuliah";
  return null;
}

function statusBadge(filled: boolean) {
  return (
    <Badge tone={filled ? "emerald" : "slate"}>
      {filled && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
      {filled ? "Sudah mengisi" : "Belum"}
    </Badge>
  );
}

function UserSummary({ user }: { user: AdminUser }) {
  const stage = stageLabel(user.stage);
  const study = [user.campus?.trim(), user.major?.trim()]
    .filter(Boolean)
    .join(" · ");
  const origin = user.origin?.trim() ?? "";
  const fields = user.targetFields.filter(Boolean).join(", ");

  if (!stage && !study && !origin && !fields) {
    return <span className="text-ink-faint">—</span>;
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed text-ink-muted">
      {stage && (
        <Badge tone="sky" className="px-2 py-0.5">
          {stage}
        </Badge>
      )}
      {study && (
        <span className="max-w-full break-words" title={study}>
          {study}
        </span>
      )}
      {origin && (
        <span className="max-w-full break-words text-ink-muted" title={origin}>
          Asal: {origin}
        </span>
      )}
      {fields && (
        <span className="max-w-full break-words text-ink-faint" title={fields}>
          {fields}
        </span>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  note,
  icon,
  tone,
}: {
  label: string;
  value: number;
  note: string;
  icon: React.ReactNode;
  tone: "brand" | "emerald";
}) {
  return (
    <Card className="flex items-center gap-4 p-4 sm:p-5">
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
          tone === "brand"
            ? "bg-brand-50 text-brand-700"
            : "bg-emerald-50 text-emerald-700",
        )}
        aria-hidden="true"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-faint">
          {label}
        </p>
        <p className="mt-0.5 font-display text-2xl font-extrabold text-ink">
          {value}
        </p>
        <p className="mt-0.5 text-xs text-ink-muted">{note}</p>
      </div>
    </Card>
  );
}

function LoadingView() {
  return (
    <div className="mt-6 space-y-6" aria-busy="true">
      <p className="sr-only" role="status">
        Memuat data user...
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Skeleton className="h-24 rounded-card" />
        <Skeleton className="h-24 rounded-card" />
      </div>
      <Skeleton className="h-24 rounded-card" />
      <div className="space-y-2">
        <Skeleton className="h-14 rounded-card" />
        <Skeleton className="h-14 rounded-card" />
        <Skeleton className="h-14 rounded-card" />
      </div>
    </div>
  );
}

export function AdminUsersClient() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [summary, setSummary] = useState({ total: 0, filled: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Semua");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetch<ApiResponse>("/api/admin/users");
      const list = Array.isArray(data.users) ? data.users : [];
      setUsers(list);
      setSummary({
        total: data.summary?.total ?? list.length,
        filled: data.summary?.filled ?? list.filter((user) => user.hasProfile).length,
      });
    } catch (cause) {
      setUsers([]);
      setError(
        cause instanceof Error ? cause.message : "Gagal memuat data user.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const checkAuthAndLoad = useCallback(async () => {
    setCheckingAuth(true);
    const admin = await isCurrentUserAdmin();
    setIsAdmin(admin);
    setCheckingAuth(false);
    if (admin) {
      await loadUsers();
    } else {
      setUsers([]);
      setError(null);
    }
  }, [loadUsers]);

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

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      if (statusFilter === "Sudah mengisi" && !user.hasProfile) return false;
      if (statusFilter === "Belum" && user.hasProfile) return false;
      if (!query) return true;
      return (
        (user.fullName ?? "").toLowerCase().includes(query) ||
        (user.email ?? "").toLowerCase().includes(query)
      );
    });
  }, [users, search, statusFilter]);

  const filledPercent =
    summary.total > 0 ? Math.round((summary.filled / summary.total) * 100) : 0;

  if (checkingAuth) {
    return (
      <section className="container-page py-10 sm:py-12">
        <h1 className="sr-only">Data user</h1>
        <Skeleton className="h-6 w-32" />
        <Skeleton className="mt-3 h-10 w-64 max-w-full" />
        <LoadingView />
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="container-page py-16">
        <div className="mx-auto max-w-2xl">
          <h1 className="sr-only">Data user</h1>
          <EmptyState
            icon={<ShieldAlert className="h-6 w-6" />}
            title="Akses admin diperlukan"
            description="Halaman Data user hanya dapat dibuka oleh akun admin terverifikasi."
            action={
              <div className="flex flex-col items-center gap-3 sm:flex-row">
                <AuthButton className="items-center" />
                <ButtonLink href="/" variant="secondary" size="sm">
                  Kembali ke beranda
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
        <div className="min-w-0">
          <Eyebrow>Panel Admin</Eyebrow>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Data user
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Pantau jumlah akun dan status pengisian profil. Tampilan ini hanya
            merangkum status, bukan isi jawaban assessment.
          </p>
        </div>
        <div className="shrink-0">
          <Button
            type="button"
            variant="secondary"
            onClick={() => void loadUsers()}
            disabled={loading}
          >
            <RefreshCw
              className={cn("h-4 w-4", loading && "animate-spin")}
              aria-hidden="true"
            />
            Muat ulang
          </Button>
        </div>
      </div>

      {loading ? (
        <LoadingView />
      ) : error ? (
        <div className="mt-6">
          <EmptyState
            icon={<AlertTriangle className="h-6 w-6" />}
            title="Data user tidak dapat dimuat"
            description={error}
            action={
              <Button type="button" onClick={() => void loadUsers()}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Coba lagi
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <StatCard
              label="Total user"
              value={summary.total}
              note="Akun terdaftar di sistem"
              icon={<UsersRound className="h-5 w-5" />}
              tone="brand"
            />
            <StatCard
              label="Sudah mengisi"
              value={summary.filled}
              note={`${filledPercent}% dari total user`}
              icon={<CheckCircle2 className="h-5 w-5" />}
              tone="emerald"
            />
          </div>

          <div className="mt-6 grid gap-3 rounded-card border border-line bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_220px]">
            <Field label="Cari pengguna" htmlFor="admin-users-search">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
                  aria-hidden="true"
                />
                <Input
                  id="admin-users-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Nama atau email..."
                  className="pl-9"
                />
              </div>
            </Field>

            <Field label="Status" htmlFor="admin-users-status">
              <Select
                id="admin-users-status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
              >
                <option value="Semua">Semua status</option>
                <option value="Sudah mengisi">Sudah mengisi</option>
                <option value="Belum">Belum</option>
              </Select>
            </Field>
          </div>

          <div className="mt-6">
            <p
              className="text-xs font-semibold text-ink-faint"
              role="status"
              aria-live="polite"
            >
              Menampilkan {filtered.length} dari {users.length} user
            </p>

            {users.length === 0 ? (
              <div className="mt-3">
                <EmptyState
                  icon={<UsersRound className="h-6 w-6" />}
                  title="Belum ada user"
                  description="Data user akan muncul di sini setelah ada akun yang terdaftar."
                />
              </div>
            ) : filtered.length === 0 ? (
              <div className="mt-3">
                <EmptyState
                  icon={<Search className="h-6 w-6" />}
                  title="Tidak ada user cocok"
                  description="Coba ubah kata kunci pencarian atau filter status."
                />
              </div>
            ) : (
              <>
                <div className="mt-3 hidden max-w-full overflow-hidden rounded-card border border-line bg-surface md:block">
                  <div className="w-full overflow-x-auto">
                    <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                      <caption className="sr-only">
                        Daftar user, status pengisian, dan ringkasan profil
                      </caption>
                      <thead className="bg-surface2/70 text-xs uppercase tracking-[0.1em] text-ink-muted">
                        <tr>
                          <th scope="col" className="w-[26%] px-4 py-3 font-semibold">
                            Pengguna
                          </th>
                          <th scope="col" className="w-[16%] px-4 py-3 font-semibold">
                            Status
                          </th>
                          <th scope="col" className="w-[16%] px-4 py-3 font-semibold">
                            Diisi terakhir
                          </th>
                          <th scope="col" className="w-[28%] px-4 py-3 font-semibold">
                            Ringkasan
                          </th>
                          <th scope="col" className="w-[14%] px-4 py-3 font-semibold">
                            Bergabung
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line/70">
                        {filtered.map((user) => (
                          <tr key={user.id} className="align-top">
                            <td className="px-4 py-3">
                              <div className="min-w-0">
                                <p
                                  className="truncate font-semibold text-ink"
                                  title={displayName(user)}
                                >
                                  {displayName(user)}
                                </p>
                                {user.email && user.fullName?.trim() ? (
                                  <p
                                    className="mt-0.5 truncate text-xs text-ink-muted"
                                    title={user.email}
                                  >
                                    {user.email}
                                  </p>
                                ) : null}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3">
                              {statusBadge(user.hasProfile)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-ink-muted">
                              {user.profileUpdatedAt
                                ? formatTimestamp(user.profileUpdatedAt)
                                : "—"}
                            </td>
                            <td className="px-4 py-3">
                              <UserSummary user={user} />
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-ink-muted">
                              {formatTimestamp(user.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <ul className="mt-3 space-y-2.5 md:hidden">
                  {filtered.map((user) => (
                    <li key={user.id}>
                      <Card className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="break-words font-display text-[15px] font-bold text-ink">
                              {displayName(user)}
                            </p>
                            {user.email && user.fullName?.trim() ? (
                              <p className="mt-0.5 break-all text-xs text-ink-muted">
                                {user.email}
                              </p>
                            ) : null}
                          </div>
                          <div className="shrink-0">{statusBadge(user.hasProfile)}</div>
                        </div>
                        <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 border-t border-line/60 pt-3 text-xs">
                          <dt className="font-semibold text-ink-faint">
                            Diisi terakhir
                          </dt>
                          <dd className="text-ink-muted">
                            {user.profileUpdatedAt
                              ? formatTimestamp(user.profileUpdatedAt)
                              : "—"}
                          </dd>
                          <dt className="font-semibold text-ink-faint">Ringkasan</dt>
                          <dd className="min-w-0">
                            <UserSummary user={user} />
                          </dd>
                          <dt className="font-semibold text-ink-faint">Bergabung</dt>
                          <dd className="text-ink-muted">
                            {formatTimestamp(user.createdAt)}
                          </dd>
                        </dl>
                      </Card>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}
