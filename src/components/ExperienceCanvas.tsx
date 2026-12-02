import { Html, RoundedBox } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ArrowUpRight } from 'lucide-react';
import { useMemo, useRef, type KeyboardEvent } from 'react';
import * as THREE from 'three';
import type { Project } from '../data/projects';
import { projects } from '../data/projects';
import { sceneState } from '../lib/sceneState';
import { FloatingText } from './FloatingText';

type ExperienceCanvasProps = {
  activeProjectId?: string;
  reducedMotion: boolean;
  onOpenProject: (project: Project) => void;
  onReady: () => void;
};

const SCROLL_DISTANCE = 118;
const PROJECT_SPACING = SCROLL_DISTANCE / 9;

function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const target = useMemo(() => new THREE.Vector3(), []);
  const desired = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const progress = sceneState.progress;
    const compactLayout = state.size.width < 900 || state.size.width / state.size.height < 1.22;
    const camera = state.camera;
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = compactLayout ? 55 : 43;
      if (camera.fov !== targetFov) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
    }
    const pointerDrift = reducedMotion ? 0 : 1;
    const desiredX = Math.sin(progress * Math.PI * 4.3) * 0.55 + state.pointer.x * 0.22 * pointerDrift;
    const desiredY = Math.sin(progress * Math.PI * 2.2) * 0.22 + state.pointer.y * 0.12 * pointerDrift;
    const desiredZ = 12 - progress * SCROLL_DISTANCE;

    desired.set(desiredX, desiredY, desiredZ);
    if (reducedMotion) {
      state.camera.position.copy(desired);
    } else {
      state.camera.position.lerp(desired, 1 - Math.exp(-delta * 3.8));
    }

    target.set(desiredX * 0.55, desiredY * 0.3, desiredZ - 13);
    state.camera.lookAt(target);
  });

  return null;
}

function DustField({ reducedMotion }: { reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const count = typeof window !== 'undefined' && window.innerWidth < 720 ? 380 : 920;
    const positions = new Float32Array(count * 3);
    let seed = 4319;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (random() - 0.5) * 42;
      positions[i * 3 + 1] = (random() - 0.5) * 18;
      positions[i * 3 + 2] = 22 - random() * 155;
    }

    const next = new THREE.BufferGeometry();
    next.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return next;
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current || reducedMotion) return;
    pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.025;
    pointsRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.12) * 0.16;
    pointsRef.current.position.y = Math.cos(state.clock.elapsedTime * 0.1) * 0.08;
    pointsRef.current.rotation.z += delta * 0.0008;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        color="#b1e5f2"
        size={0.035}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function EnvironmentalRails() {
  const laneDepths = useMemo(() => Array.from({ length: 12 }, (_, index) => -8 - index * 12), []);

  return (
    <group>
      <gridHelper args={[220, 110, 0x4b4a58, 0x343340]} position={[0, -5.1, -53]} />
      <mesh position={[-8.8, -4.98, -53]}>
        <boxGeometry args={[0.025, 0.035, 150]} />
        <meshBasicMaterial color="#6c8790" transparent opacity={0.34} />
      </mesh>
      <mesh position={[8.8, -4.98, -53]}>
        <boxGeometry args={[0.025, 0.035, 150]} />
        <meshBasicMaterial color="#6c8790" transparent opacity={0.34} />
      </mesh>
      {laneDepths.map((depth, index) => (
        <mesh key={depth} position={[0, 0, depth]} rotation={[0, 0, index % 2 === 0 ? 0 : Math.PI / 28]}>
          <torusGeometry args={[6.6 + (index % 3) * 0.3, 0.012, 5, 132]} />
          <meshBasicMaterial color={index % 3 === 0 ? '#b1e5f2' : '#7b8994'} transparent opacity={index % 3 === 0 ? 0.17 : 0.1} />
        </mesh>
      ))}
      <mesh position={[0, 0, -58]}>
        <planeGeometry args={[220, 140]} />
        <meshBasicMaterial color="#272635" side={THREE.DoubleSide} transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

function EntranceArtifact({ reducedMotion }: { reducedMotion: boolean }) {
  const artifactRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (artifactRef.current) artifactRef.current.rotation.y += delta * 0.13;
    if (ringRef.current) ringRef.current.rotation.z -= delta * 0.08;
  });

  return (
    <group position={[2.55, 0.15, 0]}>
      <group ref={artifactRef}>
        <mesh>
          <icosahedronGeometry args={[1.18, 1]} />
          <meshPhysicalMaterial
            color="#b1e5f2"
            emissive="#68858e"
            emissiveIntensity={0.42}
            metalness={0.42}
            roughness={0.22}
            transparent
            opacity={0.2}
            wireframe
          />
        </mesh>
        <mesh scale={0.62}>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color="#e8e9f3" emissive="#b1e5f2" emissiveIntensity={1.25} roughness={0.25} metalness={0.18} />
        </mesh>
        <mesh scale={0.16}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshBasicMaterial color="#e8e9f3" />
        </mesh>
      </group>
      <group ref={ringRef}>
        <mesh rotation={[0.52, 0.22, 0.18]}>
          <torusGeometry args={[1.82, 0.014, 8, 128]} />
          <meshBasicMaterial color="#b1e5f2" transparent opacity={0.68} />
        </mesh>
        <mesh rotation={[-0.66, 0.46, -0.28]}>
          <torusGeometry args={[2.16, 0.008, 8, 128]} />
          <meshBasicMaterial color="#829aa2" transparent opacity={0.43} />
        </mesh>
      </group>
      <pointLight color="#b1e5f2" intensity={9} distance={15} decay={2} />
      <pointLight position={[-1.5, 1.2, 1]} color="#a6a6a8" intensity={3} distance={10} />
    </group>
  );
}

function ExitPortal({ reducedMotion }: { reducedMotion: boolean }) {
  const portalRef = useRef<THREE.Group>(null);
  const { size } = useThree();
  const compactLayout = size.width < 900 || size.width / size.height < 1.22;

  useFrame((_, delta) => {
    if (reducedMotion || !portalRef.current) return;
    portalRef.current.rotation.z += delta * 0.035;
  });

  return (
    <group ref={portalRef} position={[compactLayout ? 4.8 : 4.2, compactLayout ? 1 : 0.05, -SCROLL_DISTANCE]} scale={compactLayout ? 0.6 : 1}>
      <mesh>
        <torusGeometry args={[2.82, 0.09, 14, 140]} />
        <meshStandardMaterial color="#b1e5f2" emissive="#8bcddd" emissiveIntensity={1.8} metalness={0.2} roughness={0.28} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[2.3, 0.018, 8, 128]} />
        <meshBasicMaterial color="#e8e9f3" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, 0, -0.09]}>
        <circleGeometry args={[2.12, 72]} />
        <meshBasicMaterial color="#2d2c3b" transparent opacity={0.78} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, -0.18]}>
        <circleGeometry args={[1.65, 72]} />
        <meshBasicMaterial color="#555461" transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>
      <pointLight color="#b1e5f2" intensity={18} distance={24} decay={2} />
    </group>
  );
}

function ProjectWindow({
  project,
  index,
  active,
  reducedMotion,
  onOpenProject,
}: {
  project: Project;
  index: number;
  active: boolean;
  reducedMotion: boolean;
  onOpenProject: (project: Project) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { size } = useThree();
  const isMobile = size.width < 900 || size.width / size.height < 1.22;
  const isRight = index % 2 === 0;
  const mobileScale = isMobile ? 0.74 : 1;
  const baseX = isMobile ? 0 : (isRight ? 3.12 : -3.12);
  const baseY = isMobile ? 0.55 : [0.34, -0.58, 0.75, -0.24][index % 4];
  const baseZ = -PROJECT_SPACING * (index + 1);
  const baseRotation = isRight ? -0.105 : 0.105;
  // Keep the DOM preview aligned with the 3D frame at each responsive width.
  const previewWidth = size.width <= 520 ? Math.min(330, size.width - 32) : size.width <= 720 ? Math.min(390, size.width - 36) : Math.min(440, size.width - 40);
  const distanceFactor = 1780 / previewWidth;

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;
    const drift = reducedMotion ? 0 : 1;
    const desiredX = baseX + Math.sin(time * 0.38 + index * 1.25) * 0.1 * drift;
    const desiredY = baseY + Math.sin(time * 0.52 + index) * 0.14 * drift;
    const desiredRotY = baseRotation + (active ? 0 : state.pointer.x * 0.018 * drift);
    const desiredRotX = state.pointer.y * -0.012 * drift;
    const targetScale = mobileScale * (active ? 1.025 : 1);
    const smoothing = reducedMotion ? 1 : 1 - Math.exp(-delta * 3.5);

    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, desiredX, smoothing);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, desiredY, smoothing);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, desiredRotY, smoothing);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, desiredRotX, smoothing);
    const scale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, smoothing);
    groupRef.current.scale.setScalar(scale);
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpenProject(project);
    }
  };

  return (
    <group ref={groupRef} position={[baseX, baseY, baseZ]} rotation={[0, baseRotation, 0]} scale={mobileScale}>
      <RoundedFrame active={active} />
      <Html transform center position={[0, 0, 0.14]} distanceFactor={distanceFactor} zIndexRange={[20, 0]}>
        <div
          className={`project-window${active ? ' is-active' : ''}`}
          role="button"
          tabIndex={active ? 0 : -1}
          aria-hidden={!active}
          style={{ pointerEvents: active ? 'auto' : 'none' }}
          aria-label={`Open details for ${project.title}`}
          onClick={(event) => {
            event.stopPropagation();
            onOpenProject(project);
          }}
          onKeyDown={handleKeyDown}
          onPointerMove={(event) => {
            if (reducedMotion) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
            const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
            event.currentTarget.style.setProperty('--tilt-x', `${(-y * 2.4).toFixed(2)}deg`);
            event.currentTarget.style.setProperty('--tilt-y', `${(x * 3.2).toFixed(2)}deg`);
          }}
          onPointerLeave={(event) => {
            event.currentTarget.style.setProperty('--tilt-x', '0deg');
            event.currentTarget.style.setProperty('--tilt-y', '0deg');
          }}
        >
          <div className="project-window__surface">
            <div className="project-window__topbar">
              <span className="project-window__lights" aria-hidden="true"><i /><i /><i /></span>
              <span className="project-window__address">{new URL(project.liveUrl).host}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </div>
            <div className={`project-window__preview${project.thumbnail ? ' has-image' : ' is-live'}`}>
              {project.thumbnail ? (
                <img
                  src={project.thumbnail}
                  alt={project.thumbnailAlt ?? ''}
                  loading="lazy"
                  draggable={false}
                  style={{ objectPosition: project.imagePosition ?? 'center' }}
                />
              ) : active && project.previewUrl ? (
                <iframe
                  title={`${project.title} live preview`}
                  src={project.previewUrl}
                  loading="lazy"
                  tabIndex={-1}
                  scrolling="no"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="camera; microphone; autoplay; clipboard-write"
                  sandbox="allow-scripts allow-same-origin allow-forms"
                />
              ) : (
                <div className="project-window__live-placeholder">
                  <span className="live-pulse" />
                  <span>LIVE PREVIEW</span>
                  <strong>SCROLL TO FOCUS</strong>
                </div>
              )}
              <span className="project-window__image-glint" aria-hidden="true" />
              <span className="project-window__project-mark" aria-hidden="true">{project.number} / 08 · {project.category}</span>
            </div>
            <div className="project-window__footer">
              <span className="project-window__project-name">{project.shortTitle}</span>
              <span className="project-window__open">CLICK TO EXPLORE <ArrowUpRight size={12} aria-hidden="true" /></span>
            </div>
          </div>
        </div>
      </Html>
      <FloatingText
        text={project.sign}
        position={[0, 2.08, 0.14]}
        size={0.6}
        maxWidth={3.2}
        phase={index * 0.9}
        color="#e8e9f3"
        glow={0.22}
        reducedMotion={reducedMotion}
      />
      <pointLight position={[0, 0, 1.2]} color="#b1e5f2" intensity={active ? 2.7 : 1.05} distance={8} decay={2} />
    </group>
  );
}

function RoundedFrame({ active }: { active: boolean }) {
  return (
    <group>
      <RoundedBox args={[4.45, 2.9, 0.18]} radius={0.115} smoothness={5}>
        <meshPhysicalMaterial
          color="#30303f"
          emissive="#454553"
          emissiveIntensity={active ? 0.52 : 0.24}
          metalness={0.67}
          roughness={0.27}
          clearcoat={0.86}
          clearcoatRoughness={0.24}
        />
      </RoundedBox>
      <RoundedBox args={[4.38, 2.83, 0.025]} radius={0.105} smoothness={5} position={[0, 0, 0.092]}>
        <meshBasicMaterial color={active ? '#b1e5f2' : '#a6a6a8'} transparent opacity={active ? 0.24 : 0.095} />
      </RoundedBox>
      <mesh position={[0, -1.45, 0.055]}>
        <boxGeometry args={[2.1, 0.016, 0.02]} />
        <meshBasicMaterial color="#b1e5f2" transparent opacity={active ? 0.8 : 0.42} />
      </mesh>
    </group>
  );
}

function HeroFloatingName({ reducedMotion }: { reducedMotion: boolean }) {
  const { size } = useThree();
  if (size.width < 900 || size.width / size.height < 1.22) return null;
  return <FloatingText text="JASTINE TOLENTINO" position={[2.55, -2.7, 0]} size={0.7} maxWidth={5.4} phase={0.4} color="#e8e9f3" glow={0.28} reducedMotion={reducedMotion} />;
}

export function ExperienceCanvas({
  activeProjectId,
  reducedMotion,
  onOpenProject,
  onReady,
}: ExperienceCanvasProps) {
  return (
    <div className="canvas-layer">
      <Canvas
        camera={{ position: [0, 0, 12], fov: 43, near: 0.1, far: 180 }}
        dpr={[1, 1.45]}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        performance={{ min: 0.62 }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.04;
          gl.setClearColor('#272635', 1);
          onReady();
        }}
      >
        <color attach="background" args={['#272635']} />
        <fog attach="fog" args={['#272635', 24, 128]} />
        <ambientLight intensity={0.68} color="#cecece" />
        <hemisphereLight args={['#b1e5f2', '#272635', 0.58]} />
        <directionalLight position={[8, 10, 8]} intensity={1.4} color="#e8e9f3" />
        <pointLight position={[-5, 4, -26]} intensity={5} distance={22} color="#6d8790" />
        <pointLight position={[6, -1, -62]} intensity={4.5} distance={26} color="#535866" />
        <CameraRig reducedMotion={reducedMotion} />
        <EnvironmentalRails />
        <DustField reducedMotion={reducedMotion} />
        <EntranceArtifact reducedMotion={reducedMotion} />
        <HeroFloatingName reducedMotion={reducedMotion} />
        {projects.map((project, index) => (
          <ProjectWindow
            key={project.id}
            project={project}
            index={index}
            active={activeProjectId === project.id}
            reducedMotion={reducedMotion}
            onOpenProject={onOpenProject}
          />
        ))}
        <ExitPortal reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
