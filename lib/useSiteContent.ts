'use client'

import { useEffect, useState } from 'react'
import { getSiteContent } from './api'
import { DEFAULT_SITE_CONTENT } from './catalog'
import type { SiteContent } from './types'

/**
 * Shared storefront copy. One fetch per page load — the header, hero, lookbook,
 * club band and footer all subscribe to the same cached payload, and the admin
 * panel primes the cache after a save so edits show up without a reload.
 */
let cache: SiteContent | null = null
let inflight: Promise<SiteContent> | null = null
const listeners = new Set<(content: SiteContent) => void>()

function publish(content: SiteContent) {
  cache = content
  listeners.forEach((listener) => listener(content))
  return content
}

function load(): Promise<SiteContent> {
  if (cache) return Promise.resolve(cache)
  if (!inflight) {
    inflight = getSiteContent()
      .then(publish)
      .finally(() => {
        inflight = null
      })
  }
  return inflight
}

/** Push fresh content to every mounted subscriber (used after an admin save). */
export function primeSiteContent(content: SiteContent) {
  publish(content)
}

export function useSiteContent(fallback: SiteContent = DEFAULT_SITE_CONTENT): SiteContent {
  const [content, setContent] = useState<SiteContent>(cache ?? fallback)

  useEffect(() => {
    let alive = true
    load().then((next) => {
      if (alive) setContent(next)
    })
    const listener = (next: SiteContent) => setContent(next)
    listeners.add(listener)
    return () => {
      alive = false
      listeners.delete(listener)
    }
  }, [])

  return content
}
