
import React, { useState, useEffect, useCallback } from 'react';
import { WeatherData, Alert, AIInsight } from './types';
import { getTrailInsight } from './geminiService';

// --- Components ---

const WeatherHero: React.FC<{ data: WeatherData }> = ({ data }) => (
  <div className="p-4">
    <div className="glass-card flex flex-col items-center justify-center rounded-xl p-8 text-center relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 blur-[60px]"></div>
      <div className="flex flex-col items-center gap-2 mb-4">
        <span className="material-symbols-outlined text-6xl text-primary drop-shadow-[0_0_15px_rgba(13,242,89,0.5)]">
          {data.condition.toLowerCase().includes('cloudy') ? 'partly_cloudy_day' : 'wb_sunny'}
        </span>
        <p className="text-primary text-sm font-medium tracking-wide uppercase">{data.condition}</p>
      </div>
      <div className="flex items-start justify-center mb-2">
        <span className="text-7xl font-bold tracking-tighter">{data.temp}°</span>
        <span className="text-2xl font-bold pt-2">F</span>
      </div>
      <div className="flex gap-4 text-white/60 text-sm">
        <div className="flex items-center gap-1">
          <span className="material-symbols-outlined text-sm">air</span>
          <span>{data.windSpeed}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="material-symbols-outlined text-sm">humidity_low</span>
          <span>{data.humidity}%</span>
        </div>
      </div>
    </div>
  </div>
);

const AIGuide: React.FC<{ insight: string; loading: boolean }> = ({ insight, loading }) => (
  <div className="px-4 mb-4">
    <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 flex items-center gap-3">
      <span className="material-symbols-outlined text-primary">
        {loading ? 'sync' : 'psychology'}
      </span>
      <p className="text-xs text-white/90 leading-tight">
        <span className="font-bold text-primary">AI Guide:</span> {loading ? 'Analyzing conditions...' : insight}
      </p>
    </div>
  </div>
);

const ActiveAlerts: React.FC<{ alerts: Alert[] }> = ({ alerts }) => (
  <div>
    <div className="flex items-center justify-between px-4 pb-2 pt-4">
      <h3 className="text-white text-lg font-bold leading-tight tracking-[-0.015em]">Active Alerts</h3>
      <span className="bg-alert-red/20 text-alert-red text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
        {alerts.filter(a => a.type === 'CRITICAL').length} Critical
      </span>
    </div>
    <div className="p-4 pt-0">
      {alerts.map(alert => (
        <div key={alert.id} className="alert-glass flex flex-col gap-4 rounded-xl p-4 mb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-alert-red text-xs font-bold leading-normal uppercase tracking-widest">{alert.type} Alert</p>
              <p className="text-white text-base font-bold leading-tight">{alert.title}</p>
              <p className="text-white/70 text-sm font-normal leading-relaxed mt-1">{alert.description}</p>
            </div>
            <div className="h-16 w-16 bg-alert-red/20 rounded-lg flex items-center justify-center border border-alert-red/30 shrink-0">
              <span className="material-symbols-outlined text-alert-red text-3xl">{alert.icon}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="flex flex-1 cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 bg-alert-red text-white gap-2 text-sm font-bold shadow-lg shadow-alert-red/20 active:scale-95 transition-transform">
              <span className="material-symbols-outlined text-[18px]">security</span>
              <span>Safety Protocol</span>
            </button>
            <button className="flex size-10 items-center justify-center rounded-lg bg-white/10 text-white border border-white/10 active:scale-95 transition-transform">
              <span className="material-symbols-outlined">share</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const SunCycle: React.FC<{ data: WeatherData }> = ({ data }) => (
  <div>
    <h3 className="text-white text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4">Sun Cycle</h3>
    <div className="p-4 pt-0">
      <div className="glass-card rounded-xl p-6">
        <div className="relative h-24 w-full mb-4">
          <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 40">
            <path d="M 0 40 Q 50 -10 100 40" fill="none" stroke="rgba(255,255,255,0.1)" strokeDashArray="2 2" strokeWidth="1.5"></path>
            <path d="M 0 40 Q 30 5 60 15" fill="none" stroke="#0df259" strokeWidth="2"></path>
            <circle className="animate-pulse" cx="60" cy="15" fill="#0df259" r="3"></circle>
          </svg>
          <div className="absolute bottom-0 left-0 text-[10px] text-white/40 uppercase font-bold">Dawn</div>
          <div className="absolute bottom-0 right-0 text-[10px] text-white/40 uppercase font-bold">Dusk</div>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <span className="text-[10px] text-white/40 uppercase font-bold">Sunrise</span>
            <span className="text-base font-bold">{data.sunrise}</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] text-primary uppercase font-bold">Remaining Light</span>
            <span className="text-xl font-bold">{data.remainingLight}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-white/40 uppercase font-bold">Sunset</span>
            <span className="text-base font-bold">{data.sunset}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const DetailGrid: React.FC<{ data: WeatherData }> = ({ data }) => (
  <div className="grid grid-cols-2 gap-4 px-4 pb-8">
    <div className="glass-card rounded-xl p-4 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-white/60">
        <span className="material-symbols-outlined text-[18px]">wb_sunny</span>
        <span className="text-[10px] uppercase font-bold tracking-wider">UV Index</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold">{data.uvIndex}</span>
        <span className={`text-xs font-medium ${data.uvIndex > 7 ? 'text-alert-red' : 'text-primary'}`}>
          {data.uvIndex > 7 ? 'Very High' : 'Moderate'}
        </span>
      </div>
    </div>
    <div className="glass-card rounded-xl p-4 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-white/60">
        <span className="material-symbols-outlined text-[18px]">visibility</span>
        <span className="text-[10px] uppercase font-bold tracking-wider">Visibility</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold">{data.visibility}</span>
        <span className="text-xs text-primary font-medium">Clear</span>
      </div>
    </div>
  </div>
);

const FloatingStatusBar: React.FC = () => (
  <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[400px] z-[100]">
    <div className="bg-background-dark/90 backdrop-blur-xl border border-white/10 rounded-full p-2 px-6 flex items-center justify-between shadow-2xl">
      <div className="flex items-center gap-3">
        <div className="size-2 bg-primary rounded-full animate-ping"></div>
        <span className="text-xs font-bold tracking-wide">SYSTEMS NOMINAL</span>
      </div>
      <div className="h-6 w-[1px] bg-white/10"></div>
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-primary text-[20px]">map</span>
        <span className="text-xs font-bold">GPS ACTIVE</span>
      </div>
    </div>
  </div>
);

// --- Main App ---

const App: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData>({
    temp: 72,
    condition: 'Partly Cloudy',
    windSpeed: '12 mph NW',
    humidity: 45,
    uvIndex: 8.2,
    visibility: 12.4,
    sunrise: '06:12 AM',
    sunset: '07:45 PM',
    remainingLight: '09h 32m',
  });

  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: '1',
      type: 'CRITICAL',
      title: 'Flash Flood Warning',
      description: 'Heavy rain expected in canyon areas. Seek higher ground immediately and avoid stream crossings.',
      icon: 'flood',
    },
  ]);

  const [aiInsight, setAiInsight] = useState<string>("Trail conditions are optimal, but UV levels are rising. Apply SPF 50.");
  const [isInsightLoading, setIsInsightLoading] = useState(false);

  const refreshInsights = useCallback(async () => {
    setIsInsightLoading(true);
    const result = await getTrailInsight(weather, alerts);
    setAiInsight(result);
    setIsInsightLoading(false);
  }, [weather, alerts]);

  useEffect(() => {
    // Initial fetch of AI insight
    refreshInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden pb-24 bg-background-dark font-display text-white">
      {/* Top App Bar */}
      <div className="sticky top-0 z-50 flex items-center bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between border-b border-white/5">
        <div className="text-white flex size-12 shrink-0 items-center justify-start">
          <span className="material-symbols-outlined cursor-pointer hover:text-primary transition-colors">arrow_back_ios</span>
        </div>
        <div className="flex flex-col items-center">
          <h2 className="text-white text-lg font-bold leading-tight tracking-[-0.015em]">Mount Rainier Trail</h2>
          <p className="text-[10px] text-primary uppercase tracking-widest font-bold">Safety & Weather</p>
        </div>
        <div className="flex w-12 items-center justify-end">
          <button 
            onClick={refreshInsights}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors"
          >
            <span className="material-symbols-outlined text-white text-[24px]">notifications</span>
          </button>
        </div>
      </div>

      <WeatherHero data={weather} />
      <AIGuide insight={aiInsight} loading={isInsightLoading} />
      <ActiveAlerts alerts={alerts} />
      <SunCycle data={weather} />
      <DetailGrid data={weather} />
      
      <FloatingStatusBar />
    </div>
  );
};

export default App;
