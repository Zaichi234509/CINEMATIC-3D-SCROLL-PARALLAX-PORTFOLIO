import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Font, FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';

/**
 * Extruded 3D text that floats in the scene.
 *
 * The typeface is loaded once and shared by every instance, so the hero name and
 * the station signs all reuse the same font data and geometry settings.
 */
const FONT_URL = `${import.meta.env.BASE_URL}fonts/barlow-condensed-bold.typeface.json`;

let fontRequest: Promise<Font> | null = null;

function loadFont() {
  fontRequest ??= new FontLoader().loadAsync(FONT_URL);
  return fontRequest;
}

type FloatingTextProps = {
  text: string;
  position: [number, number, number];
  rotationY?: number;
  /** Em size in world units. */
  size?: number;
  /** Extrusion depth in world units. */
  depth?: number;
  /** Shrinks the text so it never exceeds this width in world units. */
  maxWidth?: number;
  /** Offsets the float cycle so neighbouring texts drift independently. */
  phase?: number;
  color?: string;
  /** Emissive strength, keeps the text readable in the dark scene. */
  glow?: number;
  reducedMotion: boolean;
  onError?: () => void;
};

export function FloatingText({
  text,
  position,
  rotationY = 0,
  size = 1,
  depth = 0.16,
  maxWidth,
  phase = 0,
  color = '#e8e9f3',
  glow = 0.1,
  reducedMotion,
  onError,
}: FloatingTextProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [font, setFont] = useState<Font | null>(null);

  useEffect(() => {
    let active = true;
    loadFont()
      .then((loaded) => {
        if (active) setFont(loaded);
      })
      .catch((error) => {
        console.error('Floating text font failed to load.', error);
        onError?.();
      });
    return () => {
      active = false;
    };
  }, [onError]);

  const shaped = useMemo(() => {
    if (!font) return null;
    const geometry = new TextGeometry(text, {
      font,
      size,
      depth,
      curveSegments: 6,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    if (!box) return null;
    const width = box.max.x - box.min.x;
    geometry.translate(-(box.max.x + box.min.x) / 2, -(box.max.y + box.min.y) / 2, -(box.max.z + box.min.z) / 2);
    return { geometry, width };
  }, [font, text, size, depth]);

  useEffect(() => () => shaped?.geometry.dispose(), [shaped]);

  useFrame((state) => {
    const node = groupRef.current;
    if (!node) return;
    const time = state.clock.elapsedTime;
    const drift = reducedMotion ? 0 : 1;
    node.position.y = position[1] + Math.sin(time * 0.7 + phase) * 0.085 * drift;
    node.rotation.x = Math.sin(time * 0.36 + phase) * 0.03 * drift;
    node.rotation.y = rotationY + Math.sin(time * 0.42 + phase * 1.7) * 0.1 * drift;
    node.rotation.z = Math.sin(time * 0.5 + phase * 0.6) * 0.022 * drift;
  });

  if (!shaped) return null;
  const scale = maxWidth ? Math.min(1, maxWidth / shaped.width) : 1;

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={shaped.geometry} scale={scale}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} metalness={0.28} roughness={0.36} />
      </mesh>
    </group>
  );
}
