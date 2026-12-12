// Pre-deploy guard: the exercise sheets are gitignored and must be present
// locally (public/sheets/hs26/) so that a deploy publishes them. Master
// solutions must never be published, so their presence aborts the deploy.
import { existsSync, readdirSync } from 'node:fs';

const dir = 'public/sheets/hs26';
const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.pdf')) : [];
const forbidden = files.filter((f) => !/^exercise-\d{2}\.pdf$/.test(f));
if (forbidden.length > 0) {
  console.error(
    `✗ Only exercise-NN.pdf may be published. Remove from ${dir}/: ${forbidden.join(', ')}`,
  );
  process.exit(1);
}
if (files.length === 0) {
  console.error(`✗ No exercise sheets in ${dir}/ — copy exercise-NN.pdf there before deploying.`);
  process.exit(1);
}
console.log(`✓ ${files.length} exercise-sheet PDFs will be published.`);
