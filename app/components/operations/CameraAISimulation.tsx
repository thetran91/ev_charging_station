'use client';

import { useState, useMemo } from 'react';
import type { Vehicle, VehicleModelSpec } from '@/lib/domain';

interface CameraAISimulationProps {
  vehicles: (Vehicle & { modelSpec: VehicleModelSpec })[];
  modelSpecs?: VehicleModelSpec[];
  onVehicleDetected: (plateNumber: string, detectedModelId?: string) => void;
}

/**
 * Camera AI Simulation Component
 * This is a replaceable layer - in production, swap this with real camera/webhook events
 */
export default function CameraAISimulation({ vehicles, modelSpecs = [], onVehicleDetected }: CameraAISimulationProps) {
  const [plateNumber, setPlateNumber] = useState('');
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [showModelSelection, setShowModelSelection] = useState(false);

  // Plate number suggestions from existing vehicles
  const plateSuggestions = useMemo(() => {
    if (!plateNumber || plateNumber.length < 2) return [];
    const query = plateNumber.toUpperCase();
    return vehicles
      .map((v) => v.plateNumber)
      .filter((plate) => plate.toUpperCase().includes(query))
      .slice(0, 5);
  }, [plateNumber, vehicles]);

  // Find vehicle by plate number
  const foundVehicle = useMemo(() => {
    return vehicles.find((v) => v.plateNumber.toUpperCase() === plateNumber.toUpperCase());
  }, [plateNumber, vehicles]);

  const handleSimulateEntry = () => {
    if (!plateNumber.trim()) {
      alert('Please enter a plate number');
      return;
    }

    if (foundVehicle) {
      // Known vehicle - prefill session draft
      onVehicleDetected(plateNumber.toUpperCase(), foundVehicle.modelSpecId);
      setPlateNumber('');
      setSelectedModelId('');
    } else {
      // Unknown vehicle - show model selection
      setShowModelSelection(true);
    }
  };

  const handleCreateNewVehicle = () => {
    if (!selectedModelId) {
      alert('Please select a detected vehicle model');
      return;
    }
    onVehicleDetected(plateNumber.toUpperCase(), selectedModelId);
    setPlateNumber('');
    setSelectedModelId('');
    setShowModelSelection(false);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl shadow-lg border-2 border-indigo-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="text-3xl">📷</div>
        <div>
          <h3 className="text-xl font-bold text-slate-800">Camera AI Simulation</h3>
          <p className="text-sm text-slate-600">Simulate vehicle entry detection (replaceable layer)</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Detected Plate Number *
          </label>
          <div className="relative">
            <input
              type="text"
              value={plateNumber}
              onChange={(e) => {
                setPlateNumber(e.target.value);
                setShowModelSelection(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSimulateEntry();
                }
              }}
              className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase"
              placeholder="e.g., 29A-12345"
            />
            {plateSuggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border-2 border-indigo-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                {plateSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => {
                      setPlateNumber(suggestion);
                      handleSimulateEntry();
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-indigo-50 text-slate-800"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {foundVehicle && (
          <div className="bg-emerald-50 border-2 border-emerald-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-emerald-600 font-bold">✓ Vehicle Found</span>
            </div>
            <div className="text-sm text-emerald-800">
              <div>
                <strong>Model:</strong> {foundVehicle.modelSpec.brand} {foundVehicle.modelSpec.modelName}
              </div>
              {foundVehicle.odometerKm && (
                <div>
                  <strong>Odometer:</strong> {foundVehicle.odometerKm.toLocaleString('vi-VN')} km
                </div>
              )}
            </div>
            <button
              onClick={handleSimulateEntry}
              className="mt-3 w-full px-4 py-2 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors"
            >
              Create Charging Session
            </button>
          </div>
        )}

        {showModelSelection && !foundVehicle && (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-4">
            <div className="mb-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-amber-700 font-bold">⚠ Unknown Vehicle</span>
              </div>
              <p className="text-sm text-amber-800 mb-3">
                Vehicle not found in registry. Please select the detected model:
              </p>
              <select
                value={selectedModelId}
                onChange={(e) => setSelectedModelId(e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="">Select detected model...</option>
                {modelSpecs.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.brand} {model.modelName}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={handleCreateNewVehicle}
              className="w-full px-4 py-2 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition-colors"
            >
              Create Vehicle & Session
            </button>
          </div>
        )}

        {!foundVehicle && !showModelSelection && plateNumber.length >= 3 && (
          <button
            onClick={handleSimulateEntry}
            className="w-full px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
          >
            Simulate Vehicle Entry
          </button>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-indigo-200">
        <p className="text-xs text-slate-500 italic">
          💡 This is a simulation layer. In production, replace with real camera/webhook integration.
        </p>
      </div>
    </div>
  );
}

