export interface Hotspot {
  id: string
  label?: string
  targetSceneId?: string
  pos: [number, number, number],
   // normalized unit vector
}

export interface Scene {
  id: string
  name: string
  url: string // .jpg/.png/.ktx2
  hotspots: Hotspot[]
}

export type SceneData = {
  id: string;
  url: string; // pano jpg hoặc ktx2
  hotspots: HotspotData[];
};

export type HotspotData = {
  direction?: any
  label: string;
  targetSceneId: string;
  position: [number, number, number];
  targetPosition?: [number, number, number],// vị trí trong không gian 3D
};