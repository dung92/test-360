import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
import { SRGBColorSpace } from 'three';

const cache = new Map<string, THREE.Texture | THREE.CompressedTexture>();

export function useTexturePrefetch(urls?: string[], gl?: THREE.WebGLRenderer) {
  const texLoader = useRef(new THREE.TextureLoader());
  const ktx2Loader = useRef<KTX2Loader | null>(null);

  useEffect(() => {
    if (!urls || urls.length === 0) return;

    if (gl && !ktx2Loader.current) {
      ktx2Loader.current = new KTX2Loader(THREE.DefaultLoadingManager)
        .setTranscoderPath("/basis/")
        .detectSupport(gl);
    }

    urls.forEach((url) => {
      if (cache.has(url)) return;

      if (url.toLowerCase().endsWith(".ktx2") && ktx2Loader.current) {
        ktx2Loader.current.load(
          url,
          (tex) => {
            // KTX2 → CompressedTexture, không set encoding
            cache.set(url, tex);
          },
          undefined,
          (err) => console.error("KTX2 load error", url, err)
        );
      } else {
        texLoader.current.load(url, (tex) => {
          const t = tex as THREE.Texture;
          t.colorSpace = SRGBColorSpace; // ✅ dùng colorSpace mới
          cache.set(url, t);
        });
      }
    });
  }, [urls, gl]);

  return {
    get: (url: string) => cache.get(url) ?? null,
  };
}