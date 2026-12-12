import { isStaleChunkError } from './stale-chunk';

describe('isStaleChunkError', () => {
  it('recognises the dynamic-import failures of all major browsers', () => {
    for (const message of [
      'Failed to fetch dynamically imported module: https://discpass.ch/chunk-ABC.js',
      'error loading dynamically imported module: https://discpass.ch/chunk-ABC.js',
      'Importing a module script failed.',
      "'text/html' is not a valid JavaScript MIME type.",
    ]) {
      expect(isStaleChunkError(new TypeError(message))).toBe(true);
    }
  });

  it('ignores ordinary errors', () => {
    expect(isStaleChunkError(new Error('Cannot match any routes'))).toBe(false);
    expect(isStaleChunkError(undefined)).toBe(false);
  });
});
