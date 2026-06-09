import React from 'react';

interface ToolbarProps {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitPage: () => void;
  onFitWidth: () => void;
  onRotate?: () => void;
  onDownload?: () => void;
  onPrint?: () => void;
}

/** Zoom / fit / rotate / download / print toolbar. */
export function Toolbar({
  scale,
  onZoomIn,
  onZoomOut,
  onFitPage,
  onFitWidth,
  onRotate,
  onDownload,
  onPrint,
}: ToolbarProps) {
  const btn: React.CSSProperties = {
    padding: '4px 8px',
    border: '1px solid #ccc',
    background: '#fff',
    cursor: 'pointer',
    borderRadius: 3,
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 8px',
        background: '#f5f5f5',
        borderBottom: '1px solid #ddd',
        flexShrink: 0,
      }}
    >
      <button style={btn} onClick={onZoomOut} title="Zoom out">−</button>
      <span style={{ minWidth: 44, textAlign: 'center', fontSize: 13 }}>
        {Math.round(scale * 100)}%
      </span>
      <button style={btn} onClick={onZoomIn} title="Zoom in">+</button>
      <button style={btn} onClick={onFitPage} title="Fit page">Fit Page</button>
      <button style={btn} onClick={onFitWidth} title="Fit width">Fit Width</button>
      {onRotate && <button style={btn} onClick={onRotate} title="Rotate">Rotate</button>}
      {onDownload && <button style={btn} onClick={onDownload} title="Download">Download</button>}
      {onPrint && <button style={btn} onClick={onPrint} title="Print">Print</button>}
    </div>
  );
}
