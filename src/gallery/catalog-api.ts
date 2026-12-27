import { bundledCatalog } from '../catalog/library'
import type { Snapshot } from '../catalog/types'
import { parseSnapshot } from '../catalog/validate'

export async function fetchCatalog(
  mode: 'local' | 'auto' | 'manual',
  signal: AbortSignal,
): Promise<Snapshot> {
  let path = 'whale-gallery/catalog'
  if (mode === 'manual') path += '/refresh'
  if (mode === 'auto') path += '/refresh?auto=1'
  const response = await fetch(new URL(path, document.baseURI), {
    method: mode === 'local' ? 'GET' : 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    signal,
  })
  if (!response.ok) throw new Error('Catalog unavailable')
  return parseSnapshot(await response.json(), bundledCatalog)
}
