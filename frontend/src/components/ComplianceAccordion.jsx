import React, { useState } from 'react'
import {
  CheckCircle2, XCircle, ChevronDown, ChevronUp
} from 'lucide-react'

export default function ComplianceAccordion({ requirements }) {
  const [openIndex, setOpenIndex] = useState(null)

  const toggleAccordion = (index) => {
    setOpenIndex(prev => prev === index ? null : index)
  }

  if (!requirements || !requirements.length) {
    return null
  }

  return (
    <div className="space-y-3">
      {/* Header matching Screenshot 3 */}
      <div className="flex items-center justify-between pb-1">
        <h3 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">
          14 FSSAI Label Reference Checks
        </h3>
        <span className="bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-md font-medium border border-gray-200">
          Evidence-Based Evaluation
        </span>
      </div>

      {/* Accordion Cards List matching Screenshot 3 */}
      <div className="space-y-2.5">
        {requirements.map((req, idx) => {
          const isOpen = openIndex === idx
          const isPresent = req.status === 'Present'

          return (
            <div
              key={req.id || idx}
              className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden transition-all duration-150"
            >
              {/* Accordion Bar Header */}
              <button
                type="button"
                onClick={() => toggleAccordion(idx)}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-gray-50/60 transition-colors cursor-pointer select-none"
              >
                {/* Left: Serial Number badge + Name + Points */}
                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                  <span className="w-5 h-5 rounded-full bg-slate-500 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {req.num || idx + 1}
                  </span>
                  <div className="font-bold text-slate-800 text-xs md:text-sm truncate">
                    {req.name}{' '}
                    <span className="text-gray-400 font-normal text-xs">
                      ({req.points} pts)
                    </span>
                  </div>
                </div>

                {/* Right: Status Pill Badge (Strictly PRESENT or MISSING) + Arrow */}
                <div className="flex items-center gap-3 shrink-0">
                  {isPresent ? (
                    <span className="bg-[#eef7f0] text-[#16a34a] border border-[#c8e6c9] px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
                      <CheckCircle2 size={13} className="text-[#16a34a]" />
                      PRESENT
                    </span>
                  ) : (
                    <span className="bg-[#fdf0f0] text-[#dc2626] border border-[#ffcdd2] px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
                      <XCircle size={13} className="text-[#dc2626]" />
                      MISSING
                    </span>
                  )}

                  <div className="text-gray-400">
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>
              </button>

              {/* Accordion Expanded Detail Panel */}
              {isOpen && (
                <div className="px-5 py-4 border-t border-gray-100 bg-gray-50/50 text-xs space-y-2.5">
                  <div className="text-slate-700 font-medium leading-relaxed">
                    <span className="font-bold text-slate-900">Regulatory Requirement:</span>{' '}
                    {req.description}
                  </div>

                  {req.regulation && (
                    <div className="text-emerald-800 font-mono text-[11px] bg-emerald-50/70 border border-emerald-200/60 rounded px-2.5 py-1">
                      Reference: {req.regulation}
                    </div>
                  )}

                  {req.detected_text ? (
                    <div>
                      <span className="font-semibold text-slate-800 block mb-1">
                        Detected OCR Text Evidence:
                      </span>
                      <pre className="font-mono text-[11px] bg-white border border-gray-200 rounded p-2.5 text-slate-700 whitespace-pre-wrap break-words max-h-32 overflow-y-auto">
                        {req.detected_text}
                      </pre>
                    </div>
                  ) : (
                    <div className="text-gray-500 italic">
                      No text pattern matching this requirement was detected in OCR evidence.
                    </div>
                  )}

                  <div className="text-gray-600 pt-1">
                    <span className="font-semibold text-slate-800">Verification Note:</span>{' '}
                    {req.reason}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
