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
        topMargin=0.38 * inch,
        bottomMargin=0.34 * inch,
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
        fontSize=9.2,
        leading=10.8,
        textColor=INK,
        spaceBefore=5,
        spaceAfter=1.2,
    )
    row_left = ParagraphStyle(
        "RowLeft",
        fontName="Times-Bold",
        fontSize=8.8,
        leading=10.5,
        alignment=TA_LEFT,
        textColor=INK,
    )
    row_right = ParagraphStyle(
        "RowRight",
        fontName="Times-Roman",
        fontSize=8.3,
        leading=10.5,
        alignment=TA_RIGHT,
        textColor=MUTED,
    )
    sub_left = ParagraphStyle(
        "SubLeft",
        fontName="Times-Italic",
        fontSize=8.3,
        leading=9.9,
        alignment=TA_LEFT,
        textColor=MUTED,
    )
    sub_right = ParagraphStyle(
        "SubRight",
        fontName="Times-Italic",
        fontSize=8.1,
        leading=9.9,
        alignment=TA_RIGHT,
        textColor=MUTED,
    )
    summary_style = ParagraphStyle(
        "Summary",
        fontName="Times-Roman",
        fontSize=8.0,
        leading=10.0,
        textColor=INK,
        spaceAfter=1.2,
    )
    footer_style = ParagraphStyle(
        "Footer",
        fontName="Times-Italic",
        fontSize=7.8,
        leading=9.4,
        alignment=TA_CENTER,
        textColor=MUTED,
        spaceBefore=5,
    )
    bullet_style = ParagraphStyle(
        "Bullet",
        fontName="Times-Roman",
        fontSize=8.2,
        leading=10.1,
        leftIndent=10,
        firstLineIndent=-7,
        textColor=INK,
        spaceAfter=0.7,
    )
    item_style = ParagraphStyle(
        "Item",
        fontName="Times-Roman",
        fontSize=7.9,
        leading=9.9,
        leftIndent=9,
        firstLineIndent=-7,
        textColor=INK,
        spaceAfter=0.9,
    )

    def section_header(title: str):
        return [
            Paragraph(title.upper(), section_style),
            HRFlowable(width="100%", thickness=0.65, color=RULE, spaceBefore=0, spaceAfter=2),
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

    # Summary
    story.extend(section_header("Summary"))
    story.append(
        Paragraph(
            "BSIT student at PUP with 3+ years of building web, desktop, mobile, and AI-powered systems "
            "through academic, hackathon, personal, and client projects. Currently co-leading software "
            "development at GDG on Campus PUP with 11 shipped systems. Open to full-stack engineering "
            "roles, internships, and technical contracts.",
            summary_style,
        )
    )

    # Key Projects (above Leadership Experience)
    story.extend(section_header("Key Projects"))
    projects = [
        (
            "CMS",
            "Laravel, Vue, MySQL, pgvector, MongoDB, Gemini, Docker, Azure, GitHub Actions",
            [
                "Enterprise capstone contract management system built as a monorepo with separate contract and vendor microservices.",
                "As lead full-stack developer, built diagnostic and predictive AI analytics, playbook clause risk checks, and AI vendor suggestions; owned monorepo setup, PR reviews, integrations, CI/CD, and Azure deployment.",
            ],
        ),
        (
            "I-Ligpit",
            "Tauri v2, Rust, React 19, TypeScript, Vite, Three.js",
            [
                "Offline Windows desktop file organizer actively used by real users to sort messy Downloads and Screenshots into subject folders.",
                "Reads filenames, PDF text (lopdf), and Windows built-in OCR with SHA-256 duplicate detection, undoable moves, zero cloud uploads, and an interactive 3D mascot (Iggy) for drag-and-drop sorting.",
            ],
        ),
        (
            "Talaan",
            "Next.js, Supabase, Gemini, Brevo",
            [
                "Handwritten ledger photo-to-record app (started at a Meta hackathon on Meta Muse Glimmer, later migrated to Gemini).",
                "Includes inventory tracking, printable restock lists, creditor SMS/email reminders, P&amp;L analytics, hardened authentication, and automated encrypted backups.",
            ],
        ),
        (
            "Floodguard",
            "Next.js, Supabase, TypeScript, PAGASA API",
            [
                "Real-time flood telemetry dashboards, advisories, and offline SOS beaconing for cut-connectivity disaster zones.",
            ],
        ),
        (
            "ReliefChain",
            "Next.js, React Native, Supabase, Stellar SDK",
            [
                "Cross-platform humanitarian aid platform allowing recipient choice via near-zero-fee Stellar disbursements.",
            ],
        ),
    ]
    for title, stack, bullets in projects:
        story.append(Paragraph(f"<b>{title}</b> — <i>{stack}</i>", row_left))
        for b in bullets:
            story.append(Paragraph(f"• {b}", bullet_style))
        story.append(Spacer(1, 1.5))

    # Leadership Experience
    story.extend(section_header("Leadership Experience"))
    experiences = [
        (
            "Software Development Co-Lead",
            "Oct 2026 – Present",
            "Google Developer Groups on Campus PUP · Organizational Role",
            "Manila, NCR · Hybrid",
            [
                "Co-lead the Software engineering team, mentoring and overseeing web development cadets across chapter initiatives.",
                "Propose and manage technical chapter activities and teach study jams to help students grow as developers.",
            ],
        ),
        (
            "Frontend Developer Lead",
            "Aug 2025 – Oct 2026",
            "Commonwealth Information Technology · Organizational Role",
            "Quezon City, NCR · On-site",
            [
                "Led frontend UI implementation, Figma system design, and engineering coordination for a production system development project.",
                "Architected database ERDs and repository workflows while mentoring junior developers in React and Tailwind CSS.",
            ],
        ),
        (
            "Web Development Cadet",
            "Nov 2024 – Nov 2026",
            "Google Developers Group · Organizational Role",
            "Quezon City, NCR · Remote",
            [
                "Participated in community Study Jams and built reusable Next.js and Tailwind CSS UI components.",
                "Refined modern web and software engineering practices through chapter resources, peer code reviews, and client-side debugging.",
            ],
        ),
        (
            "Associate Esports Director for MLBB",
            "Nov 2025 – Jun 2026",
            "Siklaw Esports · Organizational Role",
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
        story.append(Spacer(1, 2.0))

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

    # Technical Skills
    story.extend(section_header("Technical Skills"))
    skills = [
        ("Languages", "TypeScript, JavaScript, Rust, PHP, Python, C#, Dart, SQL, HTML5, CSS3"),
        ("Frontend, Desktop & Mobile", "Next.js, React, Vue, Tauri v2, React Native, Flutter, Tailwind CSS, Three.js"),
        ("Backend & Databases", "Laravel, Node.js, .NET (WinForms), PostgreSQL, pgvector, MySQL, MSSQL, MongoDB, Supabase, SQLite, ERD"),
        ("AI, Cloud &amp; Tooling", "Gemini API, Prompt Engineering, Stellar SDK, Brevo, REST APIs, Git/GitHub, GitHub Actions, Docker, Azure, Nginx, Figma, Mabl QA"),
    ]
    for label, vals in skills:
        story.append(Paragraph(f"• <b>{label}:</b> {vals}", item_style))

    # Certifications & Hackathons
    story.extend(section_header("Certifications & Hackathons"))
    certs = [
        "AI Ready ASEAN Youth Challenge — Certificate of Appreciation, AI Singapore & ASEAN Foundation (2026)",
        "Prompt Like an Engineer — Cisco Networking Academy (Dec 2026)",
        "ASEAN AI Hackathon 2026: Workshop 1 – Human-Centric AI and Regional Problem Solving (Apr 2026)",
        "P2A ASEAN Virtual Hackathon — Passage to ASEAN (2025 – 2026)",
        "ICIP Cybersecurity Certification (2025) · Mabl Automated Testing & QA Proficiency (2025) · Cisco Intro to Cybersecurity (2024)",
    ]
    for c in certs:
        story.append(Paragraph(f"• {c}", item_style))

    story.append(
        Paragraph(
            'Full archive of 11 shipped systems and verified certificates: <a href="https://yaje-portfolio.vercel.app" color="#B84A0A">yaje-portfolio.vercel.app</a>',
            footer_style,
        )
    )

    doc.build(story)
    print(f"Generated: {output_path}")


if __name__ == "__main__":
    build_pdf(OUT_PDF)
