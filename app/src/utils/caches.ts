/**
 * Service-worker cache hygiene.
 *
 * The runtime caches hold responses fetched *as the signed-in user* — images of
 * their records, and anything else you add a runtime rule for. On a shared
 * device (a shared tablet, a kiosk, a hot-desked terminal) those outlive the
 * session unless
 * something clears them, so logout does.
 *
 * The precache is deliberately left alone: it holds the app shell, which is
 * identical for every user and expensive to re-download.
 */

/**
 * Runtime caches to drop on logout — names must match the `cacheName` values in
 * vite.config.ts. Add yours here when you add a rule that caches user data.
 * ('brand-config' and 'static-resources' are identical for every user and stay.)
 */
const USER_DATA_CACHES = ['images']

export async function clearUserCaches(): Promise<void> {
  if (typeof caches === 'undefined') return
  try {
    await Promise.all(USER_DATA_CACHES.map((name) => caches.delete(name)))
  } catch {
    // Storage evicted or unavailable — nothing to clear.
  }
}
