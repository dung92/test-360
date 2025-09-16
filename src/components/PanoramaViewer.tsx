import { useState, useMemo } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { Sphere, Html } from "@react-three/drei"
import { TextureLoader, Vector3 } from "three"
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader"
import { Scene, Hotspot } from "../types"

type Props = {
  scenes: Scene[]
  initialSceneId: string
}

function Panorama({
  scene,
  onSelectScene,
}: {
  scene: Scene
  onSelectScene: (id: string) => void
}) {
  const { gl } = useThree()

  // Load texture: hỗ trợ .ktx2 hoặc ảnh thường
  const texturePromise = useMemo(() => {
    if (scene.url.endsWith(".ktx2")) {
      const loader = new KTX2Loader()
      loader.setTranscoderPath("/basis/")
      loader.detectSupport(gl)
      return loader.loadAsync(scene.url)
    } else {
      const loader = new TextureLoader()
      return loader.loadAsync(scene.url)
    }
  }, [scene.url, gl])

  const [texture, setTexture] = useState<any>(null)
  texturePromise.then(setTexture)

  if (!texture) return null

  return (
    <>
      <Sphere args={[500, 60, 40]} scale={[-1, 1, 1]}>
        <meshBasicMaterial map={texture} side={1} />
      </Sphere>

      {/* Render hotspots */}
      {scene.hotspots.map((h) => (
        <HotspotMarker
          key={h.id}
          hotspot={h}
          onSelectScene={onSelectScene}
        />
      ))}
    </>
  )
}

function HotspotMarker({
  hotspot,
  onSelectScene,
}: {
  hotspot: Hotspot
  onSelectScene: (id: string) => void
}) {
  const pos = new Vector3(...hotspot.pos).multiplyScalar(500) // đẩy ra mặt cầu

  return (
    <group position={pos}>
      <Html center>
        <button
          style={{
            background: "rgba(255,255,255,0.8)",
            border: "1px solid #333",
            borderRadius: "4px",
            padding: "4px 8px",
            cursor: "pointer",
          }}
          onClick={() => hotspot.targetSceneId && onSelectScene(hotspot.targetSceneId)}
        >
          {hotspot.label}
        </button>
      </Html>
    </group>
  )
}

export default function PanoramaViewer({ scenes, initialSceneId }: Props) {
  const [current, setCurrent] = useState(
    scenes.find((s) => s.id === initialSceneId) || scenes[0]
  )

  const handleSelectScene = (id: string) => {
    const next = scenes.find((s) => s.id === id)
    if (next) setCurrent(next)
  }

  return (
    <Canvas camera={{ position: [0, 0, 0.1] }}>
      <Panorama scene={current} onSelectScene={handleSelectScene} />
    </Canvas>
  )
}