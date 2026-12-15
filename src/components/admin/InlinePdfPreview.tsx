import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { auth } from '../../lib/firebase';

interface InlinePdfPreviewProps {
  cvUrl: string;
  fileName?: string;
  applicantName?: string;
  heightClass?: string;
}

type PreviewMode = 'canvas' | 'native';

export function InlinePdfPreview({
  cvUrl,
  fileName = 'Dokumen CV.pdf',
  applicantName = 'Pelamar',
  heightClass = 'max-h-[540px]',
}: InlinePdfPreviewProps) {
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loadingBytes, setLoadingBytes] = useState(true);
  const [renderingPages, setRenderingPages] = useState(false);
  const [pageCount, setPageCount] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [mode, setMode] = useState<PreviewMode>('canvas');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const pagesContainerRef = useRef<HTMLDivElement | null>(null);

  // Fetch PDF bytes securely via admin proxy first, falling back to direct fetch
  useEffect(() => {
    let active = true;
    let createdObjectUrl: string | null = null;
    const controller = new AbortController();

    async function loadDocumentBytes() {
      setLoadingBytes(true);
      setErrorMsg(null);
      setPdfBytes(null);
      setPageCount(0);

      try {
        let response: Response | null = null;
        const currentUser = auth.currentUser;

        if (currentUser && cvUrl.startsWith('https://res.cloudinary.com/')) {
          try {
            const idToken = await currentUser.getIdToken();
            const proxyRes = await fetch(
              `/api/admin/cv-preview?url=${encodeURIComponent(cvUrl)}`,
              {
                headers: {
                  Authorization: `Bearer ${idToken}`,
                },
                signal: controller.signal,
              }
            );
            if (proxyRes.ok) {
              response = proxyRes;
            }
          } catch {
            // Fall through to direct fetch
          }
        }

        if (!response) {
          response = await fetch(cvUrl, { signal: controller.signal });
        }

        if (!response.ok) {
          throw new Error(`Dokumen PDF tidak dapat dimuat (HTTP ${response.status}).`);
        }

        const buffer = await response.arrayBuffer();
        if (!active) return;

        if (buffer.byteLength === 0) {
          throw new Error('File PDF kosong atau rusak.');
        }

        const bytes = new Uint8Array(buffer);
        const pdfBlob = new Blob([bytes], { type: 'application/pdf' });
        createdObjectUrl = URL.createObjectURL(pdfBlob);

        setBlobUrl(createdObjectUrl);
        setPdfBytes(bytes);
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Gagal memuat pratinjau file PDF secara langsung.'
        );
      } finally {
        if (active) {
          setLoadingBytes(false);
        }
      }
    }

    loadDocumentBytes();

    return () => {
      active = false;
      controller.abort();
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
      setBlobUrl(null);
    };
  }, [cvUrl]);

  // Render PDF pages onto canvases in browser (client-only dynamic import so SSR stays safe)
  useEffect(() => {
    if (mode !== 'canvas' || !pdfBytes || !pagesContainerRef.current) return;

    let cancelled = false;
    const container = pagesContainerRef.current;

    async function renderAllPages() {
      setRenderingPages(true);
      setErrorMsg(null);
      container.innerHTML = '';

      try {
        const pdfjsLib = await import('pdfjs-dist');
        const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;

        const loadingTask = pdfjsLib.getDocument({
          data: pdfBytes!.slice(),
          useSystemFonts: true,
        });
        const pdfDoc = await loadingTask.promise;
        if (cancelled) {
          await loadingTask.destroy();
          return;
        }

        const totalPages = pdfDoc.numPages;
        setPageCount(totalPages);

        const containerWidth = Math.max(container.clientWidth - 24, 280);
        const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);

        for (let pageNum = 1; pageNum <= totalPages; pageNum += 1) {
          if (cancelled) break;
          const page = await pdfDoc.getPage(pageNum);
          if (cancelled) break;

          const baseViewport = page.getViewport({ scale: 1 });
          const fitScale = Math.min(containerWidth / baseViewport.width, 1.8);
          const renderScale = Math.max(fitScale * zoom, 0.5);
          const viewport = page.getViewport({ scale: renderScale });

          const pageWrapper = document.createElement('div');
          pageWrapper.className =
            'mx-auto bg-white shadow-sm border border-[#E5EAF1] dark:border-slate-700 rounded overflow-hidden';
          pageWrapper.style.width = `${Math.floor(viewport.width)}px`;

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width * devicePixelRatio);
          canvas.height = Math.floor(viewport.height * devicePixelRatio);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;
          canvas.className = 'block';
          canvas.setAttribute('aria-label', `Halaman ${pageNum} dari ${totalPages}`);

          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
            await page.render({
              canvas,
              canvasContext: ctx,
              viewport,
            }).promise;
          }

          const pageCaption = document.createElement('div');
          pageCaption.className =
            'px-3 py-1 bg-[#F8FAFC] border-t border-[#E5EAF1] text-[11px] text-[#687386] text-right tabular-nums';
          pageCaption.textContent = `Halaman ${pageNum} dari ${totalPages}`;

          pageWrapper.appendChild(canvas);
          pageWrapper.appendChild(pageCaption);
          container.appendChild(pageWrapper);
        }

        await pdfDoc.cleanup();
        await loadingTask.destroy();
      } catch (err) {
        if (cancelled) return;
        // Fallback to native blob iframe if PDF.js worker fails in environment
        if (blobUrl) {
          setMode('native');
        } else {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Gagal merender halaman PDF di browser.'
          );
        }
      } finally {
        if (!cancelled) {
          setRenderingPages(false);
        }
      }
    }

    renderAllPages();

    return () => {
      cancelled = true;
    };
  }, [pdfBytes, zoom, mode, blobUrl]);

  return (
    <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl overflow-hidden bg-[#F3F6FA] dark:bg-slate-950">
      {/* Toolbar */}
      <div className="px-3.5 py-2.5 bg-white dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" />
          <span className="text-xs font-semibold text-[#182338] dark:text-slate-100 truncate max-w-[200px] sm:max-w-xs">
            {fileName}
          </span>
          {pageCount > 0 && mode === 'canvas' && (
            <span className="text-xs text-[#687386] dark:text-slate-400 tabular-nums whitespace-nowrap">
              · {pageCount} halaman
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {mode === 'canvas' && !loadingBytes && !errorMsg && (
            <div className="inline-flex items-center border border-[#E5EAF1] dark:border-slate-700 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 overflow-hidden">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                disabled={zoom <= 0.75 || renderingPages}
                aria-label="Perkecil pratinjau PDF"
                className="px-2 py-1.5 text-[#182338] dark:text-slate-200 hover:bg-[#E5EAF1] dark:hover:bg-slate-700 disabled:opacity-40"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-[11px] font-semibold text-[#182338] dark:text-slate-200 tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                disabled={zoom >= 2 || renderingPages}
                aria-label="Perbesar pratinjau PDF"
                className="px-2 py-1.5 text-[#182338] dark:text-slate-200 hover:bg-[#E5EAF1] dark:hover:bg-slate-700 disabled:opacity-40"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {blobUrl && (
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'canvas' ? 'native' : 'canvas'))}
              className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 whitespace-nowrap"
            >
              {mode === 'canvas' ? 'Mode Bawaan Browser' : 'Mode Halaman PDF'}
            </button>
          )}

          <a
            href={blobUrl || cvUrl}
            download={fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh</span>
          </a>

          <a
            href={blobUrl || cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#082B65] text-white text-[11px] font-semibold hover:bg-[#06204C] whitespace-nowrap"
          >
            <span>Tab Baru</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Viewer Surface */}
      {loadingBytes ? (
        <div className="h-72 flex flex-col items-center justify-center gap-2.5 text-center p-6">
          <Loader2 className="w-7 h-7 text-[#082B65] dark:text-blue-400 animate-spin" />
          <p className="text-xs font-medium text-[#687386] dark:text-slate-400">
            Memuat dokumen PDF {applicantName}...
          </p>
        </div>
      ) : errorMsg ? (
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-2.5 text-xs text-[#B45309] dark:text-amber-300 bg-[#FFFBEB] dark:bg-amber-950/40 border border-[#FDE68A] dark:border-amber-800 rounded-lg p-3">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Pratinjau langsung tidak dapat dimuat di browser ini.</p>
              <p className="mt-0.5 opacity-90">{errorMsg}</p>
            </div>
          </div>
          <iframe
            src={`https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(cvUrl)}`}
            title={`Pratinjau Google Docs CV ${applicantName}`}
            className="w-full h-96 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white"
          />
        </div>
      ) : mode === 'native' && blobUrl ? (
        <iframe
          src={blobUrl}
          title={`Pratinjau PDF CV ${applicantName}`}
          className="w-full h-[520px] bg-white border-0"
        />
      ) : (
        <div className={`relative ${heightClass} overflow-y-auto p-3 sm:p-4 space-y-4`}>
          {renderingPages && (
            <div className="flex items-center justify-center gap-2 py-2 text-xs text-[#082B65] dark:text-blue-300 font-medium">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Merender halaman PDF...</span>
            </div>
          )}
          <div ref={pagesContainerRef} className="space-y-4" />
        </div>
      )}
    </div>
  );
}
