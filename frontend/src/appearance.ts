export type BackgroundPreset =
  | 'void'
  | 'grid'
  | 'nebula'
  | 'energy'
  | 'emerald'

export type ColorPalette =
  | 'electric'
  | 'nebula'
  | 'emerald'
  | 'solar'

export interface AppearanceSettings {
  background: BackgroundPreset
  palette: ColorPalette
  lighting: number
  showGrid: boolean
  showParticles: boolean
  customBackground: string | null
  customAccent: string | null
  backgroundStyle: 'solid' | 'gradient'
  gradientStart: string
  gradientEnd: string
  gradientAngle: number
  nodeStyle: 'minimal' | 'balanced' | 'detailed'
}

export const defaultAppearance: AppearanceSettings = {
  nodeStyle: 'balanced',
  background: 'void',
  palette: 'electric',
  lighting: 65,
  showGrid: false,
  showParticles: true,
  customBackground: null,
  customAccent: null,
  backgroundStyle: 'solid',
  gradientStart: '#05070d',
  gradientEnd: '#192b4d',
  gradientAngle: 135,
}

export const backgroundColors: Record<BackgroundPreset, string> = {
  void: '#05070d',
  grid: '#080e20',
  nebula: '#190c2b',
  energy: '#1e090e',
  emerald: '#041a16',
}

export const paletteColors: Record<ColorPalette, string> = {
  electric: '#22d3ee',
  nebula: '#c084fc',
  emerald: '#34d399',
  solar: '#fbbf24',
}
