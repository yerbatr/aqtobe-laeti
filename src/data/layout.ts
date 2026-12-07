/**
 * Settlement layout: street network and the secondary (non-interactive)
 * buildings that make the seven modules read as one town.
 */
export interface PathDef {
  points: [number, number][]
  width: number
}

export const PATHS: PathDef[] = [
  // Main street (north row), running east to the river landing.
  { points: [[-48, -6.5], [-36, -6], [-22, -6.6], [-8, -5.8], [4, -6.2], [16, -5.6], [26, -4.6], [30.5, -4]], width: 3.6 },
  // Southern street (south row).
  { points: [[-48, 20.5], [-34, 20], [-20, 20.8], [-6, 20.2], [6, 20.8], [18, 20.2], [26, 19]], width: 3.2 },
  // North–south lane through the centre, continuing out of town.
  { points: [[-1.5, -40], [-1.8, -28], [-1.2, -16], [-2, -6], [-1.5, 6], [-2.2, 20.5], [-1.4, 32], [-2, 40]], width: 3 },
  // Spurs to the module entrances.
  { points: [[-25, -6.4], [-25, -12.5]], width: 2.2 },
  { points: [[-10.6, -6], [-10.6, -13]], width: 2 },
  { points: [[11, -5.8], [11, -9.5]], width: 2.4 },
  { points: [[-26, 20.6], [-26, 13]], width: 2.2 },
  { points: [[-11.8, 20.4], [-11.8, 13.5]], width: 2 },
  { points: [[7.5, 20.6], [7.5, 16]], width: 2.6 },
  // Lane west of the pottery to the outer gardens.
  { points: [[-36, -6], [-37, 4], [-36.5, 20]], width: 2 },
]

export interface FillerDef {
  kind: 'house' | 'compound' | 'shed'
  position: [number, number]
  size: [number, number]
  rotationY: number
  seed: number
}

export const FILLERS: FillerDef[] = [
  { kind: 'house', position: [-38, -18], size: [6, 5], rotationY: 0, seed: 1 },
  { kind: 'compound', position: [-42.5, 10], size: [7, 8], rotationY: 0, seed: 2 },
  { kind: 'house', position: [22.5, 9.5], size: [6, 5], rotationY: 0, seed: 3 },
  { kind: 'shed', position: [-18, -27], size: [4.5, 3.5], rotationY: 0.1, seed: 4 },
  { kind: 'house', position: [6, -28], size: [5.5, 4.5], rotationY: -0.08, seed: 5 },
  { kind: 'shed', position: [-30, 29], size: [4, 3.5], rotationY: 0, seed: 6 },
  { kind: 'house', position: [10, 30], size: [6, 5], rotationY: 0.06, seed: 7 },
  { kind: 'compound', position: [-14, 31], size: [9, 7], rotationY: 0, seed: 8 },
]

/** Small cultivated plots outside the core. */
export const GARDENS: { position: [number, number]; size: [number, number] }[] = [
  { position: [-41, -30], size: [9, 6] },
  { position: [22, 31], size: [8, 6] },
  { position: [-41, 30], size: [7, 6] },
]

/** Village well in the central square. */
export const WELL_POSITION: [number, number] = [-5.5, -9.6]
