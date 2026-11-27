import { Bell, Check, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { NotificationItem } from '../../types/models';
import { formatIndonesianDate } from '../../utils/format';
import { EmptyState } from './EmptyState';

export function NotificationCenter({
  notifications,
  onMarkRead,
}: {
  notifications: NotificationItem[];
  onMarkRead: (id: string) => Promise<void>;
}) {
  if (notifications.length === 0) {
    return (
      <EmptyState
        title="Belum Ada Notifikasi"
        description="Pemberitahuan penting terkait akun, lamaran, atau moderasi akan muncul di sini."
      />
    );
  }

  return (
    <div className="divide-y divide-[#E5EAF1] border border-[#E5EAF1] rounded-xl bg-white">
      {notifications.map((item) => (
        <div
          key={item.id}
          className={`p-4 sm:p-5 flex items-start justify-between gap-4 ${
            item.isRead ? 'bg-white' : 'bg-[#F3F6FA]'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#E5EAF1] flex items-center justify-center text-[#082B65] shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-semibold text-[#182338]">{item.title}</h4>
                {!item.isRead && (
                  <span className="text-xs font-semibold text-[#FF8A00]">Baru</span>
                )}
              </div>
              <p className="text-sm text-[#687386] mt-1 leading-relaxed">{item.message}</p>
              <div className="mt-2 flex items-center gap-3 text-xs text-[#687386]">
                <span>{formatIndonesianDate(item.createdAt)}</span>
                {item.link && (
                  <Link
                    to={item.link}
                    className="inline-flex items-center gap-1 text-[#082B65] font-medium hover:underline"
                  >
                    <span>Lihat Tautan</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>
            </div>
          </div>

          {!item.isRead && (
            <button
              type="button"
              onClick={() => onMarkRead(item.id)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] bg-white text-xs font-medium text-[#182338] hover:bg-[#F3F6FA] whitespace-nowrap shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              Tandai Dibaca
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
