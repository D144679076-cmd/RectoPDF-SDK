import React, { useMemo } from 'react';
import { pdfRectToCss, makeViewport } from '@pdf-core/pdf-ui-core';

interface RawAnnotation {
  subtype: string;
  rect: [number, number, number, number];
  color?: [number, number, number];
}

interface AnnotationLayerProps {
  doc: import('@pdf-core/sdk/wasm').WasmDocument;
  pageIndex: number;
  pageWidthPt: number;
  pageHeightPt: number;
  scale: number;
}

/**
 * SVG overlay that renders PDF annotations (currently: Highlight) at the correct position.
 * Position it absolutely over the page canvas using `position: absolute; inset: 0`.
 */
export function AnnotationLayer({ doc, pageIndex, pageWidthPt, pageHeightPt, scale }: AnnotationLayerProps) {
  const annotations = useMemo<RawAnnotation[]>(() => {
    try {
      return JSON.parse(doc.list_annotations(pageIndex)) as RawAnnotation[];
    } catch {
      return [];
    }
  }, [doc, pageIndex]);

  const vp = useMemo(
    () => makeViewport(pageWidthPt, pageHeightPt, scale, 1),
    [pageWidthPt, pageHeightPt, scale],
  );

  return (
    <svg
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      width="100%"
      height="100%"
    >
      {annotations.map((ann, i) => {
        const css = pdfRectToCss(ann.rect, vp);
        const color = ann.color
          ? `rgb(${ann.color.map(c => Math.round(c * 255)).join(',')})`
          : 'yellow';

        if (ann.subtype === 'Highlight') {
          return (
            <rect
              key={i}
              x={css.left}
              y={css.top}
              width={css.width}
              height={css.height}
              fill={color}
              fillOpacity={0.4}
            />
          );
        }
        return null;
      })}
    </svg>
  );
}
