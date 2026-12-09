"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import { Button, Modal } from "./ui";

function QrSample() {
  const size = 21;
  const cells: React.ReactNode[] = [];

  const inFinder = (row: number, col: number) => {
    const zones = [
      [0, 0],
      [0, 14],
      [14, 0],
    ];
    return zones.some(
      ([startRow, startCol]) =>
        row >= startRow &&
        row < startRow + 7 &&
        col >= startCol &&
        col < startCol + 7,
    );
  };

  const finderOn = (row: number, col: number) => {
    const zones = [
      [0, 0],
      [0, 14],
      [14, 0],
    ];
    for (const [startRow, startCol] of zones) {
      const localRow = row - startRow;
      const localCol = col - startCol;
      if (
        localRow >= 0 &&
        localRow < 7 &&
        localCol >= 0 &&
        localCol < 7
      ) {
        const isOuter =
          localRow === 0 ||
          localRow === 6 ||
          localCol === 0 ||
          localCol === 6;
        const isCenter =
          localRow >= 2 &&
          localRow <= 4 &&
          localCol >= 2 &&
          localCol <= 4;
        return isOuter || isCenter;
      }
    }
    return null;
  };

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const finder = finderOn(row, col);
      const on =
        finder !== null
          ? finder
          : !inFinder(row, col) && (row * 31 + col * 17 + ((row * col) % 7)) % 5 < 2;
      if (on) {
        cells.push(
          <rect
            key={`${row}-${col}`}
            x={col}
            y={row}
            width={1}
            height={1}
            rx={0.18}
            fill="#161616"
          />,
        );
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="h-40 w-40"
      role="img"
      aria-label="Contoh kode QR, tidak bisa dipindai"
    >
      <rect width={size} height={size} fill="#ffffff" />
      {cells}
    </svg>
  );
}

export function PaymentModal({
  open,
  onClose,
  amount,
  title,
  onPaid,
}: {
  open: boolean;
  onClose: () => void;
  amount: number;
  title: string;
  onPaid: () => void;
}) {
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (open) setPaid(false);
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} title={paid ? "Review diterima" : "Pembayaran"}>
      {paid ? (
        <div className="space-y-5">
          <div className="flex animate-pop-in items-start gap-3 rounded-card border border-emerald-200 bg-emerald-50 p-4">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-emerald-900">
                Pembayaran berhasil (simulasi)
              </p>
              <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                Analisis AI disiapkan. Hasil dalam hitungan menit (simulasi). Di
                prototipe ini tidak ada transaksi atau pengiriman file.
              </p>
            </div>
          </div>
          <div className="rounded-card border border-line bg-surface2 p-4 text-sm">
            <p className="break-words font-semibold text-ink">{title}</p>
            <p className="mt-1 text-ink-faint">
              Status: menunggu analisis AI · Hitungan menit (simulasi)
            </p>
          </div>
          <Button className="w-full" onClick={onClose}>
            Kembali ke halaman review
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface2 p-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
                Pesanan
              </p>
              <p className="mt-1 break-words text-sm font-semibold text-ink">
                {title}
              </p>
            </div>
            <p className="font-display text-xl font-bold text-ink">
              {formatRupiah(amount)}
            </p>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-ink">
              Metode pembayaran
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div className="flex min-w-0 flex-col items-center gap-1.5 rounded-card border-2 border-brand-600 bg-brand-50 p-3 text-center">
                <QrCode className="h-5 w-5 text-brand-700" aria-hidden="true" />
                <span className="text-xs font-semibold text-brand-700">QRIS</span>
              </div>
              <div className="flex min-w-0 cursor-not-allowed flex-col items-center gap-1.5 rounded-card border border-line bg-surface2 p-3 text-center opacity-60">
                <Building2 className="h-5 w-5 text-ink-faint" aria-hidden="true" />
                <span className="break-words text-xs font-semibold text-ink-muted">
                  Virtual account
                </span>
              </div>
              <div className="flex min-w-0 cursor-not-allowed flex-col items-center gap-1.5 rounded-card border border-line bg-surface2 p-3 text-center opacity-60">
                <Smartphone className="h-5 w-5 text-ink-faint" aria-hidden="true" />
                <span className="break-words text-xs font-semibold text-ink-muted">
                  E-wallet
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center rounded-card border border-line bg-surface p-5">
            <QrSample />
            <p className="mt-2 text-center text-xs font-medium text-ink-faint">
              QR contoh, tidak bisa dipindai
            </p>
          </div>

          <div className="flex items-start gap-2 text-xs leading-relaxed text-ink-faint">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
            Prototipe: tombol di bawah tidak memproses uang. Gunakan untuk
            mendemokan status setelah pembayaran.
          </div>

          <Button
            className="w-full"
            onClick={() => {
              setPaid(true);
              onPaid();
            }}
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            Simulasikan pembayaran
          </Button>
        </div>
      )}
    </Modal>
  );
}
