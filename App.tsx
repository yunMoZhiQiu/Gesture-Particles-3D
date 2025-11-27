import React, { useState, useCallback, useEffect } from 'react';
import Scene from './components/ParticleScene';
import Controls from './components/Controls';
import HandTracker from './components/HandTracker';
import { ParticleConfig, ShapeType, HandTrackingResult } from './types';

function App() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // State for Hand Tracking
  const [handStatus, setHandStatus] = useState({ isPresent: false, gestureValue: 0, isOpen: false });

  // Main Visual Config
  const [config, setConfig] = useState<ParticleConfig>({
    count: 8000,
    color: '#3b82f6',
    size: 0.15,
    shape: ShapeType.SPHERE,
    expansion: 0
  });

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true));
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  }, []);

  // Update logic when hand data changes
  const handleHandUpdate = useCallback((result: HandTrackingResult) => {
    setHandStatus({
      isPresent: result.isPresent,
      gestureValue: result.gestureValue,
      isOpen: result.isOpen
    });

    if (result.isPresent) {
      // Smoothly interpolate the expansion based on hand gesture
      // result.gestureValue is roughly 0 (closed) to 1 (open)
      setConfig(prev => ({
        ...prev,
        expansion: result.gestureValue
      }));
    } else {
      // Idle animation if no hand
       setConfig(prev => ({
        ...prev,
        expansion: 0 // Reset to compact form
      }));
    }
  }, []);

  return (
    <div className="relative w-full h-full font-sans select-none">
      
      {/* 3D Scene Layer (Background) */}
      <div className="absolute inset-0 z-0">
        <Scene config={config} />
      </div>

      {/* Hand Tracker (Invisible/Small Helper) */}
      <HandTracker onHandUpdate={handleHandUpdate} />

      {/* UI Overlay (Foreground) */}
      <div className="absolute inset-0 z-10">
        <Controls 
          config={config} 
          setConfig={setConfig} 
          isFullscreen={isFullscreen}
          toggleFullscreen={toggleFullscreen}
          handStatus={handStatus}
        />
      </div>

      {/* Intro / Permission Hint */}
      {!handStatus.isPresent && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none z-0 opacity-40">
           <p className="text-white text-sm font-light tracking-widest uppercase mb-2">Initialize Camera</p>
           <p className="text-white/50 text-xs">Show hand to control</p>
        </div>
      )}
    </div>
  );
}

export default App;