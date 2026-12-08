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

export const CONFIG_GRACE_MS = 2000

export interface SiteConfigState {
  config: SiteConfig
  ready: boolean
}

export function useSiteConfig(url: string | undefined = APPS_SCRIPT_URL): SiteConfigState {
  const [state, setState] = useState<SiteConfigState>({ config: defaults, ready: !url })
  useEffect(() => {
    if (!url) return
    let active = true
    const grace = setTimeout(() => setState((current) => ({ ...current, ready: true })), CONFIG_GRACE_MS)
    loadConfig(url).then((config) => {
      clearTimeout(grace)
      if (active) setState({ config, ready: true })
    })
    return () => {
      active = false
      clearTimeout(grace)
    }
  }, [url])
  return state
}
