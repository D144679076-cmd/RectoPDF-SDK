import css from '../annot/annot.css?inline';
import formsCss from './forms.css?inline';
import type { Feature, FeatureHost } from '../features';
import { FormsController } from './controller';

/** Entry point of the lazily loaded Forms module. */
export function create(host: FeatureHost): Feature {
  host.addStyles(css);
  host.addStyles(formsCss);
  return new FormsController(host);
}
