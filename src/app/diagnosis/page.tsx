'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { BusinessInput } from '@/lib/types';
import { sampleInput, SAMPLE_CASES } from '@/lib/sample-data';
import { calculateProfit } from '@/lib/profit';
import { Store, DollarSign, Target, AlertTriangle, Sparkles } from 'lucide-react';
import SamplePicker from '@/components/SamplePicker';

const CATEGORY_OPTIONS = [
  'F&B',
  'Skincare & Kecantikan',
  'Fashion',
  'Jasa',
  'Elektronik',
  'Kesehatan',
  'Rumah Tangga',
  'Pendidikan',
  'Lainnya',
];

const PROBLEM_OPTIONS = [
  'Sepi order',
  'Profit tipis',
  'Iklan mahal',
  'Stok tidak terjual',
  'Konten tidak convert',
  'Iklan jalan tapi order belum stabil',
  'Tidak tahu harus mulai dari mana',
  'Lainnya',
];

const defaultForm: BusinessInput = {
  businessName: '',
  category: '',
  productName: '',
  price: 0,
  cost: 0,
  platformFeePercent: 0,
  packagingCost: 0,
  adBudget: undefined,
  orders: undefined,
  adCopy: '',
  customerReviews: '',
  mainProblem: '',
};

const SELECT_CLASS =
  'flex h-10 w-full rounded-md bg-white px-3 py-2 text-sm focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 transition-shadow appearance-none pr-9';

const SELECT_STYLE = {
  border: '1px solid rgba(17,24,39,.12)',
  boxShadow: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23667085' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 10px center',
  backgroundSize: '16px',
} as React.CSSProperties;

function handleSelectFocus(e: React.FocusEvent<HTMLSelectElement>) {
  e.currentTarget.style.borderColor = 'rgba(26,115,232,.35)';
  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,115,232,.08)';
}

function handleSelectBlur(e: React.FocusEvent<HTMLSelectElement>) {
  e.currentTarget.style.borderColor = 'rgba(17,24,39,.12)';
  e.currentTarget.style.boxShadow = 'none';
}

const LOADING_STEPS = [
  'Membaca data bisnis...',
  'Menghitung profit dan margin...',
  'Menganalisis kesiapan campaign...',
  'Menyusun priority fixes...',
  'Membuat action plan 7 hari...',
  'Finalisasi diagnosis...',
];

const DRAFT_KEY = 'growthscope_draft';

function saveDraft(form: BusinessInput) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
  } catch {}
}

function loadDraft(): BusinessInput | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as BusinessInput) : null;
  } catch {
    return null;
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {}
}

function DiagnosisForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState<BusinessInput>(defaultForm);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [samplePickerOpen, setSamplePickerOpen] = useState(false);

  // Load draft or sample on mount
  useEffect(() => {
    const sampleParam = searchParams.get('sample');
    if (sampleParam) {
      const found = SAMPLE_CASES.find((c) => c.id === sampleParam);
      const next = found ? found.input : sampleInput;
      queueMicrotask(() => setForm(next));
      return;
    }
    const draft = loadDraft();
    if (!draft) return;
    queueMicrotask(() => setForm(draft));
  }, [searchParams]);

  // Cycle through loading steps
  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingStep((s) => (s + 1) % LOADING_STEPS.length);
    }, 1200);
    return () => clearInterval(interval);
  }, [loading]);

  const profit = form.price > 0 && form.cost > 0 ? calculateProfit(form) : null;

  function handleChange(field: keyof BusinessInput, value: string | number | undefined) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      saveDraft(next);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (
      !form.businessName ||
      !form.productName ||
      !form.price ||
      !form.cost ||
      !form.mainProblem ||
      !form.category
    ) {
      setError('Lengkapi field yang wajib diisi terlebih dahulu.');
      return;
    }

    if (form.price <= 0) {
      setError('Harga jual harus lebih dari 0.');
      return;
    }

    if (form.cost <= 0) {
      setError('HPP / Modal harus lebih dari 0.');
      return;
    }

    if (form.cost >= form.price) {
      setError('HPP tidak boleh sama atau lebih besar dari harga jual. Produk akan rugi sebelum iklan.');
      return;
    }

    if (form.platformFeePercent < 0 || form.platformFeePercent > 100) {
      setError('Fee marketplace harus antara 0–100%.');
      return;
    }

    if (form.packagingCost < 0) {
      setError('Biaya packaging tidak boleh negatif.');
      return;
    }

    setLoading(true);
    setLoadingStep(0);
    try {
      const res = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = (await res.json()) as {
        profit?: unknown;
        diagnosis?: unknown;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error ?? 'Terjadi kesalahan');
      }

      localStorage.setItem('growthscope_input', JSON.stringify(form));
      localStorage.setItem('growthscope_profit', JSON.stringify(data.profit));
      localStorage.setItem('growthscope_diagnosis', JSON.stringify(data.diagnosis));
      localStorage.setItem('growthscope_diagnosed_at', new Date().toISOString());
      clearDraft();

      router.push('/result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-8 px-6"
        style={{
          background:
            'radial-gradient(circle at 18% 8%, rgba(232,240,254,.92), transparent 31%), radial-gradient(circle at 82% 22%, rgba(222,237,255,.9), transparent 30%), linear-gradient(135deg, #ffffff 0%, #f8fbff 44%, #edf4ff 100%)',
        }}
      >
        {/* Animated logo */}
        <div
          className="w-16 h-16 rounded-2xl animate-pulse"
          style={{
            background:
              'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
            boxShadow: '0 20px 40px rgba(66,133,244,.25)',
          }}
        />

        <div className="text-center max-w-sm">
          <h2 className="text-xl font-semibold mb-2">GrowthScope AI sedang menganalisis</h2>
          <p className="text-[#667085] text-sm mb-6">{LOADING_STEPS[loadingStep]}</p>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-[#e9eef7] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1a73e8] rounded-full transition-all duration-1000"
              style={{ width: `${((loadingStep + 1) / LOADING_STEPS.length) * 100}%` }}
            />
          </div>

          <div className="mt-4 flex justify-center gap-1.5">
            {LOADING_STEPS.map((_, i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                style={{ background: i <= loadingStep ? '#1a73e8' : '#e9eef7' }}
              />
            ))}
          </div>
        </div>

        <p className="text-xs text-[#9aa0ab]">Biasanya selesai dalam 5–10 detik</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          'radial-gradient(circle at 18% 8%, rgba(232,240,254,.92), transparent 31%), radial-gradient(circle at 82% 22%, rgba(222,237,255,.9), transparent 30%), linear-gradient(135deg, #ffffff 0%, #f8fbff 44%, #edf4ff 100%)',
      }}
    >
      {/* Header */}
      <header className="max-w-[1180px] mx-auto px-6 h-[72px] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 font-semibold text-[#344054]">
          <div
            className="w-8 h-8 rounded-xl flex-shrink-0"
            style={{
              background:
                'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
              boxShadow: 'inset 0 0 0 5px rgba(255,255,255,.62)',
            }}
          />
          GrowthScope AI
        </Link>
        <div className="flex items-center gap-2">
          {showResetConfirm ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#667085] hidden sm:inline">Hapus semua data?</span>
              <Button
                variant="outline"
                className="rounded-full text-sm bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                onClick={() => { clearDraft(); setForm(defaultForm); setShowResetConfirm(false); }}
                type="button"
              >
                Ya, Reset
              </Button>
              <Button
                variant="outline"
                className="rounded-full text-sm bg-white/80"
                onClick={() => setShowResetConfirm(false)}
                type="button"
              >
                Batal
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              className="rounded-full text-sm bg-white/80"
              onClick={() => setShowResetConfirm(true)}
              type="button"
            >
              Reset
            </Button>
          )}
          <Button
            variant="outline"
            className="rounded-full text-sm bg-white/80"
            onClick={() => setSamplePickerOpen(true)}
            type="button"
          >
            Coba Data Sample
          </Button>
        </div>
      </header>

      <main className="max-w-[760px] mx-auto px-6 pb-20">
        {/* Inline sample banner — shown when form is empty */}
        {!form.businessName && !searchParams.get('sample') && (
          <div
            className="mt-6 rounded-2xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap"
            style={{ background: '#e8f0fe', border: '1px solid #d2e3fc' }}
          >
            <div>
              <p className="text-sm font-semibold text-[#185abc]">Belum punya data bisnis?</p>
              <p className="text-xs text-[#1a73e8] mt-0.5">Coba salah satu dari 5 kasus UMKM nyata</p>
            </div>
            <Button
              variant="outline"
              className="rounded-full text-sm flex-shrink-0"
              style={{ background: 'white', borderColor: '#d2e3fc', color: '#1a73e8' }}
              onClick={() => setSamplePickerOpen(true)}
              type="button"
            >
              Pilih Bisnis Sample →
            </Button>
          </div>
        )}
        {/* Page title + progress */}
        <div className="pt-6 mb-8">
          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-4">
            {['Isi Data', 'Analisis AI', 'Lihat Hasil'].map((step, i) => (
              <div key={step} className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center"
                    style={{
                      background: i === 0 ? '#1a73e8' : '#e9eef7',
                      color: i === 0 ? '#fff' : '#9aa0ab',
                    }}
                  >
                    {i + 1}
                  </span>
                  <span
                    className="text-sm font-medium"
                    style={{ color: i === 0 ? '#111827' : '#9aa0ab' }}
                  >
                    {step}
                  </span>
                </div>
                {i < 2 && (
                  <span className="w-8 h-px bg-[#e9eef7]" />
                )}
              </div>
            ))}
          </div>

          <h1 className="text-3xl font-semibold tracking-tight mb-2">Smart Business Input</h1>
          <p className="text-[#667085]">
            Masukkan data bisnis kamu. Field bertanda{' '}
            <span className="text-red-500 font-semibold">*</span> wajib diisi.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <section
            className="rounded-3xl p-6 space-y-5"
            style={{
              background: 'rgba(255,255,255,.88)',
              border: '1px solid rgba(255,255,255,.9)',
              boxShadow: '0 12px 34px rgba(28,45,84,.08)',
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Store size={16} />
              </span>
              <h2 className="font-semibold text-base">Informasi Bisnis</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="businessName">
                  Nama Bisnis <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="businessName"
                  placeholder="Contoh: Kopi Susu Lokal"
                  value={form.businessName}
                  onChange={(e) => handleChange('businessName', e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="category">
                  Kategori Bisnis <span className="text-red-500">*</span>
                </Label>
                <select
                  id="category"
                  className={SELECT_CLASS}
                  style={SELECT_STYLE}
                  onFocus={handleSelectFocus}
                  onBlur={handleSelectBlur}
                  value={form.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  required
                >
                  <option value="">Pilih kategori</option>
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="productName">
                Produk Utama <span className="text-red-500">*</span>
              </Label>
              <Input
                id="productName"
                placeholder="Contoh: Kopi Susu Gula Aren"
                value={form.productName}
                onChange={(e) => handleChange('productName', e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mainProblem">
                Masalah Utama <span className="text-red-500">*</span>
              </Label>
              <select
                id="mainProblem"
                className={SELECT_CLASS}
                style={SELECT_STYLE}
                onFocus={handleSelectFocus}
                onBlur={handleSelectBlur}
                value={form.mainProblem}
                onChange={(e) => handleChange('mainProblem', e.target.value)}
                required
              >
                <option value="">Pilih masalah utama</option>
                {PROBLEM_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Profit Data */}
          <section
            className="rounded-3xl p-6 space-y-5"
            style={{
              background: 'rgba(255,255,255,.88)',
              border: '1px solid rgba(255,255,255,.9)',
              boxShadow: '0 12px 34px rgba(28,45,84,.08)',
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="w-7 h-7 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                <DollarSign size={16} />
              </span>
              <h2 className="font-semibold text-base">Data Profit</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="price">
                  Harga Jual (Rp) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="25000"
                  min={0}
                  value={form.price > 0 ? form.price : ''}
                  onChange={(e) => handleChange('price', Number(e.target.value))}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cost">
                  HPP / Modal (Rp) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="cost"
                  type="number"
                  placeholder="11000"
                  min={0}
                  value={form.cost > 0 ? form.cost : ''}
                  onChange={(e) => handleChange('cost', Number(e.target.value))}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="platformFeePercent">Fee Marketplace (%)</Label>
                <Input
                  id="platformFeePercent"
                  type="number"
                  placeholder="8"
                  min={0}
                  max={100}
                  step={0.1}
                  value={form.platformFeePercent > 0 ? form.platformFeePercent : ''}
                  onChange={(e) => handleChange('platformFeePercent', Number(e.target.value))}
                />
                <p className="text-xs text-[#9aa0ab]">Isi 0 jika tidak pakai marketplace</p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="packagingCost">Packaging / Biaya Tambahan (Rp)</Label>
                <Input
                  id="packagingCost"
                  type="number"
                  placeholder="1500"
                  min={0}
                  value={form.packagingCost > 0 ? form.packagingCost : ''}
                  onChange={(e) => handleChange('packagingCost', Number(e.target.value))}
                />
              </div>
            </div>

            {/* Live Profit Preview */}
            {profit ? (
              <div
                className="rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3"
                style={{
                  background:
                    profit.status === 'Bahaya'
                      ? '#feecec'
                      : profit.status === 'Margin Tipis'
                        ? '#fff7df'
                        : '#eaf7ee',
                  border:
                    profit.status === 'Bahaya'
                      ? '1px solid #fecdca'
                      : profit.status === 'Margin Tipis'
                        ? '1px solid #feefc3'
                        : '1px solid #ceead6',
                }}
              >
                {[
                  {
                    label: 'Profit/Order',
                    value: `Rp${profit.profitPerOrder.toLocaleString('id-ID')}`,
                  },
                  { label: 'Margin', value: `${profit.marginPercent}%` },
                  {
                    label: 'Max Ads Aman',
                    value: `Rp${profit.maxSafeAdsPerOrder.toLocaleString('id-ID')}`,
                  },
                  { label: 'Status', value: profit.status },
                ].map((item) => (
                  <div key={item.label} className="text-center">
                    <p className="text-xs text-[#667085] mb-0.5">{item.label}</p>
                    <p className="font-semibold text-sm">{item.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="rounded-2xl p-4 text-center"
                style={{ background: '#f8faff', border: '1px solid rgba(17,24,39,.06)' }}
              >
                <p className="text-xs text-[#9aa0ab]">
                  Isi harga jual dan HPP untuk melihat kalkulasi profit real-time
                </p>
              </div>
            )}
          </section>

          {/* Campaign Data */}
          <section
            className="rounded-3xl p-6 space-y-5"
            style={{
              background: 'rgba(255,255,255,.88)',
              border: '1px solid rgba(255,255,255,.9)',
              boxShadow: '0 12px 34px rgba(28,45,84,.08)',
            }}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-yellow-50 text-yellow-600 flex items-center justify-center">
                  <Target size={16} />
                </span>
                <h2 className="font-semibold text-base">Data Campaign</h2>
              </div>
              <span className="text-xs text-[#9aa0ab] font-medium px-2 py-1 rounded-full bg-[#f1f3f4]">
                Opsional
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="adBudget">Budget Iklan (Rp)</Label>
                <Input
                  id="adBudget"
                  type="number"
                  placeholder="150000"
                  min={0}
                  value={form.adBudget ?? ''}
                  onChange={(e) =>
                    handleChange('adBudget', e.target.value ? Number(e.target.value) : undefined)
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="orders">Jumlah Order</Label>
                <Input
                  id="orders"
                  type="number"
                  placeholder="12"
                  min={0}
                  value={form.orders ?? ''}
                  onChange={(e) =>
                    handleChange('orders', e.target.value ? Number(e.target.value) : undefined)
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adCopy">Copy Iklan</Label>
              <Textarea
                id="adCopy"
                placeholder="Tempel copy iklan yang ingin dianalisis..."
                rows={3}
                value={form.adCopy ?? ''}
                onChange={(e) => handleChange('adCopy', e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="customerReviews">Review Pelanggan</Label>
              <Textarea
                id="customerReviews"
                placeholder="Tempel beberapa review pelanggan untuk dianalisis..."
                rows={4}
                value={form.customerReviews ?? ''}
                onChange={(e) => handleChange('customerReviews', e.target.value)}
              />
              <p className="text-xs text-[#9aa0ab]">
                Semakin banyak review, semakin akurat analisis Review Radar Lite
              </p>
            </div>
          </section>

          {error && (
            <div className="rounded-2xl p-4 bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
              <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            className="w-full h-12 rounded-full bg-[#1a73e8] text-white hover:bg-[#1557b0] border-0 shadow-lg text-base font-semibold flex items-center justify-center gap-2"
          >
            <Sparkles size={16} /> Diagnosa Bisnis Sekarang
          </Button>

          <p className="text-center text-xs text-[#9aa0ab]">
            Proses analisis membutuhkan 5–10 detik · Data tidak disimpan di server
          </p>
        </form>
      </main>

      <SamplePicker
        open={samplePickerOpen}
        onClose={() => setSamplePickerOpen(false)}
        onSelect={(id) => {
          const found = SAMPLE_CASES.find((c) => c.id === id);
          if (found) { setForm(found.input); saveDraft(found.input); }
          router.replace(`/diagnosis?sample=${id}`);
        }}
      />
    </div>
  );
}

export default function DiagnosisPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-[#667085]">Memuat...</p>
        </div>
      }
    >
      <DiagnosisForm />
    </Suspense>
  );
}
