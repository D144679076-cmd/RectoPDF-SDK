import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { openRemote } from '@pdf-core/sdk'
import { usePdfStore } from 'src/stores/usePdfStore'
import PasswordDialog from 'src/components/PasswordDialog.vue'

/** File open / save / new operations with $q.notify feedback. */
export function useFileOps() {
  const $q = useQuasar()
  const store = usePdfStore()

  async function openFile(file: File): Promise<void> {
    let bytes: Uint8Array
    try {
      const buf = await file.arrayBuffer()
      bytes = new Uint8Array(buf)

      if (await store.isEncrypted(bytes)) {
        await _promptPassword(bytes, file.name)
        return
      }

      await store.openFile(bytes, file.name)
      $q.notify({ type: 'positive', message: `Opened: ${file.name}`, timeout: 1500 })
    } catch (e) {
      const msg = String(e)
      // Fallback: if isEncrypted missed an edge case
      if (msg.toLowerCase().includes('encrypted')) {
        await _promptPassword(bytes!, file.name)
        return
      }
      $q.notify({ type: 'negative', message: `Failed to open PDF: ${msg}` })
    }
  }

  /** Show the password dialog and open the file. Returns when the file is open or the dialog is dismissed. */
  function _promptPassword(bytes: Uint8Array, filename: string): Promise<void> {
    return new Promise((resolve) => {
      $q.dialog({ component: PasswordDialog, componentProps: { filename } })
        .onOk(async (password: string) => {
          try {
            await store.openFileWithPassword(bytes, filename, password)
            $q.notify({ type: 'positive', message: `Opened: ${filename}`, timeout: 1500 })
            resolve()
          } catch (e2) {
            const msg2 = String(e2)
            if (msg2.toLowerCase().includes('encrypted')) {
              $q.notify({ type: 'negative', message: 'Wrong password — please try again.', timeout: 2000 })
              resolve(await _promptPassword(bytes, filename))
            } else {
              $q.notify({ type: 'negative', message: `Failed to open PDF: ${msg2}` })
              resolve()
            }
          }
        })
        .onCancel(() => resolve())
        .onDismiss(() => resolve())
    })
  }

  async function newPdf(): Promise<void> {
    $q.loading.show({ message: 'Creating new document…' })
    try {
      await store.newPdf()
      $q.notify({ type: 'positive', message: 'New document created', timeout: 1500 })
    } catch (e) {
      $q.notify({ type: 'negative', message: `Failed to create document: ${String(e)}` })
    } finally {
      $q.loading.hide()
    }
  }

  function savePdf(): void {
    if (!store.doc) {
      $q.notify({ type: 'warning', message: 'No document open' })
      return
    }
    try {
      const bytes = store.savePdf()
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = store.filename
      a.click()
      URL.revokeObjectURL(url)
      $q.notify({ type: 'positive', message: 'PDF saved', timeout: 1500 })
    } catch (e) {
      $q.notify({ type: 'negative', message: `Failed to save: ${String(e)}` })
    }
  }

  return { openFile, newPdf, savePdf }
}

/** Open a remote PDF via HTTP Range requests with progress tracking. */
export function useRemoteOpen() {
  const $q = useQuasar()
  const store = usePdfStore()
  const loadProgress = ref(0)

  async function openFromUrl(url: string): Promise<void> {
    loadProgress.value = 0
    $q.loading.show({ message: 'Loading PDF…' })
    try {
      const doc = await openRemote(url, {
        onProgress: (loaded, total) => {
          loadProgress.value = total > 0 ? Math.round((loaded / total) * 100) : 0
        },
      })
      await store.setDocumentInstance(doc)
      loadProgress.value = 100
      $q.notify({ type: 'positive', message: 'PDF loaded', timeout: 1500 })
    } catch (e) {
      $q.notify({ type: 'negative', message: `Failed to load PDF: ${String(e)}` })
    } finally {
      $q.loading.hide()
    }
  }

  return { loadProgress, openFromUrl }
}
