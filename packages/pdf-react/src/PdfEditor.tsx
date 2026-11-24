import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import '@pdf-core/editor';
import type { PdfEditorElement, PdfEditorErrorDetail, Strings } from '@pdf-core/editor';

export interface PdfEditorProps {
  /** URL of the PDF to open. */
  src?: string;
  /** Comma separated tool groups to show (default: all). */
  tools?: string;
  /** UI language: `en` (default) or `vi`. */
  lang?: string;
  theme?: 'light' | 'dark';
  /** Initial zoom: a number (1 = 100%) or `fit-width`. */
  zoom?: number | 'fit-width';
  licenseKey?: string;
  /** URL of `pdf_core_bg.wasm` when self-hosting. */
  wasmUrl?: string;
  /** Override UI strings. */
  strings?: Strings;
  className?: string;
  style?: React.CSSProperties;
  onReady?: (detail: { pageCount: number }) => void;
  onChange?: (detail: { dirty: boolean; canUndo: boolean; canRedo: boolean }) => void;
  onSave?: (bytes: Uint8Array) => void;
  onError?: (detail: PdfEditorErrorDetail) => void;
  onPageChange?: (detail: { page: number; pageCount: number }) => void;
}

/** Imperative handle exposed through `ref`. */
export interface PdfEditorHandle {
  load(source: string | ArrayBuffer | Uint8Array, password?: string): Promise<void>;
  save(): Promise<Uint8Array>;
  setTool(tool: string): void;
  undo(): void;
  redo(): void;
  /** The underlying `<pdf-editor>` element. */
  readonly element: PdfEditorElement | null;
}

const ATTRS: Array<[keyof PdfEditorProps, string]> = [
  ['src', 'src'],
  ['tools', 'tools'],
  ['lang', 'lang'],
  ['theme', 'theme'],
  ['zoom', 'zoom'],
  ['licenseKey', 'license-key'],
  ['wasmUrl', 'wasm-url'],
];

/**
 * React wrapper around the `<pdf-editor>` Web Component. Props map to
 * attributes, component events map to callbacks and `ref` exposes the API.
 * Listeners are attached directly to the element (not through React's
 * synthetic events), so they work with React 18.
 */
export const PdfEditor = forwardRef<PdfEditorHandle, PdfEditorProps>(function PdfEditor(props, ref) {
  const elRef = useRef<PdfEditorElement | null>(null);
  const cb = useRef(props);
  cb.current = props;

  useImperativeHandle(
    ref,
    () => ({
      load: (s, p) => elRef.current!.load(s, p),
      save: () => elRef.current!.save(),
      setTool: (t) => elRef.current?.setTool(t),
      undo: () => elRef.current?.undo(),
      redo: () => elRef.current?.redo(),
      get element() {
        return elRef.current;
      },
    }),
    [],
  );

  // props → attributes
  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    for (const [prop, attr] of ATTRS) {
      const v = props[prop];
      if (v === undefined || v === null) el.removeAttribute(attr);
      else el.setAttribute(attr, String(v));
    }
  });

  // strings → property
  useEffect(() => {
    if (elRef.current && props.strings) elRef.current.strings = props.strings;
  }, [props.strings]);

  // events → callbacks (latest callbacks via ref, listeners attached once)
  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const on = <T,>(name: string, pick: (p: PdfEditorProps) => ((d: T) => void) | undefined, map?: (d: never) => T) => {
      const fn = (e: Event) => {
        const detail = (e as CustomEvent).detail;
        pick(cb.current)?.(map ? map(detail as never) : (detail as T));
      };
      el.addEventListener(name, fn);
      return () => el.removeEventListener(name, fn);
    };
    const offs = [
      on('ready', (p) => p.onReady),
      on('change', (p) => p.onChange),
      on<Uint8Array>('save', (p) => p.onSave, (d: { bytes: Uint8Array }) => d.bytes),
      on('error', (p) => p.onError),
      on('pagechange', (p) => p.onPageChange),
    ];
    return () => offs.forEach((off) => off());
  }, []);

  return React.createElement('pdf-editor', { ref: elRef, class: props.className, style: props.style });
});
