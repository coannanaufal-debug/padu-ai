import { strict as assert } from "node:assert";

import { applicationStatusFor, applicationStatusOf } from "../lib/application-status";
import { checkCycleConsistency } from "../lib/cycle-guard";

// Uji regresi logika status siklus. Jalankan:
//   npx tsx scripts/test-application-status.ts
// Cakupan: penurunan status dari tenggat, penanganan tenggat kosong,
// pemisahan data contoh vs resmi, dan penjagaan konsistensi.

const TODAY = new Date(2026, 11, 5); // 2026-12-05 waktu lokal

let passed = 0;
function check(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`ok   ${name}`);
  } catch (error) {
    console.log(`FAIL ${name}`);
    throw error;
  }
}

// --- penurunan status dari tenggat -----------------------------------------

check("tenggat besok artinya buka", () => {
  assert.equal(applicationStatusOf("2026-12-06", TODAY), "buka");
});

check("tenggat hari ini masih buka", () => {
  assert.equal(applicationStatusOf("2026-12-05", TODAY), "buka");
});

check("tenggat kemarin artinya ditutup", () => {
  assert.equal(applicationStatusOf("2026-12-04", TODAY), "ditutup");
});

check("tenggat kosong artinya perlu-cek, bukan ditutup", () => {
  assert.equal(applicationStatusOf("", TODAY), "perlu-cek");
  assert.notEqual(applicationStatusOf("", TODAY), "ditutup");
});

check("tenggat rusak artinya perlu-cek, bukan tanggal palsu", () => {
  assert.equal(applicationStatusOf("2026-13-99", TODAY), "perlu-cek");
  assert.equal(applicationStatusOf("2026-02-30", TODAY), "perlu-cek");
  assert.equal(applicationStatusOf("besok", TODAY), "perlu-cek");
});

check("spasi di ujung tetap ditoleransi", () => {
  assert.equal(applicationStatusOf("2026-12-05 ", TODAY), "buka");
});

// --- data contoh tidak punya status ---------------------------------------

check("data contoh tidak punya status siklus", () => {
  assert.equal(applicationStatusFor("2026-12-31", "contoh", TODAY), undefined);
  assert.equal(applicationStatusFor("", "contoh", TODAY), undefined);
});

check("data resmi punya status siklus", () => {
  assert.equal(applicationStatusFor("2026-12-31", "resmi", TODAY), "buka");
});

check("dataKind undefined diperlakukan sebagai bukan resmi", () => {
  assert.equal(applicationStatusFor("2026-12-31", undefined, TODAY), undefined);
});

// --- override eksplisit ----------------------------------------------------

check("override ditutup berlaku walau tanpa tenggat", () => {
  assert.equal(
    applicationStatusFor("", "resmi", TODAY, "ditutup"),
    "ditutup",
  );
});

check("override tidak berlaku untuk data contoh", () => {
  assert.equal(
    applicationStatusFor("", "contoh", TODAY, "ditutup"),
    undefined,
  );
});

// --- penjagaan konsistensi -------------------------------------------------

check("status buka dengan tenggat lampau ditolak", () => {
  const problem = checkCycleConsistency(
    { deadline: "2026-12-01", applicationStatus: "buka" },
    TODAY,
  );
  assert.ok(problem, "harus ada masalah");
});

check("status buka tanpa tenggat ditolak", () => {
  const problem = checkCycleConsistency(
    { deadline: "", applicationStatus: "buka" },
    TODAY,
  );
  assert.ok(problem, "harus ada masalah");
});

check("status ditutup dengan tenggat lampau diterima", () => {
  const problem = checkCycleConsistency(
    { deadline: "2026-12-01", applicationStatus: "ditutup" },
    TODAY,
  );
  assert.equal(problem, null);
});

check("status ditutup tanpa tenggat dan tanpa siklus berikutnya ditolak", () => {
  const problem = checkCycleConsistency(
    { deadline: "", applicationStatus: "ditutup", nextCycle: "" },
    TODAY,
  );
  assert.ok(problem, "harus ada masalah");
});

check("status ditutup tanpa tenggat tapi dengan siklus berikutnya diterima", () => {
  const problem = checkCycleConsistency(
    {
      deadline: "",
      applicationStatus: "ditutup",
      nextCycle: "dibuka sekitar Agustus 2027",
    },
    TODAY,
  );
  assert.equal(problem, null);
});

check("status perlu-cek dengan tenggat ditolak", () => {
  const problem = checkCycleConsistency(
    { deadline: "2027-01-10", applicationStatus: "perlu-cek" },
    TODAY,
  );
  assert.ok(problem, "harus ada masalah");
});

check("status perlu-cek tanpa tenggat diterima", () => {
  const problem = checkCycleConsistency(
    { deadline: "", applicationStatus: "perlu-cek" },
    TODAY,
  );
  assert.equal(problem, null);
});

check("tanpa status siklus tidak ada yang dipaksa", () => {
  const problem = checkCycleConsistency({ deadline: "", applicationStatus: null }, TODAY);
  assert.equal(problem, null);
});

console.log(`\n${passed} pemeriksaan lulus.`);
