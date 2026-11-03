import { CheckCircle, XCircle } from 'lucide-react'

const statusConfig = {
  Present: { cls: 'badge-present', Icon: CheckCircle, iconCls: 'text-green-600' },
  Missing: { cls: 'badge-missing', Icon: XCircle,     iconCls: 'text-red-600'   },
}

export default function ComplianceTable({ requirements }) {
  if (!requirements?.length) return null

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-navy-700 text-white">
            <th className="px-4 py-3 text-left font-semibold w-8">#</th>
            <th className="px-4 py-3 text-left font-semibold">Requirement</th>
            <th className="px-4 py-3 text-left font-semibold w-36">Status</th>
            <th className="px-4 py-3 text-left font-semibold">Detected Text</th>
            <th className="px-4 py-3 text-left font-semibold">Reason / Note</th>
          </tr>
        </thead>
        <tbody>
          {requirements.map((req, idx) => {
            const cfg = statusConfig[req.status] || statusConfig['Missing']
            const { cls, Icon, iconCls } = cfg
            return (
              <tr
                key={req.id}
                className={`border-t border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
              >
                <td className="px-4 py-3 text-gray-500">{idx + 1}</td>
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-800">{req.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{req.regulation}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`${cls} flex items-center gap-1 w-fit`}>
                    <Icon size={12} className={iconCls} />
                    {req.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600 max-w-xs">
                  <span className="font-mono text-xs break-words">
                    {req.detected_text
                      ? req.detected_text.slice(0, 120) + (req.detected_text.length > 120 ? '…' : '')
                      : <span className="text-gray-400 italic">—</span>
                    }
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600 text-xs max-w-xs">
                  {req.reason}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
