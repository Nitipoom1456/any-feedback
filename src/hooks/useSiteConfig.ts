import { useEffect, useState } from 'react'
import { fetchConfig } from '../api/config'
import { APPS_SCRIPT_URL } from '../api/endpoint'
import type { SiteConfig } from '../content/types'

export function useSiteConfig(url: string | undefined = APPS_SCRIPT_URL): SiteConfig | null {
  const [config, setConfig] = useState<SiteConfig | null>(null)
  useEffect(() => {
    let active = true
    fetchConfig(url).then((loaded) => {
      if (active) setConfig(loaded)
    })
    return () => {
      active = false
    }
  }, [url])
  return config
}
