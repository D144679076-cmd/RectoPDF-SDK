/**
 * Test harness page. Mirrors how an integrator embeds <pdf-editor>:
 * query parameters become attributes; component events are appended to a
 * (visually hidden) log so UI tests can read them from the DOM.
 * Test code never touches the element's methods — see e2e/README.
 */
import '../src/index';

declare const __PDFE_LICENSE_KEY__: string;

const params = new URLSearchParams(location.search);
const el = document.getElementById('editor') as HTMLElement;
// `?free=1` runs unlicensed (Free tier) to test licence-gated features.
if (!params.has('free') && !params.has('license-key')) el.setAttribute('license-key', __PDFE_LICENSE_KEY__);
for (const name of ['src', 'tools', 'lang', 'theme', 'zoom', 'license-key', 'wasm-url', 'render-worker']) {
  const v = params.get(name);
  if (v !== null) el.setAttribute(name, v);
}

// `?gate=allow|deny|throw` wires the host `beforeEdit` hook (a host-side quota check stand-in).
// Every call is logged as `before-edit: <docHash> <fileName>`.
const gate = params.get('gate');
if (gate !== null) {
  (el as unknown as { beforeEdit: unknown }).beforeEdit = (ctx: { docHash: string; fileName?: string }) => {
    note('before-edit', `${ctx.docHash} ${ctx.fileName ?? ''}`);
    if (gate === 'throw') throw new Error('quota unreachable');
    return gate === 'allow';
  };
}

const log = document.getElementById('event-log') as HTMLElement;
function note(type: string, detail: string): void {
  const li = document.createElement('li');
  li.dataset['event'] = type;
  li.textContent = detail ? `${type}: ${detail}` : type;
  log.append(li);
}
el.addEventListener('ready', (e) => note('ready', String((e as CustomEvent).detail.pageCount)));
el.addEventListener('pagechange', (e) => note('pagechange', String((e as CustomEvent).detail.page)));
el.addEventListener('change', (e) => note('change', JSON.stringify((e as CustomEvent).detail)));
el.addEventListener('save', (e) => note('save', `${(e as CustomEvent).detail.bytes.length} bytes`));
el.addEventListener('error', (e) => note('error', (e as CustomEvent).detail.code));
el.addEventListener('edit-blocked', (e) => note('edit-blocked', (e as CustomEvent).detail.reason));
