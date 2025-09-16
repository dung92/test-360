import { Html } from "@react-three/drei";
import * as THREE from "three";

type Props = {
  label: string;
  position: [number, number, number];
  onClick: () => void;
};

export default function Hotspot({ label, position, onClick }: Props) {
  return (
    <group position={position}>
      {/* Mũi tên 3D (cone) */}
      <mesh onClick={onClick} rotation={[0, 0, 0]}>
        <coneGeometry args={[10, 20, 32]} /> 
        <meshStandardMaterial color="orange" />
      </mesh>

      {/* Label nổi (Html overlay) */}
      <Html distanceFactor={20}>
        <div
          style={{
            background: "rgba(0,0,0,0.6)",
            color: "white",
            padding: "4px 8px",
            borderRadius: "4px",
            cursor: "pointer",
          }}
          onClick={onClick}
        >
          {label}
        </div>
      </Html>
    </group>
  );
}