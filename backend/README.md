---
title: FSSAI Label API
emoji: 🛡️
colorFrom: green
colorTo: emerald
sdk: docker
app_port: 7860
pinned: false
---

# FSSAI Label Compliance API

Flask + OpenCV + EasyOCR + Scikit-learn backend for the FSSAI Label Verifier frontend (`https://fssai-label.vercel.app/`).

## Endpoints
- `GET /api/health` — Health check
- `GET /api/sample-image` — Sample food label image
- `POST /api/verify` — Upload label image and run OCR + 14 FSSAI checks
- `POST /api/re-evaluate` — Re-run compliance checks on edited OCR text
- `GET /api/history` — List verification audits
- `GET /api/history/<id>` — Get audit detail
- `DELETE /api/history/<id>` — Delete audit record
- `GET /api/report/<id>` — Download PDF report
