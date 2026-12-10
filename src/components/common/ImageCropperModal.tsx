import React, { useEffect, useRef, useState } from 'react';
import { Check, Maximize2, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

interface ImageCropperModalProps {
  open: boolean;
  file: File | null;
  circular?: boolean;
  squareCrop?: boolean;
  title?: string;
  onCancel: () => void;
  onCropped: (blob: Blob) => void;
}

export function ImageCropperModal({
  open,
  file,
  circular = false,
  squareCrop = false,
  title = 'Sesuaikan Gambar',
  onCancel,
  onCropped,
}: ImageCropperModalProps) {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const imgRef = useRef<HTMLImageElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!file || !open) {
      setImageUrl('');
      return;
    }
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    return () => URL.revokeObjectURL(url);
  }, [file, open]);

  useEffect(() => {
    if (!imageUrl || !open) return;
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      drawPreview();
    };
    img.src = imageUrl;
  }, [imageUrl, open]);

  const drawPreview = () => {
    const canvas = previewCanvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const size = 280;
    canvas.width = size;
    canvas.height = size;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = squareCrop ? '#FFFFFF' : '#F3F6FA';
    ctx.fillRect(0, 0, size, size);

    const baseScale = Math.max(size / img.width, size / img.height);
    const finalScale = baseScale * zoom;
    const drawW = img.width * finalScale;
    const drawH = img.height * finalScale;
    const drawX = (size - drawW) / 2 + offset.x;
    const drawY = (size - drawH) / 2 + offset.y;

    ctx.save();
    if (circular) {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
      ctx.clip();
    }
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();
  };

  useEffect(() => {
    drawPreview();
  }, [zoom, offset, circular, squareCrop]);

  if (!open || !file) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setDragging(true);
    dragStartRef.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging) return;
    setOffset({
      x: Math.max(-240, Math.min(240, e.clientX - dragStartRef.current.x)),
      y: Math.max(-240, Math.min(240, e.clientY - dragStartRef.current.y)),
    });
  };

  const handlePointerUp = () => setDragging(false);

  const handleFitSquare = () => {
    const img = imgRef.current;
    if (!img) return;
    const size = 280;
    const coverScale = Math.max(size / img.width, size / img.height);
    const containScale = Math.min(size / img.width, size / img.height);
    const fitZoom = Math.max(0.35, Math.min(1, Number((containScale / coverScale).toFixed(2))));
    setZoom(fitZoom);
    setOffset({ x: 0, y: 0 });
  };

  const handleResetCrop = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleExport = () => {
    const img = imgRef.current;
    if (!img) return;
    const outputSize = 512;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outputSize;
    outCanvas.height = outputSize;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outputSize, outputSize);
    const ratio = outputSize / 280;
    const baseScale = Math.max(280 / img.width, 280 / img.height);
    const finalScale = baseScale * zoom * ratio;
    const drawW = img.width * finalScale;
    const drawH = img.height * finalScale;
    const drawX = (outputSize - drawW) / 2 + offset.x * ratio;
    const drawY = (outputSize - drawH) / 2 + offset.y * ratio;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    outCanvas.toBlob(
      (blob) => {
        if (blob) {
          onCropped(blob);
        }
      },
      'image/jpeg',
      0.92
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60 dark:bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-[#E5EAF1] dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-[#182338] dark:text-slate-100">{title}</h3>
            {squareCrop && (
              <p className="text-[11px] font-semibold text-[#082B65] dark:text-blue-400 mt-0.5">
                Crop Wajib Rasio 1:1 Kotak (512×512 px)
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
            aria-label="Tutup editor gambar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#687386] dark:text-slate-400 mt-3 mb-4">
          {squareCrop
            ? 'Sesuaikan logo ke dalam bingkai kotak 1:1 sebelum konfirmasi. Geser gambar atau atur pembesaran di bawah.'
            : 'Geser gambar untuk memposisikan area terbaik dan gunakan penggeser pembesaran di bawah.'}
        </p>

        <div className="flex justify-center">
          <div className="relative inline-block">
            <canvas
              ref={previewCanvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className={`w-[280px] h-[280px] border-2 border-[#082B65]/40 dark:border-blue-400/50 cursor-grab active:cursor-grabbing touch-none ${
                circular ? 'rounded-full' : squareCrop ? 'rounded-none' : 'rounded-xl'
              }`}
            />
            {squareCrop && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
              >
                {Array.from({ length: 9 }).map((_, idx) => (
                  <div key={idx} className="border border-[#082B65]/15" />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <ZoomOut className="w-4 h-4 text-[#687386] dark:text-slate-400" />
          <input
            type="range"
            min={squareCrop ? '0.35' : '1'}
            max="3"
            step="0.05"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Pembesaran gambar"
            className="flex-1 accent-[#082B65] dark:accent-sky-500"
          />
          <ZoomIn className="w-4 h-4 text-[#687386] dark:text-slate-400" />
        </div>

        {squareCrop && (
          <div className="mt-3 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleFitSquare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Muat Penuh 1:1
            </button>
            <button
              type="button"
              onClick={handleResetCrop}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500"
          >
            <Check className="w-4 h-4" />
            {squareCrop ? 'Konfirmasi Crop 1:1' : 'Gunakan Gambar'}
          </button>
        </div>
      </div>
    </div>
  );
}
