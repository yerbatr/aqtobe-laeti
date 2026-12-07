import type { LocationId } from './locations'

export interface TourStop {
  locationId: LocationId
  /** Seconds before auto-advancing while the tour is playing. */
  duration: number
}

/** Guided route: bathhouse → craft street → homes → the river. */
export const TOUR_STOPS: TourStop[] = [
  { locationId: 'bathhouse', duration: 16 },
  { locationId: 'blacksmith', duration: 13 },
  { locationId: 'jewelry', duration: 13 },
  { locationId: 'pottery', duration: 13 },
  { locationId: 'residence', duration: 13 },
  { locationId: 'courtyard', duration: 13 },
  { locationId: 'river', duration: 15 },
]
