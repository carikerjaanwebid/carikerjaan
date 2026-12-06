import { useRef, useState } from 'react';
import { Bold, Heading2, Heading3, Italic, Link as LinkIcon, List, ListOrdered, Quote } from 'lucide-react';
import { isSafeHttpUrl, sanitizeRichHtml } from '../../utils/format';

interface RichTextEditorProps {
  label: string;
  value: string;
  onChange: (html: string) => void;
}

export function RichTextEditor({ label, value, onChange }: RichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [preview, setPreview] = useState(false);

  const wrapSelection = (before: string, after: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || 'Teks';
    const nextValue = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(nextValue);
  };

  const insertLink = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || 'tautan';
    const candidate = window.prompt('Masukkan URL tujuan (harus dimulai https:// atau http://):');
    if (!candidate || !isSafeHttpUrl(candidate)) return;
    const tag = `<a href="${candidate}">${selected}</a>`;
    onChange(value.slice(0, start) + tag + value.slice(end));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-semibold text-[#182338] dark:text-slate-100">{label}</label>
        <div className="inline-flex rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 p-0.5">
          <button
            type="button"
            onClick={() => setPreview(false)}
            className={`px-3 py-1 text-xs font-medium rounded-md ${
              !preview ? 'bg-white dark:bg-slate-900 text-[#082B65] dark:text-sky-300 shadow-xs' : 'text-[#687386] dark:text-slate-400'
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => setPreview(true)}
            className={`px-3 py-1 text-xs font-medium rounded-md ${
              preview ? 'bg-white dark:bg-slate-900 text-[#082B65] dark:text-sky-300 shadow-xs' : 'text-[#687386] dark:text-slate-400'
            }`}
          >
            Pratinjau
          </button>
        </div>
      </div>

      {!preview ? (
        <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
          <div className="flex items-center flex-wrap gap-1 px-3 py-2 border-b border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800">
            <button
              type="button"
              onClick={() => wrapSelection('<h2>', '</h2>')}
              className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200"
              aria-label="Subjudul H2"
              title="Subjudul H2"
            >
              <Heading2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('<h3>', '</h3>')}
              className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200"
              aria-label="Subjudul H3"
              title="Subjudul H3"
            >
              <Heading3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('<strong>', '</strong>')}
              className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200"
              aria-label="Tebal"
              title="Tebal"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('<em>', '</em>')}
              className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200"
              aria-label="Miring"
              title="Miring"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('<ul>\n  <li>', '</li>\n</ul>')}
              className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200"
              aria-label="Daftar Poin"
              title="Daftar Poin"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('<ol>\n  <li>', '</li>\n</ol>')}
              className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200"
              aria-label="Daftar Bernomor"
              title="Daftar Bernomor"
            >
              <ListOrdered className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('<blockquote>', '</blockquote>')}
              className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200"
              aria-label="Kutipan"
              title="Kutipan"
            >
              <Quote className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={insertLink}
              className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200"
              aria-label="Sisipkan Tautan"
              title="Sisipkan Tautan"
            >
              <LinkIcon className="w-4 h-4" />
            </button>
          </div>
          <textarea
            ref={textareaRef}
            rows={10}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="<p>Tulis konten artikel atau pengumuman Anda di sini...</p>"
            className="w-full p-4 text-sm text-[#182338] dark:text-slate-100 bg-white dark:bg-slate-900 placeholder:text-[#687386]/60 dark:placeholder:text-slate-500 focus:outline-none font-mono"
          />
        </div>
      ) : (
        <div
          className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-5 bg-white dark:bg-slate-900 min-h-[240px] prose-editorial dark:text-slate-200"
          dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(value) }}
        />
      )}
    </div>
  );
}
