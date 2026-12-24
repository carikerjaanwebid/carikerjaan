
import { Link } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { buildContactAdminWhatsappUrl } from '../../utils/format';

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.15 1.6 5.96L0 24l6.26-1.64a11.92 11.92 0 0 0 5.8 1.48h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.25-6.2-3.51-8.4ZM12.07 21.82h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.22-3.71.97.99-3.62-.24-.37a9.88 9.88 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.91 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.05 1.02-1.05 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85 0 3.2-.01 3.58-.07 4.85-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07-3.2 0-3.58-.01-4.85-.07-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.64-.07-4.85 0-3.2.01-3.58.07-4.85.15-3.23 1.67-4.77 4.92-4.92 1.27-.06 1.65-.07 4.85-.07ZM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.63-6.78-6.98-6.98C15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84ZM12 16a4 4 0 1 1 4-4 4 4 0 0 1-4 4Zm7.85-10.4a1.44 1.44 0 1 1-1.44-1.45 1.44 1.44 0 0 1 1.44 1.45Z" />
    </svg>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#F3F6FA] dark:bg-slate-950 border-t border-[#E5EAF1] dark:border-slate-800 text-[#182338] dark:text-slate-200 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link to="/beranda" className="inline-block">
              <img
                src={SITE_CONFIG.logoHorizontal}
                alt="CariKerjaan.web.id"
                className="h-9 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </Link>
            <p className="text-sm text-[#687386] dark:text-slate-400 leading-relaxed">
              Platform pencarian dan penerbitan lowongan pekerjaan profesional yang menghubungkan talenta dengan perusahaan di seluruh Indonesia.
            </p>
            <div className="space-y-2 text-xs text-[#687386] dark:text-slate-400">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" />
                <span>{SITE_CONFIG.location}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" />
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="hover:text-[#082B65] dark:hover:text-white transition-colors"
                >
                  {SITE_CONFIG.email}
                </a>
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#082B65] dark:text-white mb-4">Jelajahi</h3>
            <ul className="space-y-2.5 text-sm text-[#687386] dark:text-slate-400">
              <li><Link to="/beranda" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Beranda</Link></li>
              <li><Link to="/lowongan" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Cari Lowongan</Link></li>
              <li><Link to="/kategori" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Kategori Pekerjaan</Link></li>
              <li><Link to="/perusahaan" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Daftar Perusahaan</Link></li>
              <li><Link to="/carikabar" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Berita CariKabar</Link></li>
              <li><Link to="/artikel" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Artikel Karir</Link></li>
              <li><Link to="/pengumuman" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Pengumuman Resmi</Link></li>
              <li><Link to="/caricv" className="hover:text-[#082B65] dark:hover:text-white transition-colors">CariCV (Pembuat CV AI)</Link></li>
              <li><Link to="/cariai" className="hover:text-[#082B65] dark:hover:text-white transition-colors">CariAI (Asisten Loker AI)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#082B65] dark:text-white mb-4">Layanan & Informasi</h3>
            <ul className="space-y-2.5 text-sm text-[#687386] dark:text-slate-400">
              <li><Link to="/login" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Masuk Akun (Login)</Link></li>
              <li><Link to="/daftar" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Daftar Pencari Kerja</Link></li>
              <li><Link to="/daftar" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Pasang Lowongan Perusahaan</Link></li>
              <li><Link to="/laporan" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Laporkan Penipuan Lowongan</Link></li>
              <li><Link to="/tentang-kami" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Tentang Kami</Link></li>
              <li><Link to="/founder" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Profil Founder</Link></li>
              <li><Link to="/kontak" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Hubungi Kami</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#082B65] dark:text-white mb-4">Kebijakan & Komunitas</h3>
            <ul className="space-y-2.5 text-sm text-[#687386] dark:text-slate-400 mb-5">
              <li><Link to="/privacy-policy" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Kebijakan Privasi</Link></li>
              <li><Link to="/terms-and-conditions" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Syarat & Ketentuan</Link></li>
              <li><Link to="/disclaimer" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Disclaimer</Link></li>
              <li><Link to="/kebijakan-pelaporan" className="hover:text-[#082B65] dark:hover:text-white transition-colors">Kebijakan Pelaporan</Link></li>
            </ul>

            <div className="flex flex-col gap-2.5">
              <a
                href={SITE_CONFIG.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>Grup WhatsApp Loker</span>
              </a>

              <a
                href={SITE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#182338] dark:text-slate-100 text-xs font-semibold hover:border-[#E1306C] hover:text-[#E1306C] dark:hover:border-[#F472B6] dark:hover:text-[#F472B6] transition-colors whitespace-nowrap"
              >
                <InstagramIcon className="w-4 h-4 shrink-0 text-[#E1306C]" />
                <span>Instagram @carikerjaan.web.id</span>
              </a>

              <a
                href={buildContactAdminWhatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>Hubungi WhatsApp Admin</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER BIRU */}
      <div className="bg-[#082B65] dark:bg-slate-900 border-t border-[#06204C] dark:border-slate-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">

          {/* TAUTAN INSTANSI PEMERINTAH */}
          <div className="pb-5 border-b border-white/15 space-y-3">
            <h3 className="text-xs sm:text-sm font-semibold tracking-wide text-blue-100 text-center">
              Tautan Instansi Pemerintah
            </h3>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href="https://komdigi.go.id/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Kunjungi website resmi Komdigi"
                className="flex items-center justify-center bg-white px-4 py-3 w-[145px] sm:w-[170px] h-[76px] hover:opacity-90 transition-opacity"
              >
                <img
                  src="/logoisntansi/komdigi.png"
                  alt="Logo Komdigi"
                  className="max-w-full max-h-12 object-contain"
                />
              </a>

              <a
                href="https://kemnaker.go.id/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Kunjungi website resmi Kementerian Ketenagakerjaan"
                className="flex items-center justify-center bg-white px-4 py-3 w-[145px] sm:w-[170px] h-[76px] hover:opacity-90 transition-opacity"
              >
                <img
                  src="/logoisntansi/tenagakerja.png"
                  alt="Logo Kementerian Ketenagakerjaan"
                  className="max-w-full max-h-12 object-contain"
                />
              </a>
            </div>

            <p className="text-[10px] sm:text-xs text-blue-100/75 text-center leading-relaxed max-w-2xl mx-auto">
              Carikerjaan.web.id merupakan portal informasi lowongan kerja
              independen dan tidak berafiliasi secara resmi dengan instansi
              pemerintah yang tercantum di atas.
            </p>
          </div>

          {/* NETWORK */}
          <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-white/15">
            <span className="text-xs sm:text-sm font-semibold tracking-wide text-blue-100 whitespace-nowrap">
              Network :
            </span>
            <Link
              to="/carishop"
              aria-label="Kunjungi Network CariShop"
              className="inline-flex items-center hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-white rounded"
            >
              <img
                src="/assets/aistudio/20261211_234749_87a942fb.png"
                alt="CariShop"
                className="h-9 sm:h-11 w-auto object-contain brightness-0 invert"
              />
            </Link>
            <Link
              to="/cariai"
              aria-label="Kunjungi Network CariAI"
              className="inline-flex items-center hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-white rounded"
            >
              <img
                src="/assets/aistudio/20261213_013833_0aa78bde.png"
                alt="CariAI"
                className="h-9 sm:h-11 w-auto object-contain brightness-0 invert"
              />
            </Link>
          </div>

          {/* COPYRIGHT */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-blue-100/85">
            <p>
              Hak Cipta {year} CariKerjaan.web.id. Dikembangkan oleh {SITE_CONFIG.creator} di {SITE_CONFIG.location}.
            </p>
            <p>{SITE_CONFIG.slogan}</p>
          </div>
        </div>
      </div>
    </footer>
  );
      }
