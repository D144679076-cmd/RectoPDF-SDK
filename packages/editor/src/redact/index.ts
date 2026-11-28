import css from '../annot/annot.css?inline';
import redactCss from './redact.css?inline';
import type { Feature, FeatureHost } from '../features';
import { RedactController } from './controller';

/** Entry point of the lazily loaded Redact module. */
export function create(host: FeatureHost): Feature {
  host.addStyles(css);
  host.addStyles(redactCss);
  return new RedactController(host);
}
