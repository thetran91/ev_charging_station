'use client';

interface PlanningChargingWindowProps {
  startTime: string;
  endTime: string;
  chargingWindowHours: number;
  onStartTimeChange: (time: string) => void;
  onEndTimeChange: (time: string) => void;
}

export default function PlanningChargingWindow({
  startTime,
  endTime,
  chargingWindowHours,
  onStartTimeChange,
  onEndTimeChange,
}: PlanningChargingWindowProps) {
  return (
    <section className="bg-gradient-to-br from-white to-cyan-50/50 rounded-xl shadow-lg border-2 border-cyan-100 p-6">
      <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-5">
        Charging Window
      </h2>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Start Time</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => onStartTimeChange(e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-cyan-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-400 transition-all bg-white text-slate-800 font-medium"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">End Time</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => onEndTimeChange(e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-cyan-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-400 transition-all bg-white text-slate-800 font-medium"
            />
          </div>
        </div>
        <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-3 border border-cyan-200">
          <div className="text-xs font-semibold text-cyan-700 mb-1">Calculated Duration</div>
          <div className="text-lg font-bold text-cyan-800">{chargingWindowHours.toFixed(1)} hours</div>
        </div>
      </div>
    </section>
  );
}

