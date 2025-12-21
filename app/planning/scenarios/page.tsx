'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type {
  StationScenario,
  VehicleModelSpec,
  ChargerType,
  StationScenarioConfiguration,
} from '@/lib/domain';
import { calculateResultsFromScenario } from '@/lib/calculations';
import type { CalculationResults } from '@/lib/domain';
import SummaryCards from '@/app/components/SummaryCards';
import ResultsTable from '@/app/components/ResultsTable';
import EconomicsSection from '@/app/components/EconomicsSection';

export default function ScenariosPage() {
  const router = useRouter();
  const [scenarios, setScenarios] = useState<StationScenario[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<StationScenario | null>(null);
  const [modelSpecs, setModelSpecs] = useState<VehicleModelSpec[]>([]);
  const [chargerTypes, setChargerTypes] = useState<ChargerType[]>([]);
  const [calculationResults, setCalculationResults] = useState<CalculationResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState<Set<string>>(new Set());
  const [compareResults, setCompareResults] = useState<Map<string, CalculationResults>>(new Map());

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedScenario && modelSpecs.length > 0 && chargerTypes.length > 0) {
      const config = selectedScenario.configuration as StationScenarioConfiguration;
      // Use the first charger type from the scenario's charger config, or undefined to use default
      const scenarioChargerId = selectedScenario.chargerConfigs?.[0]?.chargerTypeId;
      const results = calculateResultsFromScenario(config, modelSpecs, chargerTypes, 200, scenarioChargerId);
      setCalculationResults(results);
    }
  }, [selectedScenario, modelSpecs, chargerTypes]);

  useEffect(() => {
    if (compareMode && modelSpecs.length > 0 && chargerTypes.length > 0) {
      const resultsMap = new Map<string, CalculationResults>();
      scenarios.forEach((scenario) => {
        if (selectedForCompare.has(scenario.id)) {
          const config = scenario.configuration as StationScenarioConfiguration;
          // Use the first charger type from the scenario's charger config, or undefined to use default
          const scenarioChargerId = scenario.chargerConfigs?.[0]?.chargerTypeId;
          const results = calculateResultsFromScenario(config, modelSpecs, chargerTypes, 200, scenarioChargerId);
          resultsMap.set(scenario.id, results);
        }
      });
      setCompareResults(resultsMap);
    }
  }, [compareMode, selectedForCompare, scenarios, modelSpecs, chargerTypes]);

  async function loadData() {
    try {
      const [scenariosRes, modelsRes, chargersRes] = await Promise.all([
        fetch('/api/scenarios'),
        fetch('/api/vehicle-models'),
        fetch('/api/charger-types'),
      ]);
      const scenariosData = await scenariosRes.json();
      const models = await modelsRes.json();
      const chargers = await chargersRes.json();
      setScenarios(scenariosData);
      setModelSpecs(models);
      setChargerTypes(chargers);
      if (scenariosData.length > 0) {
        setSelectedScenario(scenariosData[0]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-slate-700 mb-2">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Scenario Builder
            </h1>
            <p className="text-slate-600">Create and compare charging station scenarios</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setCompareMode(!compareMode)}
              className={`px-6 py-3 font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all ${
                compareMode
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                  : 'bg-white border-2 border-indigo-200 text-indigo-600 hover:bg-indigo-50'
              }`}
            >
              {compareMode ? 'Exit Compare' : 'Compare Scenarios'}
            </button>
          <button
            onClick={() => router.push('/planning/scenarios/new')}
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
          >
            + New Scenario
          </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Scenario List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4">Saved Scenarios</h2>
              <div className="space-y-2">
                {scenarios.length === 0 ? (
                  <p className="text-slate-500 text-sm">No scenarios yet. Create one to get started.</p>
                ) : (
                  scenarios.map((scenario) => {
                    const isSelected = selectedScenario?.id === scenario.id;
                    const isInCompare = selectedForCompare.has(scenario.id);
                    return (
                      <div key={scenario.id} className="flex items-center gap-2">
                        {compareMode && (
                          <input
                            type="checkbox"
                            checked={isInCompare}
                            onChange={(e) => {
                              const newSet = new Set(selectedForCompare);
                              if (e.target.checked) {
                                newSet.add(scenario.id);
                              } else {
                                newSet.delete(scenario.id);
                              }
                              setSelectedForCompare(newSet);
                            }}
                            className="w-5 h-5 text-indigo-600"
                          />
                        )}
                    <button
                          onClick={() => !compareMode && setSelectedScenario(scenario)}
                          className={`flex-1 text-left p-4 rounded-lg transition-all ${
                            isSelected && !compareMode
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg'
                              : isInCompare && compareMode
                              ? 'bg-purple-100 border-2 border-purple-300 text-purple-800'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <div className="font-semibold">{scenario.name}</div>
                      {scenario.description && (
                            <div className={`text-sm mt-1 ${isSelected && !compareMode ? 'text-white/90' : 'text-slate-600'}`}>
                          {scenario.description}
                        </div>
                      )}
                    </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Scenario Details & Results */}
          <div className="lg:col-span-2">
            {compareMode ? (
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-6">
                  <h2 className="text-2xl font-bold text-slate-800 mb-4">Scenario Comparison</h2>
                  <p className="text-slate-600 mb-4">
                    Select scenarios from the list to compare key metrics side by side.
                  </p>
                </div>

                {selectedForCompare.size > 0 ? (
                  <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gradient-to-r from-indigo-500 to-purple-500">
                          <tr>
                            <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                              Metric
                            </th>
                            {scenarios
                              .filter((s) => selectedForCompare.has(s.id))
                              .map((scenario) => (
                                <th
                                  key={scenario.id}
                                  className="px-6 py-4 text-center text-xs font-bold text-white uppercase tracking-wider"
                                >
                                  {scenario.name}
                                </th>
                              ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          <tr className="bg-white">
                            <td className="px-6 py-4 text-sm font-semibold text-slate-800">Total Vehicles</td>
                            {scenarios
                              .filter((s) => selectedForCompare.has(s.id))
                              .map((scenario) => {
                                const result = compareResults.get(scenario.id);
                                return (
                                  <td key={scenario.id} className="px-6 py-4 text-sm text-slate-700 text-center">
                                    {result?.summary.totalVehicles || '-'}
                                  </td>
                                );
                              })}
                          </tr>
                          <tr className="bg-slate-50">
                            <td className="px-6 py-4 text-sm font-semibold text-slate-800">Total Energy (kWh)</td>
                            {scenarios
                              .filter((s) => selectedForCompare.has(s.id))
                              .map((scenario) => {
                                const result = compareResults.get(scenario.id);
                                return (
                                  <td key={scenario.id} className="px-6 py-4 text-sm text-slate-700 text-center">
                                    {result?.summary.totalEnergyKwh.toFixed(1) || '-'}
                                  </td>
                                );
                              })}
                          </tr>
                          <tr className="bg-white">
                            <td className="px-6 py-4 text-sm font-semibold text-slate-800">Required Chargers</td>
                            {scenarios
                              .filter((s) => selectedForCompare.has(s.id))
                              .map((scenario) => {
                                const result = compareResults.get(scenario.id);
                                return (
                                  <td key={scenario.id} className="px-6 py-4 text-sm text-slate-700 text-center">
                                    {result?.summary.requiredChargers || '-'}
                                  </td>
                                );
                              })}
                          </tr>
                          <tr className="bg-slate-50">
                            <td className="px-6 py-4 text-sm font-semibold text-slate-800">Peak Power (kW)</td>
                            {scenarios
                              .filter((s) => selectedForCompare.has(s.id))
                              .map((scenario) => {
                                const result = compareResults.get(scenario.id);
                                return (
                                  <td key={scenario.id} className="px-6 py-4 text-sm text-slate-700 text-center">
                                    {result?.summary.peakPowerKw.toFixed(1) || '-'}
                                  </td>
                                );
                              })}
                          </tr>
                          <tr className="bg-white">
                            <td className="px-6 py-4 text-sm font-semibold text-slate-800">Daily Revenue (VNĐ)</td>
                            {scenarios
                              .filter((s) => selectedForCompare.has(s.id))
                              .map((scenario) => {
                                const result = compareResults.get(scenario.id);
                                return (
                                  <td key={scenario.id} className="px-6 py-4 text-sm text-slate-700 text-center">
                                    {result?.economics.dailyRevenue.toLocaleString('vi-VN') || '-'}
                                  </td>
                                );
                              })}
                          </tr>
                          <tr className="bg-slate-50">
                            <td className="px-6 py-4 text-sm font-semibold text-slate-800">Daily Cost (VNĐ)</td>
                            {scenarios
                              .filter((s) => selectedForCompare.has(s.id))
                              .map((scenario) => {
                                const result = compareResults.get(scenario.id);
                                return (
                                  <td key={scenario.id} className="px-6 py-4 text-sm text-slate-700 text-center">
                                    {result?.economics.dailyCost.toLocaleString('vi-VN') || '-'}
                                  </td>
                                );
                              })}
                          </tr>
                          <tr className="bg-emerald-50">
                            <td className="px-6 py-4 text-sm font-bold text-emerald-800">Daily Profit (VNĐ)</td>
                            {scenarios
                              .filter((s) => selectedForCompare.has(s.id))
                              .map((scenario) => {
                                const result = compareResults.get(scenario.id);
                                return (
                                  <td
                                    key={scenario.id}
                                    className="px-6 py-4 text-sm font-bold text-emerald-700 text-center"
                                  >
                                    {result?.economics.dailyProfit.toLocaleString('vi-VN') || '-'}
                                  </td>
                                );
                              })}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-8 text-center">
                    <p className="text-slate-600">Select scenarios to compare</p>
                  </div>
                )}
              </div>
            ) : selectedScenario ? (
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-6">
                  <h2 className="text-2xl font-bold text-slate-800 mb-4">
                    {selectedScenario.name}
                  </h2>
                  {selectedScenario.description && (
                    <p className="text-slate-600 mb-4">{selectedScenario.description}</p>
                  )}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-semibold text-slate-700">Operating Hours:</span>{' '}
                      <span className="text-slate-600">
                        {(selectedScenario.configuration as StationScenarioConfiguration).stationOperatingHoursPerDay} hours/day
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Avg Target SOC:</span>{' '}
                      <span className="text-slate-600">
                        {(selectedScenario.configuration as StationScenarioConfiguration).avgTargetSOCPercent}%
                      </span>
                    </div>
                  </div>
                </div>

                {calculationResults && (
                  <>
                    <section>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-5">
                        Summary
                      </h2>
                      <SummaryCards summary={calculationResults.summary} />
                    </section>

                    <section>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-5">
                        Detailed Results by Model
                      </h2>
                      <ResultsTable results={calculationResults.perModel} />
                    </section>

                    <section>
                      <EconomicsSection
                        economics={calculationResults.economics}
                        totalEnergyKwh={calculationResults.summary.totalEnergyKwh}
                      />
                    </section>
                  </>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-8 text-center">
                <p className="text-slate-600">Select a scenario to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

