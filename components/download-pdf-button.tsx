"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui";
import { buildRoadmap } from "@/lib/roadmap";
import type { MatchResult, Opportunity, Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DownloadPdfButtonProps {
  profile: Profile;
  opportunity: Opportunity;
  match: MatchResult;
  checklist: string[];
  recommendations?: { opportunity: Opportunity; match: MatchResult }[];
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

export function DownloadPdfButton({
  profile,
  opportunity,
  match,
  checklist,
  recommendations = [],
  variant = "primary",
  size = "md",
  className,
  label = "Unduh PDF",
}: DownloadPdfButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    if (isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const roadmap = buildRoadmap(profile, opportunity, match);
      const { downloadRoadmapPdf } = await import("@/lib/pdf");

      await downloadRoadmapPdf({
        profile,
        opportunity,
        match,
        roadmap,
        checklist,
        recommendations,
      });
    } catch {
      setError("Gagal membuat PDF. Coba lagi.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div
      className={cn(
        "inline-flex max-w-full flex-col items-start gap-1.5",
        className,
      )}
    >
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={handleDownload}
        disabled={isLoading}
        aria-busy={isLoading}
        className="w-full min-w-[11rem] whitespace-nowrap"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{isLoading ? "Menyiapkan PDF…" : label}</span>
      </Button>
      <p
        role="status"
        aria-live="polite"
        className="min-h-[0.875rem] text-[11px] leading-[0.875rem] text-rose-700"
      >
        {error}
      </p>
    </div>
  );
}
