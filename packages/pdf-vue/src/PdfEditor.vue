<script lang="ts">
import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { PropType } from 'vue';
import '@rectopdf/editor';
import type { PdfEditorElement, Strings } from '@rectopdf/editor';

/**
 * Vue 3 wrapper around the `<pdf-editor>` Web Component.
 * Props map to attributes, element events map to Vue events, and the
 * component instance exposes `load/save/setTool/undo/redo`.
 */
export default defineComponent({
  name: 'PdfEditor',
  props: {
    src: { type: String, default: undefined },
    tools: { type: String, default: undefined },
    lang: { type: String, default: undefined },
    theme: { type: String as PropType<'light' | 'dark'>, default: undefined },
    zoom: { type: [Number, String] as PropType<number | 'fit-width'>, default: undefined },
    licenseKey: { type: String, default: undefined },
    wasmUrl: { type: String, default: undefined },
    strings: { type: Object as PropType<Strings>, default: undefined },
  },
  emits: ['ready', 'change', 'save', 'error', 'pagechange'],
  setup(props, { emit, expose }) {
    const el = ref<PdfEditorElement | null>(null);

    const attrs: Array<[keyof typeof props, string]> = [
      ['src', 'src'],
      ['tools', 'tools'],
      ['lang', 'lang'],
      ['theme', 'theme'],
      ['zoom', 'zoom'],
      ['licenseKey', 'license-key'],
      ['wasmUrl', 'wasm-url'],
    ];

    function syncAttributes(): void {
      const node = el.value;
      if (!node) return;
      for (const [prop, attr] of attrs) {
        const v = props[prop];
        if (v === undefined || v === null) node.removeAttribute(attr);
        else node.setAttribute(attr, String(v));
      }
    }

    const forward: Array<[string, (e: Event) => unknown]> = [
      ['ready', (e) => emit('ready', (e as CustomEvent).detail)],
      ['change', (e) => emit('change', (e as CustomEvent).detail)],
      ['save', (e) => emit('save', (e as CustomEvent<{ bytes: Uint8Array }>).detail.bytes)],
      ['error', (e) => emit('error', (e as CustomEvent).detail)],
      ['pagechange', (e) => emit('pagechange', (e as CustomEvent).detail)],
    ];

    onMounted(() => {
      const node = el.value;
      if (!node) return;
      for (const [name, fn] of forward) node.addEventListener(name, fn);
      syncAttributes();
      if (props.strings) node.strings = props.strings;
    });
    onBeforeUnmount(() => {
      const node = el.value;
      if (node) for (const [name, fn] of forward) node.removeEventListener(name, fn);
    });

    watch(() => attrs.map(([p]) => props[p]), syncAttributes);
    watch(
      () => props.strings,
      (s) => {
        if (el.value && s) el.value.strings = s;
      },
    );

    expose({
      load: (source: string | ArrayBuffer | Uint8Array, password?: string) => el.value!.load(source, password),
      save: () => el.value!.save(),
      setTool: (tool: string) => el.value?.setTool(tool),
      undo: () => el.value?.undo(),
      redo: () => el.value?.redo(),
      get element() {
        return el.value;
      },
    });

    return () => h('pdf-editor', { ref: el });
  },
});
</script>
