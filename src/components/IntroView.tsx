import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  CodeXml,
  Coffee,
  Compass,
  Copy,
  Crown,
  ExternalLink,
  Globe,
  ImageOff,
  Layers,
  Lock,
  LogIn,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Package,
  Palette,
  PenTool,
  Phone,
  Send,
  Smartphone,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import heroStudioImg from '../assets/radena-profil/hero-radena-studio.jpg';
import serviceWebImg from '../assets/radena-profil/service-pembuatan-website.jpg';
import serviceToolsAplikasiImg from '../assets/images/service_tools_aplikasi_1797437943374.jpg';
import serviceDesainGrafisImg from '../assets/images/service_desain_grafis_1797437944542.jpg';
import serviceDigitalMarketingImg from '../assets/images/service_digital_marketing_1797437944850.jpg';
import serviceContentWriterImg from '../assets/images/service_content_writer_1797437945104.jpg';
import serviceKontenKreatifImg from '../assets/images/service_konten_kreatif_1797437945627.jpg';
import serviceProdukDigitalImg from '../assets/radena-profil/service-produk-digital.jpg';
import serviceUmkmAiImg from '../assets/radena-profil/service-digitalisasi-umkm-ai.jpg';
import logoHeaderImg from '../assets/radena-profil/logo-radena-header.png';
import logoFooterImg from '../assets/radena-profil/logo-radena-footer.png';
import { UPGRADE_FULL_ACCESS_URL } from '../utils/access';
import { createFirestoreConsultation } from '../utils/firebaseContent';
import type { MemberUser } from './AuthModal';
import { ThemeToggleButton, type ThemeMode } from './ThemeToggleButton';

export interface IntroViewProps {
  totalCatalogCount: number;
  totalCoursesCount: number;
  sectionsSummary: Array<{
    id: string;
    name: string;
    count: number;
    isFree: boolean;
  }>;
  member: MemberUser | null;
  hasFullAccess: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onEnterProducts: (sectionId?: string) => void;
  onEnterCourses: () => void;
  onRequireAuth: (mode: 'login' | 'signup') => void;
  onOpenHelp: () => void;
  onOpenDisclaimer: () => void;
  onOpenTraktir: () => void;
  onOpenInstall?: () => void;
}

const COMPANY_PROFILE = {
  name: 'Radena Digital',
  tagline: 'Your Alternative Digital Solution — Belajar Digital, Pelan Tapi Pasti',
  founder: 'Rocky Sastradjumena',
  foundedYear: '2021',
  businessField:
    'Agensi Digital, Pengembangan Website, Edukasi Bisnis Digital & Produk Digital',
  addressPrimary:
    'Jl. Mayjen HR. Edi Sukma KM. 17, Kecamatan Caringin, Kabupaten Bogor 16730',
  whatsappPrimary: '0858-1139-1953',
  whatsappPrimaryInternational: '6285811391953',
  email: 'radena.digital@gmail.com',
  websitePrimary: 'mesindigital.web.id',
  websiteSecondary: 'kreatifku.web.id',
  instagramHandle: '@radena.digital',
  instagramUrl: 'https://instagram.com/radena.digital',
  youtubeHandle: '@radenadigital',
  youtubeUrl: 'https://youtube.com/@radenadigital',
  nib: '1207220048734',
  kbliCode: '62090',
  kbliTitle: 'Aktivitas Teknologi Informasi dan Jasa Komputer Lainnya',
} as const;

const HEADER_NAV_LINKS = [
  { href: '#tentang', label: 'Tentang' },
  { href: '#visi-misi', label: 'Visi & Misi' },
  { href: '#layanan', label: 'Layanan' },
  { href: '#nilai', label: 'Nilai' },
  { href: '#kontak', label: 'Kontak' },
] as const;

const BLOG_LINKS = [
  {
    href: 'https://rumahkontenkreator.blogspot.com',
    title: 'Rumah Konten Kreator',
    subtitle: 'Tips konten, AI & kreatif digital',
  },
  {
    href: 'https://ruangmeridian.blogspot.com',
    title: 'Ruang Meridian',
    subtitle: 'Catatan pemikiran, literasi & wawasan',
  },
] as const;

const HERO_KPIS = [
  {
    value: '2021',
    label: 'Tahun Berdiri',
    detail: 'Konsisten mendampingi UMKM & pemula',
  },
  {
    value: 'Rocky Sastradjumena',
    label: 'Pendiri (Founder)',
    detail: 'Pendamping & Praktisi Digital UMKM',
  },
  {
    value: '8 Layanan Utama',
    label: 'Solusi End-to-End',
    detail: 'Website, Vibe Coding, Desain, Marketing, UMKM & AI',
  },
  {
    value: 'Caringin, Bogor',
    label: 'Basis Operasional',
    detail: 'Jl. Mayjen HR. Edi Sukma KM. 17',
  },
] as const;

const COMPANY_IDENTITY_ROWS: Array<{
  id: string;
  label: string;
  value: string;
  subValue?: string;
  copyValue?: string;
  href?: string;
}> = [
  {
    id: 'nib',
    label: 'Legalitas Usaha (NIB)',
    value: COMPANY_PROFILE.nib,
    subValue: `KBLI ${COMPANY_PROFILE.kbliCode} — ${COMPANY_PROFILE.kbliTitle}`,
    copyValue: COMPANY_PROFILE.nib,
  },
  {
    id: 'address',
    label: 'Alamat Operasional',
    value: COMPANY_PROFILE.addressPrimary,
    copyValue: COMPANY_PROFILE.addressPrimary,
  },
  {
    id: 'whatsapp',
    label: 'Telepon / WhatsApp',
    value: COMPANY_PROFILE.whatsappPrimary,
    copyValue: COMPANY_PROFILE.whatsappPrimary,
    href: `https://wa.me/${COMPANY_PROFILE.whatsappPrimaryInternational}`,
  },
  {
    id: 'email',
    label: 'Email Resmi',
    value: COMPANY_PROFILE.email,
    copyValue: COMPANY_PROFILE.email,
    href: `mailto:${COMPANY_PROFILE.email}`,
  },
  {
    id: 'website',
    label: 'Website Resmi',
    value: `${COMPANY_PROFILE.websitePrimary} / ${COMPANY_PROFILE.websiteSecondary}`,
    copyValue: `https://${COMPANY_PROFILE.websitePrimary}`,
    href: `https://${COMPANY_PROFILE.websitePrimary}`,
  },
  {
    id: 'social',
    label: 'Media Sosial',
    value: `Instagram: ${COMPANY_PROFILE.instagramHandle} | YouTube: ${COMPANY_PROFILE.youtubeHandle}`,
  },
];

const APPROACH_TABS = [
  {
    id: 'umkm',
    label: 'Pelaku UMKM',
    headline:
      'Membangun rumah digital & sistem pemasaran yang realistis untuk usaha lokal.',
    summary:
      'Kami mendampingi pemilik usaha mikro, kecil, dan menengah agar tidak hanya bergantung pada satu platform media sosial, melainkan memiliki website katalog, identitas visual rapi, dan alur penjualan terukur.',
    focusPoints: [
      'Website profil & katalog produk yang mudah dikelola pemilik usaha',
      'Identitas visual merek dan kemasan yang konsisten di pasar lokal maupun nasional',
      'Strategi pemasaran digital bertahap sesuai kapasitas anggaran UMKM',
    ],
    recommendedServices: ['Pembuatan Website', 'Desain Grafis'],
  },
  {
    id: 'pemula',
    label: 'Pemula & Pelajar',
    headline:
      'Belajar keterampilan digital dari dasar dengan bahasa sederhana tanpa menggurui.',
    summary:
      'Dirancang khusus bagi pemula dan pelajar yang ingin memahami pemasaran digital, pembuatan konten, hingga pemanfaatan AI untuk produktivitas bisnis secara bertahap—pelan tapi pasti.',
    focusPoints: [
      'Materi terstruktur bebas istilah teknis yang membingungkan',
      'Praktik langsung melalui kelas online, Zoominar, dan sesi tanya jawab',
      'Akses panduan e-book dan template siap pakai untuk bisnis dan konten kreator',
    ],
    recommendedServices: ['Produk Digital', 'Digitalisasi UMKM & Pelatihan AI'],
  },
  {
    id: 'profesional',
    label: 'Profesional & Kreator',
    headline:
      'Mempercepat alur kerja operasional dan produksi konten dengan perangkat siap pakai.',
    summary:
      'Membantu praktisi usaha, freelancer, dan konten kreator merapikan manajemen konten, SEO, serta sistem administrasi bisnis menggunakan perangkat digital dan aplikasi web praktis.',
    focusPoints: [
      'Aplikasi web praktis (kalkulator HPP, kasir, generator form) berbasis Vibe Coding',
      'Penulisan artikel SEO, copywriting, dan produksi konten kreatif multi-format',
      'Pendampingan implementasi perangkat AI untuk efisiensi kerja harian',
    ],
    recommendedServices: ['Tools & Aplikasi Sederhana', 'Digital Marketing'],
  },
] as const;

const VISION_STATEMENT =
  'Menjadi pusat solusi dan mitra terpercaya dalam pengembangan ekosistem bisnis digital yang berkelanjutan, inklusif, dan memberdayakan masyarakat serta UMKM di Indonesia.';

const MISSION_ITEMS = [
  {
    number: '01',
    title: 'Meningkatkan Literasi Digital',
    shortTitle: 'Literasi Digital',
    description:
      'Menyediakan edukasi dan pelatihan teknologi dengan bahasa yang sederhana, aplikatif, dan mudah dipahami oleh pemula.',
    fieldPractice:
      'Menyusun kurikulum Zoominar, e-Course, dan panduan tertulis yang langsung mempraktikkan studi kasus usaha sehari-hari tanpa jargon teknis berlebihan.',
    outcome:
      'Pemilik usaha mampu memahami dan mengoperasikan aset digitalnya secara mandiri.',
  },
  {
    number: '02',
    title: 'Mendorong Pertumbuhan UMKM',
    shortTitle: 'Pertumbuhan UMKM',
    description:
      'Membantu pelaku usaha lokal memperluas jangkauan pasar melalui strategi pemasaran digital dan pengembangan platform yang tepat guna.',
    fieldPractice:
      'Merancang website responsif yang terhubung dengan WhatsApp usaha, dilengkapi optimasi mesin pencari dan materi konten yang relevan dengan target pembeli.',
    outcome:
      'Usaha lokal tampil kredibel dan mudah ditemukan calon pelanggan di luar jangkauan fisik.',
  },
  {
    number: '03',
    title: 'Membangun Aset Digital Jangka Panjang',
    shortTitle: 'Aset Jangka Panjang',
    description:
      'Menghadirkan solusi, perangkat (tools), dan produk digital yang terjangkau namun berdampak nyata bagi kemandirian usaha.',
    fieldPractice:
      'Mengembangkan produk digital berupa e-book panduan, template desain, dan perangkat kerja operasional yang dapat digunakan berulang kali oleh tim UMKM.',
    outcome:
      'Bisnis memiliki sistem kerja terdokumentasi dan aset milik sendiri yang terus bertumbuh.',
  },
  {
    number: '04',
    title: 'Menciptakan Ekosistem Kolaboratif',
    shortTitle: 'Ekosistem Kolaboratif',
    description:
      'Mendampingi proses belajar dan praktik pelaku usaha secara bertahap dan terarah.',
    fieldPractice:
      'Menjalin komunikasi terbuka layaknya rekan seperjalanan dari tahap konsultasi awal, peluncuran website, hingga evaluasi konten berkala.',
    outcome:
      'Pelaku usaha tidak berjalan sendirian saat menghadapi perubahan teknologi digital.',
  },
] as const;

type ServiceCategoryId =
  | 'semua'
  | 'web-aplikasi'
  | 'kreatif-marketing'
  | 'edukasi-produk';

interface ServiceItem {
  id: string;
  number: string;
  category: Exclude<ServiceCategoryId, 'semua'>;
  categoryLabel: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  image?: string;
  imageAlt?: string;
  featured?: boolean;
  highlightTag?: string;
  ctaLabel: string;
  deliverables: string[];
  suitableFor: string;
  timeline: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: 'pembuatan-website',
    number: '01',
    category: 'web-aplikasi',
    categoryLabel: 'Website & Aplikasi',
    title: 'Pembuatan Website',
    shortDesc:
      'Landing page & website profesional berbasis CMS (WordPress & Blogspot) maupun kode ringan. Desain modern, cepat, dan responsif di semua perangkat.',
    fullDesc:
      'Kami merancang rumah digital resmi bagi usaha maupun instansi Anda—baik menggunakan CMS praktis (WordPress & Blogspot) maupun kode ringan agar tampil profesional, cepat diakses di ponsel, dan mudah ditemukan di Google.',
    image: serviceWebImg,
    imageAlt:
      'Tampilan website katalog produk UMKM pada layar laptop dan ponsel pintar',
    featured: true,
    ctaLabel: 'Tanya Layanan Ini',
    deliverables: [
      'Landing page atau website profil usaha berbasis CMS (WordPress / Blogspot) maupun kode ringan',
      'Tampilan responsif optimal di smartphone, tablet, dan layar desktop',
      'Struktur ramah mesin pencari (SEO dasar) & integrasi tombol kontak WhatsApp',
      'Panduan pengelolaan halaman agar tim Anda dapat memperbarui konten secara mandiri',
    ],
    suitableFor:
      'UMKM, toko lokal, jasa profesional, instansi, hingga profil perusahaan.',
    timeline: '7 – 14 hari kerja (bertahap sesuai kelengkapan materi)',
  },
  {
    id: 'tools-aplikasi',
    number: '02',
    category: 'web-aplikasi',
    categoryLabel: 'Website & Aplikasi',
    title: 'Tools & Aplikasi Sederhana',
    shortDesc:
      'Pembuatan aplikasi web praktis dengan metode Vibe Coding: kalkulator HPP, pencatatan kasir/tabungan, generator form, hingga sistem kerja khusus usahamu.',
    fullDesc:
      'Solusi perangkat lunak web tepat guna yang dibangun cepat melalui pendekatan Vibe Coding—tanpa biaya sistem raksasa, langsung menjawab kebutuhan operasional harian usaha Anda.',
    image: serviceToolsAplikasiImg,
    imageAlt:
      'Aplikasi web kalkulator bisnis dan dashboard kasir UMKM pada layar laptop dan tablet',
    featured: true,
    highlightTag: 'Vibe Coding',
    ctaLabel: 'Konsultasi Ide Aplikasi',
    deliverables: [
      'Aplikasi web custom: kalkulator HPP, pencatatan kasir/tabungan, atau generator form',
      'Alur kerja ringkas yang disesuaikan dengan kebiasaan tim operasional di lapangan',
      'Tampilan bersih dan langsung siap pakai dari browser HP maupun komputer',
      'Penyesuaian fitur bertahap sesuai umpan balik pemakaian nyata',
    ],
    suitableFor:
      'Pelaku UMKM, pengelola keuangan kecil, koperasi, hingga tim administrasi usaha.',
    timeline: '3 – 10 hari kerja tergantung kompleksitas alur',
  },
  {
    id: 'desain-grafis',
    number: '03',
    category: 'kreatif-marketing',
    categoryLabel: 'Kreatif & Pemasaran',
    title: 'Desain Grafis',
    shortDesc:
      'Logo, company profile, template bisnis, konten media sosial, dan berbagai kebutuhan visual agar brand kamu terlihat makin terpercaya.',
    fullDesc:
      'Identitas visual yang rapi membuat calon pelanggan lebih yakin sebelum bertransaksi. Kami membantu merancang materi visual yang konsisten untuk keperluan digital maupun cetak.',
    image: serviceDesainGrafisImg,
    imageAlt:
      'Desain identitas visual merek, company profile, kemasan produk, dan palet warna',
    ctaLabel: 'Tanya Layanan Ini',
    deliverables: [
      'Desain logo profesional beserta palet warna dan arahan identitas visual merek',
      'Layout company profile, brosur, katalog, dan kemasan produk',
      'Template desain konten media sosial yang seragam dan mudah digunakan ulang',
      'File master siap cetak maupun format digital resolusi tinggi',
    ],
    suitableFor:
      'Brand UMKM baru, produk kuliner/kemasan, maupun usaha yang sedang rebranding.',
    timeline: '5 – 10 hari kerja per paket desain',
  },
  {
    id: 'digital-marketing',
    number: '04',
    category: 'kreatif-marketing',
    categoryLabel: 'Kreatif & Pemasaran',
    title: 'Digital Marketing',
    shortDesc:
      'Strategi pemasaran digital, pengelolaan media sosial, dan perencanaan konten yang membantu bisnismu menjangkau lebih banyak pelanggan baru.',
    fullDesc:
      'Pendampingan strategi pemasaran terukur yang membumi agar kanal media sosial dan profil digital usaha Anda aktif terarah serta mendatangkan calon pembeli yang relevan.',
    image: serviceDigitalMarketingImg,
    imageAlt:
      'Layar analitik pertumbuhan pemasaran digital dan kalender konten media sosial',
    ctaLabel: 'Tanya Layanan Ini',
    deliverables: [
      'Perencanaan strategi pemasaran digital dan kalender konten bulanan',
      'Pengelolaan akun media sosial usaha secara konsisten dan terjadwal',
      'Optimasi profil bisnis & alur konversi menuju WhatsApp atau website usaha',
      'Evaluasi capaian berkala dengan bahasa laporan yang mudah dipahami',
    ],
    suitableFor:
      'Usaha dengan produk berjalan yang ingin memperluas jangkauan pelanggan online.',
    timeline: 'Pendampingan bulanan atau per kampanye promosi',
  },
  {
    id: 'content-writer',
    number: '05',
    category: 'kreatif-marketing',
    categoryLabel: 'Kreatif & Pemasaran',
    title: 'Content Writer',
    shortDesc:
      'Penulisan artikel SEO, konten website, eBook, dan copywriting yang engaging serta mudah dipahami untuk menarik minat beli calon pelanggan.',
    fullDesc:
      'Kata-kata yang tepat menjelaskan nilai produk Anda tanpa bertele-tele. Kami menulis naskah artikel SEO, halaman website, hingga materi eBook yang nyaman dibaca audiens Indonesia.',
    image: serviceContentWriterImg,
    imageAlt:
      'Meja kerja penulis konten artikel SEO, copywriting website, dan naskah eBook',
    ctaLabel: 'Tanya Layanan Ini',
    deliverables: [
      'Penulisan artikel blog ramah mesin pencari (SEO) berbasis riset kata kunci lokal',
      'Copywriting halaman website, landing page, dan profil usaha yang persuasif',
      'Penyusunan naskah eBook edukasi atau panduan produk yang terstruktur rapi',
      'Penyesuaian gaya bahasa agar selaras dengan karakter audiens bisnis Anda',
    ],
    suitableFor:
      'Pemilik website usaha, brand edukasi, hingga kreator yang membutuhkan naskah rutin.',
    timeline: '3 – 7 hari kerja per paket artikel / naskah',
  },
  {
    id: 'konten-kreatif',
    number: '06',
    category: 'kreatif-marketing',
    categoryLabel: 'Kreatif & Pemasaran',
    title: 'Konten Kreatif',
    shortDesc:
      'Produksi foto produk, video cinematic, dan konten media sosial kreatif yang bikin bisnismu tampil menonjol (standout) di mata audiens.',
    fullDesc:
      'Visual produk yang menarik membuat calon pembeli berhenti menggulir layar. Kami membantu produksi foto dan video pendek yang menonjolkan keunggulan nyata produk Anda.',
    image: serviceKontenKreatifImg,
    imageAlt:
      'Produksi foto produk UMKM dan pengambilan video kreatif dengan kamera studio',
    ctaLabel: 'Tanya Layanan Ini',
    deliverables: [
      'Sesi foto produk dengan pencahayaan bersih untuk katalog website & marketplace',
      'Produksi & penyuntingan video cinematic singkat untuk Reels, TikTok, dan YouTube Shorts',
      'Paket konten media sosial kreatif siap unggah sesuai identitas visual merek',
      'Konsep visual storytelling yang dekat dengan keseharian pelanggan lokal',
    ],
    suitableFor:
      'Produk F&B, kerajinan, fashion, jasa lokal, dan profil kegiatan usaha.',
    timeline: '5 – 10 hari kerja sesuai jadwal produksi',
  },
  {
    id: 'produk-digital',
    number: '07',
    category: 'edukasi-produk',
    categoryLabel: 'Edukasi & Produk Digital',
    title: 'Produk Digital',
    shortDesc:
      'eBook panduan praktis, template dokumen, e-course, CV profesional, dan company profile siap pakai untuk mempercepat kebutuhanmu.',
    fullDesc:
      'Kumpulan aset dan panduan digital siap pakai yang dirancang praktis untuk menghemat waktu pelajar, pencari kerja, kreator, maupun pemilik UMKM—terhimpun lengkap di Portal Mesin Digital.',
    image: serviceProdukDigitalImg,
    imageAlt:
      'Perangkat template bisnis digital dan buku panduan kerja untuk UMKM',
    ctaLabel: 'Tanya Layanan Ini',
    deliverables: [
      'eBook panduan praktis pemasaran digital, keuangan usaha, dan produktivitas',
      'Template dokumen bisnis, CV profesional, serta company profile siap sunting',
      'Akses materi e-course terstruktur yang dapat dipelajari sesuai waktu luang',
      'Panduan penggunaan ringkas agar langsung diterapkan tanpa bingung',
    ],
    suitableFor:
      'Pelajar, pencari kerja, pemula digital, admin usaha, dan pemilik UMKM.',
    timeline: 'Akses instan melalui Portal Mesin Digital setelah konfirmasi',
  },
  {
    id: 'digitalisasi-umkm-ai',
    number: '08',
    category: 'edukasi-produk',
    categoryLabel: 'Edukasi & Produk Digital',
    title: 'Digitalisasi UMKM & Pelatihan AI',
    shortDesc:
      'Pendampingan transformasi digital usaha lokal, penataan alur kerja & katalog online, serta pelatihan pemanfaatan AI agar tim kerja makin produktif.',
    fullDesc:
      'Mendampingi pelaku UMKM, rintisan usaha lokal, komunitas, serta tim usaha dalam menata aset dan operasional digital sekaligus melatih pemanfaatan teknologi AI secara bijak dan efektif.',
    image: serviceUmkmAiImg,
    imageAlt:
      'Sesi pendampingan digitalisasi UMKM dan pelatihan pemanfaatan AI bersama tim usaha',
    ctaLabel: 'Tanya Layanan Ini',
    deliverables: [
      'Pendampingan penataan profil usaha, katalog digital, & alur pemesanan online UMKM',
      'Pelatihan & workshop praktis pemanfaatan AI untuk administrasi dan pembuatan konten usaha',
      'Bimbingan bertahap bagi pemilik usaha maupun tim admin agar terbiasa dengan alur digital',
      'Modul panduan kerja sederhana agar tim mampu mengelola sistem secara mandiri',
    ],
    suitableFor:
      'Pelaku UMKM, perintis usaha lokal, tim admin usaha, komunitas bisnis, dan tim operasional.',
    timeline: 'Jadwal fleksibel (workshop intensif atau pendampingan bertahap)',
  },
];

const SERVICE_FILTER_TABS: Array<{ id: ServiceCategoryId; label: string }> = [
  { id: 'semua', label: 'Semua (8 Layanan)' },
  { id: 'web-aplikasi', label: 'Website & Aplikasi' },
  { id: 'kreatif-marketing', label: 'Kreatif & Pemasaran' },
  { id: 'edukasi-produk', label: 'Edukasi & Produk Digital' },
];

const SERVICE_ICONS: Record<string, typeof Globe> = {
  'pembuatan-website': Globe,
  'tools-aplikasi': CodeXml,
  'desain-grafis': Palette,
  'digital-marketing': TrendingUp,
  'content-writer': PenTool,
  'konten-kreatif': Video,
  'produk-digital': Layers,
  'digitalisasi-umkm-ai': Bot,
};

const CASE_STUDIES = [
  {
    id: 'case-web',
    clientType: 'Usaha Kuliner & Oleh-Oleh Lokal',
    before:
      'Hanya mengandalkan daftar harga chat WhatsApp yang sering tenggelam.',
    intervention:
      'Pembuatan Website Katalog UMKM + integrasi tombol pesan langsung per menu.',
    outcome:
      'Pelanggan lebih cepat memilih varian produk dan kredibilitas usaha meningkat saat mengajukan kerja sama reseller.',
  },
  {
    id: 'case-mentoring',
    clientType: 'Perintis Usaha Rumahan & Pemula',
    before:
      'Bingung memulai promosi online karena terlalu banyak istilah teknis.',
    intervention:
      'Mentoring Digital bertahap + penggunaan paket template kalender konten.',
    outcome:
      'Pemilik usaha mampu menyusun jadwal konten mingguan sendiri dan mencatat pemasukan lebih tertib.',
  },
  {
    id: 'case-branding',
    clientType: 'Produk Kerajinan & Minuman Kemasan',
    before:
      'Label kemasan dan tampilan promosi media sosial berubah-ubah tanpa ciri khas.',
    intervention:
      'Penataan ulang Identitas Visual (logo, label kemasan, dan template promosi).',
    outcome:
      'Tampilan produk jauh lebih seragam, siap masuk katalog digital dan lebih mudah dikenali pelanggan.',
  },
] as const;

const TESTIMONIALS = [
  {
    id: 'ibu-labibah',
    initials: 'IB',
    name: 'Ibu Labibah',
    business: 'Asinan Bogor',
    quote:
      '"Website asinan saya jadi kelihatan profesional banget. Banyak customer baru yang tahu usaha saya lewat website ini. Harganya juga sangat terjangkau untuk UMKM seperti saya."',
    avatarVariant: 'maroon' as const,
  },
  {
    id: 'nenny-handmade',
    initials: 'NH',
    name: 'Nenny Handmade',
    business: 'Handmade Collection',
    quote:
      '"Pelayanannya ramah dan sabar banget nungguin revisi dari saya. Hasil website rajut saya bagus, customer jadi lebih percaya. Recommended buat teman-teman UMKM!"',
    avatarVariant: 'gold' as const,
  },
  {
    id: 'bpk-agus',
    initials: 'WP',
    name: 'Bpk. Agus',
    business: 'Waroonk Properti',
    quote:
      '"Prosesnya cepat, komunikasi lancar, dan hasilnya sesuai ekspektasi. Website properti saya jadi lebih meyakinkan di mata calon buyer. Terima kasih, Mas Rocky!"',
    avatarVariant: 'deep-maroon' as const,
  },
] as const;

const PRINCIPLES = [
  {
    id: 'sederhana',
    number: '01',
    title: 'Sederhana',
    summary:
      'Mengubah kerumitan teknologi menjadi langkah-langkah praktis yang mudah dijalankan.',
    practiceNote:
      'Setiap penjelasan dan panduan kerja ditulis dengan bahasa sehari-hari agar dapat dipraktikkan langsung oleh tim kecil maupun pemilik usaha.',
  },
  {
    id: 'jujur',
    number: '02',
    title: 'Jujur & Integritas',
    summary:
      'Memberikan edukasi yang realistis dan transparan tanpa janji berlebihan.',
    practiceNote:
      'Kami tidak pernah menjanjikan hasil instan atau viral semalam. Semua target dan tahapan kerja dibicarakan terbuka sejak awal konsultasi.',
  },
  {
    id: 'praktis',
    number: '03',
    title: 'Praktis & Berorientasi Hasil',
    summary:
      'Mengutamakan solusi yang bisa langsung diterapkan di lapangan.',
    practiceNote:
      'Rekomendasi alat dan layanan selalu disesuaikan dengan kondisi nyata usaha di lapangan serta anggaran yang masuk akal.',
  },
  {
    id: 'berkelanjutan',
    number: '04',
    title: 'Berkelanjutan',
    summary:
      'Berfokus pada pembangunan sistem dan aset bisnis jangka panjang.',
    practiceNote:
      'Alih-alih ketergantungan sesaat, kami membantu membangun website, identitas merek, dan keterampilan tim yang terus bernilai bagi usaha Anda.',
  },
  {
    id: 'kolaboratif',
    number: '05',
    title: 'Kolaboratif & Bersahabat',
    summary:
      'Pendampingan yang hangat layaknya rekan seperjalanan untuk tumbuh bersama.',
    practiceNote:
      'Sesuai komitmen kami untuk UMKM lokal, proses belajar dan pengerjaan proyek selalu mengedepankan dialog setara tanpa sikap menggurui.',
  },
] as const;

const CONSULT_STAGES = [
  'Baru Merintis / Pemula',
  'UMKM Berkembang',
  'Pelajar / Konten Kreator',
  'Profesional / Instansi',
] as const;

function SafeProfileImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
}) {
  const [hasError, setHasError] = useState(false);
  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-stone-100 via-maroon-50 to-gold-50 p-6 text-center text-stone-700 dark:from-[#24161a] dark:via-[#2c151a] dark:to-[#281d13] dark:text-[#e6d6c8] ${className}`}
      >
        <ImageOff
          className="mb-3 h-8 w-8 text-maroon-700/60 dark:text-gold-400/70"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="font-display text-sm font-semibold text-stone-800 dark:text-[#f5ece2]">
          {fallbackTitle}
        </p>
        {fallbackSubtitle && (
          <p className="mt-1 max-w-xs text-xs text-stone-500 dark:text-[#cbb7ba]">
            {fallbackSubtitle}
          </p>
        )}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

export function IntroView({
  totalCatalogCount,
  totalCoursesCount,
  sectionsSummary,
  member,
  hasFullAccess,
  theme,
  onToggleTheme,
  onEnterProducts,
  onEnterCourses,
  onRequireAuth,
  onOpenHelp,
  onOpenDisclaimer,
  onOpenTraktir,
  onOpenInstall,
}: IntroViewProps) {
  // Header state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [blogMenuOpen, setBlogMenuOpen] = useState(false);
  const [mobileBlogOpen, setMobileBlogOpen] = useState(false);
  const blogDropdownRef = useRef<HTMLDivElement>(null);

  // Section 01 state
  const [activeApproachId, setActiveApproachId] = useState<string>(APPROACH_TABS[0].id);
  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);

  // Section 02 state
  const [activeMissionIdx, setActiveMissionIdx] = useState(0);

  // Section 03 state
  const [serviceCategoryFilter, setServiceCategoryFilter] =
    useState<ServiceCategoryId>('semua');
  const [inspectedService, setInspectedService] = useState<ServiceItem | null>(null);
  const serviceDialogRef = useRef<HTMLDialogElement>(null);

  // Section 04 state
  const [activePrincipleId, setActivePrincipleId] = useState<string>(PRINCIPLES[0].id);

  // Section 05 Consultation state
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([
    'pembuatan-website',
  ]);
  const [consultName, setConsultName] = useState('');
  const [consultBusiness, setConsultBusiness] = useState('');
  const [consultStage, setConsultStage] = useState<string>(CONSULT_STAGES[1]);
  const [consultContact, setConsultContact] = useState('');
  const [consultNotes, setConsultNotes] = useState('');
  const [consultErrors, setConsultErrors] = useState<{
    name?: string;
    contact?: string;
  }>({});
  const [consultReady, setConsultReady] = useState(false);
  const [consultBusy, setConsultBusy] = useState(false);
  const [consultSaveState, setConsultSaveState] = useState<'idle' | 'saved' | 'failed'>('idle');
  const [consultCopied, setConsultCopied] = useState(false);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        blogDropdownRef.current &&
        !blogDropdownRef.current.contains(e.target as Node)
      ) {
        setBlogMenuOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setBlogMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    const dialog = serviceDialogRef.current;
    if (!dialog) return;
    if (inspectedService && !dialog.open) {
      dialog.showModal();
    } else if (!inspectedService && dialog.open) {
      dialog.close();
    }
  }, [inspectedService]);

  const activeApproach =
    APPROACH_TABS.find((t) => t.id === activeApproachId) ?? APPROACH_TABS[0];
  const activeMission = MISSION_ITEMS[activeMissionIdx] ?? MISSION_ITEMS[0];
  const activePrinciple =
    PRINCIPLES.find((p) => p.id === activePrincipleId) ?? PRINCIPLES[0];
  const filteredServices =
    serviceCategoryFilter === 'semua'
      ? SERVICES
      : SERVICES.filter((s) => s.category === serviceCategoryFilter);

  const selectedServiceNames = SERVICES.filter((s) =>
    selectedServiceIds.includes(s.id)
  ).map((s) => s.title);

  async function handleCopyRow(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedRowId(id);
      setTimeout(() => setCopiedRowId(null), 1800);
    } catch {
      setCopiedRowId(null);
    }
  }

  function handleSelectServiceForConsult(serviceId: string) {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId) ? prev : [...prev, serviceId]
    );
    setInspectedService(null);
    const el = document.getElementById('konsultasi');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  function handleToggleServiceId(serviceId: string) {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  }

  function buildConsultSummary(): string {
    const serviceList =
      selectedServiceNames.length > 0
        ? selectedServiceNames.join(', ')
        : 'Konsultasi umum kebutuhan digital usaha';
    return [
      'Halo tim Radena Digital, saya ingin menjadwalkan konsultasi gratis.',
      '',
      `Nama: ${consultName.trim() || '-'}`,
      `Usaha / Organisasi: ${consultBusiness.trim() || '-'}`,
      `Tahap Saat Ini: ${consultStage}`,
      `Kontak (WA/Email): ${consultContact.trim() || '-'}`,
      `Layanan Diminati: ${serviceList}`,
      consultNotes.trim() ? `Catatan Kebutuhan: ${consultNotes.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');
  }

  async function handleConsultSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: { name?: string; contact?: string } = {};
    const cleanName = consultName.trim();
    if (!cleanName || cleanName.length < 2) {
      errs.name = 'Masukkan nama lengkap Anda (minimal 2 karakter).';
    } else if (cleanName.length > 80) {
      errs.name = 'Nama maksimal 80 karakter.';
    }
    const cleanContact = consultContact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact);
    const isPhone = /^[+\d][\d\s-]{7,16}$/.test(cleanContact);
    if (!cleanContact || (!isEmail && !isPhone)) {
      errs.contact =
        'Masukkan nomor WhatsApp yang valid (contoh: 0858-xxxx-xxxx) atau alamat email aktif.';
    }
    setConsultErrors(errs);
    if (Object.keys(errs).length > 0) {
      setConsultReady(false);
      setConsultSaveState('idle');
      return;
    }

    setConsultBusy(true);
    setConsultSaveState('idle');
    try {
      await createFirestoreConsultation({
        name: cleanName,
        business: consultBusiness,
        contact: cleanContact,
        stage: consultStage,
        services:
          selectedServiceNames.length > 0
            ? selectedServiceNames
            : ['Konsultasi Umum Digital'],
        notes: consultNotes,
      });
      setConsultSaveState('saved');
    } catch {
      setConsultSaveState('failed');
    } finally {
      setConsultBusy(false);
      setConsultReady(true);
    }
  }

  async function handleCopyConsultSummary() {
    try {
      await navigator.clipboard.writeText(buildConsultSummary());
      setConsultCopied(true);
      setTimeout(() => setConsultCopied(false), 2000);
    } catch {
      setConsultCopied(false);
    }
  }

  const consultSummaryText = buildConsultSummary();
  const consultWaUrl = `https://wa.me/${COMPANY_PROFILE.whatsappPrimaryInternational}?text=${encodeURIComponent(consultSummaryText)}`;
  const consultMailUrl = `mailto:${COMPANY_PROFILE.email}?subject=${encodeURIComponent(`Konsultasi Gratis Radena Digital - ${consultName.trim() || 'Calon Mitra'}`)}&body=${encodeURIComponent(consultSummaryText)}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#fbf7ec] text-[#2d0a10] dark:bg-[#120b0d] dark:text-[#f5ece2]">
      {/* Sticky Maroon Top Header */}
      <header className="sticky top-0 z-40 border-b border-maroon-800 bg-maroon-900/95 backdrop-blur-sm dark:border-[#3b2328] dark:bg-[#1a0a0e]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href="#beranda"
            aria-label={COMPANY_PROFILE.name}
            className="inline-flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300"
          >
            <img
              src={logoHeaderImg}
              alt="Radena Digital — Your Alternative Digital Solutions"
              className="h-9 w-auto object-contain sm:h-10"
            />
          </a>

          {/* Primary Single-Line Nav */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-5 text-sm font-medium text-stone-100 lg:flex xl:gap-6"
          >
            {HEADER_NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex items-center border-b border-transparent py-1 whitespace-nowrap shrink-0 transition-colors hover:border-gold-300 hover:text-gold-300"
              >
                {link.label}
              </a>
            ))}

            <button
              type="button"
              onClick={() => onEnterProducts('all')}
              className="inline-flex items-center gap-1 border-b border-gold-400/50 py-1 font-semibold text-gold-300 whitespace-nowrap shrink-0 transition-colors hover:border-gold-300 hover:text-gold-200"
            >
              <span>Mesin Digital</span>
            </button>

            <div
              ref={blogDropdownRef}
              className="relative"
              onMouseEnter={() => setBlogMenuOpen(true)}
              onMouseLeave={() => setBlogMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setBlogMenuOpen((prev) => !prev)}
                aria-expanded={blogMenuOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1 border-b py-1 whitespace-nowrap shrink-0 transition-colors ${
                  blogMenuOpen
                    ? 'border-gold-300 text-gold-300'
                    : 'border-transparent text-stone-100 hover:border-gold-300 hover:text-gold-300'
                }`}
              >
                <span>Blog &amp; Artikel</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    blogMenuOpen ? 'rotate-180 text-gold-300' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {blogMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-maroon-800 bg-maroon-950 p-1.5 shadow-xl dark:border-[#3b2328] dark:bg-[#1b1114]"
                >
                  {BLOG_LINKS.map((blog) => (
                    <a
                      key={blog.href}
                      href={blog.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setBlogMenuOpen(false)}
                      className="flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-maroon-800/80"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gold-300">
                          {blog.title}
                        </p>
                        <p className="mt-0.5 text-xs text-stone-300">
                          {blog.subtitle}
                        </p>
                      </div>
                      <ExternalLink
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-400"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Header Utility Actions: Theme Toggle + Login Member + Mobile Drawer Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggleButton
              theme={theme}
              onToggle={onToggleTheme}
              variant="header-dark"
              compactOnMobile
            />

            {member ? (
              <button
                type="button"
                onClick={() => onEnterProducts('all')}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gold-400 px-3 text-xs font-extrabold text-maroon-950 shadow-xs transition-colors hover:bg-gold-300 whitespace-nowrap shrink-0 sm:px-3.5"
              >
                {hasFullAccess ? (
                  <Crown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="max-w-[110px] truncate sm:max-w-[150px]">
                  Portal · {member.name.split(' ')[0]}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onRequireAuth('login')}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gold-400 px-3 text-xs font-extrabold text-maroon-950 shadow-xs transition-colors hover:bg-gold-300 whitespace-nowrap shrink-0 sm:px-3.5"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Masuk Member</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="inline-grid h-9 w-9 place-items-center rounded-lg text-stone-100 hover:bg-maroon-800 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-maroon-800 bg-maroon-950 px-4 py-4 lg:hidden dark:border-[#3b2328] dark:bg-[#170b0e]">
            <nav aria-label="Navigasi seluler" className="grid gap-1 text-sm text-stone-100">
              {HEADER_NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 font-medium transition-colors hover:bg-maroon-800 hover:text-gold-300"
                >
                  {link.label}
                </a>
              ))}

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onEnterProducts('all');
                }}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left font-semibold text-gold-300 hover:bg-maroon-800"
              >
                <span>Portal Mesin Digital ({totalCatalogCount}+)</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onEnterCourses();
                }}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left font-medium text-stone-200 hover:bg-maroon-800 hover:text-gold-300"
              >
                <span>Jelajahi Kelas ({totalCoursesCount})</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {onOpenInstall && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenInstall();
                  }}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left font-medium text-gold-300 hover:bg-maroon-800"
                >
                  <span className="inline-flex items-center gap-2">
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    <span>Pasang di Layar Utama HP</span>
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileBlogOpen((prev) => !prev)}
                aria-expanded={mobileBlogOpen}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left font-medium hover:bg-maroon-800 hover:text-gold-300"
              >
                <span>Blog &amp; Artikel</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileBlogOpen ? 'rotate-180 text-gold-300' : ''
                  }`}
                />
              </button>

              {mobileBlogOpen && (
                <div className="ml-3 grid gap-1 border-l border-maroon-800 pl-3">
                  {BLOG_LINKS.map((blog) => (
                    <a
                      key={blog.href}
                      href={blog.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-gold-200 hover:bg-maroon-800"
                    >
                      <span>{blog.title}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}

              {!member && (
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-maroon-800 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onRequireAuth('login');
                    }}
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-gold-400 px-3 text-xs font-extrabold text-maroon-950"
                  >
                    Masuk Member
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onRequireAuth('signup');
                    }}
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-gold-400/40 px-3 text-xs font-semibold text-gold-200"
                  >
                    Daftar Gratis
                  </button>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* HERO SECTION */}
        <section
          id="beranda"
          className="border-b border-maroon-800 bg-maroon-hero pt-10 pb-14 text-white lg:pt-16 lg:pb-20 dark:border-[#3b2328]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.01em] text-gold-300/90 sm:text-sm tabular-nums">
                  <span>Profil Resmi Perusahaan</span>
                  <span aria-hidden="true">·</span>
                  <span>Sejak {COMPANY_PROFILE.foundedYear}</span>
                  <span aria-hidden="true">·</span>
                  <span>NIB {COMPANY_PROFILE.nib}</span>
                  <span aria-hidden="true">·</span>
                  <span>Kabupaten Bogor</span>
                </div>

                <h1
                  className="font-display font-extrabold leading-[1.08] tracking-[-0.03em] text-white [text-wrap:balance]"
                  style={{ fontSize: 'clamp(2.2rem, 4vw, 3.65rem)' }}
                >
                  Belajar Digital,{' '}
                  <span className="text-gold-400">Pelan Tapi Pasti.</span>
                </h1>

                <p className="mt-5 text-base font-semibold tracking-[0.01em] text-gold-300 sm:text-lg">
                  “{COMPANY_PROFILE.tagline}”
                </p>

                <p className="mt-4 max-w-xl text-base leading-relaxed tracking-[0.01em] text-stone-200 sm:text-lg">
                  Mitra strategis transformasi digital bagi pelaku UMKM, pemula, pelajar, hingga profesional. Kami menghadirkan pendekatan membumi yang bebas istilah teknis membingungkan—berfokus membangun sistem kerja efisien dan aset digital jangka panjang.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
                  {member ? (
                    <button
                      type="button"
                      onClick={() => onEnterProducts('all')}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-gold-400 px-6 py-3 text-sm font-bold text-maroon-950 transition-colors hover:bg-gold-300 whitespace-nowrap shrink-0"
                    >
                      <span>Buka Portal Mesin Digital</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRequireAuth('login')}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-gold-400 px-6 py-3 text-sm font-bold text-maroon-950 transition-colors hover:bg-gold-300 whitespace-nowrap shrink-0"
                    >
                      <LogIn className="h-4 w-4" aria-hidden="true" />
                      <span>Masuk Member Mesin Digital</span>
                    </button>
                  )}

                  <a
                    href="#konsultasi"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-gold-400/40 bg-maroon-800/70 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-gold-300 hover:bg-maroon-800 whitespace-nowrap shrink-0"
                  >
                    <span>Jadwalkan Konsultasi Gratis</span>
                  </a>

                  <a
                    href="#layanan"
                    className="inline-flex min-h-[44px] items-center gap-1.5 px-2 py-2 text-sm font-semibold text-gold-200 underline-offset-4 hover:text-white hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Jelajahi 8 Layanan</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[300px] overflow-hidden rounded-xl border border-gold-400/25 bg-maroon-950 sm:min-h-[380px]">
                  <SafeProfileImage
                    src={heroStudioImg}
                    alt="Suasana pendampingan dan diskusi strategi digital UMKM bersama tim Radena Digital"
                    className="h-full w-full object-cover"
                    fallbackTitle="Radena Digital Studio"
                    fallbackSubtitle="Pendampingan Transformasi Digital UMKM · Caringin, Bogor"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-maroon-950/90 via-maroon-950/50 to-transparent p-6">
                    <p className="text-sm font-medium text-white">
                      Pendampingan praktis untuk bisnis lokal yang siap naik kelas.
                    </p>
                    <p className="mt-1 text-xs text-gold-300">
                      Caringin, Kabupaten Bogor · Melayani UMKM seluruh Indonesia
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 border-t border-maroon-800 pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {HERO_KPIS.map((kpi) => (
                <div key={kpi.label} className="space-y-1">
                  <p className="text-xs font-semibold text-gold-300">{kpi.label}</p>
                  <p className="font-display text-lg font-bold text-white tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="text-sm tracking-[0.01em] text-stone-300">
                    {kpi.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PORTAL MESIN ASET DIGITAL & AKSES MEMBER BRIDGE */}
        <section
          id="portal-mesin-digital"
          className="border-b border-[#e6dbc8] bg-[#fdfaf1] py-12 lg:py-16 dark:border-[#3b2328] dark:bg-[#170e11]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-4 lg:col-span-6">
                <p className="text-sm font-semibold text-maroon-700 dark:text-gold-400">
                  Ekosistem Belajar &amp; Aset Siap Pakai · Mesin Digital
                </p>
                <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#2d0a10] sm:text-3xl dark:text-[#f5ece2]">
                  Portal Member Mesin Aset Digital &amp; Kelas Kreatif
                </h2>
                <p className="text-sm leading-relaxed text-[#6e5357] sm:text-base dark:text-[#cbb7ba]">
                  {member
                    ? `Selamat datang kembali, ${member.name}. Gunakan akun membermu untuk langsung membuka ribuan produk digital, tools bisnis, serta kelas pembelajaran interaktif.`
                    : `Masuk sebagai member untuk mengakses ${totalCatalogCount}+ produk digital dalam 9 kategori dan ${totalCoursesCount} kelas interaktif dari Radena Digital. Tersedia paket daftar gratis untuk mulai belajar.`}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onEnterProducts('all')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#570d14] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#42080e] dark:bg-maroon-800 dark:hover:bg-maroon-700 whitespace-nowrap shrink-0"
                  >
                    <Package className="h-4 w-4 text-gold-300" aria-hidden="true" />
                    <span>Buka Produk Digital ({totalCatalogCount}+)</span>
                  </button>

                  <button
                    type="button"
                    onClick={onEnterCourses}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#d6be90] bg-white px-5 py-2.5 text-sm font-bold text-[#570d14] transition-colors hover:bg-[#fbf3dc] dark:border-[#3b2328] dark:bg-[#231519] dark:text-[#f5ece2] dark:hover:border-gold-400/50 dark:hover:bg-[#2b1a1f] whitespace-nowrap shrink-0"
                  >
                    <Compass className="h-4 w-4 text-[#9a7414] dark:text-gold-400" aria-hidden="true" />
                    <span>Jelajahi Kelas ({totalCoursesCount})</span>
                  </button>

                  {!member ? (
                    <button
                      type="button"
                      onClick={() => onRequireAuth('signup')}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-transparent px-3 py-2 text-sm font-bold text-[#570d14] hover:underline dark:text-gold-300 whitespace-nowrap shrink-0"
                    >
                      <UserPlus className="h-4 w-4" aria-hidden="true" />
                      <span>Daftar Member Gratis</span>
                    </button>
                  ) : (
                    !hasFullAccess && (
                      <a
                        href={UPGRADE_FULL_ACCESS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#e5bc5b] px-4 py-2 text-xs font-extrabold text-[#2d0a10] hover:bg-[#d9ad45] whitespace-nowrap shrink-0"
                      >
                        <Crown className="h-4 w-4" aria-hidden="true" />
                        <span>Upgrade Full Akses</span>
                      </a>
                    )
                  )}
                </div>
              </div>

              {/* Member Access Tier Card + Live Category Grid */}
              <div className="rounded-2xl border border-[#e6dbc8] bg-white p-5 sm:p-6 dark:border-[#3b2328] dark:bg-[#1b1114] lg:col-span-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eae0d0] pb-4 dark:border-[#3b2328]">
                  <div>
                    <p className="text-xs font-bold tracking-wide text-[#9a7414] dark:text-gold-400 uppercase">
                      {member
                        ? hasFullAccess
                          ? 'Status Member · Full Akses Aktif'
                          : 'Status Member · Paket Gratis'
                        : 'Akses Member Portal'}
                    </p>
                    <h3 className="font-display mt-0.5 text-lg font-bold text-[#2d0a10] dark:text-[#f5ece2]">
                      9 Kategori Produk Digital Terkurasi
                    </h3>
                  </div>

                  {!member && (
                    <button
                      type="button"
                      onClick={() => onRequireAuth('login')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-maroon-800 px-3.5 text-xs font-bold text-gold-300 hover:bg-maroon-900 whitespace-nowrap"
                    >
                      <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Login Member</span>
                    </button>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {sectionsSummary.slice(0, 9).map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => onEnterProducts(sec.id)}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#eae0d0] bg-[#fbf8f3] px-3 py-2 text-left transition-colors hover:border-[#6b1420]/40 hover:bg-[#fbf3dc] dark:border-[#3b2328] dark:bg-[#231519] dark:hover:border-gold-400/50 dark:hover:bg-[#2b1a1f]"
                    >
                      <span className="min-w-0 truncate text-xs font-bold text-[#2d0a10] dark:text-[#f5ece2]">
                        {sec.name}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold text-[#9a7414] tabular-nums dark:text-gold-300">
                        {!sec.isFree && !hasFullAccess && (
                          <Lock className="h-3 w-3 opacity-80" aria-hidden="true" />
                        )}
                        {sec.count}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#eae0d0] pt-3.5 text-xs text-[#6e5357] dark:border-[#3b2328] dark:text-[#cbb7ba]">
                  <span>
                    <strong className="text-[#246047] dark:text-emerald-400">Gratis:</strong>{' '}
                    E-Course Editing TikTok + 3 Kategori Produk
                  </span>
                  <a
                    href={UPGRADE_FULL_ACCESS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#6b1420] hover:underline dark:text-gold-300 whitespace-nowrap"
                  >
                    <span>Paket Full Akses</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 01: TENTANG & IDENTITAS PERUSAHAAN */}
        <section
          id="tentang"
          className="border-b border-[#e6dbc8] bg-[#fbf7ec] py-16 lg:py-24 dark:border-[#3b2328] dark:bg-[#120b0d]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="mb-2 text-sm font-semibold text-maroon-700 dark:text-gold-400">
                Tentang Perusahaan &amp; Pendekatan Kerja
              </p>
              <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#2d0a10] sm:text-3xl dark:text-[#f5ece2]">
                01. Mengenal Radena Digital Lebih Dekat
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="space-y-8 lg:col-span-6">
                <div className="space-y-4 text-base leading-relaxed text-[#4d2c31] dark:text-[#dfd1c6]">
                  <p>
                    Radena Digital hadir sejak tahun{' '}
                    <strong className="font-semibold text-[#2d0a10] dark:text-white">
                      2021
                    </strong>{' '}
                    sebagai mitra strategis dan pendamping bisnis digital bagi pelaku Usaha Mikro, Kecil, dan Menengah (UMKM), pemula, pelajar, hingga profesional dalam mewujudkan transformasi digital yang nyata. Kami percaya bahwa kemajuan teknologi bukan hanya milik perusahaan besar—setiap usaha lokal memiliki potensi besar untuk naik kelas dan bersaing hingga ke pasar global.
                  </p>
                  <p>
                    Dengan pendekatan yang membumi, praktis, dan bebas dari istilah teknis yang membingungkan, kami tidak menjual janji kesuksesan instan. Fokus utama kami adalah membantu klien memahami proses, membangun sistem kerja yang efisien, dan menciptakan aset digital jangka panjang yang berkelanjutan.
                  </p>
                </div>

                <div className="rounded-xl border border-[#e6dbc8] bg-white p-6 dark:border-[#3b2328] dark:bg-[#1b1114]">
                  <p className="mb-3 text-sm font-semibold text-[#2d0a10] dark:text-[#f5ece2]">
                    Lihat Pendekatan Kami Sesuai Kebutuhan Anda
                  </p>
                  <div
                    role="tablist"
                    aria-label="Pilih profil pendampingan"
                    className="mb-5 inline-flex flex-wrap gap-1 rounded-lg bg-[#f3ecdd] p-1 dark:bg-[#26181c]"
                  >
                    {APPROACH_TABS.map((tab) => {
                      const active = tab.id === activeApproachId;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveApproachId(tab.id)}
                          className={`min-h-[36px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                            active
                              ? 'bg-maroon-800 text-white shadow-sm'
                              : 'text-[#6e5357] hover:text-[#2d0a10] dark:text-[#cbb7ba] dark:hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div role="tabpanel" className="space-y-4">
                    <h3 className="font-display text-lg font-semibold text-[#2d0a10] dark:text-[#f5ece2]">
                      {activeApproach.headline}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#6e5357] dark:text-[#cbb7ba]">
                      {activeApproach.summary}
                    </p>
                    <ul className="space-y-2 border-t border-[#f0e6d6] pt-3 dark:border-[#3b2328]">
                      {activeApproach.focusPoints.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2.5 text-sm text-[#4d2c31] dark:text-[#dfd1c6]"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-maroon-700 dark:text-gold-400"
                            aria-hidden="true"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="border-t border-[#f0e6d6] pt-3 text-xs text-[#6e5357] dark:border-[#3b2328] dark:text-[#cbb7ba]">
                      Rekomendasi utama:{' '}
                      <span className="font-semibold text-maroon-800 dark:text-gold-300">
                        {activeApproach.recommendedServices.join(' · ')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-xl border border-[#e6dbc8] bg-white dark:border-[#3b2328] dark:bg-[#1b1114]">
                  <div className="flex items-center justify-between gap-4 border-b border-maroon-800 bg-maroon-900 px-6 py-4 text-white dark:border-[#3b2328] dark:bg-[#2a0c12]">
                    <h3 className="font-display text-base font-bold text-white">
                      Identitas Resmi Perusahaan
                    </h3>
                    <span className="font-mono text-xs text-gold-300 tabular-nums">
                      Sejak 2021
                    </span>
                  </div>

                  <dl className="divide-y divide-[#eee5d5] dark:divide-[#3b2328]">
                    {COMPANY_IDENTITY_ROWS.map((row) => (
                      <div
                        key={row.id}
                        className="grid grid-cols-1 items-start gap-2 px-6 py-4 sm:grid-cols-12 sm:gap-4"
                      >
                        <dt className="text-xs font-medium text-[#6e5357] sm:col-span-4 sm:text-sm dark:text-[#cbb7ba]">
                          {row.label}
                        </dt>
                        <dd className="flex items-start justify-between gap-3 sm:col-span-8">
                          <div className="min-w-0 space-y-1">
                            {row.href ? (
                              <a
                                href={row.href}
                                target={row.href.startsWith('http') ? '_blank' : undefined}
                                rel={
                                  row.href.startsWith('http')
                                    ? 'noopener noreferrer'
                                    : undefined
                                }
                                className="break-words text-sm font-semibold text-[#2d0a10] transition-colors hover:text-maroon-700 tabular-nums dark:text-[#f5ece2] dark:hover:text-gold-300"
                              >
                                {row.value}
                              </a>
                            ) : (
                              <p className="break-words text-sm font-semibold text-[#2d0a10] tabular-nums dark:text-[#f5ece2]">
                                {row.value}
                              </p>
                            )}
                            {row.subValue && (
                              <p className="text-xs leading-relaxed text-[#6e5357] tabular-nums dark:text-[#cbb7ba]">
                                {row.subValue}
                              </p>
                            )}
                          </div>

                          {row.copyValue && (
                            <button
                              type="button"
                              onClick={() => handleCopyRow(row.id, row.copyValue!)}
                              aria-label={`Salin ${row.label}`}
                              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#e6dbc8] bg-[#fbf8f3] px-2.5 py-1.5 text-xs font-medium text-[#6e5357] transition-colors hover:bg-[#f8ecee] hover:text-[#6b1420] dark:border-[#3b2328] dark:bg-[#231519] dark:text-[#cbb7ba] dark:hover:border-gold-400/50 dark:hover:text-gold-300 whitespace-nowrap"
                            >
                              {copiedRowId === row.id ? (
                                <>
                                  <Check
                                    className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                                    aria-hidden="true"
                                  />
                                  <span className="text-emerald-700 dark:text-emerald-400">
                                    Tersalin
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Salin</span>
                                </>
                              )}
                            </button>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 02: VISI & MISI */}
        <section
          id="visi-misi"
          className="border-b border-[#e6dbc8] bg-white py-16 lg:py-24 dark:border-[#3b2328] dark:bg-[#170e11]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <p className="mb-2 text-sm font-semibold text-maroon-700 dark:text-gold-400">
                Arah &amp; Tujuan Bersama
              </p>
              <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#2d0a10] sm:text-3xl dark:text-[#f5ece2]">
                02. Visi &amp; Misi Radena Digital
              </h2>
            </div>

            <div className="mb-10 rounded-xl border border-gold-500/35 bg-maroon-900 p-8 text-center text-white sm:p-10 dark:bg-[#2a0c12]">
              <p className="mb-3 text-xs font-semibold tracking-wide text-gold-300">
                Visi Perusahaan
              </p>
              <blockquote className="font-display mx-auto max-w-3xl text-lg font-semibold leading-relaxed tracking-tight [text-wrap:balance] sm:text-xl lg:text-2xl">
                “{VISION_STATEMENT}”
              </blockquote>
            </div>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div
                role="tablist"
                aria-label="Daftar misi perusahaan"
                className="space-y-2 lg:col-span-5"
              >
                {MISSION_ITEMS.map((mission, idx) => {
                  const active = idx === activeMissionIdx;
                  return (
                    <button
                      key={mission.number}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveMissionIdx(idx)}
                      className={`flex min-h-[56px] w-full items-center justify-between gap-4 rounded-xl border px-5 py-4 text-left transition-colors ${
                        active
                          ? 'border-maroon-700 bg-maroon-50 text-maroon-950 dark:border-gold-400/70 dark:bg-[#2d141a] dark:text-[#f5ece2]'
                          : 'border-[#e6dbc8] bg-white text-[#4d2c31] hover:border-[#d6be90] hover:bg-[#fbf8f3] dark:border-[#3b2328] dark:bg-[#1b1114] dark:text-[#cbb7ba] dark:hover:bg-[#231519]'
                      }`}
                    >
                      <div className="flex min-w-0 items-baseline gap-3">
                        <span
                          className={`font-mono text-xs font-medium tabular-nums shrink-0 ${
                            active
                              ? 'text-maroon-700 dark:text-gold-400'
                              : 'text-[#8c7275] dark:text-[#9c8488]'
                          }`}
                        >
                          {mission.number}.
                        </span>
                        <span className="font-display truncate text-sm font-semibold sm:text-base">
                          {mission.title}
                        </span>
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          active
                            ? 'translate-x-0.5 text-maroon-700 dark:text-gold-400'
                            : 'text-[#8c7275]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[#e6dbc8] bg-[#fbf8f3] p-6 sm:p-8 lg:col-span-7 dark:border-[#3b2328] dark:bg-[#1b1114]">
                <div className="mb-3 flex items-center gap-2 text-xs text-[#6e5357] dark:text-[#cbb7ba]">
                  <span className="font-mono font-medium text-gold-700 tabular-nums dark:text-gold-400">
                    Misi {activeMission.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Pilar Eksekusi</span>
                </div>
                <h3 className="font-display mb-4 text-xl font-bold text-[#2d0a10] sm:text-2xl dark:text-[#f5ece2]">
                  {activeMission.title}
                </h3>
                <p className="mb-6 text-base leading-relaxed text-[#4d2c31] dark:text-[#dfd1c6]">
                  {activeMission.description}
                </p>

                <div className="grid grid-cols-1 gap-6 border-t border-[#e6dbc8] pt-6 sm:grid-cols-2 dark:border-[#3b2328]">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-maroon-800 dark:text-gold-300">
                      Praktik Pendampingan di Lapangan
                    </p>
                    <p className="text-sm leading-relaxed text-[#4d2c31] dark:text-[#cbb7ba]">
                      {activeMission.fieldPractice}
                    </p>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold text-gold-700 dark:text-gold-400">
                      Dampak bagi Pelaku Usaha
                    </p>
                    <p className="text-sm leading-relaxed text-[#4d2c31] dark:text-[#cbb7ba]">
                      {activeMission.outcome}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 03: LAYANAN & PRODUK UTAMA */}
        <section
          id="layanan"
          className="border-b border-[#e6dbc8] bg-[#fbf7ec] py-16 lg:py-24 dark:border-[#3b2328] dark:bg-[#120b0d]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 border-b border-[#e6dbc8] pb-8 lg:flex-row lg:items-end dark:border-[#3b2328]">
              <div className="max-w-2xl">
                <p className="mb-2 text-sm font-semibold text-maroon-700 dark:text-gold-400">
                  Solusi End-to-End UMKM &amp; Bisnis
                </p>
                <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#2d0a10] sm:text-3xl dark:text-[#f5ece2]">
                  03. Layanan &amp; Produk Utama
                </h2>
                <p className="mt-3 text-base text-[#6e5357] dark:text-[#cbb7ba]">
                  Mulai dari pembuatan website, aplikasi web Vibe Coding, konten kreatif, hingga digitalisasi UMKM dan pelatihan AI. Pilih layanan untuk melihat cakupan kerja lengkap.
                </p>
              </div>

              <div
                role="group"
                aria-label="Filter kategori layanan"
                className="inline-flex flex-wrap items-center gap-1 self-start rounded-lg bg-[#efe6d4] p-1 lg:self-auto dark:bg-[#1f1316]"
              >
                {SERVICE_FILTER_TABS.map((tab) => {
                  const active = serviceCategoryFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setServiceCategoryFilter(tab.id)}
                      className={`min-h-[36px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                        active
                          ? 'bg-maroon-800 text-white shadow-sm'
                          : 'text-[#4d2c31] hover:text-[#2d0a10] dark:text-[#cbb7ba] dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
              {filteredServices.map((service) => {
                const isFeatured = !!service.featured && serviceCategoryFilter === 'semua';
                const colClass =
                  serviceCategoryFilter === 'semua'
                    ? isFeatured
                      ? 'lg:col-span-3'
                      : 'lg:col-span-2'
                    : 'lg:col-span-3';
                const isVibeCoding = service.id === 'tools-aplikasi';
                const isSelected = selectedServiceIds.includes(service.id);
                const ServiceIcon = SERVICE_ICONS[service.id] ?? Layers;

                return (
                  <article
                    key={service.id}
                    className={`${colClass} flex flex-col justify-between overflow-hidden rounded-xl transition-colors ${
                      isVibeCoding
                        ? 'border-2 border-gold-500 bg-gold-50/60 dark:border-gold-400/75 dark:bg-[#231912]'
                        : 'border border-[#e6dbc8] bg-white hover:border-maroon-200 dark:border-[#3b2328] dark:bg-[#1b1114] dark:hover:border-gold-400/45'
                    }`}
                  >
                    <div>
                      {service.image ? (
                        <div className="aspect-[16/10] max-h-56 w-full overflow-hidden border-b border-[#e6dbc8] bg-stone-100 sm:aspect-[4/3] dark:border-[#3b2328] dark:bg-[#231519]">
                          <SafeProfileImage
                            src={service.image}
                            alt={service.imageAlt ?? service.title}
                            className="h-full w-full object-cover"
                            fallbackTitle={service.title}
                            fallbackSubtitle={service.categoryLabel}
                          />
                        </div>
                      ) : isVibeCoding ? (
                        <div className="flex min-h-[144px] flex-col justify-between gap-4 border-b border-gold-500/40 bg-maroon-900 px-6 py-5 text-white dark:bg-[#2a0c12]">
                          <div className="flex items-center justify-between text-xs text-gold-300">
                            <span className="font-mono tabular-nums">
                              Layanan {service.number} · {service.highlightTag}
                            </span>
                            <ServiceIcon
                              className="h-4 w-4 shrink-0 text-gold-300"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="font-display text-base font-semibold text-stone-100">
                            Kalkulator HPP · Kasir &amp; Tabungan · Generator Form · Sistem Kerja Khusus
                          </p>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-4 px-6 pt-6 pb-2">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-maroon-200/70 bg-maroon-50 text-maroon-800 dark:border-[#3b2328] dark:bg-[#2b151a] dark:text-gold-300">
                            <ServiceIcon className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <span className="font-mono text-xs font-medium text-gold-700 tabular-nums dark:text-gold-400">
                            {service.number}
                          </span>
                        </div>
                      )}

                      <div className="p-6">
                        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[#6e5357] dark:text-[#cbb7ba]">
                          <span className="font-mono font-medium text-gold-700 tabular-nums dark:text-gold-400">
                            {service.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{service.categoryLabel}</span>
                          {service.highlightTag && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-maroon-800 dark:text-gold-300">
                                Metode {service.highlightTag}
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-lg font-bold leading-snug text-[#2d0a10] sm:text-xl dark:text-[#f5ece2]">
                          {service.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#6e5357] dark:text-[#cbb7ba]">
                          {service.shortDesc}
                        </p>

                        {service.id === 'produk-digital' && (
                          <button
                            type="button"
                            onClick={() => onEnterProducts('all')}
                            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#6b1420] hover:underline dark:text-gold-300"
                          >
                            <Package className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Lihat {totalCatalogCount}+ koleksi di Portal Mesin Digital</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div
                      className={`flex flex-wrap items-center justify-between gap-3 border-t px-6 pt-4 pb-6 ${
                        isVibeCoding
                          ? 'border-gold-500/25'
                          : 'border-[#f0e6d6] dark:border-[#3b2328]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setInspectedService(service)}
                        className="inline-flex items-center gap-1.5 py-1.5 text-sm font-semibold text-maroon-800 transition-colors hover:text-maroon-950 dark:text-gold-300 dark:hover:text-gold-200 whitespace-nowrap shrink-0"
                      >
                        <span>{service.ctaLabel}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectServiceForConsult(service.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'border border-gold-500/70 bg-gold-50 text-maroon-900 dark:bg-gold-400/20 dark:text-gold-200'
                            : 'bg-[#f3ecdd] text-[#2d0a10] hover:bg-maroon-800 hover:text-white dark:bg-[#26181c] dark:text-[#f5ece2] dark:hover:bg-maroon-800'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-gold-700 dark:text-gold-300"
                              aria-hidden="true"
                            />
                            <span>Dipilih</span>
                          </>
                        ) : (
                          <span>Pilih Layanan</span>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Penerapan di Lapangan */}
            <div className="mt-14 border-t border-[#e6dbc8] pt-12 dark:border-[#3b2328]">
              <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-1 text-sm font-semibold text-maroon-700 dark:text-gold-400">
                    Penerapan di Lapangan
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#2d0a10] sm:text-2xl dark:text-[#f5ece2]">
                    Bagaimana Solusi Ini Mengubah Operasional UMKM
                  </h3>
                </div>
                <p className="max-w-md text-sm text-[#6e5357] dark:text-[#cbb7ba]">
                  Fokus pada perbaikan nyata yang langsung terasa oleh pemilik usaha dan pelanggan.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {CASE_STUDIES.map((cs) => (
                  <div
                    key={cs.id}
                    className="flex flex-col justify-between space-y-5 rounded-xl border border-[#e6dbc8] bg-white p-6 dark:border-[#3b2328] dark:bg-[#1b1114]"
                  >
                    <div>
                      <p className="mb-3 text-xs font-semibold text-maroon-700 dark:text-gold-400">
                        {cs.clientType}
                      </p>
                      <div className="space-y-3 text-sm">
                        <div>
                          <span className="block font-semibold text-[#2d0a10] dark:text-[#f5ece2]">
                            Kondisi Awal:
                          </span>
                          <p className="mt-0.5 text-[#6e5357] dark:text-[#cbb7ba]">
                            {cs.before}
                          </p>
                        </div>
                        <div>
                          <span className="block font-semibold text-[#2d0a10] dark:text-[#f5ece2]">
                            Pendampingan:
                          </span>
                          <p className="mt-0.5 text-[#6e5357] dark:text-[#cbb7ba]">
                            {cs.intervention}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-[#f0e6d6] pt-4 dark:border-[#3b2328]">
                      <span className="block text-xs font-semibold text-gold-700 dark:text-gold-400">
                        Hasil Nyata:
                      </span>
                      <p className="mt-1 text-sm leading-relaxed text-[#2d0a10] dark:text-[#efe3d7]">
                        {cs.outcome}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Apa Kata Klien? */}
            <div
              id="testimoni"
              className="mt-14 scroll-mt-24 border-t border-[#e6dbc8] pt-12 dark:border-[#3b2328]"
            >
              <div className="mx-auto mb-10 max-w-2xl text-center">
                <p className="mb-2 text-sm font-semibold text-maroon-700 dark:text-gold-400">
                  Testimoni Klien
                </p>
                <h3 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#2d0a10] sm:text-3xl dark:text-[#f5ece2]">
                  Apa Kata Klien?
                </h3>
                <p className="mt-2.5 text-base text-[#6e5357] dark:text-[#cbb7ba]">
                  Feedback langsung dari mereka yang sudah merasakan hasilnya.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {TESTIMONIALS.map((item) => {
                  const avatarClasses =
                    item.avatarVariant === 'gold'
                      ? 'bg-gold-500 text-maroon-950'
                      : item.avatarVariant === 'deep-maroon'
                        ? 'bg-maroon-950 text-gold-300'
                        : 'bg-maroon-800 text-gold-200';
                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-xl border border-[#e6dbc8] bg-white p-6 dark:border-[#3b2328] dark:bg-[#1b1114]"
                    >
                      <div>
                        <div className="mb-4 flex items-center gap-1 text-gold-500 dark:text-gold-400">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className="h-4 w-4 fill-current"
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <p className="text-sm leading-relaxed text-[#4d2c31] dark:text-[#dfd1c6]">
                          {item.quote}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center gap-3 border-t border-[#f0e6d6] pt-4 dark:border-[#3b2328]">
                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-extrabold ${avatarClasses}`}
                        >
                          {item.initials}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-[#2d0a10] dark:text-[#f5ece2]">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#6e5357] dark:text-[#cbb7ba]">
                            {item.business}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 04: LIMA PRINSIP UTAMA */}
        <section
          id="nilai"
          className="border-b border-[#e6dbc8] bg-white py-16 lg:py-24 dark:border-[#3b2328] dark:bg-[#170e11]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="space-y-6 lg:col-span-7">
                <div className="max-w-xl">
                  <p className="mb-2 text-sm font-semibold text-maroon-700 dark:text-gold-400">
                    Nilai-Nilai Perusahaan
                  </p>
                  <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#2d0a10] sm:text-3xl dark:text-[#f5ece2]">
                    04. Lima Prinsip Utama Radena Digital
                  </h2>
                </div>

                <div
                  role="tablist"
                  aria-label="Lima prinsip utama"
                  className="flex flex-wrap gap-2"
                >
                  {PRINCIPLES.map((principle) => {
                    const active = principle.id === activePrincipleId;
                    return (
                      <button
                        key={principle.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActivePrincipleId(principle.id)}
                        className={`min-h-[40px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-maroon-900 bg-maroon-900 text-gold-300 dark:border-gold-400 dark:bg-maroon-800 dark:text-gold-300'
                            : 'border-[#e6dbc8] bg-white text-[#4d2c31] hover:border-maroon-700 hover:text-maroon-900 dark:border-[#3b2328] dark:bg-[#1b1114] dark:text-[#cbb7ba] dark:hover:border-gold-400/50 dark:hover:text-white'
                        }`}
                      >
                        {principle.number}. {principle.title}
                      </button>
                    );
                  })}
                </div>

                <div
                  role="tabpanel"
                  className="rounded-xl border border-[#e6dbc8] bg-[#fbf8f3] p-6 sm:p-8 dark:border-[#3b2328] dark:bg-[#1b1114]"
                >
                  <div className="mb-2 font-mono text-xs font-medium text-gold-700 tabular-nums dark:text-gold-400">
                    Prinsip {activePrinciple.number} dari 05
                  </div>
                  <h3 className="font-display mb-3 text-xl font-bold text-[#2d0a10] dark:text-[#f5ece2]">
                    {activePrinciple.title}
                  </h3>
                  <p className="mb-4 text-base font-medium leading-relaxed text-[#2d0a10] dark:text-[#efe3d7]">
                    {activePrinciple.summary}
                  </p>
                  <p className="border-t border-[#e6dbc8] pt-4 text-sm leading-relaxed text-[#6e5357] dark:border-[#3b2328] dark:text-[#cbb7ba]">
                    {activePrinciple.practiceNote}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="space-y-6 rounded-xl border border-maroon-200 bg-maroon-50/70 p-6 sm:p-8 dark:border-[#3b2328] dark:bg-[#231217]">
                  <div>
                    <p className="mb-2 text-sm font-semibold text-maroon-700 dark:text-gold-400">
                      Komitmen untuk UMKM Lokal
                    </p>
                    <h3 className="font-display text-2xl font-bold leading-snug text-[#2d0a10] dark:text-[#f5ece2]">
                      Tumbuh Bersama Layaknya Rekan Seperjalanan.
                    </h3>
                  </div>

                  <p className="text-base leading-relaxed text-[#4d2c31] dark:text-[#dfd1c6]">
                    Radena Digital berkomitmen untuk tumbuh bersama para pelaku usaha lokal. Dengan memadukan layanan berkualitas, harga yang bersahabat, serta pendampingan yang hangat layaknya rekan seperjalanan, kami siap menjadi bagian dari cerita sukses transformasi digital bisnis Anda.
                  </p>

                  <div className="space-y-3 border-t border-maroon-200/80 pt-5 text-sm text-[#4d2c31] dark:border-[#3b2328] dark:text-[#cbb7ba]">
                    <div className="flex justify-between gap-4 border-b border-maroon-200/60 py-1.5 dark:border-[#3b2328]">
                      <span className="text-[#6e5357] dark:text-[#cbb7ba]">
                        Gaya Pendampingan
                      </span>
                      <span className="text-right font-semibold text-[#2d0a10] dark:text-[#f5ece2]">
                        Membumi &amp; Bertahap
                      </span>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-maroon-200/60 py-1.5 dark:border-[#3b2328]">
                      <span className="text-[#6e5357] dark:text-[#cbb7ba]">
                        Orientasi Proyek
                      </span>
                      <span className="text-right font-semibold text-[#2d0a10] dark:text-[#f5ece2]">
                        Aset Digital Jangka Panjang
                      </span>
                    </div>
                    <div className="flex justify-between gap-4 py-1.5">
                      <span className="text-[#6e5357] dark:text-[#cbb7ba]">
                        Konsultasi Awal
                      </span>
                      <span className="text-right font-semibold text-maroon-800 dark:text-gold-300">
                        Gratis &amp; Tanpa Kewajiban
                      </span>
                    </div>
                  </div>

                  <a
                    href="#konsultasi"
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-maroon-800 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-maroon-900"
                  >
                    Mulai Diskusi Kebutuhan Usaha Anda
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 05: KONSULTASI GRATIS & KONTAK RESMI */}
        <section
          id="konsultasi"
          className="border-b border-[#e6dbc8] bg-[#fbf7ec] py-16 lg:py-24 dark:border-[#3b2328] dark:bg-[#120b0d]"
        >
          <div id="kontak" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <p className="mb-2 text-sm font-semibold text-maroon-700 dark:text-gold-400">
                Siap Membawa Usaha Anda Naik Kelas?
              </p>
              <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#2d0a10] sm:text-3xl dark:text-[#f5ece2]">
                05. Konsultasi Gratis &amp; Kontak Resmi
              </h2>
              <p className="mt-3 text-base text-[#6e5357] dark:text-[#cbb7ba]">
                Susun ringkasan kebutuhan website, pemasaran, maupun pelatihan digital usaha Anda. Ringkasan dapat langsung dikirim ke WhatsApp atau Email resmi kami.
              </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="rounded-xl border border-[#e6dbc8] bg-white p-6 sm:p-8 lg:col-span-7 dark:border-[#3b2328] dark:bg-[#1b1114]">
                <h3 className="font-display mb-6 text-xl font-bold text-[#2d0a10] dark:text-[#f5ece2]">
                  Pembuat Ringkasan Konsultasi
                </h3>

                <form onSubmit={handleConsultSubmit} noValidate className="space-y-6">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="consult-name"
                        className="mb-1.5 block text-sm font-medium text-[#2d0a10] dark:text-[#f5ece2]"
                      >
                        Nama Lengkap <span className="text-red-700 dark:text-rose-400">*</span>
                      </label>
                      <input
                        id="consult-name"
                        type="text"
                        value={consultName}
                        onChange={(e) => {
                          setConsultName(e.target.value);
                          if (consultErrors.name) {
                            setConsultErrors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        placeholder="Contoh: Budi Santoso"
                        className={`min-h-[44px] w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#2d0a10] placeholder:text-stone-400 focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/20 focus:outline-none dark:bg-[#231519] dark:text-[#f5ece2] dark:placeholder:text-[#9c8488] dark:focus:border-gold-400 ${
                          consultErrors.name
                            ? 'border-red-600 dark:border-rose-500'
                            : 'border-[#dfd2bd] dark:border-[#3b2328]'
                        }`}
                      />
                      {consultErrors.name && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-rose-400">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{consultErrors.name}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="consult-business"
                        className="mb-1.5 block text-sm font-medium text-[#2d0a10] dark:text-[#f5ece2]"
                      >
                        Nama Usaha / Komunitas
                      </label>
                      <input
                        id="consult-business"
                        type="text"
                        value={consultBusiness}
                        onChange={(e) => setConsultBusiness(e.target.value)}
                        placeholder="Contoh: Kopi Caringin Nusantara"
                        className="min-h-[44px] w-full rounded-lg border border-[#dfd2bd] bg-white px-3.5 py-2.5 text-sm text-[#2d0a10] placeholder:text-stone-400 focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/20 focus:outline-none dark:border-[#3b2328] dark:bg-[#231519] dark:text-[#f5ece2] dark:placeholder:text-[#9c8488] dark:focus:border-gold-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="consult-contact"
                        className="mb-1.5 block text-sm font-medium text-[#2d0a10] dark:text-[#f5ece2]"
                      >
                        Nomor WhatsApp atau Email{' '}
                        <span className="text-red-700 dark:text-rose-400">*</span>
                      </label>
                      <input
                        id="consult-contact"
                        type="text"
                        value={consultContact}
                        onChange={(e) => {
                          setConsultContact(e.target.value);
                          if (consultErrors.contact) {
                            setConsultErrors((prev) => ({
                              ...prev,
                              contact: undefined,
                            }));
                          }
                        }}
                        placeholder="08xx-xxxx-xxxx atau email@usaha.com"
                        className={`min-h-[44px] w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#2d0a10] placeholder:text-stone-400 focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/20 focus:outline-none dark:bg-[#231519] dark:text-[#f5ece2] dark:placeholder:text-[#9c8488] dark:focus:border-gold-400 ${
                          consultErrors.contact
                            ? 'border-red-600 dark:border-rose-500'
                            : 'border-[#dfd2bd] dark:border-[#3b2328]'
                        }`}
                      />
                      {consultErrors.contact && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-rose-400">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{consultErrors.contact}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="consult-stage"
                        className="mb-1.5 block text-sm font-medium text-[#2d0a10] dark:text-[#f5ece2]"
                      >
                        Profil / Tahap Saat Ini
                      </label>
                      <select
                        id="consult-stage"
                        value={consultStage}
                        onChange={(e) => setConsultStage(e.target.value)}
                        className="min-h-[44px] w-full rounded-lg border border-[#dfd2bd] bg-white px-3.5 py-2.5 text-sm text-[#2d0a10] focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/20 focus:outline-none dark:border-[#3b2328] dark:bg-[#231519] dark:text-[#f5ece2] dark:focus:border-gold-400"
                      >
                        {CONSULT_STAGES.map((stage) => (
                          <option key={stage} value={stage}>
                            {stage}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 block text-sm font-medium text-[#2d0a10] dark:text-[#f5ece2]">
                      Layanan atau Produk yang Diminati
                    </p>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {SERVICES.map((service) => {
                        const checked = selectedServiceIds.includes(service.id);
                        return (
                          <label
                            key={service.id}
                            className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors ${
                              checked
                                ? 'border-maroon-700 bg-maroon-50/80 text-[#2d0a10] dark:border-gold-400/75 dark:bg-[#2d141a] dark:text-[#f5ece2]'
                                : 'border-[#e6dbc8] bg-white text-[#4d2c31] hover:border-[#d6be90] dark:border-[#3b2328] dark:bg-[#231519] dark:text-[#cbb7ba] dark:hover:border-gold-400/40'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleToggleServiceId(service.id)}
                              className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-maroon-800 focus:ring-maroon-700"
                            />
                            <span className="text-xs font-medium leading-snug sm:text-sm">
                              {service.title}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="consult-notes"
                      className="mb-1.5 block text-sm font-medium text-[#2d0a10] dark:text-[#f5ece2]"
                    >
                      Ceritakan Singkat Kebutuhan atau Kendala Anda
                    </label>
                    <textarea
                      id="consult-notes"
                      rows={3}
                      value={consultNotes}
                      onChange={(e) => setConsultNotes(e.target.value)}
                      placeholder="Contoh: Kami ingin membuat website katalog produk makanan ringan dan belajar cara promosi di Instagram secara bertahap."
                      className="w-full rounded-lg border border-[#dfd2bd] bg-white px-3.5 py-2.5 text-sm text-[#2d0a10] placeholder:text-stone-400 focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/20 focus:outline-none dark:border-[#3b2328] dark:bg-[#231519] dark:text-[#f5ece2] dark:placeholder:text-[#9c8488] dark:focus:border-gold-400"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={consultBusy}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-maroon-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-maroon-900 disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      {consultBusy
                        ? 'Menyimpan & Menyiapkan...'
                        : 'Siapkan Pesan Konsultasi'}
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyConsultSummary}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#f3ecdd] px-4 py-3 text-sm font-medium text-[#2d0a10] transition-colors hover:bg-[#e6dbc8] dark:bg-[#26181c] dark:text-[#f5ece2] dark:hover:bg-[#322025] whitespace-nowrap shrink-0"
                    >
                      {consultCopied ? (
                        <>
                          <CheckCircle2
                            className="h-4 w-4 text-emerald-700 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                          <span className="text-emerald-700 dark:text-emerald-400">
                            Ringkasan Tersalin
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>Salin Ringkasan</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {consultReady && (
                  <div
                    role="status"
                    className="mt-6 space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-800/70 dark:bg-emerald-950/40"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <div>
                        <h4 className="font-display text-base font-bold text-[#2d0a10] dark:text-[#f5ece2]">
                          {consultSaveState === 'saved'
                            ? 'Konsultasi Tercatat & Ringkasan Siap Dikirim'
                            : 'Ringkasan Konsultasi Siap Dikirim'}
                        </h4>
                        <p className="mt-1 text-sm text-[#4d2c31] dark:text-[#cbb7ba]">
                          {consultSaveState === 'saved'
                            ? 'Permintaan konsultasi Anda sudah tercatat untuk tim Radena Digital. Klik salah satu kanal di bawah ini agar langsung terhubung lebih cepat:'
                            : 'Klik salah satu kanal di bawah ini untuk langsung terhubung dengan tim Radena Digital beserta rincian kebutuhan Anda:'}
                        </p>
                      </div>
                    </div>

                    <pre className="whitespace-pre-wrap rounded-lg border border-emerald-200/80 bg-white p-3.5 font-sans text-xs leading-relaxed text-[#4d2c31] dark:border-emerald-900/80 dark:bg-[#1b1114] dark:text-[#dfd1c6]">
                      {consultSummaryText}
                    </pre>

                    <div className="flex flex-wrap gap-3">
                      <a
                        href={consultWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Kirim via WhatsApp ({COMPANY_PROFILE.whatsappPrimary})</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>

                      <a
                        href={consultMailUrl}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#dfd2bd] bg-white px-5 py-2.5 text-sm font-semibold text-[#2d0a10] transition-colors hover:bg-[#fbf8f3] dark:border-[#3b2328] dark:bg-[#231519] dark:text-[#f5ece2] dark:hover:bg-[#2c1b20]"
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        <span>Kirim via Email</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-6 lg:col-span-5">
                <div className="space-y-6 rounded-xl border border-[#e6dbc8] bg-white p-6 sm:p-8 dark:border-[#3b2328] dark:bg-[#1b1114]">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#2d0a10] dark:text-[#f5ece2]">
                      Kanal Kontak Resmi
                    </h3>
                    <p className="mt-1 text-sm text-[#6e5357] dark:text-[#cbb7ba]">
                      Terhubung langsung tanpa perantara dengan tim pendampingan kami.
                    </p>
                  </div>

                  <div className="space-y-5 divide-y divide-[#f0e6d6] dark:divide-[#3b2328]">
                    <div className="pt-1">
                      <div className="mb-1 flex items-center gap-2 text-xs font-medium text-[#6e5357] dark:text-[#cbb7ba]">
                        <Phone
                          className="h-3.5 w-3.5 text-maroon-700 dark:text-gold-400"
                          aria-hidden="true"
                        />
                        <span>WhatsApp / Telepon Utama</span>
                      </div>
                      <a
                        href={`https://wa.me/${COMPANY_PROFILE.whatsappPrimaryInternational}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-display text-lg font-bold text-[#2d0a10] transition-colors hover:text-maroon-700 tabular-nums dark:text-[#f5ece2] dark:hover:text-gold-300"
                      >
                        {COMPANY_PROFILE.whatsappPrimary}
                      </a>
                    </div>

                    <div className="pt-4">
                      <div className="mb-1 flex items-center gap-2 text-xs font-medium text-[#6e5357] dark:text-[#cbb7ba]">
                        <Mail
                          className="h-3.5 w-3.5 text-maroon-700 dark:text-gold-400"
                          aria-hidden="true"
                        />
                        <span>Email Resmi</span>
                      </div>
                      <a
                        href={`mailto:${COMPANY_PROFILE.email}`}
                        className="text-base font-semibold text-[#2d0a10] transition-colors hover:text-maroon-700 dark:text-[#f5ece2] dark:hover:text-gold-300"
                      >
                        {COMPANY_PROFILE.email}
                      </a>
                    </div>

                    <div className="pt-4">
                      <div className="mb-1 flex items-center gap-2 text-xs font-medium text-[#6e5357] dark:text-[#cbb7ba]">
                        <MapPin
                          className="h-3.5 w-3.5 text-maroon-700 dark:text-gold-400"
                          aria-hidden="true"
                        />
                        <span>Alamat Operasional</span>
                      </div>
                      <p className="text-sm font-semibold leading-relaxed text-[#2d0a10] dark:text-[#f5ece2]">
                        {COMPANY_PROFILE.addressPrimary}
                      </p>
                    </div>

                    <div className="pt-4">
                      <p className="mb-2 text-xs font-medium text-[#6e5357] dark:text-[#cbb7ba]">
                        Website &amp; Media Sosial Resmi
                      </p>
                      <div className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
                        <a
                          href={`https://${COMPANY_PROFILE.websitePrimary}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-between rounded-lg border border-[#e6dbc8] px-3.5 py-2.5 font-medium text-[#2d0a10] transition-colors hover:border-maroon-700 dark:border-[#3b2328] dark:text-[#f5ece2] dark:hover:border-gold-400"
                        >
                          <span>{COMPANY_PROFILE.websitePrimary}</span>
                          <ExternalLink className="h-3.5 w-3.5 text-[#8c7275]" aria-hidden="true" />
                        </a>
                        <a
                          href={`https://${COMPANY_PROFILE.websiteSecondary}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-between rounded-lg border border-[#e6dbc8] px-3.5 py-2.5 font-medium text-[#2d0a10] transition-colors hover:border-maroon-700 dark:border-[#3b2328] dark:text-[#f5ece2] dark:hover:border-gold-400"
                        >
                          <span>{COMPANY_PROFILE.websiteSecondary}</span>
                          <ExternalLink className="h-3.5 w-3.5 text-[#8c7275]" aria-hidden="true" />
                        </a>
                        <a
                          href={COMPANY_PROFILE.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-between rounded-lg border border-[#e6dbc8] px-3.5 py-2.5 font-medium text-[#2d0a10] transition-colors hover:border-maroon-700 dark:border-[#3b2328] dark:text-[#f5ece2] dark:hover:border-gold-400"
                        >
                          <span>IG: {COMPANY_PROFILE.instagramHandle}</span>
                          <ExternalLink className="h-3.5 w-3.5 text-[#8c7275]" aria-hidden="true" />
                        </a>
                        <a
                          href={COMPANY_PROFILE.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-between rounded-lg border border-[#e6dbc8] px-3.5 py-2.5 font-medium text-[#2d0a10] transition-colors hover:border-maroon-700 dark:border-[#3b2328] dark:text-[#f5ece2] dark:hover:border-gold-400"
                        >
                          <span>YT: {COMPANY_PROFILE.youtubeHandle}</span>
                          <ExternalLink className="h-3.5 w-3.5 text-[#8c7275]" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-maroon-800 bg-maroon-900 py-12 text-stone-100 dark:border-[#3b2328] dark:bg-[#19090d]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 border-b border-maroon-800 pb-10 md:grid-cols-12 lg:gap-12 dark:border-[#3b2328]">
            <div className="space-y-3 md:col-span-5">
              <a href="#beranda" aria-label={COMPANY_PROFILE.name} className="inline-block">
                <img
                  src={logoFooterImg}
                  alt="Radena Digital — Your Alternative Digital Solutions"
                  className="h-10 w-auto object-contain sm:h-11"
                />
              </a>
              <p className="text-sm font-medium text-gold-300">
                Belajar Digital, Pelan Tapi Pasti.
              </p>
              <p className="max-w-md text-sm leading-relaxed text-stone-200">
                Agensi digital dan mitra pendampingan UMKM yang menghadirkan pengembangan website, edukasi bisnis praktis, serta produk digital siap pakai sejak 2021.
              </p>
            </div>

            <div className="space-y-3 md:col-span-3">
              <p className="text-xs font-semibold tracking-wide text-gold-300">
                Navigasi &amp; Portal
              </p>
              <ul className="space-y-2 text-sm text-stone-200">
                <li>
                  <a href="#tentang" className="transition-colors hover:text-gold-300">
                    Tentang &amp; Identitas
                  </a>
                </li>
                <li>
                  <a href="#visi-misi" className="transition-colors hover:text-gold-300">
                    Visi &amp; Misi
                  </a>
                </li>
                <li>
                  <a href="#layanan" className="transition-colors hover:text-gold-300">
                    Layanan &amp; Produk Digital
                  </a>
                </li>
                <li>
                  <a href="#nilai" className="transition-colors hover:text-gold-300">
                    Nilai Perusahaan
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterProducts('all')}
                    className="font-medium text-gold-300 transition-colors hover:text-gold-200"
                  >
                    Portal Mesin Digital
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onEnterCourses}
                    className="transition-colors hover:text-gold-300"
                  >
                    Jelajahi Kelas Interaktif
                  </button>
                </li>
                <li>
                  <a
                    href="https://rumahkontenkreator.blogspot.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-gold-300"
                  >
                    Rumah Konten Kreator
                  </a>
                </li>
                <li>
                  <a
                    href="https://ruangmeridian.blogspot.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-gold-300"
                  >
                    Ruang Meridian
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3 md:col-span-4">
              <p className="text-xs font-semibold tracking-wide text-gold-300">
                Kantor &amp; Kanal Resmi
              </p>
              <p className="text-sm leading-relaxed text-stone-200">
                {COMPANY_PROFILE.addressPrimary}
              </p>
              <div className="space-y-1 text-sm text-stone-200 tabular-nums">
                <p>
                  WA:{' '}
                  <a
                    href={`https://wa.me/${COMPANY_PROFILE.whatsappPrimaryInternational}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-gold-300"
                  >
                    {COMPANY_PROFILE.whatsappPrimary}
                  </a>
                </p>
                <p>
                  Email:{' '}
                  <a
                    href={`mailto:${COMPANY_PROFILE.email}`}
                    className="transition-colors hover:text-gold-300"
                  >
                    {COMPANY_PROFILE.email}
                  </a>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-stone-300">
                <button
                  type="button"
                  onClick={onOpenHelp}
                  className="hover:text-gold-300 hover:underline"
                >
                  Pusat Bantuan
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenDisclaimer}
                  className="hover:text-gold-300 hover:underline"
                >
                  Disclaimer
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenTraktir}
                  className="inline-flex items-center gap-1 text-gold-300 hover:underline"
                >
                  <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Traktir Kopi</span>
                </button>
                {onOpenInstall && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={onOpenInstall}
                      className="inline-flex items-center gap-1 text-gold-300 hover:underline"
                    >
                      <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pasang di HP</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 pt-6 text-xs text-stone-300 sm:flex-row sm:items-center">
            <p>
              © {COMPANY_PROFILE.foundedYear}–2026 {COMPANY_PROFILE.name}. Seluruh hak cipta dilindungi.
            </p>
            <div className="flex items-center gap-2">
              <a
                href={`https://${COMPANY_PROFILE.websitePrimary}`}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-gold-300"
              >
                {COMPANY_PROFILE.websitePrimary}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={`https://${COMPANY_PROFILE.websiteSecondary}`}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-gold-300"
              >
                {COMPANY_PROFILE.websiteSecondary}
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Service Detail Modal */}
      <dialog
        ref={serviceDialogRef}
        aria-labelledby="service-detail-title"
        onCancel={(e) => {
          e.preventDefault();
          setInspectedService(null);
        }}
        onClick={(e) => {
          if (e.target === serviceDialogRef.current) {
            setInspectedService(null);
          }
        }}
        className="m-auto max-h-[90dvh] w-[min(600px,calc(100%-32px))] overflow-y-auto rounded-2xl border border-[#e6dbc8] bg-white p-0 text-[#2d0a10] shadow-2xl backdrop:bg-[#1f060a]/65 backdrop:backdrop-blur-xs dark:border-[#3b2328] dark:bg-[#1b1114] dark:text-[#f5ece2]"
      >
        {inspectedService && (
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-[#eae0d0] pb-4 dark:border-[#3b2328]">
              <div>
                <p className="font-mono text-xs font-medium text-gold-700 tabular-nums dark:text-gold-400">
                  Layanan {inspectedService.number} · {inspectedService.categoryLabel}
                </p>
                <h3
                  id="service-detail-title"
                  className="font-display mt-1 text-xl font-bold text-[#2d0a10] sm:text-2xl dark:text-[#f5ece2]"
                >
                  {inspectedService.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedService(null)}
                aria-label="Tutup detail layanan"
                className="inline-grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[#6e5357] hover:bg-[#f8ecee] hover:text-[#6b1420] dark:text-[#cbb7ba] dark:hover:bg-[#2b151a] dark:hover:text-gold-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {inspectedService.image && (
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#e6dbc8] bg-stone-100 dark:border-[#3b2328] dark:bg-[#231519]">
                  <SafeProfileImage
                    src={inspectedService.image}
                    alt={inspectedService.imageAlt ?? inspectedService.title}
                    className="h-full w-full object-cover"
                    fallbackTitle={inspectedService.title}
                    fallbackSubtitle={inspectedService.categoryLabel}
                  />
                </div>
              )}

              <p className="text-sm leading-relaxed text-[#4d2c31] sm:text-base dark:text-[#dfd1c6]">
                {inspectedService.fullDesc}
              </p>

              <div>
                <p className="mb-2.5 text-xs font-bold tracking-wide text-maroon-800 uppercase dark:text-gold-300">
                  Cakupan Kerja &amp; Hasil Utama
                </p>
                <ul className="space-y-2">
                  {inspectedService.deliverables.map((d) => (
                    <li
                      key={d}
                      className="flex items-start gap-2.5 text-sm text-[#4d2c31] dark:text-[#dfd1c6]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-maroon-700 dark:text-gold-400"
                        aria-hidden="true"
                      />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#eae0d0] bg-[#fbf8f3] p-4 sm:grid-cols-2 dark:border-[#3b2328] dark:bg-[#231519]">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#6e5357] dark:text-[#cbb7ba]">
                    <Users className="h-3.5 w-3.5 text-maroon-700 dark:text-gold-400" />
                    Cocok Untuk
                  </p>
                  <p className="mt-1 text-xs leading-relaxed font-medium text-[#2d0a10] dark:text-[#f5ece2]">
                    {inspectedService.suitableFor}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#6e5357] dark:text-[#cbb7ba]">
                    <Clock className="h-3.5 w-3.5 text-maroon-700 dark:text-gold-400" />
                    Estimasi Pengerjaan
                  </p>
                  <p className="mt-1 text-xs leading-relaxed font-medium text-[#2d0a10] dark:text-[#f5ece2]">
                    {inspectedService.timeline}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#eae0d0] pt-5 dark:border-[#3b2328]">
              {inspectedService.id === 'produk-digital' && (
                <button
                  type="button"
                  onClick={() => {
                    setInspectedService(null);
                    onEnterProducts('all');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#d6be90] bg-[#fbf3dc] px-4 py-2 text-xs font-bold text-[#570d14] hover:bg-[#f6ebc8] dark:border-gold-400/50 dark:bg-[#261b12] dark:text-gold-300"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Buka Katalog Portal</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSelectServiceForConsult(inspectedService.id)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-maroon-800 px-5 py-2 text-xs font-bold text-white hover:bg-maroon-900"
              >
                <Send className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                <span>Pilih &amp; Konsultasi Layanan Ini</span>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
