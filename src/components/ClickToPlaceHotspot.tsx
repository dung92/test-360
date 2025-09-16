import { useState } from 'react'
import { HotspotData } from '../types'



type Props = {
  onPlace: (hotspot: HotspotData) => void
}

export default function ClickToPlaceHotspot({ onPlace }: Props) {
  const [label, setLabel] = useState('')
  const [targetId, setTargetId] = useState('')

  const handleAdd = () => {
    if (!label || !targetId) return
    onPlace({ label, targetSceneId: targetId, position: [0, 0, 100] })
    setLabel('')
    setTargetId('')
  }

  return (
    <div>
      <input placeholder="Label" value={label} onChange={e => setLabel(e.target.value)} />
      <input placeholder="Target Scene" value={targetId} onChange={e => setTargetId(e.target.value)} />
      <button onClick={handleAdd}>Add Hotspot</button>
    </div>
  )
}