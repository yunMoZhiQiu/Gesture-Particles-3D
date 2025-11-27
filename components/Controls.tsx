import React from 'react';
import { ParticleConfig, ShapeType } from '../types';
import { 
  Maximize, 
  Minimize, 
  Heart, 
  Flower, 
  Globe2, 
  User, 
  Sparkles, 
  CircleDot
} from 'lucide-react';

interface ControlsProps {
  config: ParticleConfig;
  setConfig: React.Dispatch<React.SetStateAction<ParticleConfig>>;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
  handStatus: { isPresent: boolean; gestureValue: number };
}

const SHAPES = [
  { id: ShapeType.SPHERE, icon: CircleDot, label: 'Sphere' },
  { id: ShapeType.HEART, icon: Heart, label: 'Heart' },
  { id: ShapeType.FLOWER, icon: Flower, label: 'Flower' },
  { id: ShapeType.SATURN, icon: Globe2, label: 'Saturn' },
  { id: ShapeType.MEDITATE, icon: User, label: 'Zen' },
  { id: ShapeType.FIREWORKS, icon: Sparkles, label: 'Fireworks' },
];

const COLORS = [
  '#ffffff', // White
  '#ef4444', // Red
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#06b6d4', // Cyan
];

const Controls: React.FC<ControlsProps> = ({ 
  config, 
  setConfig, 
  isFullscreen, 
  toggleFullscreen,
  handStatus 
}) => {
  
  const handleShapeChange = (shape: ShapeType) => {
    setConfig(prev => ({ ...prev, shape }));
  };

  const handleColorChange = (color: string) => {
    setConfig(prev => ({ ...prev, color }));
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tighter drop-shadow-md">
            PARTICLE<span className="text-blue-500">FLOW</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            {handStatus.isPresent 
              ? <span className="text-green-400 animate-pulse">● Hand Detected ({(handStatus.gestureValue * 100).toFixed(0)}%)</span> 
              : <span className="text-red-400">● Waiting for hand...</span>}
          </p>
        </div>
        
        <button 
          onClick={toggleFullscreen}
          className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors text-white"
        >
          {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
        </button>
      </div>

      {/* Gesture Feedback Bar */}
      {handStatus.isPresent && (
        <div className="absolute top-1/2 left-8 transform -translate-y-1/2 w-1 h-32 bg-gray-800 rounded-full overflow-hidden">
          <div 
            className="w-full bg-blue-500 transition-all duration-75 ease-out rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)]"
            style={{ height: `${handStatus.gestureValue * 100}%`, position: 'absolute', bottom: 0 }}
          />
        </div>
      )}

      {/* Bottom Controls */}
      <div className="pointer-events-auto flex flex-col gap-4 max-w-2xl mx-auto w-full">
        
        {/* Shape Selector */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl">
          <div className="flex justify-between items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {SHAPES.map((shape) => {
              const Icon = shape.icon;
              const isActive = config.shape === shape.id;
              return (
                <button
                  key={shape.id}
                  onClick={() => handleShapeChange(shape.id)}
                  className={`flex flex-col items-center gap-1 min-w-[70px] p-2 rounded-xl transition-all duration-300 ${
                    isActive 
                      ? 'bg-blue-600 text-white shadow-lg scale-105' 
                      : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-[10px] font-medium uppercase tracking-wider">{shape.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Color & Size Config */}
        <div className="flex gap-4">
           {/* Colors */}
           <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex-1 shadow-2xl flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase mr-4">Color</span>
              <div className="flex gap-2 flex-wrap justify-end">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => handleColorChange(color)}
                    className={`w-6 h-6 rounded-full border-2 transition-transform duration-200 ${
                      config.color === color ? 'border-white scale-125' : 'border-transparent hover:scale-110'
                    }`}
                    style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}66` }}
                  />
                ))}
              </div>
           </div>

           {/* Manual Expansion Fallback (Optional, keeps it interactive without cam) */}
           <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-4 w-1/3 shadow-2xl flex items-center">
              <span className="text-xs font-bold text-gray-500 uppercase mr-3">Size</span>
              <input 
                type="range" 
                min="0.02" 
                max="0.3" 
                step="0.01"
                value={config.size}
                onChange={(e) => setConfig(prev => ({...prev, size: parseFloat(e.target.value)}))}
                className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
              />
           </div>
        </div>

      </div>
    </div>
  );
};

export default Controls;