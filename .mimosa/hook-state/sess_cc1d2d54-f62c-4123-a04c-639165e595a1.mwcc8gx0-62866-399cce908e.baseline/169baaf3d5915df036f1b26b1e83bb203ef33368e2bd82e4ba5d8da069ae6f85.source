import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

/**
 * Cloudflare Workers deployment config.
 *
 * staticAssetsIncrementalCache: serves pre-rendered pages from the Workers
 * static-assets binding (the same ASSETS binding that serves JS/CSS).
 * This is required for guide/article routes to work on CF Workers — without
 * it, ISR falls back to runtime fs reads which are unavailable in Workers.
 *
 * Pair this with `dynamic = 'force-static'` and NO `revalidate` on all
 * pages that read content from the filesystem (guides, homepage).
 * See PITFALLS.md → "Cloudflare Workers: guide routes 404".
 *
 * The stock override logs an ERROR on every runtime set()/delete() attempt
 * ("Failed to set to read-only cache"). This site is force-static with no
 * revalidation, so those writes are never needed — but Next still attempts
 * fetch-cache writes at runtime (e.g. /api/news), which flooded the
 * Cloudflare Workers error graph with dozens of benign error lines a day.
 * The wrapper below keeps asset reads identical and silences write attempts.
 */
const silentStaticAssetsCache = {
  // MUST stay exactly 'cf-static-assets-incremental-cache': the deploy step
  // (populate-cache.js) switches on this name to copy .open-next/cache into
  // the static assets — any other value skips population and guide pages 404.
  name: 'cf-static-assets-incremental-cache',
  // Signature mirrors the stock override (its generic keeps assignability to
  // OpenNext's IncrementalCache without importing transitive types).
  get<CacheType extends 'cache' | 'fetch' | 'composable' = 'cache'>(
    key: string,
    cacheType?: CacheType
  ) {
    return staticAssetsIncrementalCache.get(key, cacheType);
  },
  async set() {
    // Read-only by design: runtime cache writes are intentionally dropped.
  },
  async delete() {
    // Read-only by design.
  },
};

export default defineCloudflareConfig({
  incrementalCache: silentStaticAssetsCache,
});
