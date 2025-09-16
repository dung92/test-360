
import { HotspotData, SceneData } from '../types'
import ClickToPlaceHotspot from './ClickToPlaceHotspot'

type Props = {
  scene: SceneData
  onUpdateScene: (scene: SceneData) => void
}

export default function FloorplanEditor({ scene, onUpdateScene }: Props) {
  const addHotspot = (hotspot: HotspotData) => {
    onUpdateScene({ ...scene, hotspots: [...scene.hotspots, hotspot] })
  }

  return (
    <div>
      <h3>Floorplan Editor - {scene.id}</h3>
      <ClickToPlaceHotspot onPlace={addHotspot} />
    </div>
  )
}