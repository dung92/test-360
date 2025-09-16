import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useState } from 'react'
import PanoramaManager from './components/PanoramaManager'
import { SceneData } from './types'


const scenes: SceneData[] = [
  {
    id: 'living',
    url: '/panos/livingroom.png',
    hotspots: [
      { label: 'Go Kitchen', targetSceneId: 'kitchen', position: [0, 0, 100], targetPosition: [10, 0, 5]   as [number, number, number], },
    ],
  },
  {
    id: 'kitchen',
    url: '/panos/kitchen.png',
    hotspots: [
      { label: 'Back Living', targetSceneId: 'living', position: [100, 0, 0], targetPosition: [5,0,10] as [number, number, number], },
    ],
  },
]
export default function App() {
  const [currentSceneId, setCurrentSceneId] = useState('living')

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {/* Sidebar */}
      <div style={{ width: 200, padding: 12, background: '#eee' }}>
        <h3>Scenes</h3>
        {scenes.map(s => (
          <button
            key={s.id}
            style={{ display: 'block', marginBottom: 8 }}
            onClick={() => setCurrentSceneId(s.id)}
          >
            {s.id}
          </button>
        ))}
      </div>

      {/* 3D Viewer */}
     
        <PanoramaManager
          scenes={scenes}
          currentSceneId={currentSceneId}
          onChangeScene={setCurrentSceneId}
        />
     
    </div>
  )
}
