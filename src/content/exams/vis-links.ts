/**
 * Links into the VIS Community Solutions exam portal (ETH login required).
 *
 * The portal's per-exam URLs contain an opaque id that is only visible when
 * logged in, so they cannot be derived. To deep-link an exam, open it on
 * https://exams.vis.ethz.ch/category/DiskreteMathematik and paste the URL
 * (`https://exams.vis.ethz.ch/exams/<id>.pdf`) below. Exams without an entry
 * link to the category page.
 */
export const VIS_CATEGORY_URL = 'https://exams.vis.ethz.ch/category/DiskreteMathematik';

export const VIS_EXAM_URLS: Readonly<Record<string, string>> = {
  FS26: 'https://exams.vis.ethz.ch/exams/pl0lypz4.pdf',
  HS25: 'https://exams.vis.ethz.ch/exams/t1nyufc6.pdf',
  FS25: 'https://exams.vis.ethz.ch/exams/ds8vrpjr.pdf',
  HS24: 'https://exams.vis.ethz.ch/exams/h1cr1i7i.pdf',
  FS24: 'https://exams.vis.ethz.ch/exams/j3t8gtp0.pdf',
  HS23: 'https://exams.vis.ethz.ch/exams/m8d421a3.pdf',
  FS23: 'https://exams.vis.ethz.ch/exams/3gaoft3n.pdf',
  HS22: 'https://exams.vis.ethz.ch/exams/r5ta9lbe.pdf',
  FS22: 'https://exams.vis.ethz.ch/exams/yi90frlo.pdf',
  HS21: 'https://exams.vis.ethz.ch/exams/iqd9ln0e.pdf',
};

/** Best available VIS link for an exam id (falls back to the category). */
export function visUrl(examId: string): string {
  return VIS_EXAM_URLS[examId] ?? VIS_CATEGORY_URL;
}

/** Whether `visUrl` points at the specific exam rather than the category. */
export function hasDirectVisUrl(examId: string): boolean {
  return examId in VIS_EXAM_URLS;
}
