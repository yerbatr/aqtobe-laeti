import { describe, expect, it } from 'vitest'
import { LOCATION_CONTENT } from '../data/locationContent'
import { LOCATIONS } from '../data/locations'
import { TOUR_STOPS } from '../data/tourStops'
import { LANGS, UI, format } from '../data/translations'

describe('translations', () => {
  it('every UI string exists and is non-empty in every language', () => {
    const keys = Object.keys(UI.kk) as (keyof typeof UI.kk)[]
    for (const lang of LANGS) {
      expect(Object.keys(UI[lang]).sort()).toEqual([...keys].sort())
      for (const k of keys) expect(String(UI[lang][k]).trim().length, `${lang}.${k}`).toBeGreaterThan(0)
    }
  })

  it('format() fills placeholders', () => {
    expect(format('{a} / {b}', { a: 1, b: 7 })).toBe('1 / 7')
  })
})

describe('location content', () => {
  it('covers all seven locations', () => {
    expect(LOCATIONS).toHaveLength(7)
    for (const loc of LOCATIONS) expect(LOCATION_CONTENT[loc.id]).toBeDefined()
  })

  for (const loc of LOCATIONS) {
    describe(loc.id, () => {
      const c = LOCATION_CONTENT[loc.id]
      it('has 3–5 features and the same list length in every language', () => {
        const n = c.features.kk.length
        expect(n).toBeGreaterThanOrEqual(3)
        expect(n).toBeLessThanOrEqual(5)
        for (const lang of LANGS) expect(c.features[lang]).toHaveLength(n)
        for (const lang of LANGS) expect(c.materials[lang]).toHaveLength(c.materials.kk.length)
      })
      it('has text for every field in every language', () => {
        for (const lang of LANGS) {
          for (const field of [c.name, c.category, c.description, c.tourCaption]) expect(field[lang].trim()).not.toBe('')
        }
      })
      it('has localized text for every camera detail', () => {
        for (const d of loc.details) {
          const text = c.details[d.id]
          expect(text, d.id).toBeDefined()
          for (const lang of LANGS) expect(text[lang].trim()).not.toBe('')
        }
      })
    })
  }
})

describe('guided tour', () => {
  it('has 5–7 stops that point to real, distinct locations', () => {
    expect(TOUR_STOPS.length).toBeGreaterThanOrEqual(5)
    expect(TOUR_STOPS.length).toBeLessThanOrEqual(7)
    const ids = new Set(LOCATIONS.map((l) => l.id))
    for (const s of TOUR_STOPS) {
      expect(ids.has(s.locationId)).toBe(true)
      expect(s.duration).toBeGreaterThan(0)
    }
    expect(new Set(TOUR_STOPS.map((s) => s.locationId)).size).toBe(TOUR_STOPS.length)
  })
})
