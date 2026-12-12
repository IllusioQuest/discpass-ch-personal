/**
 * After a deploy, the build's lazily loaded chunks get new file names and the
 * old ones disappear. A tab that is still running the previous version then
 * fails to load its next route: the server answers the missing chunk with
 * index.html (SPA fallback), and the dynamic import throws. These are the
 * messages browsers use for that failure.
 */
const STALE_CHUNK_PATTERNS = [
  /failed to fetch dynamically imported module/i, // Chromium
  /error loading dynamically imported module/i, // Firefox
  /importing a module script failed/i, // Safari
  /is not a valid javascript mime type/i,
  /loading chunk [\w-]+ failed/i,
];

/** True if `error` is a failed load of a (presumably outdated) lazy chunk. */
export function isStaleChunkError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? `${error.name}: ${error.message}`
      : typeof error === 'string'
        ? error
        : '';
  return STALE_CHUNK_PATTERNS.some((pattern) => pattern.test(message));
}
