"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertTriangle, ArrowRight, UserRound } from "lucide-react";
import { useApp } from "@/components/app-provider";
import { Button, ButtonLink, Card, Eyebrow, Field, Input } from "@/components/ui";
import { validateGuestIdentity } from "@/lib/guest-identity";

type FieldErrors = { name?: string; origin?: string };

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Gate wajib untuk tamu anonim. Berbeda dari Modal biasa: tidak ada X, Escape,
 * atau klik backdrop yang menutup dialog. Dialog hanya hilang setelah
 * saveGuestIdentity berhasil.
 */
export function GuestIdentityGate() {
  const {
    identityGateOpen,
    guestIdentity,
    closeIdentityGate,
    saveGuestIdentity,
  } = useApp();

  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  // Isi ulang dari data terakhir hanya saat dialog dibuka, bukan setiap render,
  // supaya ketikan pengguna tidak tertimpa.
  useEffect(() => {
    if (!identityGateOpen) {
      wasOpenRef.current = false;
      return;
    }
    if (wasOpenRef.current) return;
    wasOpenRef.current = true;
    setName(guestIdentity?.name ?? "");
    setOrigin(guestIdentity?.origin ?? "");
    setErrors({});
    setFormError("");
    setSaving(false);
  }, [identityGateOpen, guestIdentity]);

  useEffect(() => {
    if (!identityGateOpen) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => focusField("name"));

    // Capture phase: menelan Escape sebelum handler lain sempat menutup gate.
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const nodes = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((node) => node.getClientRects().length > 0);
      if (nodes.length === 0) {
        event.preventDefault();
        return;
      }

      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown, true);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [identityGateOpen]);

  if (!identityGateOpen) return null;

  function focusField(field: "name" | "origin") {
    dialogRef.current
      ?.querySelector<HTMLInputElement>(`#guest-identity-${field}`)
      ?.focus();
  }

  function clearError(field: keyof FieldErrors) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setFormError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const nextErrors = validateGuestIdentity({ name, origin });
    setErrors(nextErrors);
    setFormError("");

    if (Object.keys(nextErrors).length > 0) {
      focusField(nextErrors.name ? "name" : "origin");
      return;
    }

    setSaving(true);
    try {
      await saveGuestIdentity({ name: name.trim(), origin: origin.trim() });
      closeIdentityGate();
    } catch (cause) {
      setFormError(
        cause instanceof Error && cause.message.trim()
          ? cause.message
          : "Identitas belum tersimpan. Periksa koneksi lalu coba lagi.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="identity-gate-title"
        aria-describedby="identity-gate-description"
        className="animate-stage-in max-h-[92vh] w-full overflow-y-auto rounded-t-stage border border-line bg-surface shadow-float sm:max-w-lg sm:rounded-stage"
      >
        <div className="h-1 w-full bg-brand-600" aria-hidden="true" />

        <div className="flex items-start gap-3 border-b border-brand-100 bg-brand-50 px-5 py-5 sm:px-7">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-sm ring-1 ring-brand-200">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <Eyebrow>Identitas tamu</Eyebrow>
            <h2
              id="identity-gate-title"
              className="mt-1 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl"
            >
              Isi identitas untuk melanjutkan
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="px-5 py-6 sm:px-7">
          <p
            id="identity-gate-description"
            className="text-sm leading-relaxed text-ink-muted"
          >
            Data ini dipakai supaya admin mengenali tamu dan tampil di profil.
          </p>

          <div className="mt-6 space-y-5">
            <Field
              label="Nama"
              htmlFor="guest-identity-name"
              hint="2–80 karakter."
              error={errors.name}
            >
              <Input
                id="guest-identity-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  clearError("name");
                }}
                placeholder="Nama yang dipakai di sini"
                autoComplete="name"
                aria-invalid={Boolean(errors.name) || undefined}
                disabled={saving}
              />
            </Field>

            <Field
              label="Asal kampus / sekolah"
              htmlFor="guest-identity-origin"
              hint="Satu kolom untuk SMA maupun kuliah, 2–160 karakter."
              error={errors.origin}
            >
              <Input
                id="guest-identity-origin"
                value={origin}
                onChange={(event) => {
                  setOrigin(event.target.value);
                  clearError("origin");
                }}
                placeholder="Nama sekolah atau kampus"
                autoComplete="organization"
                aria-invalid={Boolean(errors.origin) || undefined}
                disabled={saving}
              />
            </Field>
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-5 flex gap-2 rounded-card border border-rose-200 bg-rose-50 p-3.5 text-sm leading-relaxed text-rose-700"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">{formError}</span>
            </div>
          )}

          <div className="mt-7 border-t border-line pt-5">
            <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={saving}>
              {saving ? "Menyimpan…" : "Simpan identitas"}
              {!saving && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </Button>
            <p className="mt-3 text-[11px] leading-relaxed text-ink-faint">
              Bisa diubah lagi dari halaman profil.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Ajakan memakai bahasa visual yang sama. Dipakai di dashboard (banner ringan)
 * dan di halaman yang memang baru dibuka setelah identitas tersimpan.
 */
export function IdentityInvite({
  variant = "banner",
  nextStep,
}: {
  variant?: "banner" | "page";
  nextStep?: string;
}) {
  const { needsIdentity, openIdentityGate } = useApp();
  if (!needsIdentity) return null;

  if (variant === "banner") {
    return (
      <Card className="animate-fade-in border-brand-200 bg-brand-50 p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <Eyebrow>Identitas tamu</Eyebrow>
            <h2 className="mt-1 font-display text-base font-bold text-ink">
              Isi identitas untuk menyimpan peluang
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Nama dan asal kampus/sekolah dipakai supaya admin mengenali tamu
              dan tampil di profil. Katalog tetap bisa dibaca.
            </p>
          </div>
          <Button
            size="sm"
            className="shrink-0 rounded-full"
            onClick={openIdentityGate}
          >
            Isi identitas
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="animate-stage-in mx-auto max-w-2xl rounded-stage border border-line bg-surface p-6 shadow-stage sm:p-8">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-200">
        <UserRound className="h-5 w-5" aria-hidden="true" />
      </span>
      <Eyebrow className="mt-5">Identitas tamu</Eyebrow>
      <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
        Isi identitas tamu dulu
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        {nextStep ? `${nextStep} dibuka setelah` : "Form ini dibuka setelah"}{" "}
        identitas tamu tersimpan. Nama dan asal kampus/sekolah dipakai supaya
        admin mengenali tamu dan tampil di profil.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Button size="lg" onClick={openIdentityGate}>
          Isi identitas tamu
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
        <ButtonLink href="/opportunities" variant="secondary" size="lg">
          Lihat peluang dulu
        </ButtonLink>
      </div>
    </div>
  );
}
