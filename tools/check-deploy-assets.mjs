// Pre-deploy guard (also run by the CI deploy job): the exercise sheets must
// be present in public/sheets/hs26/, and nothing but the problem sheets
// exercise-NN.pdf may be there. Master solutions must never be published.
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
  console.error(`✗ No exercise sheets in ${dir}/ — add exercise-NN.pdf there before deploying.`);
  process.exit(1);
}
console.log(`✓ ${files.length} exercise-sheet PDFs will be published.`);
