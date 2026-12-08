import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { buildContactAdminWhatsappUrl } from '../utils/format';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { GoogleLogo } from '../components/common/GoogleLogo';
import { SeoHead } from '../components/common/SeoHead';

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="Tentang Kami — CariKerjaan.web.id"
        description="Mengenal CariKerjaan.web.id, platform portal lowongan kerja Indonesia yang dibangun oleh Denis di Indramayu, Jawa Barat untuk menghubungkan pencari kerja dan perusahaan terpercaya."
        canonicalPath="/tentang-kami"
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Tentang Kami' }]} />
          <h1 className="text-3xl sm:text-4xl font-bold text-[#082B65] dark:text-white">
            Tentang CariKerjaan.web.id
          </h1>
          <p className="text-base text-[#687386] dark:text-slate-300 mt-2 max-w-2xl leading-relaxed">
            {SITE_CONFIG.slogan} Platform rekrutmen digital yang transparan, tertib moderasi, dan mudah diakses di seluruh Indonesia.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[#082B65] dark:text-white">
              Visi & Latar Belakang Platform
            </h2>
            <p className="text-sm text-[#182338] dark:text-slate-200 leading-relaxed">
              CariKerjaan.web.id didirikan dan dikembangkan oleh{' '}
              <Link to="/founder" className="font-bold text-[#082B65] dark:text-blue-400 hover:underline">
                Logis Denis Prabowo
              </Link>{' '}
              yang berbasis di <strong>{SITE_CONFIG.location}</strong>. Platform ini hadir untuk menjawab kebutuhan masyarakat Indonesia akan portal informasi lowongan kerja yang bersih dari iklan penipuan, jelas identitas perusahaannya, serta mudah menghubungkan pelamar langsung kepada pihak rekrutmen resmi.
            </p>
            <p className="text-sm text-[#687386] dark:text-slate-400 leading-relaxed">
              Setiap perusahaan yang bergabung memperoleh ID perusahaan unik berformat <span className="font-mono font-semibold text-[#082B65] dark:text-blue-400">CKWI-XXXXXXXX</span> yang memudahkan pelacakan akuntabilitas, verifikasi profil instansi, dan perlindungan pelamar dari praktik rekrutmen ilegal.
            </p>
          </div>

          <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-6 space-y-4">
            <h3 className="text-base font-bold text-[#082B65] dark:text-white">
              Standar Keamanan & Moderasi
            </h3>
            <ul className="space-y-3 text-sm text-[#182338] dark:text-slate-200">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" />
                <span>Setiap lowongan melewati peninjauan administrator sebelum tayang ke publik.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" />
                <span>Data pribadi pelamar dan berkas CV tersimpan terpisah dan tidak dibuka untuk publik.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <UserCheck className="w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" />
                <span>Pemisahan peran akun antara Pencari Kerja dan Penerbit Lowongan secara permanen.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E5EAF1] dark:border-slate-800 pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#082B65] dark:text-white">
              Mulai Langkah Karir atau Rekrutmen Anda
            </h3>
            <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
              Jelajahi lowongan aktif atau daftarkan profil perusahaan Anda secara resmi.
            </p>
          </div>
          <div className="flex items-center flex-wrap gap-3">
            <Link
              to="/lowongan"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors"
            >
              <Search className="w-4 h-4" />
              Cari Lowongan
            </Link>
            <Link
              to="/daftar"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                <GoogleLogo className="w-3.5 h-3.5" />
              </span>
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function ContactPage() {
  return (
    <>
      <SeoHead
        title="Hubungi Kami — CariKerjaan.web.id"
        description="Kontak resmi administrator CariKerjaan.web.id di Indramayu, Jawa Barat melalui email carikerjaan.web.id@gmail.com atau WhatsApp resmi."
        canonicalPath="/kontak"
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Kontak' }]} />
          <h1 className="text-3xl font-bold text-[#082B65] dark:text-white">Hubungi Kami</h1>
          <p className="text-sm text-[#687386] dark:text-slate-300 mt-2 max-w-2xl">
            Tim layanan CariKerjaan.web.id siap membantu pertanyaan mengenai akun, verifikasi perusahaan, moderasi lowongan, maupun pelaporan pelanggaran.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-[#182338] dark:text-white">WhatsApp Resmi Admin</h2>
            <p className="text-sm text-[#687386] dark:text-slate-400 tabular-nums">{SITE_CONFIG.whatsappLocal}</p>
            <a
              href={buildContactAdminWhatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF8A00] hover:underline"
            >
              <span>Kirim Pesan WhatsApp</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-[#182338] dark:text-white">Email Resmi</h2>
            <p className="text-sm text-[#687386] dark:text-slate-400 break-all">{SITE_CONFIG.email}</p>
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:underline"
            >
              <span>Kirim Email</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-[#182338] dark:text-white">Lokasi Operasional</h2>
            <p className="text-sm text-[#687386] dark:text-slate-400">{SITE_CONFIG.location}</p>
            <p className="text-xs text-[#687386] dark:text-slate-400">Pengelola: {SITE_CONFIG.creator}</p>
          </div>
        </div>
      </section>
    </>
  );
}

export function PrivacyPolicyPage() {
  return (
    <>
      <SeoHead
        title="Kebijakan Privasi — CariKerjaan.web.id"
        description="Kebijakan privasi pengelolaan data pencari kerja, perusahaan penerbit lowongan, dan keamanan berkas CV di CariKerjaan.web.id."
        canonicalPath="/privacy-policy"
      />
      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Kebijakan Privasi' }]} />
          <h1 className="text-3xl font-bold text-[#082B65] dark:text-white">Kebijakan Privasi</h1>
          <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
            Berlaku untuk seluruh pengguna CariKerjaan.web.id
          </p>
        </div>
      </section>
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial">
        <h2>1. Informasi yang Kami Kumpulkan</h2>
        <p>
          CariKerjaan.web.id mengumpulkan data yang Anda berikan secara sadar saat masuk menggunakan Google Sign-In serta saat melengkapi profil Pencari Kerja atau Penerbit Lowongan, meliputi nama lengkap, alamat email, nomor WhatsApp, riwayat pendidikan, keahlian, dokumen CV, maupun identitas perusahaan.
        </p>
        <h2>2. Perlindungan Data Pribadi & Berkas CV</h2>
        <p>
          Data sensitif Pencari Kerja seperti tanggal lahir, alamat domisili lengkap, nomor WhatsApp pribadi, dan dokumen CV disimpan dengan kontrol akses ketat dan tidak dipublikasikan ke halaman publik. Berkas CV disimpan sebagai aset terautentikasi dan hanya dapat diakses oleh pemilik akun atau administrator resmi untuk keperluan layanan.
        </p>
        <h2>3. Informasi Publik Perusahaan & Lowongan</h2>
        <p>
          Profil perusahaan (nama perusahaan, logo, ID CKWI, lokasi, kontak rekrutmen, serta deskripsi) dan lowongan pekerjaan yang telah lolos moderasi akan ditampilkan kepada publik agar pelamar dapat memverifikasi keabsahan rekrutmen dan mengirim lamaran langsung.
        </p>
        <h2>4. Penghapusan Akun</h2>
        <p>
          Pengguna dapat menghapus akun dan data profilnya kapan saja melalui menu Pengaturan Akun di dashboard masing-masing, atau menghubungi administrator melalui {SITE_CONFIG.email}.
        </p>
      </article>
    </>
  );
}

export function TermsPage() {
  return (
    <>
      <SeoHead
        title="Syarat & Ketentuan — CariKerjaan.web.id"
        description="Syarat dan ketentuan penggunaan platform pencarian kerja dan penerbitan lowongan CariKerjaan.web.id."
        canonicalPath="/terms-and-conditions"
      />
      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Syarat & Ketentuan' }]} />
          <h1 className="text-3xl font-bold text-[#082B65] dark:text-white">Syarat & Ketentuan</h1>
          <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
            Aturan penggunaan layanan CariKerjaan.web.id
          </p>
        </div>
      </section>
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial">
        <h2>1. Ketentuan Akun & Peran</h2>
        <p>
          Setiap pengguna wajib memilih satu jenis peran sebelum menyelesaikan pendaftaran: Pencari Kerja atau Penerbit Lowongan. Satu akun Google hanya berlaku untuk satu peran secara permanen dan tidak dapat ditukar secara mandiri.
        </p>
        <h2>2. Kewajiban Penerbit Lowongan</h2>
        <ul>
          <li>Menyampaikan informasi perusahaan, lokasi kerja, dan deskripsi posisi secara jujur dan akurat.</li>
          <li>Dilarang keras memungut biaya administrasi, uang jaminan, atau pembayaran dalam bentuk apa pun kepada pelamar.</li>
          <li>Mematuhi proses moderasi administrator sebelum lowongan tayang ke publik.</li>
        </ul>
        <h2>3. Sanksi Pelanggaran</h2>
        <p>
          Administrator CariKerjaan.web.id berhak menolak, menangguhkan lowongan, mencabut status verifikasi perusahaan, atau memblokir akun apabila ditemukan indikasi penipuan atau pelanggaran hukum yang berlaku di Indonesia.
        </p>
      </article>
    </>
  );
}

export function DisclaimerPage() {
  return (
    <>
      <SeoHead
        title="Disclaimer — CariKerjaan.web.id"
        description="Penyangkalan tanggung jawab dan panduan kehati-hatian melamar kerja di CariKerjaan.web.id."
        canonicalPath="/disclaimer"
      />
      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Disclaimer' }]} />
          <h1 className="text-3xl font-bold text-[#082B65] dark:text-white">Disclaimer</h1>
          <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
            Informasi batas tanggung jawab platform
          </p>
        </div>
      </section>
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial">
        <h2>1. Peran Platform</h2>
        <p>
          CariKerjaan.web.id berfungsi sebagai portal penghubung informasi lowongan kerja antara perusahaan penerbit lowongan dan pencari kerja. Keputusan seleksi, wawancara, kontrak kerja, serta hubungan industrial sepenuhnya berada di antara pelamar dan perusahaan terkait.
        </p>
        <h2>2. Kewaspadaan Terhadap Penipuan</h2>
        <p>
          Meskipun tim kami memoderasi setiap lowongan dan menyediakan verifikasi profil perusahaan, pelamar tetap wajib berhati-hati. Proses rekrutmen yang sah tidak pernah meminta biaya pendaftaran, biaya seragam, biaya tes, maupun transfer dana akomodasi terlebih dahulu.
        </p>
      </article>
    </>
  );
}

export function ReportingPolicyPage() {
  return (
    <>
      <SeoHead
        title="Kebijakan Pelaporan — CariKerjaan.web.id"
        description="Prosedur resmi melaporkan lowongan palsu, indikasi penipuan, atau penyalahgunaan data menggunakan ID CKWI di CariKerjaan.web.id."
        canonicalPath="/kebijakan-pelaporan"
      />
      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Kebijakan Pelaporan' }]} />
          <h1 className="text-3xl font-bold text-[#082B65] dark:text-white">Kebijakan Pelaporan</h1>
          <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
            Mekanisme penanganan aduan pelanggaran dan penipuan
          </p>
        </div>
      </section>
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial">
        <h2>1. Syarat Pengajuan Laporan</h2>
        <p>
          Pelapor wajib mencantumkan ID Perusahaan (<span className="font-mono">CKWI-XXXXXXXX</span>) yang tertera pada halaman detail lowongan atau profil perusahaan, memilih kategori pelanggaran, menjelaskan kronologi secara faktual, serta dapat melampirkan bukti tangkapan layar.
        </p>
        <h2>2. Alur Penanganan Administrator</h2>
        <ol>
          <li>Laporan masuk ke Inbox Laporan administrator dengan status Baru.</li>
          <li>Tim memeriksa keabsahan laporan dan bukti pendukung.</li>
          <li>Jika terbukti melanggar, lowongan ditangguhkan, verifikasi perusahaan dicabut, atau akun diblokir.</li>
        </ol>
        <p className="mt-6">
          <Link to="/laporan" className="text-[#FF8A00] font-semibold">
            Buka Halaman Formulir Pelaporan
          </Link>
        </p>
      </article>
    </>
  );
}

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Halaman Tidak Ditemukan (404)"
        description="Halaman yang Anda cari tidak tersedia atau telah dipindahkan di CariKerjaan.web.id."
        canonicalPath="/404"
        noindex
      />
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5">
        <p className="text-sm font-mono font-bold text-[#FF8A00]">404</p>
        <h1 className="text-3xl font-bold text-[#082B65] dark:text-white">Halaman Tidak Ditemukan</h1>
        <p className="text-sm text-[#687386] dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          Maaf, tautan yang Anda tuju tidak tersedia atau lowongan tersebut telah ditutup. Silakan kembali ke beranda atau telusuri lowongan aktif.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            to="/beranda"
            className="px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors"
          >
            Kembali ke Beranda
          </Link>
          <Link
            to="/lowongan"
            className="px-5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-white text-sm font-semibold hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors"
          >
            Cari Lowongan
          </Link>
        </div>
      </section>
    </>
  );
}
