import type { BusinessInput } from './types';

export type SampleCase = {
  id: string;
  label: string;
  tagline: string;
  industry: string;
  industryEmoji: string;
  platforms: string[];
  verdict: 'Ready to Scale' | 'Fix Before Launch' | 'Stop & Repair Offer';
  dramaNote: string;
  input: BusinessInput;
};

export const SAMPLE_CASES: SampleCase[] = [
  {
    id: 'dapur-mak-sari',
    label: 'Dapur Mak Sari',
    tagline: 'Order 200/bulan tapi tabungan tidak nambah',
    industry: 'F&B Homemade',
    industryEmoji: '🍱',
    platforms: ['WhatsApp', 'GoFood'],
    verdict: 'Stop & Repair Offer',
    dramaNote: 'Profit bersih hanya Rp800/order setelah semua potongan',
    input: {
      businessName: 'Dapur Mak Sari',
      category: 'F&B',
      productName: 'Nasi Kotak Rumahan',
      price: 22000,
      cost: 14000,
      platformFeePercent: 20,
      packagingCost: 3500,
      adBudget: 200000,
      orders: 200,
      adCopy: 'Nasi kotak enak, harga terjangkau, cocok untuk acara dan harian. Pesan sekarang!',
      customerReviews:
        'Rasanya enak dan porsinya cukup. Tapi pengiriman sering telat 30 menit. Packaging kadang bocor. Harga worth it sih tapi mau pesan lagi agak ragu karena pengiriman.',
      mainProblem: 'Profit tipis',
    },
  },
  {
    id: 'glow-id-skincare',
    label: 'Glow.id Skincare',
    tagline: 'Iklan Rp2jt/hari, ROAS tidak pernah positif',
    industry: 'Kecantikan',
    industryEmoji: '✨',
    platforms: ['TikTok Shop', 'Shopee'],
    verdict: 'Fix Before Launch',
    dramaNote: 'Fee + voucher gerus 34% revenue sebelum iklan dihitung',
    input: {
      businessName: 'Glow.id Skincare',
      category: 'Skincare & Kecantikan',
      productName: 'Serum Vitamin C Brightening',
      price: 89000,
      cost: 28000,
      platformFeePercent: 12,
      packagingCost: 4000,
      adBudget: 2000000,
      orders: 85,
      adCopy: 'Kulit cerah dalam 7 hari atau uang kembali! Serum vitamin C terbaik untuk semua jenis kulit. Sudah dipakai 10.000+ customer.',
      customerReviews:
        'Produknya bagus, kulit jadi lebih cerah setelah 2 minggu. Tapi harga agak mahal dibanding kompetitor. Packaging mewah. Pengiriman cepat. Mau repeat order tapi nunggu ada promo dulu.',
      mainProblem: 'Iklan mahal',
    },
  },
  {
    id: 'toko-baju-viral',
    label: 'Toko Baju Viral',
    tagline: 'FYP terus, tapi checkout sepi',
    industry: 'Fashion',
    industryEmoji: '👗',
    platforms: ['TikTok Shop', 'Instagram'],
    verdict: 'Fix Before Launch',
    dramaNote: 'Offer lemah — tidak ada urgensi beli, konversi 0.8%',
    input: {
      businessName: 'Toko Baju Viral',
      category: 'Fashion',
      productName: 'Dress Casual Wanita Kekinian',
      price: 145000,
      cost: 62000,
      platformFeePercent: 6,
      packagingCost: 5000,
      adBudget: 500000,
      orders: 18,
      adCopy: 'Dress kekinian untuk semua acara. Bahan adem, model terbaru. Cek koleksi lengkap di toko kami!',
      customerReviews:
        'Bahan lumayan, jahitan rapi. Warna sesuai foto. Tapi ukuran agak kecil dari yang tertera. Pengiriman 3 hari. Harga oke untuk kualitasnya. Tapi belum ada alasan buat beli sekarang daripada nanti.',
      mainProblem: 'Konten tidak convert',
    },
  },
  {
    id: 'cemilan-nusantara',
    label: 'Cemilan Nusantara',
    tagline: 'Reseller minta harga, margin masih aman',
    industry: 'Makanan & Snack',
    industryEmoji: '🍿',
    platforms: ['Tokopedia', 'Instagram'],
    verdict: 'Ready to Scale',
    dramaNote: 'Margin 38% — aman scale iklan sampai Rp22.000/order',
    input: {
      businessName: 'Cemilan Nusantara',
      category: 'F&B',
      productName: 'Keripik Tempe Rempah Original',
      price: 35000,
      cost: 12000,
      platformFeePercent: 5,
      packagingCost: 2500,
      adBudget: 300000,
      orders: 145,
      adCopy: 'Keripik tempe rempah asli Jawa. Renyah, gurih, tanpa MSG. Cocok untuk oleh-oleh dan camilan harian. Gratis ongkir!',
      customerReviews:
        'Enak banget, renyahnya tahan lama. Packaging aman sampai. Rasa original paling enak. Sudah repeat order 3x. Harga worth it. Mau coba varian pedas juga. Recommended buat oleh-oleh.',
      mainProblem: 'Tidak tahu harus mulai dari mana',
    },
  },
  {
    id: 'studio-kreatif-raka',
    label: 'Studio Kreatif Raka',
    tagline: 'Klien banyak, burnout, tapi tidak untung',
    industry: 'Jasa Digital',
    industryEmoji: '💻',
    platforms: ['Instagram', 'Direct'],
    verdict: 'Fix Before Launch',
    dramaNote: 'Underpricing parah — harga jasa 40% di bawah nilai pasar',
    input: {
      businessName: 'Studio Kreatif Raka',
      category: 'Jasa',
      productName: 'Paket Edit Video Konten (per video)',
      price: 75000,
      cost: 35000,
      platformFeePercent: 0,
      packagingCost: 0,
      adBudget: 150000,
      orders: 22,
      adCopy: 'Jasa edit video konten profesional. Hasil cinematic, revisi unlimited, delivered 24 jam. DM untuk harga spesial!',
      customerReviews:
        'Hasilnya bagus dan sesuai brief. Responsif dan revisi cepat. Harga murah banget untuk kualitas segini. Tapi kadang telat deliver kalau lagi banyak order. Tetap recommended.',
      mainProblem: 'Profit tipis',
    },
  },
];

// backward compat — default sample = first case
export const sampleInput: BusinessInput = SAMPLE_CASES[0].input;
