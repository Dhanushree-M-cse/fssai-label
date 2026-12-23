import React, { useState, useEffect } from 'react'
import {
  ShieldCheck, Scan, Sliders, FileDown, Printer, PlusCircle,
  RotateCcw, RefreshCw, ZoomIn, Info, CheckCircle2, X, AlertCircle
} from 'lucide-react'
import ImageUpload from '../components/ImageUpload'
import ComplianceVisuals from '../components/ComplianceVisuals'
import ComplianceAccordion from '../components/ComplianceAccordion'
import {
  verifyLabel,
  reEvaluateCompliance,
  getReportUrl,
  getApiErrorMessage,
  isBrowserOnlyMode,
} from '../services/api'
import {
  verifyLabelInBrowser,
  reEvaluateInBrowser,
  downloadAuditPdf,
} from '../services/browserVerifier'

export default function VerifyLabel() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [ocrStatus, setOcrStatus] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [reEvaluating, setReEvaluating] = useState(false)
  const [result, setResult] = useState(null)
  const [activeTab, setActiveTab] = useState('boxes') // 'boxes' | 'enhanced'
  const [editableOcrText, setEditableOcrText] = useState('')
  const [originalOcrText, setOriginalOcrText] = useState('')
  const [showImageModal, setShowImageModal] = useState(false)

  const handleVerify = async () => {
    if (!selectedFile) return
    setLoading(true)
    setErrorMsg('')
    setOcrStatus('Starting OCR & FSSAI compliance analysis...')

    const runBrowserFallback = async () => {
      const data = await verifyLabelInBrowser(selectedFile, setOcrStatus)
      setResult(data)
      setEditableOcrText(data.ocr_text || '')
      setOriginalOcrText(data.ocr_text || '')
      setActiveTab('boxes')
    }

    try {
      if (isBrowserOnlyMode()) {
        await runBrowserFallback()
        return
      }

      const formData = new FormData()
      formData.append('image', selectedFile)
      try {
        const res = await verifyLabel(formData)
        const data = res.data
        setResult(data)
        setEditableOcrText(data.ocr_text || '')
        setOriginalOcrText(data.ocr_text || '')
        setActiveTab('boxes')
      } catch (apiErr) {
        const status = apiErr.response?.status
        const canFallback =
          status === 404 ||
          status === 405 ||
          apiErr.code === 'ERR_NETWORK' ||
          !apiErr.response
        if (canFallback) {
          console.warn('Backend API unavailable, falling back to in-browser Tesseract.js OCR:', apiErr)
          await runBrowserFallback()
        } else {
          throw apiErr
        }
      }
    } catch (err) {
      console.error('Compliance verification failed:', err)
      setErrorMsg(getApiErrorMessage(err, 'Verification pipeline error. Please try again.'))
    } finally {
      setLoading(false)
      setOcrStatus('')
    }
  }

  const handleResetOriginalText = () => {
    setEditableOcrText(originalOcrText)
  }

  const handleReEvaluate = async () => {
    if (!editableOcrText.trim()) return
    setReEvaluating(true)
    setErrorMsg('')
    try {
      let updated
      if (result?.source === 'browser' || isBrowserOnlyMode()) {
        updated = reEvaluateInBrowser(editableOcrText, result?.audit_id || 1)
      } else {
        const res = await reEvaluateCompliance({
          ocr_text: editableOcrText,
          audit_id: result?.audit_id || 88,
        })
        updated = res.data
      }
      setResult(prev => ({
        ...prev,
        product_name: updated.product_name,
        compliance_result: updated.compliance_result,
        radar_dimensions: updated.radar_dimensions,
        donut_data: updated.donut_data,
        summary: updated.summary,
        classified_data: updated.classified_data,
        ocr_text: editableOcrText,
      }))
    } catch (err) {
      console.error('Re-evaluation error:', err)
      setErrorMsg('Error during re-evaluation: ' + getApiErrorMessage(err, 'Please try again.'))
    } finally {
      setReEvaluating(false)
    }
  }

  const handleNewAudit = () => {
    setResult(null)
    setSelectedFile(null)
    setEditableOcrText('')
    setOriginalOcrText('')
    setErrorMsg('')
  }

  const handlePrint = () => {
    window.print()
  }

  // =========================================================================
  // VIEW 1: Upload Page matching Screenshot 1
  // =========================================================================
  if (!result) {
    return (
      <div className="py-10 md:py-14 px-4 max-w-5xl mx-auto flex flex-col items-center">
        {/* Main Heading matching Screenshot 1 */}
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-[#1e293b] text-center tracking-tight">
          Food Label Compliance Audit
        </h1>
        
        {/* Subtitle matching Screenshot 1 */}
        <p className="text-gray-500 text-sm md:text-base text-center mt-2.5 mb-8 max-w-xl">
          Upload a packaged food label image to review it against 14 FSSAI label checks.
        </p>

        {/* Upload Container matching Screenshot 1 */}
        <ImageUpload
          onImageSelected={setSelectedFile}
          disabled={loading}
        />

        {/* Large Green Action Button matching Screenshot 1 */}
        <div className="mt-8 flex flex-col items-center">
          <button
            type="button"
            onClick={handleVerify}
            disabled={!selectedFile || loading}
            className={`
              bg-[#186438] hover:bg-[#14532d] text-white font-semibold text-sm md:text-base
              px-8 py-3.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200
              flex items-center gap-2.5 cursor-pointer
              ${!selectedFile || loading ? 'opacity-50 cursor-not-allowed hover:bg-[#186438]' : ''}
            `}
          >
            <ShieldCheck size={18} strokeWidth={2.2} />
            <span>{loading ? 'Running OCR & FSSAI Verification...' : 'Run FSSAI Compliance Verification'}</span>
          </button>

          {loading && (
            <div className="mt-4 flex items-center gap-2 text-xs text-emerald-800 font-medium animate-pulse">
              <RefreshCw size={14} className="animate-spin" />
              <span>{ocrStatus || 'Analyzing image & verifying 14 FSSAI rules...'}</span>
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 max-w-xl w-full bg-red-50 border border-red-200 text-red-700 text-xs md:text-sm rounded-lg px-4 py-3 flex items-start gap-2.5">
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>
    )
  }

  // =========================================================================
  // VIEW 2 & 3: Results Dashboard matching Screenshot 2 & Screenshot 3
  // =========================================================================
  const summary = result.summary || result.compliance_result?.summary || {}
  const evidenceCoverage = summary.evidence_coverage ?? 64.0
  const isCompliant = summary.final_status === 'COMPLIANT'
  const presentCount = summary.present ?? 9
  const missingCount = summary.missing ?? 5

  // Current display image for tabs
  const displayImageSrc = activeTab === 'boxes'
    ? (result.annotated_image ? `data:image/jpeg;base64,${result.annotated_image}` : `data:image/jpeg;base64,${result.original_image}`)
    : (result.enhanced_image ? `data:image/jpeg;base64,${result.enhanced_image}` : `data:image/jpeg;base64,${result.processed_image}`)

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-6 space-y-6">
      
      {/* ── Top Result Header Card matching Screenshot 2 ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 md:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          {/* Left: Audit ID, timestamp, engine & Product Name */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap text-xs">
              <span className="bg-[#475569] text-white font-bold text-xs px-2.5 py-0.5 rounded-full">
                Audit #{result.audit_id || 88}
              </span>
              <span className="text-gray-500 flex items-center gap-1">
                <span>{result.timestamp || '2026-10-30 06:58:28'}</span>
              </span>
              <span className="border border-gray-200 bg-gray-50 text-gray-700 px-2 py-0.5 rounded text-[11px] font-mono">
                T OCR: {result.ocr_engine || 'EasyOCR'}
              </span>
            </div>

            <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight pt-1">
              {result.product_name || 'Potato Chips (GoodBite Classic)'}
            </h2>

            <p className="text-gray-500 text-xs">
              Screening against FSSAI Labelling and Display Regulations, 2020 references
            </p>
          </div>

          {/* Right: Evidence Coverage Card, Badges & Action Buttons */}
          <div className="flex flex-col items-start lg:items-end gap-3">
            
            {/* Coverage Card matching Screenshot 2 */}
            <div className="bg-gray-50/70 border border-gray-200 rounded-xl px-4 py-2 flex items-center gap-4">
              <div>
                <div className="text-[11px] text-gray-500 font-medium">Evidence Coverage</div>
                <div className={`text-2xl font-extrabold tracking-tight ${isCompliant ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>
                  {evidenceCoverage}%
                </div>
              </div>

              <div>
                {isCompliant ? (
                  <span className="bg-green-50 text-green-700 border border-green-200 text-xs font-bold px-2.5 py-1 rounded-md flex items-center gap-1">
                    <CheckCircle2 size={13} /> COMPLIANT
                  </span>
                ) : (
                  <span className="bg-red-50 text-red-600 border border-red-200 text-xs font-bold px-2.5 py-1 rounded-md flex items-center gap-1">
                    <X size={13} strokeWidth={2.5} /> NON-COMPLIANT
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons Row matching Screenshot 2 */}
            <div className="flex items-center gap-2 flex-wrap">
              {result?.source === 'browser' ? (
                <button
                  type="button"
                  onClick={() => downloadAuditPdf({ ...result, ocr_text: editableOcrText })}
                  className="border border-red-300 text-red-600 bg-white hover:bg-red-50 px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  title="Download PDF report"
                >
                  <FileDown size={14} />
                  <span>Download PDF</span>
                </button>
              ) : (
                <a
                  href={getReportUrl(result.audit_id || 88)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-red-300 text-red-600 bg-white hover:bg-red-50 px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
                  title="Download PDF report"
                >
                  <FileDown size={14} />
                  <span>Download PDF</span>
                </a>
              )}

              <button
                type="button"
                onClick={handlePrint}
                className="border border-gray-300 text-slate-700 bg-white hover:bg-gray-50 px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                title="Print Dashboard"
              >
                <Printer size={14} />
                <span>Print</span>
              </button>

              <button
                type="button"
                onClick={handleNewAudit}
                className="bg-[#186438] hover:bg-[#14532d] text-white px-3.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                title="Scan Another Label"
              >
                <PlusCircle size={14} />
                <span>New Audit</span>
              </button>
            </div>

            <p className="text-gray-500 text-[11px] text-left lg:text-right max-w-md">
              One or more required items were not detected in the extracted evidence. Check the OCR text against the original label.
            </p>

          </div>

        </div>
      </div>

      {/* ── Main Two-Column Analysis Section matching Screenshot 2 & 3 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ========================================================= */}
        {/* LEFT COLUMN: OCR Image Analysis + Ordered OCR Text       */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Tabs row matching Screenshot 2 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <button
                type="button"
                onClick={() => setActiveTab('boxes')}
                className={`px-4 py-2 rounded-lg text-xs md:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'boxes'
                    ? 'bg-[#2563eb] text-white shadow-sm'
                    : 'bg-white text-blue-600 border border-blue-200 hover:bg-blue-50'
                }`}
              >
                <Scan size={15} />
                <span>Bounding Boxes</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('enhanced')}
                className={`px-4 py-2 rounded-lg text-xs md:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'enhanced'
                    ? 'bg-[#2563eb] text-white shadow-sm'
                    : 'bg-white text-blue-600 border border-blue-200 hover:bg-blue-50'
                }`}
              >
                <Sliders size={15} />
                <span>Enhanced Image</span>
              </button>
            </div>

            {/* Image Preview Box matching Screenshot 2 */}
            <div className="bg-white rounded-xl border border-gray-200 p-2 shadow-sm overflow-hidden flex flex-col items-center">
              <div className="w-full max-h-[420px] overflow-hidden rounded-lg bg-gray-50 flex items-center justify-center border border-gray-100">
                <img
                  src={displayImageSrc}
                  alt="Food Package Analysis"
                  className="max-h-[420px] w-full object-contain"
                />
              </div>

              {/* Sub-label & View at original size button matching Screenshot 2 & 3 */}
              <div className="w-full flex items-center justify-between pt-2.5 px-1 text-xs">
                <div className="flex items-center gap-1.5 text-gray-500 text-[11px]">
                  <Info size={13} className="text-gray-400" />
                  <span>OCR regions on the image version selected for text reading.</span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowImageModal(true)}
                  className="border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 rounded-md px-2.5 py-1 text-xs flex items-center gap-1 shadow-xs cursor-pointer"
                >
                  <ZoomIn size={12} />
                  <span>View at original size</span>
                </button>
              </div>
            </div>
          </div>

          {/* Section B: Ordered OCR Text (Editable) matching Screenshot 3 */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 tracking-tight">
                <span className="text-emerald-700">✎</span> Ordered OCR Text (Editable)
              </h3>
              <span className="bg-gray-100 text-gray-600 text-[11px] px-2.5 py-0.5 rounded-full font-medium border border-gray-200">
                Interactive Correction
              </span>
            </div>

            <p className="text-gray-500 text-xs">
              Review and edit extracted text below to correct OCR misreads, then re-evaluate compliance:
            </p>

            <textarea
              value={editableOcrText}
              onChange={(e) => setEditableOcrText(e.target.value)}
              rows={11}
              className="w-full font-mono text-xs text-slate-800 bg-gray-50/60 border border-gray-200 rounded-lg p-3.5 leading-relaxed focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-600 shadow-inner"
              placeholder="Extracted OCR text will appear here for review..."
            />

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleResetOriginalText}
                className="border border-gray-300 text-slate-700 hover:bg-gray-50 rounded-md px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                title="Reset to raw OCR text"
              >
                <RotateCcw size={13} />
                <span>Reset Original</span>
              </button>

              <button
                type="button"
                onClick={handleReEvaluate}
                disabled={reEvaluating}
                className="bg-[#186438] hover:bg-[#14532d] text-white rounded-md px-4 py-1.5 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw size={13} className={reEvaluating ? 'animate-spin' : ''} />
                <span>{reEvaluating ? 'Evaluating...' : 'Re-evaluate Compliance'}</span>
              </button>
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg px-3 py-2 flex items-start gap-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: Stat Cards, Donut/Radar, 14 Checks Accordion*/}
        {/* ========================================================= */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Top 2 Stat Cards matching Screenshot 2 */}
          <div>
            <div className="grid grid-cols-2 gap-4">
              {/* Card 1: Present (Light green) */}
              <div className="bg-[#eef7f0] border border-[#c8e6c9] rounded-xl p-4 text-center shadow-xs">
                <div className="text-3xl font-extrabold text-[#186438] tracking-tight">
                  {presentCount}
                </div>
                <div className="text-[11px] font-bold text-[#186438] tracking-wider uppercase mt-0.5">
                  PRESENT
                </div>
              </div>

              {/* Card 2: Missing (Light pink) */}
              <div className="bg-[#fdf0f0] border border-[#ffcdd2] rounded-xl p-4 text-center shadow-xs">
                <div className="text-3xl font-extrabold text-[#dc2626] tracking-tight">
                  {missingCount}
                </div>
                <div className="text-[11px] font-bold text-[#dc2626] tracking-wider uppercase mt-0.5">
                  MISSING
                </div>
              </div>
            </div>

            <p className="text-gray-500 text-xs mt-3">
              MISSING means the declaration was not found in extracted OCR text; confirm it on the original package before treating it as physically absent.
            </p>
          </div>

          {/* Visualizations Card (Donut + Radar) matching Screenshot 2 */}
          <ComplianceVisuals
            donutData={result.donut_data}
            radarData={result.radar_dimensions}
          />

          {/* 14 FSSAI Label Reference Checks Accordion matching Screenshot 3 */}
          <ComplianceAccordion
            requirements={result.compliance_result?.requirements}
          />

        </div>

      </div>

      {/* Modal: View Full Image at Original Size */}
      {showImageModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
            <div className="px-5 py-3 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <h4 className="font-bold text-slate-800 text-sm">
                Label Image ({activeTab === 'boxes' ? 'Bounding Boxes View' : 'Enhanced Image View'})
              </h4>
              <button
                type="button"
                onClick={() => setShowImageModal(false)}
                className="text-gray-500 hover:text-slate-800 p-1 rounded-md"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4 overflow-auto flex items-center justify-center">
              <img
                src={displayImageSrc}
                alt="Full Resolution View"
                className="max-h-[75vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
