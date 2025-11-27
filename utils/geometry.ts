import * as THREE from 'three';
import { ShapeType } from '../types';

export const PARTICLE_COUNT = 8000;

// Helper: Random point in sphere
const randomInSphere = (radius: number) => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const sinPhi = Math.sin(phi);
  return new THREE.Vector3(
    r * sinPhi * Math.cos(theta),
    r * sinPhi * Math.sin(theta),
    r * Math.cos(phi)
  );
};

export const generateShapePositions = (type: ShapeType): Float32Array => {
  const positions = new Float32Array(PARTICLE_COUNT * 3);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    let x = 0, y = 0, z = 0;

    switch (type) {
      case ShapeType.SPHERE: {
        const v = randomInSphere(2.5);
        x = v.x; y = v.y; z = v.z;
        break;
      }
      case ShapeType.HEART: {
        // Parametric Heart
        const t = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * 0.15; // Volume thickness
        // Heart shape equation
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        
        // Add volume
        const v = randomInSphere(1);
        x = (hx * 0.15) + v.x * 0.1;
        y = (hy * 0.15) + v.y * 0.1;
        z = v.z * 0.5; 
        break;
      }
      case ShapeType.FLOWER: {
        // Rose curve / Phyllotaxis 3D
        const angle = i * 137.5 * (Math.PI / 180);
        const r = 2.5 * Math.sqrt(i / PARTICLE_COUNT);
        const petals = 5;
        const petalMod = 1 + 0.3 * Math.sin(petals * angle);
        
        x = r * Math.cos(angle) * petalMod;
        y = (Math.random() - 0.5) * 1.5 * (1 - r/3); // Thickness fades out
        z = r * Math.sin(angle) * petalMod;
        
        // Curve up slightly
        y += Math.pow(r, 2) * 0.15 - 0.5;
        break;
      }
      case ShapeType.SATURN: {
        // Planet + Rings
        if (i < PARTICLE_COUNT * 0.3) {
          // Planet
          const v = randomInSphere(1.2);
          x = v.x; y = v.y; z = v.z;
        } else {
          // Rings
          const angle = Math.random() * Math.PI * 2;
          const dist = 1.8 + Math.random() * 2.0;
          x = Math.cos(angle) * dist;
          z = Math.sin(angle) * dist;
          y = (Math.random() - 0.5) * 0.1; // Thin rings
        }
        break;
      }
      case ShapeType.MEDITATE: {
        // Abstract seated figure (Head + Torso + Legs)
        const part = Math.random();
        
        if (part < 0.15) {
          // Head
          const v = randomInSphere(0.5);
          x = v.x; y = v.y + 1.8; z = v.z;
        } else if (part < 0.6) {
          // Torso (Trapezoid volume)
          const h = Math.random() * 1.5; // Height 0 to 1.5
          const w = 0.5 + (1.5 - h) * 0.4; // Wider at bottom
          const theta = Math.random() * Math.PI * 2;
          const rad = Math.sqrt(Math.random()) * w;
          
          x = rad * Math.cos(theta);
          y = h + 0.2;
          z = rad * Math.sin(theta);
        } else {
           // Legs (Crossed - simplified as a torus/oval at bottom)
           const angle = Math.random() * Math.PI * 2;
           const radMajor = 1.5;
           const radMinor = 0.4;
           const tubeAngle = Math.random() * Math.PI * 2;
           
           // Torus math
           x = (radMajor + radMinor * Math.cos(tubeAngle)) * Math.cos(angle);
           z = (radMajor + radMinor * Math.cos(tubeAngle)) * Math.sin(angle);
           y = radMinor * Math.sin(tubeAngle) + 0.2;
        }
        
        // Center it
        y -= 1.0;
        break;
      }
      case ShapeType.FIREWORKS: {
        // Explosion snapshot
        const r = Math.cbrt(Math.random()) * 4;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = r * Math.cos(phi);
        break;
      }
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }

  return positions;
};