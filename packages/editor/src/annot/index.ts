import css from './annot.css?inline';
import type { Feature, FeatureHost } from '../features';
import { AnnotController } from './controller';

/** Entry point of the lazily loaded Annotate module. */
export function create(host: FeatureHost): Feature {
  host.addStyles(css);
  return new AnnotController(host);
}
