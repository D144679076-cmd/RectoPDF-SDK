import type { StringKey } from './i18n';

/** A toolbar tool. Later steps call `registerTool` to add their own. */
export interface ToolDef {
  id: string;
  /** Group name matched against the `tools` attribute (`view`, `text`, `annotate`, …). */
  group: string;
  /** Icon name known to `icon()`. */
  icon: string;
  label: StringKey;
  title: StringKey;
  /** Show the text label next to the icon. */
  showLabel?: boolean;
  /** Draw a separator before this button. */
  separatorBefore?: boolean;
  /** Single-key shortcut (lower-case, no modifier) that selects this tool outside text fields. */
  shortcut?: string;
}

const registry: ToolDef[] = [
  { id: 'select', group: 'view', icon: 'select', label: 'toolSelect', title: 'toolSelectTitle', shortcut: 'v' },
  { id: 'text', group: 'text', icon: 'text', label: 'toolText', title: 'toolTextTitle', showLabel: true },
  { id: 'annotate', group: 'annotate', icon: 'annotate', label: 'toolAnnotate', title: 'toolAnnotateTitle', showLabel: true, shortcut: 'a' },
  { id: 'forms', group: 'forms', icon: 'forms', label: 'toolForms', title: 'toolFormsTitle', showLabel: true },
  { id: 'redact', group: 'redact', icon: 'redact', label: 'toolRedact', title: 'toolRedactTitle', showLabel: true },
  { id: 'sign', group: 'sign', icon: 'sign', label: 'toolSign', title: 'toolSignTitle', showLabel: true },
];

/** Register a tool (idempotent per id). */
export function registerTool(def: ToolDef): void {
  const i = registry.findIndex((t) => t.id === def.id);
  if (i >= 0) registry[i] = def;
  else registry.push(def);
}

/** All registered tools, in registration order. */
export function registeredTools(): readonly ToolDef[] {
  return registry;
}

/** Parse the `tools` attribute: `null`/empty → all groups (returns `null`). */
export function parseToolGroups(attr: string | null): Set<string> | null {
  if (!attr || !attr.trim()) return null;
  return new Set(
    attr
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}

/** Tools enabled by a group filter (`null` = all). */
export function enabledTools(groups: Set<string> | null): ToolDef[] {
  return registry.filter((t) => groups === null || groups.has(t.group) || groups.has(t.id));
}
