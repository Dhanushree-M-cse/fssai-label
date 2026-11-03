import React from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck, ScanLine, Clock, FileText, CheckCircle2,
  Cpu, Sparkles, BookOpen, ArrowRight, Eye, Shield
} from 'lucide-react'

export default function Home() {
  const requirements = [
    'Name of Food (5 pts)',
    'List of Ingredients (10 pts)',
    'Nutritional Information (10 pts)',
    'Veg / Non-Veg Symbol (8 pts)',
    'Declaration of Food Additives (5 pts)',
    'Manufacturer Name & Address (10 pts)',
    'Customer Care Details (6 pts)',
    'Net Quantity (8 pts)',
    'MRP (5 pts)',
    'FSSAI Licence Logo (8 pts)',
    'Batch / Lot Number (5 pts)',
    'Date Marking (10 pts)',
    'Usage / Storage Instructions (5 pts)',
    'Country of Origin (5 pts)'
  ]

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-8 space-y-8">
      
      {/* Hero Banner matching green theme */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#186438] to-[#14532d] text-white p-8 md:p-12 shadow-md">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-xs border border-white/20 rounded-full px-3.5 py-1 text-xs font-semibold text-emerald-100">
            <ShieldCheck size={14} className="text-emerald-300" />
            <span>FSSAI Labelling and Display Regulations, 2020</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
            AI-Based Food Label Compliance Screening Platform
          </h1>

          <p className="text-emerald-100/90 text-sm md:text-base leading-relaxed">
            Automate regulatory audit of packaged food labels using OpenCV image enhancement,
            EasyOCR text extraction, TF-IDF + Logistic Regression semantic classification,
            and 14 statutory FSSAI compliance verification checks.
          </p>

          <div className="pt-2 flex items-center gap-3 flex-wrap">
            <Link
              to="/verify"
              className="bg-white hover:bg-emerald-50 text-[#186438] font-bold text-sm px-6 py-3 rounded-lg shadow-md transition-all flex items-center gap-2"
            >
              <ScanLine size={17} />
              <span>Start Label Audit</span>
            </Link>

            <Link
              to="/regulations"
              className="border border-white/70 hover:bg-white/10 text-white font-medium text-sm px-5 py-3 rounded-lg transition-colors flex items-center gap-2"
            >
              <BookOpen size={16} />
              <span>Regulations Guide</span>
            </Link>
          </div>
        </div>

        {/* Decorative background shield */}
        <div className="absolute -right-8 -bottom-10 opacity-10 pointer-events-none">
          <Shield size={320} />
        </div>
      </div>

      {/* 4 Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          {
            title: 'OpenCV Preprocessing',
            desc: 'CLAHE contrast enhancement, deskew correction, fastNlMeans denoising, and adaptive thresholding.',
            icon: Eye,
            tag: 'Computer Vision',
          },
          {
            title: 'EasyOCR Extraction',
            desc: 'Multi-region text parsing with per-segment confidence calculation and green bounding box overlays.',
            icon: Cpu,
            tag: 'Deep Learning',
          },
          {
            title: 'ML Classification',
            desc: 'TF-IDF n-grams + multinomial Logistic Regression classifying segments into statutory categories.',
            icon: Sparkles,
            tag: 'Scikit-learn',
          },
          {
            title: '14 FSSAI Rule Checks',
            desc: 'Statutory rule verification, evidence coverage scoring (100 pts), and automated PDF audit report generation.',
            icon: ShieldCheck,
            tag: 'Regulatory Engine',
          },
        ].map((item, idx) => {
          const Icon = item.icon
          return (
            <div key={idx} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-[#186438]">
                  <Icon size={18} />
                </div>
                <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100/60 px-2 py-0.5 rounded">
                  {item.tag}
                </span>
              </div>
              <h3 className="font-bold text-slate-800 text-sm pt-1">{item.title}</h3>
              <p className="text-gray-500 text-xs leading-relaxed">{item.desc}</p>
            </div>
          )
        })}
      </div>

      {/* 14 Statutory Checklist Overview */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
              14 Mandatory FSSAI Reference Checks
            </h2>
            <p className="text-gray-500 text-xs mt-0.5">
              Food Safety and Standards (Labelling and Display) Regulations, 2020 statutory criteria
            </p>
          </div>
          <Link
            to="/verify"
            className="text-xs text-[#186438] font-bold flex items-center gap-1 hover:underline"
          >
            <span>Run Audit Now</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 pt-2">
          {requirements.map((req, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 bg-[#f8faf9] border border-gray-200/80 rounded-lg p-2.5 text-xs text-slate-800 font-medium"
            >
              <span className="w-5 h-5 rounded-full bg-[#186438] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span className="truncate">{req}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
