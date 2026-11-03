import React from 'react'
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts'

export default function ComplianceVisuals({ donutData, radarData }) {
  // Default donut fallback if not passed
  const chartDonutData = donutData || [
    { name: 'Present', value: 9, color: '#16a34a' },
    { name: 'Missing', value: 5, color: '#dc2626' },
  ]

  // Default 11 radar dimensions matching Screenshot 2
  const chartRadarData = radarData || [
    { subject: 'Dates', score: 100 },
    { subject: 'Ingredients', score: 100 },
    { subject: 'Nutrition', score: 100 },
    { subject: 'Veg/Non-Veg', score: 100 },
    { subject: 'Additives', score: 100 },
    { subject: 'Manufacturer', score: 0 },
    { subject: 'Customer Care', score: 0 },
    { subject: 'Net Qty', score: 100 },
    { subject: 'MRP', score: 0 },
    { subject: 'FSSAI Lic', score: 0 },
    { subject: 'Batch', score: 100 },
  ]

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        
        {/* Left: Statutory Field Status Breakdown (Donut Chart) */}
        <div className="flex flex-col items-center">
          <h4 className="text-xs font-bold text-slate-800 text-center mb-2 tracking-tight">
            Statutory Field Status Breakdown
          </h4>
          <div className="w-full h-48 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartDonutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || (index === 0 ? '#16a34a' : '#dc2626')} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Custom Legend matching Screenshot 2 */}
          <div className="flex items-center gap-6 mt-1 text-xs">
            <div className="flex items-center gap-1.5 text-slate-700 font-medium">
              <span className="w-3 h-3 rounded-[2px] bg-[#16a34a] inline-block" />
              <span>Present</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-700 font-medium">
              <span className="w-3 h-3 rounded-[2px] bg-[#dc2626] inline-block" />
              <span>Missing</span>
            </div>
          </div>
        </div>

        {/* Right: Compliance Dimension Radar Chart matching Screenshot 2 */}
        <div className="flex flex-col items-center">
          <h4 className="text-xs font-bold text-slate-800 text-center mb-2 tracking-tight">
            Compliance Dimension Radar
          </h4>
          <div className="w-full h-48 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius={62} data={chartRadarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#64748b', fontSize: 9 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={false}
                  axisLine={false}
                />
                <Radar
                  name="Compliance"
                  dataKey="score"
                  stroke="#16a34a"
                  fill="#16a34a"
                  fillOpacity={0.25}
                  strokeWidth={1.8}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  )
}
