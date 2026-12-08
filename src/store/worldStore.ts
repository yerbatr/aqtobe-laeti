import { create } from 'zustand'
import { LOCATION_BY_ID, type LocationId } from '../data/locations'
import { TOUR_STOPS } from '../data/tourStops'
import type { Lang } from '../data/translations'
import { LANGS } from '../data/translations'

export type Quality = 'low' | 'medium' | 'high'

export type CameraRequest =
  | { seq: number; kind: 'home' }
  | { seq: number; kind: 'location'; id: LocationId }
  | { seq: number; kind: 'detail'; id: LocationId; detailId: string }

export interface TourState {
  active: boolean
  index: number
  playing: boolean
}

export interface WorldState {
  lang: Lang
  quality: Quality
  labels: boolean
  entered: boolean
  sceneReady: boolean
  selectedId: LocationId | null
  hoveredId: LocationId | null
  activeDetail: string | null
  navigatorOpen: boolean
  dialog: 'about' | 'settings' | null
  tour: TourState
  camera: CameraRequest

  setLang: (lang: Lang) => void
  setQuality: (q: Quality) => void
  toggleLabels: () => void
  enter: () => void
  setSceneReady: () => void
  select: (id: LocationId) => void
  focusDetail: (id: LocationId, detailId: string) => void
  setHovered: (id: LocationId | null) => void
  goHome: () => void
  setNavigatorOpen: (open: boolean) => void
  setDialog: (d: WorldState['dialog']) => void
  startTour: () => void
  stopTour: () => void
  goToStop: (index: number) => void
  nextStop: () => void
  prevStop: () => void
  setTourPlaying: (playing: boolean) => void
}

const STORAGE_KEY = 'aktobe-laeti:prefs'

function loadPrefs(): { lang: Lang; quality: Quality; labels: boolean } {
  const fallback = {
    lang: 'kk' as Lang,
    quality: 'medium' as Quality,
    // Name labels crowd small screens; numbers alone are shown there by default.
    labels: !(typeof window !== 'undefined' && window.matchMedia?.('(max-width: 760px)').matches),
  }
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (!raw) return fallback
    const p = JSON.parse(raw) as Partial<typeof fallback>
    return {
      lang: LANGS.includes(p.lang as Lang) ? (p.lang as Lang) : fallback.lang,
      quality: ['low', 'medium', 'high'].includes(p.quality as string) ? (p.quality as Quality) : fallback.quality,
      labels: typeof p.labels === 'boolean' ? p.labels : fallback.labels,
    }
  } catch {
    return fallback
  }
}

export function parseLocationHash(hash: string): { id: LocationId; detailId?: string } | null {
  const clean = hash.replace(/^#/, '').trim()
  if (!clean) return null
  const [rawId, rawDetail] = clean.split('/').map((s) => {
    try {
      return decodeURIComponent(s)
    } catch {
      return s
    }
  })
  if (!(rawId in LOCATION_BY_ID)) return null
  const loc = LOCATION_BY_ID[rawId as LocationId]
  if (rawDetail && loc.details.some((d) => d.id === rawDetail)) return { id: loc.id, detailId: rawDetail }
  return { id: loc.id }
}

export function formatLocationHash(id: LocationId | null, detailId: string | null): string {
  if (!id) return ''
  return detailId ? `#${id}/${detailId}` : `#${id}`
}

let seq = 0
const next = () => ++seq
const initialHash = typeof window !== 'undefined' ? parseLocationHash(window.location.hash) : null

export const useWorld = create<WorldState>()((set, get) => ({
  ...loadPrefs(),
  entered: false,
  sceneReady: false,
  selectedId: initialHash?.id ?? null,
  hoveredId: null,
  activeDetail: initialHash?.detailId ?? null,
  navigatorOpen: false,
  dialog: null,
  tour: { active: false, index: 0, playing: false },
  camera: { seq: 0, kind: 'home' },

  setLang: (lang) => set({ lang }),
  setQuality: (quality) => set({ quality }),
  toggleLabels: () => set((s) => ({ labels: !s.labels })),
  enter: () => {
    const { selectedId, activeDetail } = get()
    const camera: CameraRequest = selectedId
      ? activeDetail
        ? { seq: next(), kind: 'detail', id: selectedId, detailId: activeDetail }
        : { seq: next(), kind: 'location', id: selectedId }
      : { seq: next(), kind: 'home' }
    set({ entered: true, camera })
  },
  setSceneReady: () => {
    if (!get().sceneReady) set({ sceneReady: true })
  },
  select: (id) => {
    const { tour } = get()
    // Selecting something off-route ends the tour; selecting the current stop keeps it.
    const onRoute = tour.active && TOUR_STOPS[tour.index]?.locationId === id
    set({
      selectedId: id,
      activeDetail: null,
      navigatorOpen: false,
      camera: { seq: next(), kind: 'location', id },
      tour: onRoute ? tour : { active: false, index: 0, playing: false },
    })
  },
  focusDetail: (id, detailId) =>
    set((s) => ({
      selectedId: id,
      activeDetail: detailId,
      camera: { seq: next(), kind: 'detail', id, detailId },
      tour: { ...s.tour, playing: false },
    })),
  setHovered: (hoveredId) => {
    if (get().hoveredId !== hoveredId) set({ hoveredId })
  },
  goHome: () =>
    set({
      selectedId: null,
      activeDetail: null,
      camera: { seq: next(), kind: 'home' },
      tour: { active: false, index: 0, playing: false },
    }),
  setNavigatorOpen: (navigatorOpen) => set({ navigatorOpen }),
  setDialog: (dialog) => set({ dialog }),

  startTour: () => {
    const first = TOUR_STOPS[0].locationId
    set({
      tour: { active: true, index: 0, playing: true },
      selectedId: first,
      activeDetail: null,
      navigatorOpen: false,
      dialog: null,
      camera: { seq: next(), kind: 'location', id: first },
    })
  },
  stopTour: () => set((s) => ({ tour: { active: false, index: 0, playing: false }, selectedId: s.selectedId })),
  goToStop: (index) => {
    const i = Math.max(0, Math.min(TOUR_STOPS.length - 1, index))
    const id = TOUR_STOPS[i].locationId
    set((s) => ({
      tour: { ...s.tour, active: true, index: i },
      selectedId: id,
      activeDetail: null,
      camera: { seq: next(), kind: 'location', id },
    }))
  },
  nextStop: () => {
    const { tour, goToStop } = get()
    if (tour.index >= TOUR_STOPS.length - 1) {
      set({ tour: { ...tour, playing: false } })
      return
    }
    goToStop(tour.index + 1)
  },
  prevStop: () => get().goToStop(get().tour.index - 1),
  setTourPlaying: (playing) => set((s) => ({ tour: { ...s.tour, playing } })),
}))

// Persist the visitor's preferences.
useWorld.subscribe((s, prev) => {
  if (s.lang !== prev.lang || s.quality !== prev.quality || s.labels !== prev.labels) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ lang: s.lang, quality: s.quality, labels: s.labels }))
    } catch {
      /* storage unavailable (private mode) — preferences simply aren't remembered */
    }
  }
  if (typeof window !== 'undefined' && (s.selectedId !== prev.selectedId || s.activeDetail !== prev.activeDetail)) {
    const hash = formatLocationHash(s.selectedId, s.activeDetail)
    if (window.location.hash !== hash) {
      window.history.replaceState(null, '', hash || `${window.location.pathname}${window.location.search}`)
    }
  }
})

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    const parsed = parseLocationHash(window.location.hash)
    const s = useWorld.getState()
    if (!parsed) {
      if (s.selectedId !== null) s.goHome()
      return
    }
    if (parsed.detailId) s.focusDetail(parsed.id, parsed.detailId)
    else s.select(parsed.id)
  })
}
