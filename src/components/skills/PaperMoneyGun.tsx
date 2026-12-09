import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { prefersReducedMotion } from '../../animations/gsap';

function StudioSoftboxEnvironment() {
  const gl = useThree((s) => s.gl);

  const envRT = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#2a2a32');

    // Overhead studio softbox strip for crisp top-edge clearcoat highlights
    const topStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 5),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(2.4) })
    );
    topStrip.position.set(0, 6, 2);
    topStrip.rotation.x = Math.PI / 2.4;
    envScene.add(topStrip);

    // Front-left key softbox
    const leftBox = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 7),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff5f5').multiplyScalar(1.8) })
    );
    leftBox.position.set(-7, 2, 5);
    leftBox.lookAt(0, 0, 0);
    envScene.add(leftBox);

    // Warm rim strip on back-right
    const rightRim = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd0c7').multiplyScalar(1.6) })
    );
    rightRim.position.set(7, 1, -4);
    rightRim.lookAt(0, 0, 0);
    envScene.add(rightRim);

    const rt = pmrem.fromScene(envScene, 0.04);

    pmrem.dispose();
    topStrip.geometry.dispose();
    (topStrip.material as THREE.Material).dispose();
    leftBox.geometry.dispose();
    (leftBox.material as THREE.Material).dispose();
    rightRim.geometry.dispose();
    (rightRim.material as THREE.Material).dispose();

    return rt;
  }, [gl]);

  useEffect(() => {
    return () => {
      envRT.dispose();
    };
  }, [envRT]);

  return <primitive object={envRT.texture} attach="environment" />;
}

interface PaperMoneyGunProps {
  firing: boolean;
  shotSeq: number;
  muzzleAnchorRef: RefObject<HTMLSpanElement | null>;
  onPointerDown: () => void;
  onPointerUp: () => void;
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function createRoundedBoxShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function drawSkillsLabelCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle dark shadow for crisp relief against glossy red body
  ctx.shadowColor = 'rgba(70, 0, 4, 0.45)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 132px "Cabinet Grotesk", "Syne", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SKILLS', canvas.width / 2, canvas.height / 2 + 4);
}

function createSkillsLabelTexture(): {
  texture: THREE.CanvasTexture;
  redraw: () => void;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  drawSkillsLabelCanvas(canvas);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  const redraw = () => {
    drawSkillsLabelCanvas(canvas);
    texture.needsUpdate = true;
  };

  return { texture, redraw };
}

interface GunSceneProps {
  firing: boolean;
  shotSeq: number;
  pointerTiltRef: RefObject<{ x: number; y: number }>;
  reduceMotion: boolean;
}

function MoneyGunMesh({
  firing,
  shotSeq,
  pointerTiltRef,
  reduceMotion,
}: GunSceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const triggerRef = useRef<THREE.Group>(null);
  const flashLightRef = useRef<THREE.PointLight>(null);
  const ledMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const lastShotSeqRef = useRef(shotSeq);
  const recoilPosRef = useRef(0);
  const recoilVelRef = useRef(0);
  const flashIntensityRef = useRef(0);
  const triggerAngleRef = useRef(0);

  const { texture: labelTexture, redraw: redrawLabelTexture } = useMemo(
    () => createSkillsLabelTexture(),
    []
  );

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) redrawLabelTexture();
    });
    return () => {
      active = false;
      labelTexture.dispose();
    };
  }, [labelTexture, redrawLabelTexture]);

  // Trigger recoil impulse every time shotSeq increments
  useEffect(() => {
    if (shotSeq > lastShotSeqRef.current) {
      lastShotSeqRef.current = shotSeq;
      recoilPosRef.current = Math.min(0.42, recoilPosRef.current + 0.24);
      recoilVelRef.current = 1.8;
      flashIntensityRef.current = 1;
    }
  }, [shotSeq]);

  // Procedural Beveled 3D Geometries
  const geometries = useMemo(() => {
    // 1. Main Receiver Body (barrel points left along -X)
    const bodyShape = createRoundedBoxShape(4.1, 1.12, 0.14);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.96,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 5,
    });
    bodyGeo.translate(0, 0, -0.48);

    // 2. Top Hinged Hopper Lid
    const lidShape = createRoundedBoxShape(3.96, 0.24, 0.07);
    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.92,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 4,
    });
    lidGeo.translate(-0.02, 0.68, -0.46);

    // 3. Slanted Ergonomic Grip (angled down-left from rear underside)
    const gripShape = new THREE.Shape();
    gripShape.moveTo(-0.88, -0.52);
    gripShape.lineTo(-1.66, -0.52);
    gripShape.lineTo(-2.04, -1.86);
    gripShape.quadraticCurveTo(-2.06, -1.96, -1.94, -1.98);
    gripShape.lineTo(-1.24, -1.98);
    gripShape.quadraticCurveTo(-1.14, -1.96, -1.12, -1.86);
    gripShape.closePath();

    const gripGeo = new THREE.ExtrudeGeometry(gripShape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 4,
    });
    gripGeo.translate(0, 0, -0.36);

    // 4. Trigger Guard Loop (under receiver ahead of grip)
    const guardOuter = new THREE.Shape();
    guardOuter.moveTo(-0.04, -0.54);
    guardOuter.lineTo(-1.0, -0.54);
    guardOuter.lineTo(-1.0, -1.24);
    guardOuter.quadraticCurveTo(-0.98, -1.38, -0.82, -1.38);
    guardOuter.lineTo(-0.24, -1.38);
    guardOuter.quadraticCurveTo(-0.02, -1.36, 0.02, -1.14);
    guardOuter.closePath();

    const guardHole = new THREE.Path();
    guardHole.moveTo(-0.22, -0.68);
    guardHole.lineTo(-0.86, -0.68);
    guardHole.lineTo(-0.86, -1.14);
    guardHole.quadraticCurveTo(-0.86, -1.23, -0.74, -1.23);
    guardHole.lineTo(-0.28, -1.23);
    guardHole.quadraticCurveTo(-0.16, -1.22, -0.16, -1.08);
    guardHole.closePath();
    guardOuter.holes.push(guardHole);

    const guardGeo = new THREE.ExtrudeGeometry(guardOuter, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    guardGeo.translate(0, 0, -0.17);

    // 5. Curved Articulated Trigger (pivot at 0,0,0)
    const triggerShape = new THREE.Shape();
    triggerShape.moveTo(0.08, 0);
    triggerShape.lineTo(-0.1, 0);
    triggerShape.quadraticCurveTo(-0.02, -0.28, -0.14, -0.48);
    triggerShape.lineTo(0.02, -0.52);
    triggerShape.quadraticCurveTo(0.14, -0.28, 0.08, 0);
    triggerShape.closePath();

    const triggerGeo = new THREE.ExtrudeGeometry(triggerShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    triggerGeo.translate(0, 0, -0.11);

    return { bodyGeo, lidGeo, gripGeo, guardGeo, triggerGeo };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const root = rootRef.current;
    if (!root) return;

    // Damped spring return for kickback recoil
    const stiffness = 220;
    const damping = 18;
    const force = -stiffness * recoilPosRef.current - damping * recoilVelRef.current;
    recoilVelRef.current += force * dt;
    recoilPosRef.current += recoilVelRef.current * dt;
    if (Math.abs(recoilPosRef.current) < 0.0005 && Math.abs(recoilVelRef.current) < 0.002) {
      recoilPosRef.current = 0;
      recoilVelRef.current = 0;
    }

    const recoil = reduceMotion ? recoilPosRef.current * 0.25 : recoilPosRef.current;
    const idleFloat = reduceMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.9) * 0.045;

    const targetTiltX = reduceMotion ? 0 : pointerTiltRef.current.y * 0.22;
    const targetTiltY = reduceMotion ? 0 : pointerTiltRef.current.x * 0.26;

    // Base angle: rotated -16deg (-0.28 rad around Z) so +X barrel points down-right,
    // plus slight 3/4 Y & X angle so top lid, side face, and front dark slot all shine.
    const baseRotX = 0.16;
    const baseRotY = -0.34;
    const baseRotZ = -0.28;

    root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, baseRotX + targetTiltX, dt * 8);
    root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, baseRotY + targetTiltY, dt * 8);
    root.rotation.z = THREE.MathUtils.lerp(
      root.rotation.z,
      baseRotZ + recoil * 0.16,
      dt * 24
    );

    // Kick back along the angled barrel axis (-X, +Y slightly)
    root.position.x = -recoil * 0.85;
    root.position.y = 0.22 + idleFloat + recoil * 0.22;

    // Trigger rotation inward when firing
    const targetTriggerAngle = firing ? -0.46 : 0;
    triggerAngleRef.current = THREE.MathUtils.lerp(
      triggerAngleRef.current,
      targetTriggerAngle,
      dt * 22
    );
    if (triggerRef.current) {
      triggerRef.current.rotation.z = triggerAngleRef.current;
    }

    // Muzzle pulse LED + inner slot flash
    flashIntensityRef.current = Math.max(0, flashIntensityRef.current - dt * 8);
    if (flashLightRef.current) {
      flashLightRef.current.intensity = flashIntensityRef.current * 3.5;
    }
    if (ledMatRef.current) {
      ledMatRef.current.emissiveIntensity = firing ? 2.4 : 0.4 + flashIntensityRef.current * 2;
    }
  });

  const rivetPositions: readonly [number, number][] = [
    [1.78, 0.36],
    [1.78, -0.36],
    [-1.76, 0.36],
    [-1.76, -0.36],
  ];

  return (
    <group ref={rootRef} position={[0, 0.22, 0]}>
      {/* Main Crimson Receiver Body */}
      <mesh geometry={geometries.bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#df141c"
          roughness={0.22}
          metalness={0.08}
          clearcoat={0.88}
          clearcoatRoughness={0.14}
        />
      </mesh>

      {/* Top Hopper Lid (brighter red-coral top face) */}
      <mesh geometry={geometries.lidGeo} castShadow>
        <meshPhysicalMaterial
          color="#ff494e"
          roughness={0.2}
          metalness={0.05}
          clearcoat={0.92}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Dark Seam Groove between Lid and Body */}
      <mesh position={[-0.02, 0.56, 0]}>
        <boxGeometry args={[4.02, 0.045, 1.06]} />
        <meshStandardMaterial color="#7d050a" roughness={0.5} metalness={0.2} />
      </mesh>

      {/* Rear Hinge Latch Accent on Top Lid */}
      <mesh position={[-1.82, 0.78, 0]}>
        <boxGeometry args={[0.36, 0.14, 0.56]} />
        <meshStandardMaterial color="#a50a10" roughness={0.3} metalness={0.15} />
      </mesh>

      {/* Thin Crisp Top-Edge White/Coral Specular Accent Strip (Front & Back) */}
      <mesh position={[0, 0.50, 0.555]}>
        <boxGeometry args={[3.9, 0.022, 0.015]} />
        <meshStandardMaterial
          color="#ffd6d7"
          roughness={0.15}
          transparent
          opacity={0.62}
        />
      </mesh>

      {/* Vertical Panel Seam Grooves */}
      <mesh position={[1.36, 0, 0]}>
        <boxGeometry args={[0.03, 1.12, 1.11]} />
        <meshStandardMaterial color="#8f070c" roughness={0.45} />
      </mesh>
      <mesh position={[-1.38, 0, 0]}>
        <boxGeometry args={[0.03, 1.12, 1.11]} />
        <meshStandardMaterial color="#8f070c" roughness={0.45} />
      </mesh>

      {/* Four Machined Dark Rivets (Front & Back Sides) */}
      {rivetPositions.map(([rx, ry], idx) => (
        <group key={idx}>
          <mesh position={[rx, ry, 0.555]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.058, 0.058, 0.03, 16]} />
            <meshStandardMaterial color="#270406" metalness={0.65} roughness={0.32} />
          </mesh>
          <mesh position={[rx, ry, -0.555]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.058, 0.058, 0.03, 16]} />
            <meshStandardMaterial color="#270406" metalness={0.65} roughness={0.32} />
          </mesh>
        </group>
      ))}

      {/* Power Status LED Dot */}
      <mesh position={[-1.56, 0.36, 0.558]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.02, 14]} />
        <meshStandardMaterial
          ref={ledMatRef}
          color="#ff6b6b"
          emissive="#ff2a2a"
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* "SKILLS" Crisp Typography Plate (Front & Back) */}
      <mesh position={[-0.02, -0.02, 0.565]}>
        <planeGeometry args={[2.55, 0.64]} />
        <meshBasicMaterial
          map={labelTexture}
          transparent
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>
      <mesh position={[-0.02, -0.02, -0.565]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.55, 0.64]} />
        <meshBasicMaterial
          map={labelTexture}
          transparent
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Front Dark Ejection Slot Collar & Throat (at +X end) */}
      <group position={[2.11, 0.02, 0]}>
        {/* Outer Anodized Muzzle Frame */}
        <mesh>
          <boxGeometry args={[0.14, 1.04, 0.94]} />
          <meshStandardMaterial color="#18181d" metalness={0.5} roughness={0.35} />
        </mesh>
        {/* Deep Dark Paper Ejection Slot */}
        <mesh position={[0.05, 0, 0]}>
          <boxGeometry args={[0.12, 0.16, 0.74]} />
          <meshStandardMaterial color="#050507" roughness={0.9} />
        </mesh>
        {/* Upper & Lower Recessed Feeder Rollers inside throat */}
        <mesh position={[0.02, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.68, 12]} />
          <meshStandardMaterial color="#3f3f46" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0.02, -0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.68, 12]} />
          <meshStandardMaterial color="#3f3f46" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Subtle Internal Flash Light when firing */}
        <pointLight
          ref={flashLightRef}
          position={[0.25, 0, 0]}
          color="#ff5a5e"
          intensity={0}
          distance={2.5}
        />
      </group>

      {/* Slanted Ergonomic Grip */}
      <mesh geometry={geometries.gripGeo} castShadow>
        <meshPhysicalMaterial
          color="#cc1018"
          roughness={0.28}
          metalness={0.08}
          clearcoat={0.7}
          clearcoatRoughness={0.2}
        />
      </mesh>

      {/* Darker Grip Backstrap Accent */}
      <mesh position={[-1.76, -1.24, 0]} rotation={[0, 0, 0.27]}>
        <boxGeometry args={[0.14, 1.38, 0.78]} />
        <meshStandardMaterial color="#7d050a" roughness={0.45} />
      </mesh>

      {/* Grip Tactile Front Finger Ribs */}
      {[-0.86, -1.14, -1.42, -1.68].map((gy, idx) => (
        <mesh
          key={idx}
          position={[-1.08 - idx * 0.075, gy, 0]}
          rotation={[0, 0, 0.26]}
        >
          <boxGeometry args={[0.06, 0.07, 0.78]} />
          <meshStandardMaterial color="#9c080e" roughness={0.4} />
        </mesh>
      ))}

      {/* Trigger Guard Loop */}
      <mesh geometry={geometries.guardGeo} castShadow>
        <meshPhysicalMaterial
          color="#b80d14"
          roughness={0.26}
          metalness={0.1}
          clearcoat={0.65}
        />
      </mesh>

      {/* Articulated Dark Red Trigger */}
      <group ref={triggerRef} position={[-0.64, -0.58, 0]}>
        <mesh geometry={geometries.triggerGeo}>
          <meshStandardMaterial color="#590307" metalness={0.3} roughness={0.32} />
        </mesh>
      </group>
    </group>
  );
}

function PaperMoneyGunFallbackSvg({
  firing,
  shotSeq,
}: {
  firing: boolean;
  shotSeq: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (shotSeq === 0 || !wrapRef.current || prefersReducedMotion()) return;
    wrapRef.current.animate(
      [
        { transform: 'rotate(16deg) translate3d(0px, 0px, 0)' },
        { transform: 'rotate(14deg) translate3d(-14px, 4px, 0)', offset: 0.2 },
        { transform: 'rotate(16deg) translate3d(0px, 0px, 0)' },
      ],
      { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, [shotSeq]);

  return (
    <div
      ref={wrapRef}
      style={{ transform: 'rotate(16deg)' }}
      className="mx-auto w-full max-w-[540px] drop-shadow-[0_26px_38px_rgba(165,10,16,0.22)]"
    >
      <svg viewBox="0 0 560 320" className="h-auto w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="redTop" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#ff5a5e" />
            <stop offset="100%" stopColor="#ff3a40" />
          </linearGradient>
          <linearGradient id="redSide" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ff3b3f" />
            <stop offset="48%" stopColor="#e0141c" />
            <stop offset="100%" stopColor="#a50a10" />
          </linearGradient>
          <linearGradient id="redBack" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c00d14" />
            <stop offset="100%" stopColor="#7d050a" />
          </linearGradient>
          <linearGradient id="redGrip" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ff3036" />
            <stop offset="50%" stopColor="#d9121a" />
            <stop offset="100%" stopColor="#9c080e" />
          </linearGradient>
        </defs>

        {/* Back depth rim */}
        <polygon points="476,64 56,64 38,82 38,190 464,190 476,174" fill="url(#redBack)" />

        {/* Slanted grip */}
        <polygon points="190,182 112,182 74,302 148,302" fill="url(#redGrip)" />
        <polygon points="112,182 98,182 60,302 74,302" fill="#7d050a" />
        <line
          x1="178"
          y1="190"
          x2="142"
          y2="294"
          stroke="#ffffff"
          strokeOpacity="0.35"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Trigger guard loop */}
        <path
          d="M 272 182 L 190 182 L 190 236 Q 190 246 204 246 L 256 246 Q 280 244 284 222 Z"
          fill="none"
          stroke="#8a060b"
          strokeWidth="12"
          strokeLinejoin="round"
        />
        <path
          d="M 272 182 L 190 182 L 190 236 Q 190 246 204 246 L 256 246 Q 280 244 284 222 Z"
          fill="none"
          stroke="#d9121a"
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* Trigger */}
        <g
          style={{
            transformOrigin: '226px 182px',
            transform: firing ? 'rotate(-24deg)' : 'rotate(0deg)',
            transition: 'transform 0.1s ease-out',
          }}
        >
          <path d="M 234 182 Q 244 210 222 228 L 208 222 Q 222 206 216 182 Z" fill="#8a060b" />
        </g>

        {/* Top face */}
        <polygon points="496,64 464,36 58,36 84,64" fill="url(#redTop)" />

        {/* Main side face */}
        <rect x="72" y="64" width="424" height="122" rx="10" fill="url(#redSide)" />

        {/* Top edge highlight */}
        <line
          x1="82"
          y1="67"
          x2="486"
          y2="67"
          stroke="#ffffff"
          strokeOpacity="0.58"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Panel lines */}
        <line x1="404" y1="68" x2="404" y2="182" stroke="#000000" strokeOpacity="0.16" strokeWidth="2" />
        <line x1="142" y1="68" x2="142" y2="182" stroke="#000000" strokeOpacity="0.16" strokeWidth="2" />

        {/* Four dark rivets */}
        <circle cx="464" cy="84" r="4.5" fill="#590307" />
        <circle cx="464" cy="166" r="4.5" fill="#590307" />
        <circle cx="96" cy="84" r="4.5" fill="#590307" />
        <circle cx="96" cy="166" r="4.5" fill="#590307" />

        {/* Side typography */}
        <text
          x="274"
          y="142"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily='"Cabinet Grotesk", Syne, sans-serif'
          fontWeight="900"
          fontSize="56"
          letterSpacing="0.06em"
        >
          SKILLS
        </text>

        {/* Right Front Dark Ejection Slot */}
        <polygon points="496,64 464,36 464,158 496,186" fill="#18181b" />
        <rect x="475" y="76" width="11" height="90" rx="3" fill="#050507" />
      </svg>
    </div>
  );
}

export function PaperMoneyGun({
  firing,
  shotSeq,
  muzzleAnchorRef,
  onPointerDown,
  onPointerUp,
}: PaperMoneyGunProps) {
  const pointerTiltRef = useRef({ x: 0, y: 0 });
  const reduceMotion = useMemo(() => prefersReducedMotion(), []);
  const [webglSupported] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    try {
      const canvas = document.createElement('canvas');
      return Boolean(
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl')
      );
    } catch {
      return false;
    }
  });

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerTiltRef.current = { x: nx, y: ny };
  };

  const handlePointerLeave = () => {
    pointerTiltRef.current = { x: 0, y: 0 };
    onPointerUp();
  };

  return (
    <div className="relative flex w-full flex-col items-center">
      <button
        type="button"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          onPointerDown();
        }}
        onPointerUp={onPointerUp}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        onKeyDown={(e) => {
          if (e.repeat) return;
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            onPointerDown();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            onPointerUp();
          }
        }}
        aria-label="Pull the trigger to spray SD. Irfan's technical skills"
        className="group relative block h-[175px] w-full max-w-[740px] cursor-pointer select-none border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-4 sm:h-[320px] lg:h-[430px]"
      >
        {/* Invisible muzzle anchor positioned at the 3D barrel's front dark slot */}
        <span
          ref={muzzleAnchorRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-[85%] top-[53%] h-2 w-2 -translate-x-1/2 -translate-y-1/2"
        />

        {/* Subtle muzzle air-burst streaks while firing */}
        <svg
          aria-hidden="true"
          viewBox="0 0 80 80"
          className={`pointer-events-none absolute right-[3%] top-[44%] h-16 w-16 transition-opacity duration-100 ${firing ? 'opacity-80' : 'opacity-0'
            }`}
        >
          <line x1="12" y1="30" x2="54" y2="20" stroke="#ff5a5e" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="16" y1="44" x2="66" y2="48" stroke="#ffd23f" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="12" y1="56" x2="50" y2="70" stroke="#ff5fa8" strokeWidth="2.5" strokeLinecap="round" />
        </svg>

        {/* Soft Studio Contact Shadow Beneath Gun */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-[14%] bottom-[4%] h-11 rounded-full bg-black/22 blur-xl transition-transform duration-150 dark:bg-black/60 ${firing ? 'scale-95 opacity-75' : 'scale-100 opacity-90'
            }`}
        />

        {webglSupported ? (
          <WebGLErrorBoundary
            fallback={<PaperMoneyGunFallbackSvg firing={firing} shotSeq={shotSeq} />}
          >
            <div aria-hidden="true" className="pointer-events-none h-full w-full">
              <Canvas
                dpr={[1, 2]}
                camera={{ position: [-0.1, -0.22, 6.75], fov: 34 }}
                gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
              >
                <StudioSoftboxEnvironment />
                <ambientLight intensity={0.65} />
                <directionalLight position={[4, 6, 5]} intensity={1.9} color="#ffffff" />
                <directionalLight position={[-5, 4, -4]} intensity={1.0} color="#ffd6cc" />
                <directionalLight position={[3, -4, 3]} intensity={0.5} color="#e0e7ff" />
                <MoneyGunMesh
                  firing={firing}
                  shotSeq={shotSeq}
                  pointerTiltRef={pointerTiltRef}
                  reduceMotion={reduceMotion}
                />
              </Canvas>
            </div>
          </WebGLErrorBoundary>
        ) : (
          <div aria-hidden="true" className="pointer-events-none flex h-full items-center">
            <PaperMoneyGunFallbackSvg firing={firing} shotSeq={shotSeq} />
          </div>
        )}
      </button>

      {/* Subtle interactive trigger prompt below gun */}
      <div className="mt-1 inline-flex max-w-full items-center gap-1.5 sm:gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-2.5 py-1 sm:px-4 sm:py-1.5 backdrop-blur-sm">
        <span
          className={`h-2 w-2 rounded-full transition-colors ${firing ? 'bg-[#e0141c] scale-125' : 'bg-[#e0141c]/80'
            }`}
          aria-hidden="true"
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
          {firing ? 'Firing skills…' : 'Click for 1 · Hold gun to spray'}
        </span>
      </div>
    </div>
  );
}
