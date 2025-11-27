import React, { useEffect, useRef } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HandTrackingResult } from '../types';

interface HandTrackerProps {
  onHandUpdate: (result: HandTrackingResult) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onHandUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>();

  useEffect(() => {
    let active = true;

    const setupMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        
        if (!active) return;

        landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });

        startCamera();
      } catch (error) {
        console.error("Failed to load MediaPipe:", error);
      }
    };

    setupMediaPipe();

    return () => {
      active = false;
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      landmarkerRef.current?.close();
    };
  }, []);

  const startCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.error("Browser API navigator.mediaDevices.getUserMedia not available");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener('loadeddata', predict);
      }
    } catch (err) {
      console.error("Camera access denied:", err);
    }
  };

  const predict = async () => {
    if (videoRef.current && landmarkerRef.current) {
      const nowInMs = performance.now();
      const results = landmarkerRef.current.detectForVideo(videoRef.current, nowInMs);

      if (results.landmarks && results.landmarks.length > 0) {
        const landmarks = results.landmarks[0];
        
        // Simple Gesture Logic:
        // Calculate distance between Thumb Tip (4) and Index Tip (8)
        // Normalize based on wrist (0) to Middle Finger MCP (9) scale to handle depth z.
        
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const wrist = landmarks[0];
        const middleMCP = landmarks[9];

        // Euclidean distance
        const dist = Math.sqrt(
          Math.pow(thumbTip.x - indexTip.x, 2) + 
          Math.pow(thumbTip.y - indexTip.y, 2)
        );

        const refScale = Math.sqrt(
          Math.pow(wrist.x - middleMCP.x, 2) + 
          Math.pow(wrist.y - middleMCP.y, 2)
        );

        // Normalized Openness (0.2 is close, 1.5 is far usually)
        let openness = dist / (refScale || 1);
        
        // Clamp and smooth
        // Typically, closed pinch is ~0.2, open hand is > 1.0
        openness = (openness - 0.2) / 0.8; 
        openness = Math.max(0, Math.min(1, openness));

        onHandUpdate({
          isPresent: true,
          isOpen: openness > 0.5,
          gestureValue: openness
        });
      } else {
        onHandUpdate({ isPresent: false, isOpen: false, gestureValue: 0 });
      }

      requestRef.current = requestAnimationFrame(predict);
    }
  };

  return (
    <div className="absolute top-4 right-4 z-50 w-32 h-24 bg-black/50 rounded-lg overflow-hidden border border-white/10 shadow-lg pointer-events-none opacity-80">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="w-full h-full object-cover transform scale-x-[-1]" 
      />
      <div className="absolute bottom-1 left-2 text-[10px] text-white/70 font-mono">
        Tracking Active
      </div>
    </div>
  );
};

export default HandTracker;