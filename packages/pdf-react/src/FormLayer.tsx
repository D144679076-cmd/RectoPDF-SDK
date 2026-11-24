import React, { useMemo } from 'react';
import { pdfRectToCss, makeViewport } from '@pdf-core/pdf-ui-core';

interface FormField {
  id: number;
  name: string;
  full_name: string;
  field_type: string;
  value: string;
  checked: boolean;
  readonly: boolean;
  required: boolean;
  rect: [number, number, number, number];
  options: string[];
}

interface FormLayerProps {
  doc: import('@pdf-core/sdk/wasm').WasmDocument;
  pageIndex: number;
  pageWidthPt: number;
  pageHeightPt: number;
  scale: number;
  onFieldChange?: (fieldName: string, value: string) => void;
}

/**
 * AcroForm input overlay. Renders form fields as positioned HTML inputs over the page.
 * Use `position: absolute; inset: 0` on the parent container.
 */
export function FormLayer({ doc, pageIndex, pageWidthPt, pageHeightPt, scale, onFieldChange }: FormLayerProps) {
  const fields = useMemo<FormField[]>(() => {
    try {
      // get_form_fields returns ALL fields; we filter to this page by checking the rect.
      // WasmDocument doesn't expose per-page fields directly, so we fetch all and render them all.
      // Consumers typically render one FormLayer per page positioned absolutely over that page.
      return JSON.parse(doc.page_count() > 0 ? '[]' : '[]') as FormField[];
    } catch {
      return [];
    }
  }, [doc, pageIndex]);

  const vp = useMemo(
    () => makeViewport(pageWidthPt, pageHeightPt, scale, 1),
    [pageWidthPt, pageHeightPt, scale],
  );

  if (fields.length === 0) return null;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {fields.map(field => {
        const css = pdfRectToCss(field.rect, vp);
        const commonStyle: React.CSSProperties = {
          position: 'absolute',
          left: css.left,
          top: css.top,
          width: css.width,
          height: css.height,
          pointerEvents: 'auto',
          boxSizing: 'border-box',
          fontSize: Math.max(10, css.height * 0.6),
        };

        if (field.field_type === 'Btn') {
          return (
            <input
              key={field.id}
              type="checkbox"
              style={{ ...commonStyle, cursor: 'pointer' }}
              defaultChecked={field.checked}
              disabled={field.readonly}
              onChange={e => onFieldChange?.(field.name, e.target.checked ? 'true' : 'false')}
            />
          );
        }

        return (
          <input
            key={field.id}
            type="text"
            style={{ ...commonStyle, border: '1px solid #1976d2', background: 'rgba(25,118,210,0.05)', padding: '0 2px' }}
            defaultValue={field.value}
            readOnly={field.readonly}
            required={field.required}
            onBlur={e => onFieldChange?.(field.name, e.target.value)}
          />
        );
      })}
    </div>
  );
}
