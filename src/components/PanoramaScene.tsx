import { useThree, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader";
import { SceneData } from "../types";
import HotspotArrow from "./HotspotArrow";

type Props = {
  scene: SceneData;
  onChangeScene: (id: string) => void;
};

export default function PanoramaScene({ scene, onChangeScene }: Props) {
  const { gl } = useThree();
  const [texture, setTexture] = useState<
    THREE.Texture | THREE.CompressedTexture | null
  >(null);
  const [opacity, setOpacity] = useState(0);
  const meshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    setOpacity(0);

    if (scene.url.endsWith(".ktx2")) {
      const loader = new KTX2Loader()
        .setTranscoderPath("/basis/")
        .detectSupport(gl);

      loader.load(scene.url, (tex) => {
        if (!(tex instanceof THREE.CompressedTexture)) {
          // ép kiểu any để TS không complain
          (tex as any).colorSpace = (THREE as any).SRGBColorSpace;
        }
        setTexture(tex);
      });
    } else {
      new THREE.TextureLoader().load(scene.url, (tex) => {
        (tex as any).colorSpace = (THREE as any).SRGBColorSpace;
        setTexture(tex);
      });
    }
  }, [scene.url, gl]);

  useFrame((_, delta) => {
    if (texture && meshRef.current) {
      setOpacity((prev) => Math.min(prev + delta * 0.5, 1));
      const material = meshRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = opacity;
      material.transparent = opacity < 1;
    }
  });

  return (
    <>
      {texture && (
        <mesh ref={meshRef}>
          <sphereGeometry args={[500, 64, 48]} />
          <meshBasicMaterial
            map={texture as THREE.Texture}
            side={THREE.BackSide}
            transparent
            opacity={opacity}
          />
        </mesh>
      )}
      {scene.hotspots.map((h) => {
        // đưa hotspot ra mặt cầu

        const vec = new THREE.Vector3(...h.position);
        if (vec.length() === 0) vec.set(0, 0, 1); // tránh NaN
        vec.normalize().multiplyScalar(500);
        const targetVec = new THREE.Vector3(...h.targetPosition!);
        targetVec.normalize().multiplyScalar(500);
        return (
          <group key={h.label}>
            <HotspotArrow
              key={h.label + "-arrow"}
              position={vec.toArray() as [number, number, number]}
              target={targetVec.toArray() as [number, number, number]}
              onClick={() => onChangeScene(h.targetSceneId)}
            />
          </group>
        );
      })}
    </>
  );
}
