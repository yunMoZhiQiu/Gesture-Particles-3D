export enum ShapeType {
  SPHERE = 'Sphere',
  HEART = 'Heart',
  FLOWER = 'Flower',
  SATURN = 'Saturn',
  MEDITATE = 'Meditate', // Abstract Buddha/Humanoid
  FIREWORKS = 'Fireworks'
}

export interface ParticleConfig {
  count: number;
  color: string;
  size: number;
  shape: ShapeType;
  expansion: number; // Controlled by hand
}

export interface HandTrackingResult {
  isOpen: boolean;
  gestureValue: number; // 0 (closed) to 1 (open)
  isPresent: boolean;
}