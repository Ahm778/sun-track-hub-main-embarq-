import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Sun, Zap, Maximize2, Activity, Clock, Target, Battery, Sparkles, RotateCw, Eye, Download } from "lucide-react";
import { useState, useRef } from "react";

// src/components/PerformanceChart.tsx
interface PerformanceChartProps {
  data: {
    time: string;
    luminosity: number;
    energy: number;
    efficiency?: number; // Optionnel
    temperature?: number; // Optionnel
  }[];
  isLoading?: boolean;
  title?: string;
}

const PerformanceChart = ({ data }: PerformanceChartProps) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('24h');
  const [chartType, setChartType] = useState<'line' | 'area' | 'bar'>('line');
  const [isHovered, setIsHovered] = useState(false);
  const chartRef = useRef(null);

  // Calcul des métriques avancées
  const peakLuminosity = Math.max(...data.map(d => d.luminosity));
  const totalEnergy = data.reduce((acc, d) => acc + d.energy, 0);
  const averageLuminosity = data.reduce((acc, d) => acc + d.luminosity, 0) / data.length;
  const averageEfficiency = data.reduce((acc, d) => acc + d.efficiency, 0) / data.length;
  const maxEfficiency = Math.max(...data.map(d => d.efficiency));
  
  // Données pour le graphique circulaire
  const efficiencyData = [
    { name: 'Optimal', value: 45, color: '#10b981' },
    { name: 'Bon', value: 30, color: '#0ea5e9' },
    { name: 'Moyen', value: 15, color: '#f59e0b' },
    { name: 'Faible', value: 10, color: '#ef4444' }
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 backdrop-blur-xl border border-slate-200/60 rounded-2xl p-6 shadow-2xl min-w-[280px]">
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-5 h-5 text-sky-500" />
            <p className="text-lg font-bold text-slate-800">{label}</p>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg" />
                <span className="text-sm font-semibold text-slate-700">Luminosité</span>
              </div>
              <span className="text-lg font-black text-slate-800 bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                {payload[0].value.toLocaleString()} lux
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 shadow-lg" />
                <span className="text-sm font-semibold text-slate-700">Énergie</span>
              </div>
              <span className="text-lg font-black text-slate-800 bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
                {payload[1].value} W/h
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 shadow-lg" />
                <span className="text-sm font-semibold text-slate-700">Efficacité</span>
              </div>
              <span className="text-lg font-black text-slate-800 bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                {payload[2]?.value?.toFixed(1) || '0'}%
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const TimeRangeButton = ({ range, active, onClick }: { range: string, active: boolean, onClick: () => void }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all duration-300 ${
        active
          ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/25'
          : 'bg-white/80 text-slate-600 hover:bg-white hover:text-slate-800 border border-slate-200/60'
      }`}
    >
      {range}
    </button>
  );

  const ChartTypeButton = ({ type, active, onClick, icon: Icon }: { type: string, active: boolean, onClick: () => void, icon: any }) => (
    <button
      onClick={onClick}
      className={`p-3 rounded-xl transition-all duration-300 ${
        active
          ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25'
          : 'bg-white/80 text-slate-600 hover:bg-white hover:text-slate-800 border border-slate-200/60'
      }`}
    >
      <Icon className="w-5 h-5" />
    </button>
  );

  // Composant pour le graphique en aires
  const renderAreaChart = () => (
    <LineChart
      data={data}
      onMouseMove={(e) => setActiveIndex(e.activeTooltipIndex ?? null)}
      onMouseLeave={() => setActiveIndex(null)}
    >
      <defs>
        <linearGradient id="luminosityGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.6}/>
          <stop offset="100%" stopColor="#f59e0b" stopOpacity={0}/>
        </linearGradient>
        <linearGradient id="energyGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.6}/>
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0}/>
        </linearGradient>
      </defs>
      
      <CartesianGrid 
        strokeDasharray="3 3" 
        stroke="rgb(226 232 240)" 
        opacity={0.6}
      />
      
      <XAxis
        dataKey="time"
        stroke="#64748b"
        fontSize={12}
        tickLine={false}
        axisLine={{ stroke: "#e2e8f0" }}
      />
      
      <YAxis
        stroke="#64748b"
        fontSize={12}
        tickLine={false}
        axisLine={{ stroke: "#e2e8f0" }}
      />
      
      <Tooltip content={<CustomTooltip />} />
      <Legend />

      <Area
        type="monotone"
        dataKey="luminosity"
        stroke="none"
        fill="url(#luminosityGradient)"
        fillOpacity={0.8}
      />
      
      <Line
        type="monotone"
        dataKey="luminosity"
        stroke="url(#luminosityLinear)"
        strokeWidth={4}
        dot={false}
        activeDot={{
          r: 8,
          stroke: "#f59e0b",
          strokeWidth: 3,
          fill: "#ffffff"
        }}
        name="Luminosité (lux)"
      />

      <Area
        type="monotone"
        dataKey="energy"
        stroke="none"
        fill="url(#energyGradient)"
        fillOpacity={0.8}
      />
      
      <Line
        type="monotone"
        dataKey="energy"
        stroke="url(#energyLinear)"
        strokeWidth={4}
        dot={false}
        activeDot={{
          r: 8,
          stroke: "#0ea5e9",
          strokeWidth: 3,
          fill: "#ffffff"
        }}
        name="Énergie (W/h)"
      />
    </LineChart>
  );

  // Composant pour le graphique en lignes
  const renderLineChart = () => (
    <LineChart
      data={data}
      onMouseMove={(e) => setActiveIndex(e.activeTooltipIndex ?? null)}
      onMouseLeave={() => setActiveIndex(null)}
    >
      <CartesianGrid 
        strokeDasharray="3 3" 
        stroke="rgb(226 232 240)" 
        opacity={0.6}
      />
      
      <XAxis
        dataKey="time"
        stroke="#64748b"
        fontSize={12}
        tickLine={false}
        axisLine={{ stroke: "#e2e8f0" }}
      />
      
      <YAxis
        stroke="#64748b"
        fontSize={12}
        tickLine={false}
        axisLine={{ stroke: "#e2e8f0" }}
      />
      
      <Tooltip content={<CustomTooltip />} />
      <Legend />
      
      <Line
        type="monotone"
        dataKey="luminosity"
        stroke="url(#luminosityLinear)"
        strokeWidth={4}
        dot={false}
        activeDot={{
          r: 8,
          stroke: "#f59e0b",
          strokeWidth: 3,
          fill: "#ffffff"
        }}
        name="Luminosité (lux)"
      />

      <Line
        type="monotone"
        dataKey="energy"
        stroke="url(#energyLinear)"
        strokeWidth={4}
        dot={false}
        activeDot={{
          r: 8,
          stroke: "#0ea5e9",
          strokeWidth: 3,
          fill: "#ffffff"
        }}
        name="Énergie (W/h)"
      />
    </LineChart>
  );

  // Composant pour le graphique en barres simplifié
  const renderBarChart = () => (
    <LineChart
      data={data}
      onMouseMove={(e) => setActiveIndex(e.activeTooltipIndex ?? null)}
      onMouseLeave={() => setActiveIndex(null)}
    >
      <CartesianGrid 
        strokeDasharray="3 3" 
        stroke="rgb(226 232 240)" 
        opacity={0.6}
      />
      
      <XAxis
        dataKey="time"
        stroke="#64748b"
        fontSize={12}
        tickLine={false}
        axisLine={{ stroke: "#e2e8f0" }}
      />
      
      <YAxis
        stroke="#64748b"
        fontSize={12}
        tickLine={false}
        axisLine={{ stroke: "#e2e8f0" }}
      />
      
      <Tooltip content={<CustomTooltip />} />
      <Legend />
      
      <Line
        type="step"
        dataKey="luminosity"
        stroke="url(#luminosityLinear)"
        strokeWidth={4}
        dot={false}
        name="Luminosité (lux)"
      />

      <Line
        type="step"
        dataKey="energy"
        stroke="url(#energyLinear)"
        strokeWidth={4}
        dot={false}
        name="Énergie (W/h)"
      />
    </LineChart>
  );

  return (
    <Card 
      className="p-8 bg-gradient-to-br from-white/95 via-sky-50/40 to-indigo-50/30 border-2 border-slate-200/70 shadow-3xl hover:shadow-4xl transition-all duration-700 h-full flex flex-col relative overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      ref={chartRef}
    >
      
      {/* Effets d'arrière-plan avancés */}
      <div className="absolute inset-0">
        <div className={`absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-amber-200/30 to-orange-200/20 rounded-full blur-3xl transition-all duration-1000 ${
          isHovered ? 'scale-150 opacity-80' : 'scale-100 opacity-50'
        }`} />
        <div className={`absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-br from-sky-200/25 to-blue-200/15 rounded-full blur-3xl transition-all duration-1000 delay-200 ${
          isHovered ? 'scale-150 opacity-80' : 'scale-100 opacity-50'
        }`} />
        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(100,116,139,0.02)_50%,transparent_75%)] bg-[size:20px_20px]" />
      </div>

      {/* Particules animées */}
      <div className="absolute inset-0">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-gradient-to-r from-amber-400/20 to-orange-400/10 animate-float"
            style={{
              width: `${Math.random() * 4 + 2}px`,
              height: `${Math.random() * 4 + 2}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 2}s`,
              animationDuration: `${15 + i * 3}s`,
            }}
          />
        ))}
      </div>

      {/* En-tête avec contrôles */}
      <div className="relative z-10 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500 to-orange-500 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-60" />
              <div className="relative p-4 rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-yellow-500 shadow-2xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 border-2 border-white/20">
                <Activity className="w-8 h-8 text-white drop-shadow-lg" />
              </div>
            </div>
            <div>
              <h3 className="text-4xl font-black bg-gradient-to-r from-slate-800 via-slate-900 to-slate-800 bg-clip-text text-transparent">
                Analytics Avancés
              </h3>
              <p className="text-lg text-slate-600 mt-2 font-medium">Surveillance en temps réel des performances</p>
            </div>
          </div>
          
          {/* Indicateur principal */}
          <div className="flex items-center gap-4 px-6 py-3 rounded-2xl backdrop-blur-sm border-2 border-emerald-200 bg-white/80 shadow-lg">
            <div className="relative">
              <div className="w-4 h-4 rounded-full bg-emerald-500 animate-pulse shadow-lg" />
              <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-emerald-800">Rendement Global</p>
              <p className="text-2xl font-black bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                {averageEfficiency.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        {/* Contrôles du graphique */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-2xl p-2 border border-slate-200/60">
              {['1h', '6h', '24h', '7d'].map((range) => (
                <TimeRangeButton
                  key={range}
                  range={range}
                  active={timeRange === range}
                  onClick={() => setTimeRange(range as any)}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-2xl p-2 border border-slate-200/60">
              <ChartTypeButton
                type="line"
                active={chartType === 'line'}
                onClick={() => setChartType('line')}
                icon={TrendingUp}
              />
              <ChartTypeButton
                type="area"
                active={chartType === 'area'}
                onClick={() => setChartType('area')}
                icon={Activity}
              />
              <ChartTypeButton
                type="bar"
                active={chartType === 'bar'}
                onClick={() => setChartType('bar')}
                icon={Target}
              />
            </div>
            
            <button className="flex items-center gap-2 px-4 py-3 bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 text-slate-700 hover:text-slate-900 hover:bg-white transition-all duration-300 font-semibold">
              <Download className="w-5 h-5" />
              Exporter
            </button>
          </div>
        </div>
      </div>

      {/* Section graphique principale */}
      <div className="relative z-10 flex-1 grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Graphique principal */}
        <div className="xl:col-span-2">
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-6 border-2 border-slate-200/60 shadow-lg h-full">
            <ResponsiveContainer width="100%" height={400}>
              {chartType === 'line' ? renderLineChart() : 
               chartType === 'area' ? renderAreaChart() : 
               renderBarChart()}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sidebar avec métriques avancées */}
        <div className="space-y-6">
          
          {/* Graphique circulaire d'efficacité */}
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-6 border-2 border-slate-200/60 shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 shadow-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-800">Distribution d'Efficacité</h4>
                <p className="text-sm text-slate-600">Niveaux de performance</p>
              </div>
            </div>
            <div className="relative h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={efficiencyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {efficiencyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                <p className="text-2xl font-black text-slate-800">{maxEfficiency.toFixed(1)}%</p>
                <p className="text-xs text-slate-600">Max</p>
              </div>
            </div>
          </div>

          {/* Statistiques rapides */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 rounded-2xl p-4 border border-amber-200/50">
              <Sun className="w-8 h-8 text-amber-500 mb-2" />
              <p className="text-xs font-semibold text-amber-700 mb-1">Lum. Moyenne</p>
              <p className="text-xl font-black text-amber-800">{averageLuminosity.toFixed(0)} lux</p>
            </div>
            <div className="bg-gradient-to-br from-sky-500/10 to-blue-500/5 rounded-2xl p-4 border border-sky-200/50">
              <Zap className="w-8 h-8 text-sky-500 mb-2" />
              <p className="text-xs font-semibold text-sky-700 mb-1">Énergie Totale</p>
              <p className="text-xl font-black text-sky-800">{totalEnergy.toFixed(1)} W/h</p>
            </div>
          </div>

         
        </div>
      </div>

      {/* Définition des gradients */}
      <svg width="0" height="0">
        <defs>
          <linearGradient id="luminosityLinear" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="50%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id="energyLinear" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="50%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#7e22ce" />
          </linearGradient>
        </defs>
      </svg>
    </Card>
  );
};

export default PerformanceChart;