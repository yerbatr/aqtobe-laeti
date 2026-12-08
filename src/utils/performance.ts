import type { Quality } from '../store/worldStore'

export interface QualityProfile {
  dpr: [number, number]
  shadows: boolean
  shadowMapSize: number
  /** Multiplier for vegetation / rock counts. */
  density: number
  /** Animated water and flickering fires. */
  animate: boolean
  /** Point lights inside forges and kilns. */
  fireLights: boolean
  antialias: boolean
  /** Miniature (tilt-shift) blur at the top and bottom of the view, like a macro photo of a model. */
  tiltShift: boolean
}

export const QUALITY_PROFILES: Record<Quality, QualityProfile> = {
  low: { dpr: [0.75, 1], shadows: false, shadowMapSize: 512, density: 0.4, animate: false, fireLights: false, antialias: false, tiltShift: false },
  medium: { dpr: [1, 1.5], shadows: true, shadowMapSize: 1024, density: 0.7, animate: true, fireLights: true, antialias: true, tiltShift: false },
  high: { dpr: [1, 1.5], shadows: true, shadowMapSize: 2048, density: 1, animate: true, fireLights: true, antialias: true, tiltShift: true },
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export function isCoarsePointer() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches
}

export function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

/** Shared mutable camera telemetry written in the render loop, read by the minimap. No React state. */
export const cameraTelemetry = { x: 0, z: 0, tx: 0, tz: 0, version: 0 }
