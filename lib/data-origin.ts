import { DATA_NOTICE } from "@/lib/data";
import type { DataKind } from "@/lib/types";

export interface DataOriginMeta {
  label: "Resmi" | "Data contoh";
  tone: "emerald" | "amber";
  notice: string;
}

export function dataOriginMeta(kind: DataKind | undefined): DataOriginMeta {
  if (kind === "resmi") {
    return {
      label: "Resmi",
      tone: "emerald",
      notice:
        "Sumber resmi penyelenggara. Cek tautan sumber untuk tanggal terbaru.",
    };
  }
  return { label: "Data contoh", tone: "amber", notice: DATA_NOTICE };
}
