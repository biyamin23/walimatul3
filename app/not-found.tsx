import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#f6f5f1] px-8 text-center text-[#2b2a27]">
      <h1 className="text-3xl font-semibold">Kad tidak dijumpai</h1>
      <p className="max-w-sm text-[#5f5c55]">
        Pautan ini mungkin tidak tepat atau kad jemputan telah dialih keluar.
      </p>
      <Link
        href="/"
        className="rounded-full bg-[#2b2a27] px-6 py-3 text-base font-medium text-[#f6f5f1]"
      >
        Kembali ke laman utama
      </Link>
    </main>
  );
}
