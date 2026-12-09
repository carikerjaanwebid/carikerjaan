import { useRef, useState } from 'react';
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
} from 'lucide-react';
import { isSafeHttpUrl, sanitizeRichHtml } from '../../utils/format';

interface RichTextEditorProps {
  label: string;
  value: string;
  onChange: (html: string) => void;
}

export function RichTextEditor({ label, value, onChange }: RichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [preview, setPreview] = useState(false);
  const [linkDraftOpen, setLinkDraftOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState('');

  const wrapSelection = (before: string, after: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || 'Teks';
    onChange(value.slice(0, start) + before + selected + after + value.slice(end));
  };

  const confirmInsertLink = () => {
    const trimmed = linkUrl.trim();
    if (!isSafeHttpUrl(trimmed)) {
      setLinkError('URL harus dimulai dengan https:// atau http://');
      return;
    }
    const el = textareaRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || 'tautan';
    const tag = `<a href="${trimmed}">${selected}</a>`;
    onChange(value.slice(0, start) + tag + value.slice(end));
    setLinkDraftOpen(false);
    setLinkUrl('');
    setLinkError('');
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-[#182338]">{label}</label>
        <div className="inline-flex rounded-lg border border-[#E5EAF1] bg-[#F6F8FC] p-0.5">
          <button
            type="button"
            onClick={() => setPreview(false)}
            className={`px-3 py-1 text-xs font-semibold rounded-md ${
              !preview ? 'bg-white text-[#082B65] shadow-xs' : 'text-[#64748B]'
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => setPreview(true)}
            className={`px-3 py-1 text-xs font-semibold rounded-md ${
              preview ? 'bg-white text-[#082B65] shadow-xs' : 'text-[#64748B]'
            }`}
          >
            Pratinjau
          </button>
        </div>
      </div>

      {!preview ? (
        <div className="border border-[#E5EAF1] rounded-lg overflow-hidden bg-white">
          <div className="flex items-center flex-wrap gap-1 px-2.5 py-2 border-b border-[#E5EAF1] bg-[#F8FAFC]">
            {[
              { icon: Heading2, label: 'H2', before: '<h2>', after: '</h2>' },
              { icon: Heading3, label: 'H3', before: '<h3>', after: '</h3>' },
              { icon: Bold, label: 'Tebal', before: '<strong>', after: '</strong>' },
              { icon: Italic, label: 'Miring', before: '<em>', after: '</em>' },
              { icon: List, label: 'Poin', before: '<ul>\n  <li>', after: '</li>\n</ul>' },
              { icon: ListOrdered, label: 'Angka', before: '<ol>\n  <li>', after: '</li>\n</ol>' },
              { icon: Quote, label: 'Kutipan', before: '<blockquote>', after: '</blockquote>' },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.label}
                  type="button"
                  onClick={() => wrapSelection(tool.before, tool.after)}
                  title={tool.label}
                  aria-label={tool.label}
                  className="min-w-9 min-h-9 px-2 rounded hover:bg-white border border-transparent hover:border-[#E5EAF1] text-[#182338] flex items-center justify-center"
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setLinkDraftOpen((prev) => !prev);
                setLinkError('');
              }}
              title="Sisipkan Tautan"
              aria-label="Sisipkan Tautan"
              className="min-w-9 min-h-9 px-2 rounded hover:bg-white border border-transparent hover:border-[#E5EAF1] text-[#182338] flex items-center justify-center"
            >
              <LinkIcon className="w-4 h-4" />
            </button>
          </div>

          {linkDraftOpen && (
            <div className="px-3 py-2.5 bg-[#EFF6FF] border-b border-[#BFDBFE] flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => {
                  setLinkUrl(e.target.value);
                  setLinkError('');
                }}
                placeholder="https://carikerjaan.web.id/..."
                className="flex-1 min-h-10 px-3 rounded-md border border-[#BFDBFE] bg-white text-xs text-[#182338] focus:outline-none focus:border-[#2563EB]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={confirmInsertLink}
                  className="min-h-10 px-3 rounded-md bg-[#082B65] text-white text-xs font-semibold"
                >
                  Sisipkan
                </button>
                <button
                  type="button"
                  onClick={() => setLinkDraftOpen(false)}
                  className="min-h-10 px-3 rounded-md border border-[#E5EAF1] bg-white text-xs font-semibold text-[#475569]"
                >
                  Tutup
                </button>
              </div>
              {linkError && <p className="text-[11px] text-[#B91C1C] font-medium">{linkError}</p>}
            </div>
          )}

          <textarea
            ref={textareaRef}
            rows={9}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="<p>Tulis konten di sini...</p>"
            className="w-full p-3.5 text-sm text-[#182338] bg-white placeholder:text-[#94A3B8] focus:outline-none font-mono"
          />
        </div>
      ) : (
        <div
          className="border border-[#E5EAF1] rounded-lg p-4 bg-white min-h-[210px] text-sm text-[#182338] prose-editorial"
          dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(value) }}
        />
      )}
    </div>
  );
}
