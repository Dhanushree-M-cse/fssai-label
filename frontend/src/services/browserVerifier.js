/**
 * browserVerifier.js — Client-side OCR, image preprocessing, bounding boxes,
 * localStorage history, and PDF audit report generation.
 *
 * Used automatically when no external Flask backend URL (VITE_API_URL) is configured
 * in production (e.g. on Vercel), so verification works 100% free with zero server setup.
 */
import { createWorker } from 'tesseract.js'
import { jsPDF } from 'jspdf'
import {
  classifySegments,
  runComplianceCheck,
  extractProductName,
  evaluateOcrText,
} from './complianceEngine'

const HISTORY_STORAGE_KEY = 'fssai_verifier_browser_history_v1'
const MAX_HISTORY_ITEMS = 50
const MAX_WIDTH = 1800

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function stripDataUrlPrefix(dataUrl) {
  const idx = dataUrl.indexOf(',')
  return idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Could not read the selected image file. Please try another PNG, JPG, or WEBP image.'))
    }
    img.src = objectUrl
  })
}

function imageToCanvases(img) {
  const scale = img.naturalWidth > MAX_WIDTH ? MAX_WIDTH / img.naturalWidth : 1
  const width = Math.max(1, Math.round(img.naturalWidth * scale))
  const height = Math.max(1, Math.round(img.naturalHeight * scale))

  // Original resized canvas
  const originalCanvas = document.createElement('canvas')
  originalCanvas.width = width
  originalCanvas.height = height
  const origCtx = originalCanvas.getContext('2d')
  origCtx.drawImage(img, 0, 0, width, height)

  // Enhanced grayscale + contrast-stretched canvas
  const enhancedCanvas = document.createElement('canvas')
  enhancedCanvas.width = width
  enhancedCanvas.height = height
  const enhCtx = enhancedCanvas.getContext('2d')
  enhCtx.drawImage(originalCanvas, 0, 0)

  const imgData = enhCtx.getImageData(0, 0, width, height)
  const d = imgData.data

  // First pass: grayscale luminance and min/max percentiles
  let minLum = 255
  let maxLum = 0
  const gray = new Uint8ClampedArray(width * height)
  for (let i = 0, p = 0; i < d.length; i += 4, p += 1) {
    const lum = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])
    gray[p] = lum
    if (lum < minLum) minLum = lum
    if (lum > maxLum) maxLum = lum
  }

  const range = Math.max(1, maxLum - minLum)
  for (let i = 0, p = 0; i < d.length; i += 4, p += 1) {
    const stretched = Math.min(255, Math.max(0, Math.round(((gray[p] - minLum) / range) * 255)))
    d[i] = stretched
    d[i + 1] = stretched
    d[i + 2] = stretched
    d[i + 3] = 255
  }
  enhCtx.putImageData(imgData, 0, 0)

  return { originalCanvas, enhancedCanvas, width, height }
}

function drawBoundingBoxesOnCanvas(originalCanvas, rawResults) {
  const canvas = document.createElement('canvas')
  canvas.width = originalCanvas.width
  canvas.height = originalCanvas.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(originalCanvas, 0, 0)

  const w = canvas.width
  const boxColor = '#2ecc71'
  const pillBg = '#196e32'
  const white = '#ffffff'

  const fontSize = Math.max(11, Math.round(w * 0.011))
  ctx.font = `bold ${fontSize}px sans-serif`
  ctx.lineWidth = Math.max(2, Math.round(w * 0.002))

  for (const item of rawResults) {
    const bbox = item.bbox
    if (!bbox || bbox.length !== 4) continue

    ctx.strokeStyle = boxColor
    ctx.beginPath()
    ctx.moveTo(bbox[0][0], bbox[0][1])
    ctx.lineTo(bbox[1][0], bbox[1][1])
    ctx.lineTo(bbox[2][0], bbox[2][1])
    ctx.lineTo(bbox[3][0], bbox[3][1])
    ctx.closePath()
    ctx.stroke()

    const conf = Math.round((item.confidence || 0) * 100)
    const label = `${conf}%`
    const textWidth = ctx.measureText(label).width
    const padX = 4
    const pillH = fontSize + 4
    const x1 = Math.max(0, bbox[0][0])
    const y1 = Math.max(pillH, bbox[0][1])

    ctx.fillStyle = pillBg
    ctx.fillRect(x1, y1 - pillH, Math.min(w - x1, textWidth + padX * 2), pillH)
    ctx.fillStyle = white
    ctx.fillText(label, x1 + padX, y1 - 3)
  }

  return stripDataUrlPrefix(canvas.toDataURL('image/jpeg', 0.92))
}

function extractLinesFromPage(page) {
  const rawResults = []
  const lines = []
  const highConfLines = []
  const lowConfSegments = []

  const blocks = page?.blocks || []
  for (const block of blocks) {
    for (const para of block?.paragraphs || []) {
      for (const line of para?.lines || []) {
        const text = (line?.text || '').replace(/\s+/g, ' ').trim()
        if (!text) continue
        const conf = Math.round(((line?.confidence || 0) / 100) * 1000) / 1000
        const b = line?.bbox || { x0: 0, y0: 0, x1: 0, y1: 0 }
        rawResults.push({
          text,
          confidence: conf,
          bbox: [
            [Math.round(b.x0), Math.round(b.y0)],
            [Math.round(b.x1), Math.round(b.y0)],
            [Math.round(b.x1), Math.round(b.y1)],
            [Math.round(b.x0), Math.round(b.y1)],
          ],
        })
        lines.push(text)
        if (conf >= 0.6) highConfLines.push(text)
        else lowConfSegments.push(text)
      }
    }
  }

  // Fallback if blocks weren't populated but text exists
  if (rawResults.length === 0 && (page?.text || '').trim()) {
    for (const lineText of page.text.split(/\r?\n/)) {
      const text = lineText.trim()
      if (!text) continue
      rawResults.push({ text, confidence: 0.75, bbox: [] })
      lines.push(text)
      highConfLines.push(text)
    }
  }

  return {
    raw_results: rawResults,
    full_text: lines.join('\n'),
    high_confidence_text: highConfLines.join('\n'),
    low_confidence_segments: lowConfSegments,
    segment_count: rawResults.length,
  }
}

function getCurrentLocalUserId() {
  try {
    const raw = localStorage.getItem('fssai_auth_user')
    const user = raw ? JSON.parse(raw) : null
    return user?.id ?? null
  } catch {
    return null
  }
}

function getHistoryStorageKey() {
  const uid = getCurrentLocalUserId()
  return uid !== null ? `${HISTORY_STORAGE_KEY}_u${uid}` : HISTORY_STORAGE_KEY
}

function readHistoryRaw() {
  try {
    const raw = localStorage.getItem(getHistoryStorageKey())
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeHistoryRaw(items) {
  try {
    localStorage.setItem(getHistoryStorageKey(), JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS)))
  } catch {
    // Ignore storage quota issues gracefully
  }
}

function saveLocalAuditRecord(record) {
  const existing = readHistoryRaw()
  const nextId = existing.length ? Math.max(...existing.map((r) => Number(r.id) || 0)) + 1 : 1
  const saved = { ...record, id: nextId }
  writeHistoryRaw([saved, ...existing])
  return nextId
}

export function getLocalHistory() {
  return readHistoryRaw().map((r) => ({
    id: r.id,
    product_name: r.product_name,
    compliance_pct: r.compliance_pct,
    status: r.status,
    created_at: r.created_at,
    source: 'browser',
  }))
}

export function getLocalHistoryItem(id) {
  const numId = Number(id)
  return readHistoryRaw().find((r) => Number(r.id) === numId) || null
}

export function deleteLocalHistoryItem(id) {
  const numId = Number(id)
  const existing = readHistoryRaw()
  const next = existing.filter((r) => Number(r.id) !== numId)
  writeHistoryRaw(next)
  return next.length !== existing.length
}

export function updateLocalHistoryAudit(auditId, updated) {
  const numId = Number(auditId)
  const existing = readHistoryRaw()
  const idx = existing.findIndex((r) => Number(r.id) === numId)
  if (idx === -1) return
  existing[idx] = {
    ...existing[idx],
    product_name: updated.product_name,
    ocr_text: updated.ocr_text ?? existing[idx].ocr_text,
    compliance_pct: updated.summary?.evidence_coverage ?? existing[idx].compliance_pct,
    status: updated.summary?.final_status ?? existing[idx].status,
    compliance_data: {
      requirements: updated.compliance_result?.requirements || [],
      summary: updated.summary || {},
      radar_dimensions: updated.radar_dimensions || [],
      donut_data: updated.donut_data || [],
      classified: updated.classified_data || {},
      timestamp: existing[idx].created_at,
    },
  }
  writeHistoryRaw(existing)
}

export async function verifyLabelInBrowser(file, onStatus) {
  onStatus?.('Preparing image for OCR...')
  const img = await loadImageFromFile(file)
  const { originalCanvas, enhancedCanvas } = imageToCanvases(img)

  const originalB64 = stripDataUrlPrefix(originalCanvas.toDataURL('image/jpeg', 0.92))
  const enhancedB64 = stripDataUrlPrefix(enhancedCanvas.toDataURL('image/jpeg', 0.92))

  onStatus?.('Loading Tesseract OCR engine...')
  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (m.status === 'recognizing text') {
        const pct = Math.round((m.progress || 0) * 100)
        onStatus?.(`Reading label text (${pct}%)...`)
      } else if (m.status === 'loading language traineddata') {
        const pct = Math.round((m.progress || 0) * 100)
        onStatus?.(`Downloading OCR language data (${pct}%)...`)
      }
    },
  })

  try {
    onStatus?.('Scanning enhanced image...')
    const enhancedResult = await worker.recognize(enhancedCanvas, {}, { text: true, blocks: true })
    let ocrData = extractLinesFromPage(enhancedResult?.data)

    // Fallback to original color image if enhanced canvas yields sparse text
    if (ocrData.raw_results.length < 3) {
      onStatus?.('Retrying OCR on original color image...')
      const colorResult = await worker.recognize(originalCanvas, {}, { text: true, blocks: true })
      const colorOcr = extractLinesFromPage(colorResult?.data)
      if (colorOcr.raw_results.length >= ocrData.raw_results.length) {
        ocrData = colorOcr
      }
    }

    onStatus?.('Drawing bounding boxes & evaluating 14 FSSAI checks...')
    const annotatedB64 = drawBoundingBoxesOnCanvas(originalCanvas, ocrData.raw_results)
    const classified = classifySegments(ocrData.raw_results)
    const complianceResult = runComplianceCheck(classified, ocrData.full_text)
    const productName = extractProductName(classified, ocrData.raw_results, ocrData.full_text)
    const timestampStr = formatTimestamp()

    const auditId = saveLocalAuditRecord({
      product_name: productName,
      ocr_text: ocrData.full_text,
      compliance_pct: complianceResult.summary.evidence_coverage,
      status: complianceResult.summary.final_status,
      created_at: timestampStr,
      source: 'browser',
      compliance_data: {
        requirements: complianceResult.requirements,
        summary: complianceResult.summary,
        radar_dimensions: complianceResult.radar_dimensions,
        donut_data: complianceResult.donut_data,
        classified,
        timestamp: timestampStr,
      },
    })

    return {
      audit_id: auditId,
      timestamp: timestampStr,
      ocr_engine: 'Tesseract.js (In-Browser)',
      product_name: productName,
      original_image: originalB64,
      enhanced_image: enhancedB64,
      processed_image: enhancedB64,
      annotated_image: annotatedB64,
      ocr_data: ocrData,
      ocr_text: ocrData.full_text,
      classified_data: classified,
      compliance_result: complianceResult,
      radar_dimensions: complianceResult.radar_dimensions,
      donut_data: complianceResult.donut_data,
      summary: complianceResult.summary,
      source: 'browser',
    }
  } finally {
    await worker.terminate()
  }
}

export function reEvaluateInBrowser(ocrText, auditId = 1) {
  const updated = evaluateOcrText(ocrText, auditId)
  updateLocalHistoryAudit(auditId, { ...updated, ocr_text: ocrText })
  return updated
}

export function downloadAuditPdf(audit) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 40
  const maxTextW = pageWidth - margin * 2

  const summary = audit.summary || audit.compliance_data?.summary || {}
  const requirements = audit.compliance_result?.requirements || audit.compliance_data?.requirements || []
  const coverage = summary.evidence_coverage ?? audit.compliance_pct ?? 0
  const status = summary.final_status || audit.status || (coverage >= 80 ? 'COMPLIANT' : 'NON-COMPLIANT')
  const auditId = audit.audit_id || audit.id || 1
  const timestamp = audit.timestamp || audit.created_at || formatTimestamp()
  const productName = audit.product_name || 'Packaged Food Product'
  const ocrText = audit.ocr_text || ''

  // Header Banner
  doc.setFillColor(24, 100, 56) // #186438
  doc.rect(0, 0, pageWidth, 82, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text('FSSAI Label Compliance Audit Report', margin, 36)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('FSSAI (Labelling and Display) Regulations, 2020 Screening Summary', margin, 56)
  doc.text(`Audit #${auditId}  |  ${timestamp}`, margin, 71)

  let y = 108

  // Product + Score Summary Box
  doc.setFillColor(248, 250, 252)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(margin, y, maxTextW, 64, 6, 6, 'FD')

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.text(doc.splitTextToSize(productName, maxTextW - 170)[0] || productName, margin + 14, y + 24)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(71, 85, 105)
  doc.text(
    `Present: ${summary.present ?? 0} / ${summary.total ?? 14}   |   Missing: ${summary.missing ?? 0}   |   Engine: ${audit.ocr_engine || 'Tesseract.js (In-Browser)'}`,
    margin + 14,
    y + 46
  )

  const isCompliant = status === 'COMPLIANT'
  doc.setTextColor(isCompliant ? 22 : 220, isCompliant ? 163 : 38, isCompliant ? 74 : 38)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text(`${coverage}%`, pageWidth - margin - 14, y + 28, { align: 'right' })
  doc.setFontSize(9.5)
  doc.text(status, pageWidth - margin - 14, y + 46, { align: 'right' })

  y += 86

  // 14 Requirements Heading
  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('14 FSSAI Label Reference Checks', margin, y)
  y += 14

  for (const req of requirements) {
    const noteLines = doc.splitTextToSize(req.reason || '', maxTextW - 110)
    const rowH = Math.max(28, 16 + noteLines.length * 11)

    if (y + rowH > pageHeight - 48) {
      doc.addPage()
      y = 44
    }

    const present = req.status === 'Present'
    doc.setDrawColor(226, 232, 240)
    doc.setFillColor(present ? 242 : 254, present ? 250 : 242, present ? 245 : 242)
    doc.roundedRect(margin, y, maxTextW, rowH, 4, 4, 'FD')

    doc.setTextColor(15, 23, 42)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    doc.text(`${req.num}. ${req.name} (${req.points} pts)`, margin + 10, y + 13)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.setTextColor(71, 85, 105)
    doc.text(noteLines, margin + 10, y + 24)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.setTextColor(present ? 22 : 220, present ? 163 : 38, present ? 74 : 38)
    doc.text(present ? 'PRESENT' : 'MISSING', pageWidth - margin - 10, y + 14, { align: 'right' })

    y += rowH + 6
  }

  // OCR Text excerpt
  if (ocrText.trim()) {
    if (y + 80 > pageHeight - 48) {
      doc.addPage()
      y = 44
    } else {
      y += 10
    }
    doc.setTextColor(15, 23, 42)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.text('Extracted OCR Text', margin, y)
    y += 12

    doc.setFont('courier', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(51, 65, 85)
    const excerptLines = doc.splitTextToSize(ocrText.slice(0, 3500), maxTextW)
    for (const line of excerptLines) {
      if (y > pageHeight - 40) {
        doc.addPage()
        y = 44
      }
      doc.text(line, margin, y)
      y += 10.5
    }
  }

  doc.save(`fssai_audit_${auditId}.pdf`)
}
