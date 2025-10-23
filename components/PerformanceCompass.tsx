import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface ChartData {
  subject: string;
  score: number;
  fullMark: number;
}

interface PerformanceCompassProps {
  data: ChartData[];
}

const PerformanceCompass: React.FC<PerformanceCompassProps> = ({ data }) => {
  return (
    <div className="bg-white p-4 rounded-xl shadow-md border border-slate-200 w-full animate-fade-in">
      <h3 className="text-center font-bold text-slate-700 text-lg mb-2">بوصلة الأداء</h3>
      <div className="w-full h-80 sm:h-96">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 13 }} />
            <PolarRadiusAxis angle={30} domain={[0, 5]} tickCount={6} stroke="#94a3b8" />
            <Radar name="النتيجة" dataKey="score" stroke="#4f46e5" fill="#6366f1" fillOpacity={0.7} />
            <Tooltip
              contentStyle={{
                direction: 'rtl',
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '0.75rem',
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PerformanceCompass;
