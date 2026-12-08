import { useEffect, useState } from 'react'
import { fetchConfig } from '../api/config'
import { APPS_SCRIPT_URL } from '../api/endpoint'
import { defaults } from '../content/defaults'
import type { SiteConfig } from '../content/types'

const loads = new Map<string, Promise<SiteConfig>>()

function loadConfig(url: string): Promise<SiteConfig> {
  const existing = loads.get(url)
  if (existing) return existing
  const pending = fetchConfig(url)
  loads.set(url, pending)
  return pending
}

export function useSiteConfig(url: string | undefined = APPS_SCRIPT_URL): SiteConfig {
  const [config, setConfig] = useState<SiteConfig>(defaults)
  useEffect(() => {
    if (!url) return
    let active = true
    loadConfig(url).then((loaded) => {
      if (active) setConfig(loaded)
    })
    return () => {
      active = false
    }
  }, [url])
  return config
}
