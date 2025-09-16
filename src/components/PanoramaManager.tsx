import { Canvas } from '@react-three/fiber';
import { Suspense } from "react";
import PanoramaScene from "./PanoramaScene";
import { SceneData } from "../types";
import { OrbitControls } from '@react-three/drei';

type Props = {
  scenes: SceneData[];
  currentSceneId: string;
  onChangeScene: (id: string) => void;
};

export default function PanoramaManager({ scenes, currentSceneId, onChangeScene }: Props) {
  const currentScene = scenes.find(s => s.id === currentSceneId)!;

  return (
    <Canvas camera={{ fov: 75, position: [0, 0, 0.1] }}>
   
      <Suspense fallback={null}>
        <PanoramaScene scene={currentScene} onChangeScene={onChangeScene} />
      </Suspense>
      <OrbitControls 
        enableZoom={false}   // tắt zoom nếu không cần
        enablePan={false}    // tắt pan ngang/dọc
        rotateSpeed={-0.5}   // đảo chiều xoay cho giống viewer 360
      />
    </Canvas>
  );
}
