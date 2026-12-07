#!/usr/bin/env python3
"""
Generate E-jay P. Detera's up-to-date ATS-friendly 1-page PDF resume synced
with portfolio-web components (Experience, Projects, Skills, Certificates).
"""

from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    HRFlowable,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_PDF = REPO_ROOT / "portfolio-web" / "public" / "E-jay-Detera-Resume.pdf"

INK = colors.HexColor("#141413")
MUTED = colors.HexColor("#4A4844")
ACCENT = colors.HexColor("#B84A0A")
RULE = colors.HexColor("#CFCBC4")


def build_pdf(output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(
        str(output_path),
        pagesize=letter,
        leftMargin=0.48 * inch,
        rightMargin=0.48 * inch,
        topMargin=0.40 * inch,
        bottomMargin=0.38 * inch,
        title="E-jay P. Detera - Resume",
        author="E-jay P. Detera",
        subject="Full-Stack Software Engineer Resume",
    )

    usable_w = letter[0] - doc.leftMargin - doc.rightMargin

    name_style = ParagraphStyle(
        "Name",
        fontName="Times-Bold",
        fontSize=16.5,
        leading=19,
        alignment=TA_CENTER,
        textColor=INK,
        spaceAfter=2,
    )
    contact_style = ParagraphStyle(
        "Contact",
        fontName="Times-Roman",
        fontSize=8.7,
        leading=11.5,
        alignment=TA_CENTER,
        textColor=MUTED,
        spaceAfter=4,
    )
    section_style = ParagraphStyle(
        "Section",
        fontName="Times-Bold",
        fontSize=9.5,
        leading=11.5,
        textColor=INK,
        spaceBefore=5,
        spaceAfter=1.5,
    )
    row_left = ParagraphStyle(
        "RowLeft",
        fontName="Times-Bold",
        fontSize=9.0,
        leading=11.0,
        alignment=TA_LEFT,
        textColor=INK,
    )
    row_right = ParagraphStyle(
        "RowRight",
        fontName="Times-Roman",
        fontSize=8.6,
        leading=11.0,
        alignment=TA_RIGHT,
        textColor=MUTED,
    )
    sub_left = ParagraphStyle(
        "SubLeft",
        fontName="Times-Italic",
        fontSize=8.7,
        leading=10.5,
        alignment=TA_LEFT,
        textColor=MUTED,
    )
    sub_right = ParagraphStyle(
        "SubRight",
        fontName="Times-Italic",
        fontSize=8.4,
        leading=10.5,
        alignment=TA_RIGHT,
        textColor=MUTED,
    )
    bullet_style = ParagraphStyle(
        "Bullet",
        fontName="Times-Roman",
        fontSize=8.6,
        leading=10.8,
        leftIndent=10,
        firstLineIndent=-7,
        textColor=INK,
        spaceAfter=1,
    )
    item_style = ParagraphStyle(
        "Item",
        fontName="Times-Roman",
        fontSize=8.6,
        leading=10.8,
        leftIndent=9,
        firstLineIndent=-7,
        textColor=INK,
        spaceAfter=1.2,
    )
    ref_style = ParagraphStyle(
        "Ref",
        fontName="Times-Roman",
        fontSize=8.4,
        leading=10.5,
        textColor=INK,
    )

    def section_header(title: str):
        return [
            Paragraph(title.upper(), section_style),
            HRFlowable(width="100%", thickness=0.65, color=RULE, spaceBefore=0, spaceAfter=3),
        ]

    def two_col_line(left_html: str, right_html: str, is_sub: bool = False):
        tbl = Table(
            [
                [
                    Paragraph(left_html, sub_left if is_sub else row_left),
                    Paragraph(right_html, sub_right if is_sub else row_right),
                ]
            ],
            colWidths=[usable_w * 0.68, usable_w * 0.32],
        )
        tbl.setStyle(
            TableStyle(
                [
                    ("LEFTPADDING", (0, 0), (-1, -1), 0),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                    ("TOPPADDING", (0, 0), (-1, -1), 0.5),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 0.5),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ]
            )
        )
        return tbl

    story = []

    # Header
    story.append(Paragraph("E-JAY P. DETERA", name_style))
    story.append(
        Paragraph(
            '0991 415 9183 &nbsp;|&nbsp; Montalban, Rizal, Philippines &nbsp;|&nbsp; '
            '<a href="mailto:edetera41@gmail.com" color="#B84A0A">edetera41@gmail.com</a><br/>'
            '<a href="https://www.linkedin.com/in/e-jay-detera-56221532b/" color="#B84A0A">linkedin.com/in/e-jay-detera-56221532b</a>'
            ' &nbsp;|&nbsp; '
            '<a href="https://github.com/ejay-detera" color="#B84A0A">github.com/ejay-detera</a>'
            ' &nbsp;|&nbsp; '
            '<a href="https://yaje-portfolio.vercel.app" color="#B84A0A">yaje-portfolio.vercel.app</a>',
            contact_style,
        )
    )

    # Experience
    story.extend(section_header("Experience"))
    experiences = [
        (
            "Software Development Co-Lead",
            "Oct 2026 – Present",
            "Google Developer Groups on Campus PUP · Full-time",
            "Manila, NCR · Hybrid",
            [
                "Co-lead the Software engineering team, mentoring and overseeing web development cadets across chapter initiatives.",
                "Propose and manage technical chapter activities and teach study jams to help students grow as developers.",
            ],
        ),
        (
            "Frontend Developer Lead",
            "Aug 2025 – Oct 2026",
            "Commonwealth Information Technology · Full-time",
            "Quezon City, NCR · On-site",
            [
                "Led frontend UI implementation, Figma system design, and engineering coordination for a production system development project.",
                "Architected database ERDs and repository workflows while mentoring junior developers in React and Tailwind CSS.",
            ],
        ),
        (
            "Web Development Cadet",
            "Nov 2024 – Oct 2026",
            "Google Developers Group · Full-time",
            "Quezon City, NCR · Remote",
            [
                "Participated in community Study Jams and built reusable Next.js and Tailwind CSS UI components.",
                "Refined modern web and software engineering practices through chapter resources and client-side debugging.",
            ],
        ),
        (
            "Associate Esports Director for MLBB",
            "Nov 2025 – Jun 2026",
            "Siklaw Esports · Full-time",
            "Quezon City, NCR · On-site",
            [
                "Served as analyst and coach for the MLBB roster; facilitated structured competitive tryouts overseeing 50 players.",
            ],
        ),
        (
            "Freelance Developer",
            "Aug 2025 – Feb 2026",
            "Freelance",
            "Philippines · Remote",
            [
                "Developed full-stack Next.js modules, relational schemas, and responsive frontend interfaces for multiple client capstone systems.",
            ],
        ),
    ]

    for role, period, org, loc, bullets in experiences:
        story.append(two_col_line(role, period, is_sub=False))
        story.append(two_col_line(org, loc, is_sub=True))
        for b in bullets:
            story.append(Paragraph(f"• {b}", bullet_style))
        story.append(Spacer(1, 2.5))

    # Education
    story.extend(section_header("Education"))
    story.append(
        two_col_line(
            "Polytechnic University of the Philippines – Quezon City Campus",
            "2023 – 2027",
            is_sub=False,
        )
    )
    story.append(
        two_col_line(
            "Bachelor of Science in Information Technology (BSIT)",
            "Quezon City, Philippines",
            is_sub=True,
        )
    )
    story.append(
        Paragraph(
            "• Focus: Database Systems, Software Engineering, Cloud Architecture, and Systems Analysis.",
            bullet_style,
        )
    )

    # Selected Shipped Systems
    story.extend(section_header("Selected Shipped Systems"))
    projects = [
        (
            "Floodguard",
            "Next.js, Supabase, TypeScript, PAGASA API",
            "Real-time flood telemetry dashboards, advisories, and offline SOS beaconing for cut-connectivity zones.",
        ),
        (
            "ReliefChain",
            "Next.js, React Native, Supabase, Stellar SDK",
            "Blockchain humanitarian aid platform allowing recipient choice via near-zero-fee Stellar disbursements.",
        ),
        (
            "Memolink",
            "React Native, Supabase, Gemini API, NLP",
            "AI caregiver companion for seniors featuring conversational chat, medication scheduling, and Memory Lane archiving.",
        ),
        (
            "LoreForge",
            "Laravel, React, MySQL, Gemini API",
            "AI narrative RPG engine with structured JSON story branching and relational campaign state management.",
        ),
    ]
    for title, stack, desc in projects:
        story.append(
            Paragraph(
                f"• <b>{title}</b> (<i>{stack}</i>): {desc}",
                item_style,
            )
        )

    # Technical Skills
    story.extend(section_header("Technical Skills"))
    skills = [
        ("Languages", "TypeScript, JavaScript, PHP, Python, C#, Dart, SQL, HTML5, CSS3"),
        ("Frontend & Mobile", "Next.js, React, React Native, Flutter, Tailwind CSS"),
        ("Backend & Databases", "Laravel, Node.js, .NET (WinForms), PostgreSQL, MySQL, MSSQL, Supabase, SQLite"),
        ("AI, APIs & Tooling", "Google Gemini API, Stellar SDK, REST APIs, Git/GitHub, Docker, Nginx, Figma, Postman, Mabl QA"),
    ]
    for label, vals in skills:
        story.append(Paragraph(f"• <b>{label}:</b> {vals}", item_style))

    # Certifications & Hackathons
    story.extend(section_header("Certifications & Hackathons"))
    certs = [
        "AI Ready ASEAN Youth Challenge — Certificate of Appreciation, AI Singapore & ASEAN Foundation (2026)",
        "ASEAN AI Hackathon 2026: Workshop 1 – Human-Centric AI and Regional Problem Solving (Apr 2026)",
        "P2A ASEAN Virtual Hackathon — Passage to ASEAN (2025 – 2026)",
        "ICIP Cybersecurity Certification (2025) · Mabl Automated Testing & QA Proficiency (2025) · Cisco Intro to Cybersecurity (2024)",
        "Linking Circles: Ideas into Tech Ventures (Feb 2026) · Career in the Era of Artificial Intelligence (Jan 2026), PUP QC",
    ]
    for c in certs:
        story.append(Paragraph(f"• {c}", item_style))

    # References (2-column compact row)
    story.extend(section_header("References"))
    ref_left = Paragraph(
        '<b>Carlos Jerico Dela Torre</b><br/>'
        'Chief Technology Officer, Google Developers Group<br/>'
        '<a href="mailto:carlosjericodelatorre@gmail.com" color="#B84A0A">carlosjericodelatorre@gmail.com</a>',
        ref_style,
    )
    ref_right = Paragraph(
        '<b>Vanessa Reuteras</b><br/>'
        'President, Commonwealth Information Society (Direct Supervisor)<br/>'
        '<a href="mailto:reuterasvanessa@gmail.com" color="#B84A0A">reuterasvanessa@gmail.com</a>',
        ref_style,
    )
    ref_tbl = Table([[ref_left, ref_right]], colWidths=[usable_w * 0.5, usable_w * 0.5])
    ref_tbl.setStyle(
        TableStyle(
            [
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 1),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    story.append(ref_tbl)

    doc.build(story)
    print(f"Generated: {output_path}")


if __name__ == "__main__":
    build_pdf(OUT_PDF)
