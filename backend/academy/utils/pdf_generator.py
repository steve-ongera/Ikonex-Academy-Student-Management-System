from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from django.db.models import Sum, Avg, Count
from ..models import GradingScale, Score, Student


# ── Shared helpers ────────────────────────────────────────────────────────────

def _get_grade(avg_score):
    grade = GradingScale.objects.filter(
        min_score__lte=avg_score, max_score__gte=avg_score
    ).first()
    return (grade.name, grade.remarks) if grade else ('N/A', '')


def _school_header(elements, styles, stream_name='', exam_name=''):
    title_style = ParagraphStyle(
        'Title', parent=styles['Title'],
        fontSize=18, textColor=colors.HexColor('#1a3a5c'), spaceAfter=4
    )
    sub_style = ParagraphStyle(
        'Sub', parent=styles['Normal'],
        fontSize=11, textColor=colors.HexColor('#555555'), spaceAfter=2, alignment=TA_CENTER
    )
    elements.append(Paragraph("IKONEX ACADEMY", title_style))
    elements.append(Paragraph("Student Management System — Academic Report", sub_style))
    if stream_name:
        elements.append(Paragraph(f"Class: {stream_name}", sub_style))
    if exam_name:
        elements.append(Paragraph(f"Examination: {exam_name}", sub_style))
    elements.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#1a3a5c')))
    elements.append(Spacer(1, 0.3 * cm))


# ── Individual Report Card ────────────────────────────────────────────────────

def generate_report_card_pdf(student, exam_type=None, positions=None):
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4,
                            topMargin=1.5 * cm, bottomMargin=1.5 * cm,
                            leftMargin=2 * cm, rightMargin=2 * cm)
    styles = getSampleStyleSheet()
    elements = []

    exam_label = exam_type.name if exam_type else 'All Exams'
    _school_header(elements, styles, stream_name=student.stream.name, exam_name=exam_label)

    # Student info table
    info_data = [
        ['Name:', student.full_name, 'Adm No:', student.admission_number],
        ['Stream:', student.stream.name, 'Gender:', student.get_gender_display()],
    ]
    info_table = Table(info_data, colWidths=[3 * cm, 7 * cm, 3 * cm, 4 * cm])
    info_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (2, 0), (2, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]))
    elements.append(info_table)
    elements.append(Spacer(1, 0.4 * cm))

    # Scores table
    qs = student.scores.select_related('subject', 'exam_type')
    if exam_type:
        qs = qs.filter(exam_type=exam_type)
    qs = qs.order_by('subject__name')

    headers = ['#', 'Subject', 'Score', 'Max Score', '%', 'Grade']
    rows = [headers]
    total = 0
    for idx, s in enumerate(qs, start=1):
        pct = round(float(s.score) / float(s.exam_type.max_score) * 100, 1)
        grade, _ = _get_grade(pct)
        rows.append([
            str(idx),
            s.subject.name,
            str(s.score),
            str(s.exam_type.max_score),
            f"{pct}%",
            grade,
        ])
        total += float(s.score)

    avg = round(total / (len(rows) - 1), 2) if len(rows) > 1 else 0
    overall_grade, remarks = _get_grade(avg)
    rows.append(['', 'TOTAL / AVERAGE', f'{total:.1f}', '', f'{avg:.1f}%', overall_grade])

    score_table = Table(rows, colWidths=[1 * cm, 7 * cm, 2.5 * cm, 2.5 * cm, 2 * cm, 2 * cm])
    score_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a3a5c')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#e8f0f8')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -2), [colors.white, colors.HexColor('#f5f8fc')]),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cccccc')),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('ALIGN', (2, 0), (-1, -1), 'CENTER'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
    ]))
    elements.append(score_table)
    elements.append(Spacer(1, 0.4 * cm))

    # Summary section
    position = (positions or {}).get(student.id, '-')
    summary_data = [
        ['Class Position', str(position)],
        ['Overall Grade', overall_grade],
        ['Remarks', remarks or 'N/A'],
    ]
    summary_table = Table(summary_data, colWidths=[5 * cm, 12 * cm])
    summary_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('LINEBELOW', (0, -1), (-1, -1), 0.5, colors.HexColor('#cccccc')),
    ]))
    elements.append(summary_table)

    doc.build(elements)
    buffer.seek(0)
    return buffer


# ── Class Performance Report ──────────────────────────────────────────────────

def generate_class_report_pdf(stream, exam_type):
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4,
                            topMargin=1.5 * cm, bottomMargin=1.5 * cm,
                            leftMargin=1.5 * cm, rightMargin=1.5 * cm)
    styles = getSampleStyleSheet()
    elements = []

    _school_header(elements, styles, stream_name=stream.name, exam_name=exam_type.name)

    students = stream.students.all()

    # Build performance matrix
    subjects = list(stream.subjects.order_by('name'))
    headers = ['Adm No', 'Name'] + [s.code for s in subjects] + ['Total', 'Avg', 'Grade', 'Pos']
    rows = [headers]

    student_totals = []
    for student in students:
        scores_qs = student.scores.filter(exam_type=exam_type).select_related('subject')
        score_map = {s.subject_id: float(s.score) for s in scores_qs}
        subject_scores = [score_map.get(s.id, '') for s in subjects]
        total = sum(v for v in subject_scores if isinstance(v, float))
        avg = round(total / len(subjects), 2) if subjects else 0
        grade, _ = _get_grade(avg)
        student_totals.append((student, subject_scores, total, avg, grade))

    student_totals.sort(key=lambda x: x[2], reverse=True)

    for pos, (student, subject_scores, total, avg, grade) in enumerate(student_totals, start=1):
        row = [student.admission_number, student.full_name]
        row += [str(s) if s != '' else '-' for s in subject_scores]
        row += [f'{total:.1f}', f'{avg:.1f}', grade, str(pos)]
        rows.append(row)

    col_widths = [2 * cm, 5 * cm] + [1.5 * cm] * len(subjects) + [1.8 * cm, 1.5 * cm, 1.2 * cm, 1 * cm]
    table = Table(rows, colWidths=col_widths, repeatRows=1)
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a3a5c')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 8),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f5f8fc')]),
        ('GRID', (0, 0), (-1, -1), 0.4, colors.HexColor('#cccccc')),
        ('ALIGN', (2, 0), (-1, -1), 'CENTER'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
    ]))
    elements.append(table)

    doc.build(elements)
    buffer.seek(0)
    return buffer
