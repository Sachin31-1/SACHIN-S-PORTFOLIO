import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from '../../context/ThemeContext';

function OrbitRingMesh({ mousePos, isDark }) {
  const groupRef = useRef();
  const ringRef = useRef();
  const sparkleRef = useRef();

  const starGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const outer = 0.28;
    const inner = 0.07;
    shape.moveTo(0, outer);
    shape.quadraticCurveTo(0, inner, inner, 0);
    shape.quadraticCurveTo(0, inner, 0, -outer);
    shape.quadraticCurveTo(-inner, 0, -outer, 0);
    shape.quadraticCurveTo(-inner, 0, 0, outer);

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    });
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.12;
    }

    const targetRotX = -0.22 + (mousePos?.y || 0) * 0.14;
    const targetRotY = (mousePos?.x || 0) * 0.18;
    const targetRotZ = -0.24;

    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.05);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.05);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotZ, 0.05);

    if (sparkleRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.5) * 0.12;
      sparkleRef.current.scale.set(pulse, pulse, pulse);
    }
  });

  const ringColor = isDark ? '#D4D4D8' : '#18181B';
  const emissiveColor = isDark ? '#71717A' : '#09090B';
  const sparkleColor = isDark ? '#F4F4F5' : '#09090B';

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <group scale={[2.6, 0.88, 1]}>
        <mesh ref={ringRef}>
          <torusGeometry args={[1.5, 0.016, 24, 120]} />
          <meshStandardMaterial
            color={ringColor}
            emissive={emissiveColor}
            emissiveIntensity={isDark ? 0.35 : 0.15}
            roughness={0.25}
            metalness={0.9}
          />
        </mesh>
      </group>

      <mesh
        ref={sparkleRef}
        geometry={starGeo}
        position={[3.45, 0.12, 0.15]}
      >
        <meshStandardMaterial
          color={sparkleColor}
          emissive={isDark ? '#FFFFFF' : '#27272A'}
          emissiveIntensity={isDark ? 0.65 : 0.2}
          roughness={0.18}
          metalness={0.92}
        />
      </mesh>
    </group>
  );
}

function FallbackSvg({ isDark }) {
  const stroke = isDark ? '#D4D4D8' : '#18181B';
  return (
    <svg
      viewBox="0 0 600 240"
      className="w-full h-full transform -rotate-[14deg]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse
        cx="300"
        cy="120"
        rx="270"
        ry="90"
        stroke={stroke}
        strokeWidth="1.4"
        strokeOpacity="0.5"
      />
      <path
        d="M 530 115 Q 530 120 525 120 Q 530 120 530 125 Q 530 120 535 120 Q 530 120 530 115 Z"
        fill={stroke}
        className="transform scale-150 origin-[530px_120px]"
      />
    </svg>
  );
}

export default function HeroOrbitCanvas({ mousePos }) {
  const { isDark } = useTheme();
  const [hasWebGL, setHasWebGL] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const listener = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      mediaQuery.removeEventListener('change', listener);
      observer.disconnect();
    };
  }, []);

  if (prefersReducedMotion || !hasWebGL) {
    return (
      <div className="w-full h-full">
        <FallbackSvg isDark={isDark} />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full relative">
      {isVisible && (
        <Canvas
          camera={{ position: [0, 0, 7.5], fov: 42 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
          className="w-full h-full pointer-events-none"
          style={{ background: 'transparent' }}
          dpr={[1, 1.5]}
        >
          <ambientLight intensity={1.3} />
          <directionalLight position={[4, 5, 6]} intensity={1.6} color="#FFFFFF" />
          <directionalLight position={[-4, -3, 2]} intensity={0.7} color="#D4D4D8" />
          <pointLight position={[3.5, 0.5, 2]} intensity={1.2} color="#F4F4F5" distance={5} />

          <OrbitRingMesh mousePos={mousePos} isDark={isDark} />
        </Canvas>
      )}
    </div>
  );
}
