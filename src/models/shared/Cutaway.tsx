import type { LocationId } from '../../data/locations'
import { useWorld } from '../../store/worldStore'
import type { Builder } from '../../utils/builder'
import { Built, useBuilt } from './Built'

/**
 * Roof covering that lifts away (hides) while its building is selected, so the
 * open-front interior can be seen from the focus camera. The frame stays.
 */
export function CutawayRoof({ id, build }: { id: LocationId; build: (b: Builder) => void }) {
  const parts = useBuilt(build)
  const open = useWorld((s) => s.selectedId === id)
  return (
    <group visible={!open}>
      <Built parts={parts} />
    </group>
  )
}
