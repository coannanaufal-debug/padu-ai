import { handleAdminError } from "@/lib/admin-auth-server";
import { isValidIsoDay } from "@/lib/iso-date";
import type { ApplicationStatus } from "@/lib/types";

/**
 * Menjaga agar status siklus yang dikirim lewat API tidak bertentangan dengan
 * tenggat. Form admin sudah membatasi, tetapi API bisa dipanggil langsung, dan
 * status yang salah akan langsung tampil sebagai klaim resmi di katalog.
 *
 * Aturan yang ditegakkan:
 *  - `buka` wajib punya tenggat, dan tenggatnya tidak boleh sudah lewat.
 *  - `ditutup` dengan tenggat wajib bertanggal lampau; tanpa tenggat wajib
 *    punya `nextCycle` supaya pengguna tahu kapan menunggu.
 *  - `perlu-cek` tidak boleh punya tenggat: kalau tanggalnya ada, statusnya
 *    harus diturunkan dari tanggal itu.
 */
export interface CycleState {
  deadline?: string;
  applicationStatus?: ApplicationStatus | null;
  nextCycle?: string;
}

export type CycleProblem = { message: string; status: number };

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function checkCycleConsistency(
  state: CycleState,
  today: Date = new Date(),
): CycleProblem | null {
  const deadline = (state.deadline ?? "").trim();
  const status = state.applicationStatus ?? null;
  const nextCycle = (state.nextCycle ?? "").trim();

  if (deadline && !isValidIsoDay(deadline)) {
    return { message: "Tenggat harus berformat YYYY-MM-DD atau kosong.", status: 400 };
  }

  if (!status) return null;

  const now = isoDay(today);

  if (status === "buka") {
    if (!deadline) {
      return {
        message: 'Status "buka" butuh tenggat: tanpa tenggat, pengguna tidak tahu batas waktunya.',
        status: 400,
      };
    }
    if (deadline < now) {
      return {
        message: `Status "buka" tidak boleh dengan tenggat ${deadline} yang sudah lewat.`,
        status: 400,
      };
    }
    return null;
  }

  if (status === "ditutup") {
    if (deadline && deadline >= now) {
      return {
        message: `Status "ditutup" bertentangan dengan tenggat ${deadline} yang belum lewat.`,
        status: 400,
      };
    }
    if (!deadline && !nextCycle) {
      return {
        message:
          'Status "ditutup" tanpa tenggat wajib menyebutkan siklus berikutnya, supaya pengguna tahu kapan menunggu.',
        status: 400,
      };
    }
    return null;
  }

  if (status === "perlu-cek" && deadline) {
    return {
      message:
        'Status "perlu-cek" tidak boleh punya tenggat: tambahkan tanggalnya, atau kosongkan tenggat dan jelaskan di siklus berikutnya.',
      status: 400,
    };
  }

  return null;
}

export { handleAdminError };
