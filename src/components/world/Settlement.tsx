import { useFrame } from '@react-three/fiber'
import type { ComponentType } from 'react'
import { LOCATIONS, type LocationId } from '../../data/locations'
import { Bathhouse } from '../../models/bathhouse/Bathhouse'
import { BlacksmithWorkshop } from '../../models/blacksmith/BlacksmithWorkshop'
import { EnclosedCourtyard } from '../../models/courtyard/EnclosedCourtyard'
import { BackgroundBuildings } from '../../models/filler/BackgroundBuildings'
import { JewelryWorkshop } from '../../models/jewelry/JewelryWorkshop'
import { PotteryWorkshop } from '../../models/pottery/PotteryWorkshop'
import { ResidentialHouse } from '../../models/residence/ResidentialHouse'
import { RiverWater, ZhaiyqRiver } from '../../models/river/ZhaiyqRiver'
import { EmberAnimator } from '../../models/shared/Fire'
import { getWaterMaterials } from '../../models/shared/materials'
import { useWorld } from '../../store/worldStore'
import { QUALITY_PROFILES } from '../../utils/performance'
import { Ground } from './Ground'
import { DetailCallouts, Hotspots } from './Hotspots'
import { PathNetwork } from './PathNetwork'
import { Selectable } from './Selectable'
import { Smoke } from './Smoke'
import { Vegetation } from './Vegetation'

const MODELS: Record<Exclude<LocationId, 'river'>, ComponentType> = {
  bathhouse: Bathhouse,
  blacksmith: BlacksmithWorkshop,
  jewelry: JewelryWorkshop,
  pottery: PotteryWorkshop,
  residence: ResidentialHouse,
  courtyard: EnclosedCourtyard,
}

/** Scrolls the shared water normal maps — one cheap uniform update per frame. */
function WaterAnimator() {
  const animate = useWorld((s) => QUALITY_PROFILES[s.quality].animate)
  useFrame((_, delta) => {
    if (!animate) return
    const { river, pool } = getWaterMaterials()
    river.normalMap!.offset.y -= delta * 0.022
    river.normalMap!.offset.x += delta * 0.004
    pool.normalMap!.offset.x += delta * 0.01
    pool.normalMap!.offset.y += delta * 0.006
  })
  return null
}

/** Signals that the first frame has rendered so the loading screen can offer "Explore". */
function ReadySignal() {
  const setSceneReady = useWorld((s) => s.setSceneReady)
  useFrame(() => setSceneReady())
  return null
}

export function Settlement() {
  return (
    <group>
      <Ground />
      <PathNetwork />
      <RiverWater />
      <Vegetation />
      <BackgroundBuildings />
      {LOCATIONS.map((loc) => {
        if (loc.id === 'river') {
          return (
            <Selectable key={loc.id} loc={loc} hitHeight={2} ring={false}>
              <ZhaiyqRiver origin={loc.position} />
            </Selectable>
          )
        }
        const Model = MODELS[loc.id]
        return (
          <Selectable key={loc.id} loc={loc}>
            <group position={[loc.inner[0], 0, loc.inner[1]]}>
              <Model />
            </group>
          </Selectable>
        )
      })}
      <Smoke />
      <Hotspots />
      <DetailCallouts />
      <WaterAnimator />
      <EmberAnimator />
      <ReadySignal />
    </group>
  )
}
