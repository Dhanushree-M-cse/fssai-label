import React, { useState, useEffect } from 'react'
import {
  Trash2, Download, Eye, RefreshCw, CheckCircle2,
  X, AlertTriangle, FileText, ArrowRight
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  getHistory,
  deleteHistoryItem,
  getHistoryItem,
  getReportUrl,
  isBrowserOnlyMode,
} from '../services/api'
import {
  getLocalHistory,
  getLocalHistoryItem,
  deleteLocalHistoryItem,
  downloadAuditPdf,
} from '../services/browserVerifier'
import ComplianceAccordion from '../components/ComplianceAccordion'
import ComplianceVisuals from '../components/ComplianceVisuals'

export default function History() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [usingLocal, setUsingLocal] = useState(isBrowserOnlyMode())

  const loadRecords = async () => {
    setLoading(true)
    if (isBrowserOnlyMode()) {
      setUsingLocal(true)
      setRecords(getLocalHistory())
      setLoading(false)
      return
    }
    try {
      const { data } = await getHistory()
      setUsingLocal(false)
      setRecords(data)
    } catch (err) {
      console.warn('Backend history unavailable, showing browser history:', err)
      setUsingLocal(true)
      setRecords(getLocalHistory())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRecords()
  }, [])

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!window.confirm(`Are you sure you want to delete Audit #${id}?`)) return
    try {
      if (usingLocal) {
        deleteLocalHistoryItem(id)
      } else {
        await deleteHistoryItem(id)
      }
      if (selectedId === id) {
        setSelectedId(null)
        setDetail(null)
      }
      loadRecords()
    } catch (err) {
      alert('Failed to delete audit record.')
    }
  }

  const handleSelectAudit = async (id) => {
    if (selectedId === id) {
      setSelectedId(null)
      setDetail(null)
      return
    }
    setSelectedId(id)
    setDetailLoading(true)
    try {
      if (usingLocal) {
        setDetail(getLocalHistoryItem(id))
      } else {
        const { data } = await getHistoryItem(id)
        setDetail(data)
      }
    } catch (err) {
      console.error('Failed to load audit detail:', err)
    } finally {
      setDetailLoading(false)
    }
  }

  const handleDownloadReport = (rec, e) => {
    if (e) e.stopPropagation()
    if (usingLocal || rec?.source === 'browser') {
      const item = rec?.compliance_data ? rec : getLocalHistoryItem(rec.id)
      if (item) downloadAuditPdf(item)
      return
    }
    window.open(getReportUrl(rec.id), '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-8 space-y-6">
      
      {/* Header Bar */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
            FSSAI Label Audit History
          </h1>
          <p className="text-gray-500 text-xs mt-0.5">
            {usingLocal
              ? 'Previous automated compliance audits stored in this browser.'
              : 'Previous automated compliance audits stored securely in SQLite database.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadRecords}
            className="border border-gray-300 text-slate-700 bg-white hover:bg-gray-50 px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <Link
            to="/verify"
            className="bg-[#186438] hover:bg-[#14532d] text-white px-3.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <span>+ New Audit</span>
          </Link>
        </div>
      </div>

      {/* Main Table or Empty State */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500 text-sm">
          <RefreshCw size={24} className="animate-spin mx-auto text-[#186438] mb-2" />
          <span>Loading audit history...</span>
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
          <FileText size={40} className="mx-auto text-gray-300" />
          <h3 className="font-bold text-slate-800 text-base">No Audit Records Found</h3>
          <p className="text-gray-500 text-xs max-w-sm mx-auto">
            Upload and verify your first food package label to begin building an audit trial.
          </p>
          <div className="pt-2">
            <Link
              to="/verify"
              className="inline-flex items-center gap-2 bg-[#186438] text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-[#14532d]"
            >
              <span>Scan Label Now</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#186438] text-white uppercase text-[10px] tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Audit ID</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Coverage</th>
                  <th className="py-3 px-4">Compliance Status</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {records.map((rec) => {
                  const isSelected = selectedId === rec.id
                  const isCompliant = rec.status === 'COMPLIANT' || rec.compliance_pct >= 80

                  return (
                    <React.Fragment key={rec.id}>
                      <tr
                        onClick={() => handleSelectAudit(rec.id)}
                        className={`hover:bg-emerald-50/40 cursor-pointer transition-colors ${
                          isSelected ? 'bg-emerald-50/70 font-medium' : ''
                        }`}
                      >
                        <td className="py-3 px-4">
                          <span className="bg-slate-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-full">
                            #{rec.id}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900 max-w-xs truncate">
                          {rec.product_name || 'Packaged Food'}
                        </td>
                        <td className="py-3 px-4 text-gray-500">
                          {rec.created_at}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`font-extrabold ${isCompliant ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>
                            {rec.compliance_pct}%
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {isCompliant ? (
                            <span className="bg-green-50 text-green-700 border border-green-200 text-[10px] font-bold px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                              <CheckCircle2 size={11} /> COMPLIANT
                            </span>
                          ) : (
                            <span className="bg-red-50 text-red-600 border border-red-200 text-[10px] font-bold px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                              <X size={11} strokeWidth={2.5} /> NON-COMPLIANT
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => handleSelectAudit(rec.id)}
                              className="text-slate-600 hover:text-[#186438] p-1"
                              title="Toggle Detail View"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDownloadReport(rec, e)}
                              className="text-red-600 hover:text-red-800 p-1 cursor-pointer"
                              title="Download PDF Report"
                            >
                              <Download size={15} />
                            </button>
                            <button
                              onClick={(e) => handleDelete(rec.id, e)}
                              className="text-gray-400 hover:text-red-600 p-1"
                              title="Delete Audit"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Audit Details Panel */}
                      {isSelected && (
                        <tr className="bg-gray-50/70 border-y border-emerald-200">
                          <td colSpan={6} className="p-6">
                            {detailLoading ? (
                              <div className="text-center py-4 text-xs text-gray-500">
                                Loading audit details...
                              </div>
                            ) : detail ? (
                              <div className="space-y-6">
                                <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                                  <div>
                                    <h3 className="font-bold text-slate-900 text-sm">
                                      Audit #{detail.id}: {detail.product_name}
                                    </h3>
                                    <p className="text-gray-500 text-xs">
                                      Screened on {detail.created_at} • Evidence Coverage: {detail.compliance_pct}%
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={(e) => handleDownloadReport(detail, e)}
                                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Download size={13} />
                                    <span>Download PDF Report</span>
                                  </button>
                                </div>

                                {/* Donut & Radar Visualizations */}
                                <ComplianceVisuals
                                  donutData={detail.compliance_data?.donut_data}
                                  radarData={detail.compliance_data?.radar_dimensions}
                                />

                                {/* 14 Checks Accordion */}
                                <ComplianceAccordion
                                  requirements={detail.compliance_data?.requirements}
                                />
                              </div>
                            ) : null}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  )
}
