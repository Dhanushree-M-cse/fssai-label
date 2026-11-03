import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts'
import { CheckCircle, XCircle, Info } from 'lucide-react'

const getStatusStyle = (status) => {
  if (status === 'COMPLIANT' || status === 'Compliant') {
    return { color: 'text-green-600', bg: 'bg-green-50 border-green-200' }
  }
  return { color: 'text-red-600', bg: 'bg-red-50 border-red-200' }
}

const getScoreColor = (score) => {
  if (score >= 80) return '#28a745'
  return '#dc3545'
}

export default function ComplianceScore({ scoreData }) {
  if (!scoreData) return null

  const { score, final_status, present, missing, scoring_note } = scoreData
  const style = getStatusStyle(final_status)
  const data  = [{ name: 'Score', value: score, fill: getScoreColor(score) }]

  return (
    <div className="space-y-6">
      {/* Gauge + Summary */}
      <div className="flex flex-col md:flex-row items-center gap-8">
        {/* Radial gauge */}
        <div className="w-48 h-48 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="65%"
              outerRadius="100%"
              data={data}
              startAngle={90}
              endAngle={-270}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
              <RadialBar
                background
                clockWise
                dataKey="value"
                cornerRadius={8}
                angleAxisId={0}
              />
              <text
                x="50%" y="50%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-current"
              >
                <tspan
                  fontSize="28"
                  fontWeight="700"
                  fill={getScoreColor(score)}
                >
                  {score}%
                </tspan>
              </text>
            </RadialBarChart>
          </ResponsiveContainer>
        </div>

        {/* Stats */}
        <div className="flex-1 space-y-4">
          {/* Final status badge */}
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border ${style.bg}`}>
            {(final_status === 'COMPLIANT' || final_status === 'Compliant') ? (
              <>
                <CheckCircle size={18} className="text-green-600" />
                <span className="font-bold text-lg text-green-600">COMPLIANT</span>
              </>
            ) : (
              <>
                <XCircle size={18} className="text-red-600" />
                <span className="font-bold text-lg text-red-600">NON-COMPLIANT</span>
              </>
            )}
          </div>

          {/* Progress bar */}
          <div>
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Compliance Progress</span>
              <span className="font-semibold">{score}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="h-3 rounded-full transition-all duration-500"
                style={{ width: `${score}%`, backgroundColor: getScoreColor(score) }}
              />
            </div>
          </div>

          {/* Counters: Only PRESENT and MISSING */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-green-700">{present}</div>
              <div className="text-xs text-green-600 mt-0.5 font-bold uppercase tracking-wider">Present</div>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-red-700">{missing}</div>
              <div className="text-xs text-red-600 mt-0.5 font-bold uppercase tracking-wider">Missing</div>
            </div>
          </div>
        </div>
      </div>

      {/* Scoring note */}
      {scoring_note && (
        <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <Info size={16} className="text-blue-500 mt-0.5 shrink-0" />
          <p className="text-xs text-blue-700">{scoring_note}</p>
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
        <p className="text-xs text-amber-800">
          <strong>⚠ Disclaimer:</strong> This is an automated screening result only.
          It does not constitute official FSSAI regulatory approval or legal compliance certification.
          Please consult a qualified regulatory expert before making compliance decisions.
        </p>
      </div>
    </div>
  )
}
