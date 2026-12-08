export type Lang = 'th' | 'en'

export interface NameWord {
  th: string
  en: string
  emoji?: string
}

export interface NamePools {
  adjective: NameWord[]
  animal: NameWord[]
  dessert: NameWord[]
}

export interface Question {
  id: string
  th: string
  en: string
}

export interface Prompt {
  th: string
  en: string
}

export interface Settings {
  site_title: string
  greeting_th: string
  greeting_en: string
  thanks_th: string
  thanks_en: string
}

export interface SiteConfig {
  settings: Settings
  questions: Question[]
  prompts: Prompt[]
  names: NamePools
}
