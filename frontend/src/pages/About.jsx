import { ShieldCheck, Code, Database, FileText, ExternalLink } from 'lucide-react'

const stack = [
  { layer: 'Frontend',         items: ['React.js 18', 'Vite', 'Tailwind CSS', 'Recharts', 'Axios'] },
  { layer: 'Backend',          items: ['Python 3', 'Flask', 'Flask-CORS'] },
  { layer: 'Computer Vision',  items: ['OpenCV (headless)', 'CLAHE Enhancement', 'Adaptive Thresholding'] },
  { layer: 'OCR Engine',       items: ['EasyOCR', 'Confidence Scoring', 'Low-confidence Flagging'] },
  { layer: 'Machine Learning', items: ['Scikit-learn', 'TF-IDF Vectorizer', 'Logistic Regression', 'Pipeline'] },
  { layer: 'Storage',          items: ['SQLite', 'Verification History', 'Report Storage'] },
  { layer: 'PDF Reports',      items: ['ReportLab', 'Compliance Table', 'Product Images'] },
]

const reqs = [
  'Product Name', 'Ingredient List', 'Nutritional Information',
  'Allergen Declaration', 'Net Quantity', 'Date of Manufacture',
  'Best Before / Expiry Date', 'Manufacturer Details', 'FSSAI Licence Number',
  'MRP (Maximum Retail Price)', 'Batch / Lot Number', 'Veg / Non-Veg Symbol',
  'Customer Care Details', 'Storage Instructions', 'Mandatory Declarations',
]

export default function About() {
  return (
    <div className="space-y-8">
      {/* Overview */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-navy-700 flex items-center justify-center">
            <ShieldCheck size={20} className="text-white" />
          </div>
          <h2 className="text-xl font-bold text-navy-700">About This Platform</h2>
        </div>
        <p className="text-gray-600 leading-relaxed mb-4">
          The <strong>AI-Based Food Label Compliance Verification Platform</strong> is an
          academic multidisciplinary project that combines computer vision, optical character
          recognition (OCR), and machine learning to automatically screen packaged food label
          images against 15 mandatory requirements defined in the
          <em> Food Safety and Standards (Labelling and Display) Regulations, 2020</em> (FSSAI).
        </p>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <p className="text-sm text-amber-800">
            <strong>⚠ Important Disclaimer:</strong> This tool is designed for educational and
            screening purposes only. It does <em>not</em> constitute official regulatory approval
            or legal compliance certification. All results must be reviewed by a qualified FSSAI
            regulatory expert before finalising food product labels.
          </p>
        </div>
      </div>

      {/* Technology Stack */}
      <div className="card">
        <h2 className="section-title flex items-center gap-2">
          <Code size={18} /> Technology Stack
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stack.map(({ layer, items }) => (
            <div key={layer} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-navy-700 text-sm mb-2">{layer}</h3>
              <ul className="space-y-1">
                {items.map(item => (
                  <li key={item} className="text-xs text-gray-600 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-navy-500 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* 15 Requirements */}
      <div className="card">
        <h2 className="section-title flex items-center gap-2">
          <FileText size={18} /> FSSAI 15 Mandatory Requirements
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          Reference: FSS (Labelling & Display) Regulations 2020 + Legal Metrology (Packaged Commodities) Rules 2011
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {reqs.map((req, i) => (
            <div key={req} className="flex items-center gap-2 bg-gray-50 border border-gray-200
                                      rounded-lg px-3 py-2">
              <span className="w-6 h-6 rounded-full bg-navy-700 text-white text-xs
                               font-bold flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <span className="text-sm text-gray-700">{req}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Pipeline */}
      <div className="card">
        <h2 className="section-title">Processing Pipeline</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-700 mb-2">1. Image Processing</h3>
            <ul className="space-y-1 text-gray-600 text-xs">
              <li>• Resize to max 2000px wide</li>
              <li>• Deskew / rotation correction</li>
              <li>• Grayscale conversion</li>
              <li>• CLAHE contrast enhancement</li>
              <li>• Fast Non-Local Means Denoising</li>
              <li>• Adaptive Gaussian thresholding</li>
              <li>• Morphological opening</li>
            </ul>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h3 className="font-semibold text-purple-700 mb-2">2. OCR + ML</h3>
            <ul className="space-y-1 text-gray-600 text-xs">
              <li>• EasyOCR English model</li>
              <li>• Per-segment confidence score</li>
              <li>• Low-confidence flagging (&lt;60%)</li>
              <li>• TF-IDF (1–3 n-grams)</li>
              <li>• Logistic Regression (multinomial)</li>
              <li>• 15-class classification</li>
              <li>• Combined OCR × ML confidence</li>
            </ul>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-700 mb-2">3. Compliance + Report</h3>
            <ul className="space-y-1 text-gray-600 text-xs">
              <li>• Rule-based per-requirement validators</li>
              <li>• Strict Two-Status: Present / Missing</li>
              <li>• Regulatory references cited</li>
              <li>• Compliance % = (Present / Total) × 100</li>
              <li>• Compliant ≥80%, Non-Compliant &lt;80%</li>
              <li>• ReportLab PDF generation</li>
              <li>• SQLite history storage</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
