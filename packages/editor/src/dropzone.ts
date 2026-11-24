/**
 * Make `root` a file drop target. `veil` is shown while files are dragged over;
 * the first PDF (or, failing that, the first file) is passed to `onFile`.
 */
export function attachDropzone(root: HTMLElement, veil: HTMLElement, onFile: (file: File) => void): void {
  const hasFiles = (e: DragEvent): boolean => Array.from(e.dataTransfer?.types ?? []).includes('Files');
  root.addEventListener('dragenter', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    veil.hidden = false;
  });
  root.addEventListener('dragover', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    veil.hidden = false;
  });
  root.addEventListener('dragleave', (e) => {
    if (!root.contains(e.relatedTarget as Node | null)) veil.hidden = true;
  });
  root.addEventListener('drop', (e) => {
    e.preventDefault();
    veil.hidden = true;
    const files = Array.from(e.dataTransfer?.files ?? []);
    const pdf = files.find((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) ?? files[0];
    if (pdf) onFile(pdf);
  });
}
