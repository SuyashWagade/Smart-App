import io
import csv
from datetime import datetime
from typing import List
from app.models.waste_log import WasteLog
from app.core.config import WASTE_CATEGORIES_DATA

def generate_waste_csv(logs: List[WasteLog]) -> io.StringIO:
    """
    Generates a CSV string conforming to Biomedical Waste Management (BMWM) regulatory guidelines.
    """
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header
    writer.writerow([
        "Record ID",
        "Collection Timestamp (UTC)",
        "Device ID",
        "Waste Category",
        "Weight (kg)",
        "Source Ward",
        "Destination Facility",
        "Classification Mode",
        "Model Confidence",
        "Operator ID"
    ])

    for log in logs:
        writer.writerow([
            log.id,
            log.collection_time.strftime("%Y-%m-%d %H:%M:%S") if log.collection_time else "",
            log.device_id,
            log.category,
            f"{log.weight_kg:.3f}",
            log.source_ward,
            log.destination_storage,
            "MANUAL_OVERRIDE" if log.was_manual_override else "AUTONOMOUS_AI",
            f"{log.confidence:.2f}",
            log.operator_id or "ROBOT_AUTO"
        ])

    output.seek(0)
    return output

def generate_waste_pdf(logs: List[WasteLog], start_date: str, end_date: str) -> io.BytesIO:
    """
    Generates an official Biomedical Waste Collection Audit PDF report.
    """
    from reportlab.lib.pagesizes import letter
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib import colors

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()

    elements = []

    # Title
    title_style = ParagraphStyle(
        name="ReportTitle",
        parent=styles["Heading1"],
        fontSize=18,
        leading=22,
        textColor=colors.HexColor("#1E3A8A"),
        alignment=1
    )
    elements.append(Paragraph("HOSPITAL BIOMEDICAL WASTE AUDIT REPORT", title_style))
    elements.append(Spacer(1, 8))

    subtitle_style = ParagraphStyle(
        name="SubTitle",
        parent=styles["Normal"],
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#4B5563"),
        alignment=1
    )
    elements.append(Paragraph(f"Autonomous Segregation System &bull; Period: {start_date} to {end_date} &bull; Generated: {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}", subtitle_style))
    elements.append(Spacer(1, 16))

    # Aggregated Summary by Category
    totals = {"YELLOW": 0.0, "RED": 0.0, "WHITE": 0.0, "BLUE": 0.0}
    counts = {"YELLOW": 0, "RED": 0, "WHITE": 0, "BLUE": 0}
    for log in logs:
        if log.category in totals:
            totals[log.category] += log.weight_kg
            counts[log.category] += 1

    summary_data = [
        ["Category", "Designation", "Total Events", "Total Weight (kg)"],
        ["YELLOW", "Infectious Waste", str(counts["YELLOW"]), f"{totals['YELLOW']:.2f} kg"],
        ["RED", "Pathological Waste", str(counts["RED"]), f"{totals['RED']:.2f} kg"],
        ["WHITE", "Sharps Waste", str(counts["WHITE"]), f"{totals['WHITE']:.2f} kg"],
        ["BLUE", "Pharmaceutical Waste", str(counts["BLUE"]), f"{totals['BLUE']:.2f} kg"],
        ["TOTAL", "All Categories", str(sum(counts.values())), f"{sum(totals.values()):.2f} kg"]
    ]

    summary_table = Table(summary_data, colWidths=[80, 200, 100, 120])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#1E3A8A")),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 6),
        ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor("#F3F4F6")),
        ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#D1D5DB")),
    ]))
    elements.append(summary_table)
    elements.append(Spacer(1, 20))

    # Detailed Logs Table (top 25)
    elements.append(Paragraph("Recent Collection Records (Sample Audit Trail):", styles["Heading3"]))
    elements.append(Spacer(1, 8))

    log_rows = [["Time (UTC)", "Device", "Category", "Ward", "Weight (kg)", "Mode"]]
    for l in logs[:30]:
        log_rows.append([
            l.collection_time.strftime("%m-%d %H:%M") if l.collection_time else "",
            l.device_id,
            l.category,
            l.source_ward[:14],
            f"{l.weight_kg:.2f}",
            "MANUAL" if l.was_manual_override else "AI"
        ])

    logs_table = Table(log_rows, colWidths=[80, 90, 80, 120, 80, 60])
    logs_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#374151")),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#E5E7EB")),
    ]))
    elements.append(logs_table)
    elements.append(Spacer(1, 30))

    # Sign-off block
    signoff_data = [
        ["Authorized Biomedical Waste Officer:", "Central Infection Control Supervisor:"],
        ["\n___________________________________", "\n___________________________________"],
        ["Date & Stamp:", "Date & Stamp:"]
    ]
    signoff_table = Table(signoff_data, colWidths=[270, 270])
    signoff_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor("#374151")),
    ]))
    elements.append(signoff_table)

    doc.build(elements)
    buffer.seek(0)
    return buffer

