import { useMemo, useState } from "react";
import { Html, useTexture } from "@react-three/drei";
import * as THREE from "three";
import arrowImg from "../assets/icons/arrow.svg";

type Props = {
  position: [number, number, number]; // world coords trên sphere (ví dụ radius 500)
  target?: [number, number, number]; // world coords trên sphere (ví dụ radius 500)
  onClick: () => void;
  size?: number; // scale size, mặc định 40
  showDebug?: boolean; // bật debug arrows/lines
  // Nếu arrow image của bạn chỉ theo trục khác (ví dụ sang phải), thay localAxis
  localAxis?: "Y" | "X" | "NEG_Y" | "NEG_X";
};

export default function HotspotArrow({
  position,
  target,
  onClick,
  size = 40,
  showDebug = false,
  localAxis = "Y",
}: Props) {
  const [hover, setHover] = useState(false);
  const arrowTexture = useTexture(arrowImg);

  // Map localAxis string -> local axis vector in plane coordinates
  const localAxisVec = useMemo(() => {
    switch (localAxis) {
      case "X":
        return new THREE.Vector3(1, 0, 0);
      case "NEG_X":
        return new THREE.Vector3(-1, 0, 0);
      case "NEG_Y":
        return new THREE.Vector3(0, -1, 0);
      case "Y":
      default:
        return new THREE.Vector3(0, 1, 0); // mặc định arrow trong texture chỉ "lên" theo +Y
    }
  }, [localAxis]);

  // tính toán quaternion toàn bộ (xoay plane để arrow nằm đúng trên tangent và hướng tới target)
  const quaternion = useMemo(() => {
    const pos = new THREE.Vector3(...position);
    const n = pos.clone().normalize(); // surface normal tại position

    // nếu không có target, trả quaternion mặc định: quay plane +Z -> normal (để plane là tangent)
    if (!target) {
      const q = new THREE.Quaternion();
      q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); // plane normal +Z => n
      return q;
    }

    const tgt = new THREE.Vector3(...target);

    // raw direction từ position -> target (chord)
    const tRaw = tgt.clone().sub(pos);

    // project tRaw onto tangent plane at pos:
    // tangent = tRaw - (tRaw·n) * n
    const proj = n.clone().multiplyScalar(tRaw.dot(n));
    const tangent = tRaw.clone().sub(proj);

    // nếu quá nhỏ (gần cùng điểm / antipodal), fallback sang vector bất kỳ trong tangent plane
    if (tangent.lengthSq() < 1e-8) {
      // pick arbitrary perpendicular vector to n
      let arbitrary = new THREE.Vector3(0, 1, 0);
      if (Math.abs(n.dot(arbitrary)) > 0.9)
        arbitrary = new THREE.Vector3(1, 0, 0);
      const fallback = arbitrary.clone().cross(n).normalize();
      tangent.copy(fallback);
    } else {
      tangent.normalize();
    }

    // bước 1: quay plane: local +Z -> n
    const q1 = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      n
    );

    // bước 2: xác định trục localAxis trong world sau khi áp q1
    const axisInWorld = localAxisVec.clone().applyQuaternion(q1).normalize();

    // bước 3: tính góc cần quay quanh n để trục axisInWorld align với tangent (góc trong mặt phẳng tiếp tuyến)
    // angle = atan2( (axis × tangent) · n, axis · tangent )
    const cross = new THREE.Vector3().crossVectors(axisInWorld, tangent);
    const dot = Math.max(-1, Math.min(1, axisInWorld.dot(tangent)));
    const sign = Math.sign(cross.dot(n) || 1); // hướng quay (±)
    const angle = Math.acos(dot) * sign;

    const q2 = new THREE.Quaternion().setFromAxisAngle(n, angle);

    // tổng quat = q2 * q1 (apply q1 then q2)
    const qFinal = q1.clone().premultiply(q2); // qFinal = q2 * q1
    // (note: premultiply because we want qFinal * v = q2 * (q1 * v))
    return qFinal;
  }, [position, target, localAxisVec]);

  // debug visuals (arrowhelper + line)
  const debugObjects = useMemo(() => {
    if (!showDebug || !target) return null;
    const pos = new THREE.Vector3(...position);
    const tgt = new THREE.Vector3(...target);
    const tRaw = tgt.clone().sub(pos);
    const n = pos.clone().normalize();
    const tangent = tRaw
      .clone()
      .sub(n.clone().multiplyScalar(tRaw.dot(n)))
      .normalize();

    // ArrowHelper: chord (red), tangent (green)
    const chord = {
      dir: tRaw.clone().normalize(),
      origin: pos.clone(),
      length: Math.min(200, tRaw.length()),
      color: 0xff0000,
    };
    const tang = {
      dir: tangent.clone(),
      origin: pos.clone(),
      length: 200,
      color: 0x00ff00,
    };
    return { chord, tang, to: tgt.clone() };
  }, [position, target, showDebug]);

  return (
    <group
      position={position}
      quaternion={quaternion}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      onClick={onClick}
    >
      {/* Arrow mesh (no Billboard) */}
      {arrowTexture && (
        <mesh scale={[size, size, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={arrowTexture}
            transparent
            side={THREE.DoubleSide}
            depthTest={false}
          />
        </mesh>
      )}

      {/* label (always faces camera because Html does that) */}
      {hover && (
        <Html center distanceFactor={20}>
          <div
            style={{
              padding: "6px 10px",
              borderRadius: 6,
              background: "rgba(0,0,0,0.7)",
              color: "white",
              border: "1px solid rgba(0,170,255,0.8)",
            }}
          >
            Go
          </div>
        </Html>
      )}

      {/* debug helpers: ArrowHelper & line (rendered as simple primitives) */}
      {showDebug && debugObjects && (
        <>
          {/* chord red */}
          <arrowHelper
            args={[
              debugObjects.chord.dir,
              debugObjects.chord.origin,
              debugObjects.chord.length,
              debugObjects.chord.color,
            ]}
          />
          {/* tangent green */}
          <arrowHelper
            args={[
              debugObjects.tang.dir,
              debugObjects.tang.origin,
              debugObjects.tang.length,
              debugObjects.tang.color,
            ]}
          />
          {/* line to target */}
          <line>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[
                  new Float32Array([
                    position[0],
                    position[1],
                    position[2],
                    debugObjects.to.x,
                    debugObjects.to.y,
                    debugObjects.to.z,
                  ]),
                  3, // itemSize
                ]}
              />
            </bufferGeometry>
            <lineBasicMaterial color={0x0099ff} linewidth={2} />
          </line>
        </>
      )}
    </group>
  );
}
