# FSSAI Verifier: AI-Based Food Label Compliance Screening Platform

A full-stack, AI-powered food packaging compliance audit application designed strictly adhering to the **FSSAI Food Safety and Standards (Labelling and Display) Regulations, 2020**.

The system automates packaged food label screening using:
- **Computer Vision (OpenCV)**: Grayscale conversion, deskew alignment, Non-Local Means noise reduction, CLAHE contrast enhancement, and adaptive thresholding.
- **Deep Learning OCR (EasyOCR)**: High-accuracy English text extraction with bounding box detection and confidence percentages.
- **Machine Learning (Scikit-learn)**: TF-IDF n-gram vectorization with multi-class Logistic Regression for statutory category classification.
- **Regulatory Rule Engine**: 14 mandatory FSSAI label reference checks evaluated against statutory evidence with exact weighted scoring (100 points total).
- **Interactive Correction**: Editable OCR evidence with real-time compliance re-evaluation.
- **Visual Analytics**: Statutory Field Status Breakdown (Donut chart) & Compliance Dimension Radar chart (11 statutory dimensions).
- **Reporting & Storage**: SQLite audit history and automated professional PDF report generation via ReportLab.

---

## 🎨 UI Architecture (Reference Screenshot Reproduction)

The frontend strictly implements the three reference design screens:

1. **Screen 1 — Check FSSAI Label**:
   - Forest Green (`#186438`) top navbar with shield checkmark logo, "FSSAI Verifier", "FOOD LABEL COMPLIANCE SCREENING" subtitle, navigation links, New Scan, and Dark Mode toggle.
   - Central upload container with light mint green dropzone (`#f2faf5`) and green dashed border (`#22c55e`).
   - Cloud upload icon, drag-and-drop, "Browse Files" button, and quick-load sample button.
   - Large green verification button: *"Run FSSAI Compliance Verification"*.

2. **Screen 2 — Compliance Results Dashboard**:
   - Audit summary banner with Audit ID, timestamp, OCR engine badge (`EasyOCR`), product name, and statutory screening reference.
   - Evidence Coverage card with compliance status (`NON-COMPLIANT` / `COMPLIANT`).
   - Action buttons: *Download PDF*, *Print*, and *New Audit*.
   - Left column: *Bounding Boxes* and *Enhanced Image* tabs showing the package image with green detection rectangles and confidence badges (`[100%]`, `[95%]`), plus "View at original size" modal.
   - Right column: *Present* (green card) and *Missing* (pink card) count indicators, followed by the Donut status chart and 11-dimension Radar chart.

3. **Screen 3 — Detailed Compliance Analysis**:
   - Left column (lower): *Ordered OCR Text (Editable)* with "Interactive Correction" badge, Courier font textarea, "Reset Original", and "Re-evaluate Compliance" live re-scoring.
   - Right column (lower): *14 FSSAI Label Reference Checks* expandable accordion list with serial numbers, statutory requirement names, points, and status badges (`PRESENT` / `MISSING` / `NEEDS REVIEW`).

---

## 📋 14 FSSAI Statutory Checks & Point System

| # | Requirement Name | Pts | FSSAI Reference | Mandatory Criteria |
|---|------------------|-----|-----------------|--------------------|
| 1 | **Name of Food** | 5 | Reg. 5(1) | True nature or standardized name on the principal display panel |
| 2 | **List of Ingredients** | 10 | Reg. 5(2) | Descending order of in-going weight (m/m) at manufacture |
| 3 | **Nutritional Information** | 10 | Reg. 5(3) | Energy, protein, carbs, sugars, total fat, trans fat & sodium |
| 4 | **Veg / Non-Veg Symbol** | 8 | Reg. 5(4) | Green circle in square or brown triangle in square |
| 5 | **Declaration of Food Additives** | 5 | Reg. 5(5) | Class titles (emulsifier, etc.) with INS codes or specific names |
| 6 | **Manufacturer Name & Address** | 10 | Reg. 5(6) | Complete postal address of manufacturing / packing facility |
| 7 | **Customer Care Details** | 6 | Reg. 5(7) | Consumer grievance helpline, phone, email & address |
| 8 | **Net Quantity** | 8 | Reg. 5(8) | Metric units (g, kg, ml, l) adhering to Legal Metrology rules |
| 9 | **MRP (Maximum Retail Price)** | 5 | Legal Metrology | Retail price inclusive of all taxes with currency symbol (₹ / Rs) |
| 10 | **FSSAI Licence Logo** | 8 | Reg. 5(10) | FSSAI logo alongside 14-digit Food Business Operator licence |
| 11 | **Batch / Lot Number** | 5 | Reg. 5(11) | Distinguishing production batch/lot code for traceability |
| 12 | **Date Marking** | 10 | Reg. 5(12) | Date of manufacture/packaging and Best Before / Expiry date |
| 13 | **Usage / Storage Instructions** | 5 | Reg. 5(13) | Environmental conditions necessary to preserve product safety |
| 14 | **Country of Origin** | 5 | Reg. 5(14) | Explicit country declaration (e.g. Made in India) |
| **Total** | | **100** | | **Evidence Coverage >= 80% = COMPLIANT** |

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Recharts (Donut & Radar), Lucide Icons, Axios.
- **Backend**: Python 3, Flask, Flask-CORS, Werkzeug.
- **Computer Vision**: OpenCV (headless), CLAHE, Adaptive Gaussian Thresholding.
- **OCR Engine**: EasyOCR (English PyTorch deep learning models).
- **Machine Learning**: Scikit-learn (TF-IDF Vectorizer + Logistic Regression pipeline).
- **Storage**: SQLite database (`compliance.db`).
- **Report Generation**: ReportLab (vector PDF generation).

---

## 🚀 Execution & Quick Start

### 1-Click Startup (Windows)
Double-click `start.bat` in the project root to start both backend and frontend servers.

### Manual Startup

#### Backend
```powershell
cd d:\multi\food-label-compliance\backend

# Activate virtual environment
.\venv\Scripts\Activate

# Run backend API
python app.py
```
Backend runs at: `http://localhost:5000`

#### Frontend
```powershell
cd d:\multi\food-label-compliance\frontend

# Start Vite development server
npm run dev
```
Frontend runs at: `http://localhost:3000`

---

## 🧪 Testing with Sample Image

A synthetic reference image matching Screenshot 2 is included at:
`backend/sample_images/potato_chips_goodbite.png`

In the web application:
1. Open `http://localhost:3000/verify`
2. Click **"Load Sample: Potato Chips (GoodBite Classic)"** inside the upload box.
3. Click **"Run FSSAI Compliance Verification"**.
4. Review the extracted evidence, bounding boxes, radar dimensions, and 14 checks.
5. In the **Ordered OCR Text (Editable)** panel, edit the text and click **"Re-evaluate Compliance"** to observe real-time re-scoring!
6. Click **"Download PDF"** to obtain the ReportLab audit certificate.
