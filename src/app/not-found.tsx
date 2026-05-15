import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      style={{
        background:
          'radial-gradient(circle at 18% 8%, rgba(232,240,254,.92), transparent 31%), radial-gradient(circle at 82% 22%, rgba(222,237,255,.9), transparent 30%), linear-gradient(135deg, #ffffff 0%, #f8fbff 44%, #edf4ff 100%)',
      }}
    >
      <div
        className="w-16 h-16 rounded-2xl mb-6"
        style={{
          background:
            'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
          boxShadow: '0 20px 40px rgba(66,133,244,.25)',
        }}
      />
      <h1 className="text-6xl font-semibold tracking-tight text-[#111827] mb-3">404</h1>
      <p className="text-xl font-semibold text-[#344054] mb-2">Halaman tidak ditemukan</p>
      <p className="text-[#667085] mb-8 max-w-sm leading-relaxed">
        Halaman yang kamu cari tidak ada. Mungkin sudah dipindahkan atau URL-nya salah.
      </p>
      <div className="flex gap-3 flex-wrap justify-center">
        <Link href="/">
          <Button className="rounded-full bg-[#1a73e8] text-white border-0 shadow-lg px-6">
            Kembali ke Beranda
          </Button>
        </Link>
        <Link href="/diagnosis">
          <Button variant="outline" className="rounded-full px-6 bg-white/80">
            Mulai Diagnosis
          </Button>
        </Link>
      </div>
    </div>
  );
}
