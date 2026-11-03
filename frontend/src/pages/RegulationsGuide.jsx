import React from 'react'
import {
  BookOpen, ShieldCheck, AlertCircle, Scale,
  CheckCircle2, ExternalLink
} from 'lucide-react'

export default function RegulationsGuide() {
  const regulations = [
    {
      num: 1,
      title: 'Name of Food (5 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(1)',
      details: 'The name shall indicate the true nature of food. Where a specific name is prescribed by standards, only that name must be used. It must appear prominently on the Principal Display Panel (PDP).',
    },
    {
      num: 2,
      title: 'List of Ingredients (10 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(2)',
      details: 'Ingredients must be listed in descending order of in-going weight (m/m) at manufacture. Single-ingredient foods are exempt if the ingredient is identical to the product name.',
    },
    {
      num: 3,
      title: 'Nutritional Information (10 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(3)',
      details: 'Per 100g/100ml and per single serving: Energy (kcal), Protein (g), Carbohydrate (g), Total Sugars (g), Added Sugars (g), Total Fat (g), Saturated Fat (g), Trans Fat (g), and Sodium (mg).',
    },
    {
      num: 4,
      title: 'Veg / Non-Veg Symbol (8 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(4)',
      details: 'Vegetarian: Filled green circle in green outlined square. Non-Vegetarian: Filled brown triangle in brown outlined square. Must be on the principal display panel near the brand name.',
    },
    {
      num: 5,
      title: 'Declaration of Food Additives (5 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(5)',
      details: 'Additives must declare both the functional class (e.g., Emulsifier, Acidity Regulator, Preservative) and the INS number (e.g. INS 330) or recognized specific chemical name.',
    },
    {
      num: 6,
      title: 'Manufacturer Name & Address (10 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(6)',
      details: 'Full postal address of the manufacturer or packer must be stated. If manufactured for a marketer, both manufacturer and marketing company addresses must appear.',
    },
    {
      num: 7,
      title: 'Customer Care Details (6 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(7)',
      details: 'Name, address, telephone number, and email address of the consumer grievance officer or consumer care division must be printed on the label for consumer complaints.',
    },
    {
      num: 8,
      title: 'Net Quantity (8 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(8) & Legal Metrology Rules',
      details: 'Net weight, volume, or count declared in metric units (g, kg, ml, l) adhering to minimum font size requirements specified in the Legal Metrology (Packaged Commodities) Rules, 2011.',
    },
    {
      num: 9,
      title: 'MRP (Maximum Retail Price) (5 pts)',
      ref: 'Legal Metrology (Packaged Commodities) Rules 2011, Rule 6(1)(e)',
      details: 'Inclusive of all taxes statement is mandatory. Currency designation must be ₹ or Rs. No manufacturer or seller may charge higher than the printed MRP.',
    },
    {
      num: 10,
      title: 'FSSAI Licence Logo & Number (8 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(10)',
      details: 'FSSAI logo alongside the 14-digit licence/registration number must be displayed with clear contrast on the label. Minimum height specified per package area.',
    },
    {
      num: 11,
      title: 'Batch / Lot Number (5 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(11)',
      details: 'A distinguishing batch or lot code is statutory for traceability in the supply chain in case of product recalls or quality investigations.',
    },
    {
      num: 12,
      title: 'Date Marking (10 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(12)',
      details: 'Date of manufacture and Best Before / Expiry date must appear in DD/MM/YYYY or MM/YYYY format as appropriate for the food category shelf-life.',
    },
    {
      num: 13,
      title: 'Usage / Storage Instructions (5 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(13)',
      details: 'Instructions on storage (e.g., store in cool dry place, refrigerate once opened) to ensure the food remains safe and retains quality until expiry.',
    },
    {
      num: 14,
      title: 'Country of Origin (5 pts)',
      ref: 'FSS (Labelling & Display) Regulations 2020, Reg. 5(14)',
      details: 'The country of origin or manufacture must be declared on all prepackaged foods produced domestically or imported into India (e.g. Made in India).',
    },
  ]

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-8 space-y-8">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-lg bg-[#186438] text-white flex items-center justify-center">
            <BookOpen size={20} />
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
            FSSAI Food Labelling & Display Regulations Guide
          </h1>
        </div>
        <p className="text-gray-500 text-xs md:text-sm max-w-3xl leading-relaxed">
          Comprehensive compliance reference handbook for food business operators (FBOs),
          quality analysts, and packaging developers under the Food Safety and Standards
          (Labelling and Display) Regulations, 2020.
        </p>
      </div>

      {/* Statutory Penalties Alert */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-3">
        <Scale className="text-amber-700 shrink-0 mt-0.5" size={20} />
        <div className="text-xs text-amber-900 leading-relaxed">
          <span className="font-bold">Statutory Legal Notice under FSS Act, 2006:</span>
          {' '}Non-compliance with labelling mandates constitutes "Misbranded Food" under Section 52
          of the Food Safety and Standards Act, 2006, attracting penalties up to ₹3,00,000 for
          misbranding, and cancellation or suspension of food business operating licences.
        </div>
      </div>

      {/* 14 Requirements Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {regulations.map((reg) => (
          <div
            key={reg.num}
            className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-2 hover:border-emerald-300 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#186438] text-white text-xs font-bold flex items-center justify-center">
                  {reg.num}
                </span>
                <h3 className="font-bold text-slate-900 text-sm">{reg.title}</h3>
              </div>
              <span className="text-[10px] font-mono bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">
                Mandatory
              </span>
            </div>

            <div className="text-[11px] font-mono text-emerald-700 font-semibold">
              {reg.ref}
            </div>

            <p className="text-gray-600 text-xs leading-relaxed">
              {reg.details}
            </p>
          </div>
        ))}
      </div>

    </div>
  )
}
