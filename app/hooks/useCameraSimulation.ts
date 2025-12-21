// Camera AI Simulation Hook
// This is a replaceable layer - in production, swap this with real camera/webhook events

import { useCallback } from 'react';

export interface CameraDetectionEvent {
  plateNumber: string;
  detectedModelId?: string;
  timestamp: Date;
}

export function useCameraSimulation(
  onDetection: (event: CameraDetectionEvent) => void
) {
  const simulateDetection = useCallback(
    (plateNumber: string, detectedModelId?: string) => {
      onDetection({
        plateNumber: plateNumber.toUpperCase(),
        detectedModelId,
        timestamp: new Date(),
      });
    },
    [onDetection]
  );

  return {
    simulateDetection,
  };
}

