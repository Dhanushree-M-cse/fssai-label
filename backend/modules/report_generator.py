"""
report_generator.py — PDF report generation using ReportLab matching FSSAI Verifier.
"""
import os
import html
import logging
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    Image as RLImage, HRFlowable, KeepTogether,
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

logger = logging.getLogger(__name__)

# FSSAI Verifier Green Theme Palette
DARK_GREEN = colors.HexColor("#1b5e20")
MID_GREEN  = colors.HexColor("#2e7d32")
LIGHT_GREEN= colors.HexColor("#e8f5e9")
RED        = colors.HexColor("#d32f2f")
LIGHT_RED  = colors.HexColor("#ffebee")
AMBER      = colors.HexColor("#f57c00")
LIGHT_BG   = colors.HexColor("#f8faf9")
SLATE      = colors.HexColor("#1e293b")
GREY       = colors.HexColor("#64748b")
WHITE      = colors.white


def _status_color(status: str):
    return {
        "Present": MID_GREEN,
        "Missing": RED,
    }.get(status, RED)


def generate_report(
    report_path: str,
    image_path: str,
    product_name: str,
    ocr_text: str,
    classified_data: dict,
    compliance_result: dict,
    audit_id: int = 1,
) -> str:
    """
    Generate professional FSSAI Compliance Audit PDF Report.
    """
    doc = SimpleDocTemplate(
        report_path,
        pagesize=A4,
        rightMargin=1.5 * cm,
        leftMargin=1.5 * cm,
        topMargin=1.8 * cm,
        bottomMargin=1.8 * cm,
    )

    styles = getSampleStyleSheet()
    story = []

    # ── Header Band ─────────────────────────────────────────────────────────
    title_style = ParagraphStyle(
        "FSSAITitle",
        parent=styles["Title"],
        fontSize=20,
        fontName="Helvetica-Bold",
        textColor=DARK_GREEN,
        spaceAfter=2,
        alignment=TA_LEFT,
    )
    sub_style = ParagraphStyle(
        "FSSAISub",
        parent=styles["Normal"],
        fontSize=9,
        fontName="Helvetica",
        textColor=GREY,
        spaceAfter=8,
    )
    
    header_data = [
        [
            Paragraph("<b>FSSAI Verifier</b> — Compliance Audit Report", title_style),
            Paragraph(f"<b>Audit #{audit_id}</b><br/>{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", ParagraphStyle("Right", parent=sub_style, alignment=TA_RIGHT))
        ]
    ]
    header_table = Table(header_data, colWidths=[12 * cm, 6 * cm])
    header_table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ]))
    story.append(header_table)
    story.append(HRFlowable(width="100%", thickness=2, color=DARK_GREEN, spaceBefore=4, spaceAfter=8))

    # ── Executive Summary Card ──────────────────────────────────────────────
    summary = compliance_result.get("summary", {})
    coverage = summary.get("evidence_coverage", 0.0)
    final_status = summary.get("final_status", "NON-COMPLIANT")
    present_cnt = summary.get("present", 0)
    missing_cnt = summary.get("missing", 0)

    safe_product_name = html.escape(str(product_name or 'Packaged Food Product'))
    exec_data = [
        [
            Paragraph(f"<b>Product Name:</b> {safe_product_name}<br/>"
                      f"<b>Evaluation Reference:</b> FSSAI Labelling and Display Regulations, 2020<br/>"
                      f"<b>OCR Engine:</b> EasyOCR (confidence & bounding box verified)", sub_style),
            Paragraph(f"<font size=11 color='{DARK_GREEN.hexval()}'><b>Evidence Coverage</b></font><br/>"
                      f"<font size=22 color='{'#2e7d32' if coverage >= 80 else '#d32f2f'}'><b>{coverage}%</b></font><br/>"
                      f"<b>Status:</b> <font color='{'#2e7d32' if coverage >= 80 else '#d32f2f'}'>{final_status}</font>",
                      ParagraphStyle("CardR", parent=sub_style, alignment=TA_CENTER))
        ]
    ]
    exec_table = Table(exec_data, colWidths=[12 * cm, 6 * cm])
    exec_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT_BG),
        ("BOX", (0, 0), (-1, -1), 1, colors.HexColor("#e2e8f0")),
        ("PADDING", (0, 0), (-1, -1), 8),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    story.append(exec_table)
    story.append(Spacer(1, 8))

    # ── Stat Breakdown Badges ────────────────────────────────────────────────
    stat_data = [
        [
            Paragraph(f"<font size=14 color='{DARK_GREEN.hexval()}'><b>{present_cnt}</b></font><br/><font size=8>PRESENT</font>", ParagraphStyle("P", alignment=TA_CENTER)),
            Paragraph(f"<font size=14 color='{RED.hexval()}'><b>{missing_cnt}</b></font><br/><font size=8>MISSING</font>", ParagraphStyle("M", alignment=TA_CENTER)),
            Paragraph(f"<font size=14 color='{SLATE.hexval()}'><b>14</b></font><br/><font size=8>TOTAL MANDATORY CHECKS</font>", ParagraphStyle("T", alignment=TA_CENTER)),
        ]
    ]
    stat_table = Table(stat_data, colWidths=[6 * cm, 6 * cm, 6 * cm])
    stat_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, 0), LIGHT_GREEN),
        ("BACKGROUND", (1, 0), (1, 0), LIGHT_RED),
        ("BACKGROUND", (2, 0), (2, 0), LIGHT_BG),
        ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
        ("PADDING", (0, 0), (-1, -1), 6),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
    ]))
    story.append(stat_table)
    story.append(Spacer(1, 10))

    # ── 14 FSSAI Requirements Table ──────────────────────────────────────────
    h2_style = ParagraphStyle(
        "H2", parent=styles["Heading2"], fontSize=12, fontName="Helvetica-Bold", textColor=DARK_GREEN, spaceAfter=6
    )
    story.append(Paragraph("14 FSSAI Label Reference Checks", h2_style))

    table_header = ["#", "Requirement Name", "Pts", "Status", "Detected OCR Evidence / Reason"]
    rows = [table_header]

    for req in compliance_result.get("requirements", []):
        detected = (req.get("detected_text", "") or req.get("reason", "") or "—")
        if len(detected) > 85:
            detected = detected[:82] + "..."
        rows.append([
            str(req.get("num", "")),
            req.get("name", ""),
            f"{req.get('points', 0)} pts",
            req.get("status", ""),
            detected,
        ])

    table = Table(rows, colWidths=[0.8 * cm, 5.2 * cm, 1.6 * cm, 2.8 * cm, 7.6 * cm])
    t_style = TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), DARK_GREEN),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 7.5),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e2e8f0")),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ])

    for i, req in enumerate(compliance_result.get("requirements", []), 1):
        st = req.get("status", "")
        sc = _status_color(st)
        t_style.add("TEXTCOLOR", (3, i), (3, i), sc)
        t_style.add("FONTNAME", (3, i), (3, i), "Helvetica-Bold")
        if i % 2 == 0:
            t_style.add("BACKGROUND", (0, i), (-1, i), LIGHT_BG)

    table.setStyle(t_style)
    story.append(table)
    story.append(Spacer(1, 10))

    # ── Extracted OCR Raw Evidence ───────────────────────────────────────────
    story.append(Paragraph("Extracted OCR Text Evidence", h2_style))
    ocr_sample = (ocr_text[:1200] + "...") if len(ocr_text) > 1200 else ocr_text
    mono_style = ParagraphStyle(
        "MonoText",
        parent=styles["Normal"],
        fontName="Courier",
        fontSize=6.5,
        leading=8,
        textColor=SLATE,
        backColor=LIGHT_BG,
        borderPadding=6,
    )
    escaped_sample = html.escape(ocr_sample).replace("\n", "<br/>") or "No OCR text recorded."
    story.append(Paragraph(escaped_sample, mono_style))
    story.append(Spacer(1, 8))

    # ── Regulatory Notice Footer ─────────────────────────────────────────────
    notice_style = ParagraphStyle(
        "Notice",
        parent=styles["Normal"],
        fontSize=7,
        leading=9,
        textColor=GREY,
        alignment=TA_CENTER,
    )
    story.append(HRFlowable(width="100%", thickness=0.5, color=DARK_GREEN, spaceBefore=4, spaceAfter=4))
    story.append(Paragraph(
        "Screening performed in reference to Food Safety and Standards (Labelling and Display) Regulations, 2020. "
        "Automated screening tool by AI FSSAI Verifier. Not official government approval.",
        notice_style,
    ))

    doc.build(story)
    logger.info("FSSAI compliance PDF saved: %s", report_path)
    return report_path
