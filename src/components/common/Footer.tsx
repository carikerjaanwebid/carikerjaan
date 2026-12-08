import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { buildContactAdminWhatsappUrl } from '../../utils/format';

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
              <li>
                <Link to="/beranda" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/lowongan" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Cari Lowongan
                </Link>
              </li>
              <li>
                <Link to="/kategori" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Kategori Pekerjaan
                </Link>
              </li>
              <li>
                <Link to="/perusahaan" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Daftar Perusahaan
                </Link>
              </li>
              <li>
                <Link to="/carikabar" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Berita CariKabar
                </Link>
              </li>
              <li>
                <Link to="/artikel" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Artikel Karir
                </Link>
              </li>
              <li>
                <Link to="/pengumuman" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Pengumuman Resmi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#082B65] dark:text-white mb-4">Layanan & Informasi</h3>
            <ul className="space-y-2.5 text-sm text-[#687386] dark:text-slate-400">
              <li>
                <Link to="/daftar" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Daftar Pencari Kerja
                </Link>
              </li>
              <li>
                <Link to="/daftar" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Pasang Lowongan Perusahaan
                </Link>
              </li>
              <li>
                <Link to="/laporan" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Laporkan Penipuan Lowongan
                </Link>
              </li>
              <li>
                <Link to="/tentang-kami" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link to="/founder" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Profil Founder
                </Link>
              </li>
              <li>
                <Link to="/kontak" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Hubungi Kami
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#082B65] dark:text-white mb-4">Kebijakan & Bantuan</h3>
            <ul className="space-y-2.5 text-sm text-[#687386] dark:text-slate-400 mb-5">
              <li>
                <Link to="/privacy-policy" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Syarat & Ketentuan
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/kebijakan-pelaporan" className="hover:text-[#082B65] dark:hover:text-white transition-colors">
                  Kebijakan Pelaporan
                </Link>
              </li>
            </ul>
            <a
              href={buildContactAdminWhatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Hubungi WhatsApp Admin
            </a>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E5EAF1] dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#687386] dark:text-slate-400">
          <p>
            Hak Cipta {year} CariKerjaan.web.id. Dikembangkan oleh {SITE_CONFIG.creator} di {SITE_CONFIG.location}.
          </p>
          <p>{SITE_CONFIG.slogan}</p>
        </div>
      </div>
    </footer>
  );
}
