'use client';

import { useState, useEffect } from 'react';
import type { ChargerType } from '@/lib/domain';

interface SaveScenarioDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    description?: string;
    chargerConfigs: Array<{ chargerTypeId: string; count: number }>;
  }) => Promise<void>;
  chargerTypes: ChargerType[];
  selectedChargerTypeId?: string;
  requiredChargers?: number;
}

export default function SaveScenarioDialog({
  isOpen,
  onClose,
  onSave,
  chargerTypes,
  selectedChargerTypeId,
  requiredChargers,
}: SaveScenarioDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [chargerConfigs, setChargerConfigs] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);

  // Pre-populate charger configs when dialog opens or selected charger changes
  useEffect(() => {
    if (isOpen && selectedChargerTypeId && requiredChargers && requiredChargers > 0) {
      setChargerConfigs({ [selectedChargerTypeId]: requiredChargers });
    }
  }, [isOpen, selectedChargerTypeId, requiredChargers]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Please enter a scenario name');
      return;
    }

    const configs = Object.entries(chargerConfigs)
      .filter(([_, count]) => count > 0)
      .map(([chargerTypeId, count]) => ({ chargerTypeId, count }));

    if (configs.length === 0) {
      alert('Please add at least one charger type');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        description: description.trim() || undefined,
        chargerConfigs: configs,
      });
      // Reset form
      setName('');
      setDescription('');
      setChargerConfigs({});
      onClose();
    } catch (error) {
      console.error('Error saving scenario:', error);
      alert('Failed to save scenario');
    } finally {
      setSaving(false);
    }
  };

  const handleChargerCountChange = (chargerTypeId: string, count: number) => {
    setChargerConfigs((prev) => ({
      ...prev,
      [chargerTypeId]: Math.max(0, count),
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Save Scenario
          </h2>
          <p className="text-slate-600 mt-1">Save your current configuration as a scenario</p>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Scenario Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400"
              placeholder="e.g., High-Demand Urban Station"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400"
              placeholder="Describe this scenario..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Charger Configuration
            </label>
            <div className="space-y-3">
              {chargerTypes.map((charger) => (
                <div
                  key={charger.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200"
                >
                  <div>
                    <div className="font-semibold text-slate-800">{charger.name}</div>
                    <div className="text-sm text-slate-600">{charger.powerKw} kW</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleChargerCountChange(charger.id, (chargerConfigs[charger.id] || 0) - 1)
                      }
                      className="w-8 h-8 flex items-center justify-center bg-slate-200 hover:bg-slate-300 rounded-lg font-bold text-slate-700 transition-colors"
                    >
                      -
                    </button>
                    <span className="w-12 text-center font-semibold text-slate-800">
                      {chargerConfigs[charger.id] || 0}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleChargerCountChange(charger.id, (chargerConfigs[charger.id] || 0) + 1)
                      }
                      className="w-8 h-8 flex items-center justify-center bg-slate-200 hover:bg-slate-300 rounded-lg font-bold text-slate-700 transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-6 py-2.5 border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !name.trim()}
            className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save Scenario'}
          </button>
        </div>
      </div>
    </div>
  );
}

