import React, { useRef } from 'react';
import { usePdfRenderer } from './hooks/usePdfRenderer.js';

interface PdfPageProps {
  doc: import('@rectopdf/sdk/wasm').WasmDocument;
  pageIndex: number;
  scale?: number;
  className?: string;
  style?: React.CSSProperties;
  onRendered?: (width: number, height: number) => void;
}

/**
 * Renders a single PDF page as a canvas.
 * Re-renders whenever doc, pageIndex, or scale changes.
 */
export function PdfPage({ doc, pageIndex, scale = 1.0, className, style, onRendered }: PdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  usePdfRenderer(canvasRef, doc, pageIndex, scale, onRendered);
  return <canvas ref={canvasRef} className={className} style={style} />;
}
