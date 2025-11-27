import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { generateShapePositions, PARTICLE_COUNT } from '../utils/geometry';
import { ParticleConfig, ShapeType } from '../types';

interface ParticleSystemProps {
  config: ParticleConfig;
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({ config }) => {
  const points = useRef<THREE.Points>(null);
  
  // Store target positions for all shapes to avoid re-calculating constantly
  const shapesCache = useMemo(() => {
    return {
      [ShapeType.SPHERE]: generateShapePositions(ShapeType.SPHERE),
      [ShapeType.HEART]: generateShapePositions(ShapeType.HEART),
      [ShapeType.FLOWER]: generateShapePositions(ShapeType.FLOWER),
      [ShapeType.SATURN]: generateShapePositions(ShapeType.SATURN),
      [ShapeType.MEDITATE]: generateShapePositions(ShapeType.MEDITATE),
      [ShapeType.FIREWORKS]: generateShapePositions(ShapeType.FIREWORKS),
    };
  }, []);

  // Current positions buffer
  const positions = useMemo(() => new Float32Array(PARTICLE_COUNT * 3), []);
  
  // Animation state
  const currentShape = useRef(config.shape);
  const transitionProgress = useRef(1); // 0 to 1
  const prevShape = useRef(config.shape);

  // Trigger transition when config shape changes
  useEffect(() => {
    if (config.shape !== currentShape.current) {
      prevShape.current = currentShape.current;
      currentShape.current = config.shape;
      transitionProgress.current = 0;
    }
  }, [config.shape]);

  useFrame((state, delta) => {
    if (!points.current) return;

    // 1. Handle Shape Transition
    if (transitionProgress.current < 1) {
      transitionProgress.current += delta * 1.5; // Transition speed
      if (transitionProgress.current > 1) transitionProgress.current = 1;
    }

    const ease = (t: number) => t * (2 - t); // Ease out quad
    const t = ease(transitionProgress.current);

    const targetArr = shapesCache[currentShape.current];
    const prevArr = shapesCache[prevShape.current];
    const currentPositions = points.current.geometry.attributes.position.array as Float32Array;

    // 2. Base Scale Logic (Hand Control)
    // Map expansion (0-1) to scale factor (1.0 - 2.5)
    const expansionFactor = 1 + config.expansion * 1.5; 
    
    // Rotation for general ambient movement
    points.current.rotation.y += delta * 0.05 * (1 + config.expansion);
    points.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      
      // Interpolate between shapes
      const tx = prevArr[idx] + (targetArr[idx] - prevArr[idx]) * t;
      const ty = prevArr[idx + 1] + (targetArr[idx + 1] - prevArr[idx + 1]) * t;
      const tz = prevArr[idx + 2] + (targetArr[idx + 2] - prevArr[idx + 2]) * t;

      // Apply Expansion (Explosion effect from center)
      // Use noise or simple radial expansion
      
      // Basic jitter for life
      const jitter = Math.sin(state.clock.elapsedTime * 2 + i) * 0.02 * config.expansion;

      currentPositions[idx] = tx * expansionFactor + jitter;
      currentPositions[idx + 1] = ty * expansionFactor + jitter;
      currentPositions[idx + 2] = tz * expansionFactor + jitter;
    }

    points.current.geometry.attributes.position.needsUpdate = true;
  });

  // Create texture for particles
  const particleTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const context = canvas.getContext('2d');
    if (context) {
      const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, 32, 32);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={config.size}
        color={config.color}
        map={particleTexture}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={true}
      />
    </points>
  );
};

const Scene: React.FC<ParticleSystemProps> = ({ config }) => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-900 via-black to-gray-900">
      <Canvas dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={60} />
        <OrbitControls enableZoom={true} enablePan={false} autoRotate={config.expansion > 0.8} autoRotateSpeed={2} />
        <ambientLight intensity={0.5} />
        <ParticleSystem config={config} />
        <fog attach="fog" args={['#000000', 5, 20]} />
      </Canvas>
    </div>
  );
};

export default Scene;