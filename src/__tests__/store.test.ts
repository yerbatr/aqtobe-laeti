import { beforeEach, describe, expect, it } from 'vitest'
import { TOUR_STOPS } from '../data/tourStops'
import { formatLocationHash, parseLocationHash, useWorld } from '../store/worldStore'

describe('deep-link hash helpers', () => {
  it('parses valid location and detail hashes', () => {
    expect(parseLocationHash('#bathhouse')).toEqual({ id: 'bathhouse' })
    expect(parseLocationHash('#bathhouse/pool')).toEqual({ id: 'bathhouse', detailId: 'pool' })
    expect(parseLocationHash('pottery/kiln')).toEqual({ id: 'pottery', detailId: 'kiln' })
  })

  it('ignores invalid detail ids and unknown locations', () => {
    expect(parseLocationHash('#bathhouse/nonexistent')).toEqual({ id: 'bathhouse' })
    expect(parseLocationHash('#unknown')).toBeNull()
    expect(parseLocationHash('')).toBeNull()
  })

  it('formats hashes consistently', () => {
    expect(formatLocationHash(null, null)).toBe('')
    expect(formatLocationHash('jewelry', null)).toBe('#jewelry')
    expect(formatLocationHash('jewelry', 'bench')).toBe('#jewelry/bench')
  })
})

describe('worldStore navigation and tour flow', () => {
  beforeEach(() => {
    useWorld.getState().goHome()
    useWorld.setState({ entered: false, navigatorOpen: false, dialog: null, activeDetail: null, selectedId: null })
  })

  it('enters directly to a pre-selected location when present', () => {
    useWorld.setState({ selectedId: 'bathhouse', activeDetail: 'pool' })
    useWorld.getState().enter()
    const s = useWorld.getState()
    expect(s.entered).toBe(true)
    expect(s.camera).toMatchObject({ kind: 'detail', id: 'bathhouse', detailId: 'pool' })
  })

  it('selects, focuses details, and returns home', () => {
    useWorld.getState().enter()
    useWorld.getState().select('blacksmith')
    expect(useWorld.getState().selectedId).toBe('blacksmith')
    expect(useWorld.getState().camera.kind).toBe('location')

    useWorld.getState().focusDetail('blacksmith', 'forge')
    expect(useWorld.getState().activeDetail).toBe('forge')
    expect(useWorld.getState().camera).toMatchObject({ kind: 'detail', id: 'blacksmith', detailId: 'forge' })

    useWorld.getState().goHome()
    expect(useWorld.getState().selectedId).toBeNull()
    expect(useWorld.getState().activeDetail).toBeNull()
    expect(useWorld.getState().camera.kind).toBe('home')
  })

  it('advances, clamps, and pauses tour stops', () => {
    useWorld.getState().startTour()
    expect(useWorld.getState().tour).toEqual({ active: true, index: 0, playing: true })
    expect(useWorld.getState().selectedId).toBe(TOUR_STOPS[0].locationId)

    useWorld.getState().nextStop()
    expect(useWorld.getState().tour.index).toBe(1)
    expect(useWorld.getState().selectedId).toBe(TOUR_STOPS[1].locationId)

    useWorld.getState().prevStop()
    expect(useWorld.getState().tour.index).toBe(0)

    useWorld.getState().goToStop(TOUR_STOPS.length - 1)
    useWorld.getState().nextStop()
    expect(useWorld.getState().tour.index).toBe(TOUR_STOPS.length - 1)
    expect(useWorld.getState().tour.playing).toBe(false)

    // Selecting an off-route location ends the active tour.
    useWorld.getState().select(TOUR_STOPS[0].locationId)
    expect(useWorld.getState().tour.active).toBe(false)
  })
})
