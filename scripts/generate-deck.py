import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def create_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    blank_layout = prs.slide_layouts[6]

    # Colors
    c_bg = RGBColor(15, 23, 42)          # Slate 900
    c_card = RGBColor(30, 41, 59)        # Slate 800
    c_card_border = RGBColor(51, 65, 85) # Slate 700
    c_white = RGBColor(255, 255, 255)
    c_indigo = RGBColor(99, 102, 241)     # Indigo 500
    c_indigo_light = RGBColor(199, 210, 254) # Indigo 200
    c_emerald = RGBColor(16, 185, 129)    # Emerald 500
    c_slate_300 = RGBColor(203, 213, 225)
    c_slate_400 = RGBColor(148, 163, 184)

    def set_bg(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = c_bg
        bg.line.color.rgb = c_bg
        return bg

    def add_card(slide, left, top, width, height, fill_color=c_card, border_color=c_card_border):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
        card.fill.solid()
        card.fill.fore_color.rgb = fill_color
        card.line.color.rgb = border_color
        card.line.width = Pt(1)
        return card

    # ==========================================
    # SLIDE 1: TITLE SLIDE
    # ==========================================
    s1 = prs.slides.add_slide(blank_layout)
    set_bg(s1)

    # Accent decorative glow pill
    pill = add_card(s1, 1.2, 1.4, 3.8, 0.45, fill_color=RGBColor(30, 27, 75), border_color=c_indigo)
    p_tf = pill.text_frame
    p_tf.word_wrap = True
    p = p_tf.paragraphs[0]
    p.text = "✦ PEER-TO-PEER KNOWLEDGE NETWORK"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = c_indigo_light

    # Title
    t_box = s1.shapes.add_textbox(Inches(1.2), Inches(2.2), Inches(11.0), Inches(2.4))
    tf = t_box.text_frame
    tf.word_wrap = True
    p1 = tf.paragraphs[0]
    p1.text = "SKILL SWAP"
    p1.font.size = Pt(56)
    p1.font.bold = True
    p1.font.color.rgb = c_white

    p2 = tf.add_paragraph()
    p2.text = "Your Skills Have Value. Share Them. Learn More."
    p2.font.size = Pt(24)
    p2.font.color.rgb = c_indigo_light
    p2.space_before = Pt(12)

    p3 = tf.add_paragraph()
    p3.text = "A real-world AI-assisted exchange platform replacing expensive courses with reciprocal human learning."
    p3.font.size = Pt(14)
    p3.font.color.rgb = c_slate_400
    p3.space_before = Pt(16)

    # Key highlight pills
    h1 = add_card(s1, 1.2, 5.2, 3.2, 1.2)
    h1_tf = h1.text_frame
    h1_tf.word_wrap = True
    p = h1_tf.paragraphs[0]
    p.text = "100% Reciprocal"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = c_emerald
    p_sub = h1_tf.add_paragraph()
    p_sub.text = "Mutual knowledge transfer without financial barriers."
    p_sub.font.size = Pt(11)
    p_sub.font.color.rgb = c_slate_300

    h2 = add_card(s1, 4.7, 5.2, 3.2, 1.2)
    h2_tf = h2.text_frame
    h2_tf.word_wrap = True
    p = h2_tf.paragraphs[0]
    p.text = "Explainable AI"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = c_indigo
    p_sub = h2_tf.add_paragraph()
    p_sub.text = "Algorithmic matching based on skills & schedule."
    p_sub.font.size = Pt(11)
    p_sub.font.color.rgb = c_slate_300

    h3 = add_card(s1, 8.2, 5.2, 3.8, 1.2)
    h3_tf = h3.text_frame
    h3_tf.word_wrap = True
    p = h3_tf.paragraphs[0]
    p.text = "Verified Reputation"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = RGBColor(245, 158, 11)
    p_sub = h3_tf.add_paragraph()
    p_sub.text = "Reviews only permitted after verified exchange completion."
    p_sub.font.size = Pt(11)
    p_sub.font.color.rgb = c_slate_300

    # ==========================================
    # SLIDE 2: THE PROBLEM
    # ==========================================
    s2 = prs.slides.add_slide(blank_layout)
    set_bg(s2)

    hdr = s2.shapes.add_textbox(Inches(1.2), Inches(0.8), Inches(11.0), Inches(1.2))
    htf = hdr.text_frame
    hp1 = htf.paragraphs[0]
    hp1.text = "THE PROBLEM"
    hp1.font.size = Pt(12)
    hp1.font.bold = True
    hp1.font.color.rgb = c_indigo
    hp2 = htf.add_paragraph()
    hp2.text = "Traditional Online Learning is Broken"
    hp2.font.size = Pt(32)
    hp2.font.bold = True
    hp2.font.color.rgb = c_white

    # 3 Problem Columns
    probs = [
        ("01", "Financial Exclusion", "Bootcamps and certified courses cost $1,000 to $15,000, excluding students, career switchers, and learners in developing economies from mastering in-demand skills.", RGBColor(239, 68, 68)),
        ("02", "Passive Completion Trap", "Online video tutorials suffer an 85%+ dropout rate. Learners lack active accountability, real-time Q&A, and customized practical feedback on real projects.", RGBColor(245, 158, 11)),
        ("03", "The Siloed Knowledge Paradox", "Millions of people have marketable skills (Python, design, languages, music) yet struggle to learn complementary disciplines due to high friction in finding partners.", RGBColor(168, 85, 247))
    ]

    for i, (num, title, desc, col) in enumerate(probs):
        c = add_card(s2, 1.2 + i * 3.7, 2.3, 3.5, 4.3)
        ctf = c.text_frame
        ctf.word_wrap = True
        
        p = ctf.paragraphs[0]
        p.text = num
        p.font.size = Pt(36)
        p.font.bold = True
        p.font.color.rgb = col
        
        p_t = ctf.add_paragraph()
        p_t.text = title
        p_t.font.size = Pt(18)
        p_t.font.bold = True
        p_t.font.color.rgb = c_white
        p_t.space_before = Pt(14)
        
        p_d = ctf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(13)
        p_d.font.color.rgb = c_slate_300
        p_d.space_before = Pt(12)

    # ==========================================
    # SLIDE 3: THE SOLUTION & RECIPROCAL MATCH
    # ==========================================
    s3 = prs.slides.add_slide(blank_layout)
    set_bg(s3)

    hdr = s3.shapes.add_textbox(Inches(1.2), Inches(0.8), Inches(11.0), Inches(1.2))
    htf = hdr.text_frame
    hp1 = htf.paragraphs[0]
    hp1.text = "THE SOLUTION"
    hp1.font.size = Pt(12)
    hp1.font.bold = True
    hp1.font.color.rgb = c_emerald
    hp2 = htf.add_paragraph()
    hp2.text = "Two-Way Peer Knowledge Exchange"
    hp2.font.size = Pt(32)
    hp2.font.bold = True
    hp2.font.color.rgb = c_white

    # User A Card
    ua = add_card(s3, 1.2, 2.3, 4.8, 4.3)
    uatf = ua.text_frame
    uatf.word_wrap = True
    p = uatf.paragraphs[0]
    p.text = "LEARNER A: ALEX RIVERA"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = c_indigo_light
    
    p = uatf.add_paragraph()
    p.text = "Software Engineer (Austin, TX)"
    p.font.size = Pt(11)
    p.font.color.rgb = c_slate_400
    p.space_before = Pt(4)

    p = uatf.add_paragraph()
    p.text = "✦ CAN TEACH: Python, FastAPI (Expert)"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = c_emerald
    p.space_before = Pt(16)

    p = uatf.add_paragraph()
    p.text = "✦ WANTS TO LEARN: Graphic Design, Figma"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = c_indigo_light
    p.space_before = Pt(10)

    p = uatf.add_paragraph()
    p.text = "Availability: Mon / Wed / Sat (Evenings)\nFormat: Online video calls"
    p.font.size = Pt(12)
    p.font.color.rgb = c_slate_300
    p.space_before = Pt(16)

    # Center Matching Engine Badge
    mid = add_card(s3, 6.2, 3.4, 0.9, 1.8, fill_color=RGBColor(49, 46, 129), border_color=c_indigo)
    mid_tf = mid.text_frame
    mid_tf.word_wrap = True
    p = mid_tf.paragraphs[0]
    p.text = "⇄\n100%\nMATCH"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = c_white
    p.alignment = PP_ALIGN.CENTER

    # User B Card
    ub = add_card(s3, 7.3, 2.3, 4.8, 4.3)
    ubtf = ub.text_frame
    ubtf.word_wrap = True
    p = ubtf.paragraphs[0]
    p.text = "LEARNER B: ELENA ROSTOVA"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = c_indigo_light
    
    p = ubtf.add_paragraph()
    p.text = "Product Designer (Seattle, WA)"
    p.font.size = Pt(11)
    p.font.color.rgb = c_slate_400
    p.space_before = Pt(4)

    p = ubtf.add_paragraph()
    p.text = "✦ CAN TEACH: Graphic Design, UI/UX (Expert)"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = c_emerald
    p.space_before = Pt(16)

    p = ubtf.add_paragraph()
    p.text = "✦ WANTS TO LEARN: Python Scripting"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = c_indigo_light
    p.space_before = Pt(10)

    p = ubtf.add_paragraph()
    p.text = "Availability: Wed / Sat (Evenings)\nFormat: Online video calls"
    p.font.size = Pt(12)
    p.font.color.rgb = c_slate_300
    p.space_before = Pt(16)

    # ==========================================
    # SLIDE 4: CORE AI MATCHING ENGINE
    # ==========================================
    s4 = prs.slides.add_slide(blank_layout)
    set_bg(s4)

    hdr = s4.shapes.add_textbox(Inches(1.2), Inches(0.8), Inches(11.0), Inches(1.2))
    htf = hdr.text_frame
    hp1 = htf.paragraphs[0]
    hp1.text = "ALGORITHMIC CORE"
    hp1.font.size = Pt(12)
    hp1.font.bold = True
    hp1.font.color.rgb = c_indigo
    hp2 = htf.add_paragraph()
    hp2.text = "Explainable Recommendation Engine"
    hp2.font.size = Pt(32)
    hp2.font.bold = True
    hp2.font.color.rgb = c_white

    factors = [
        ("Reciprocal Synergy (+35 Pts)", "Identifies true two-way learning compatibility where Person A teaches what Person B wants and vice versa. Prioritized above all else.", c_emerald),
        ("Synonym Normalization (+35 Pts)", "Intelligent canonical mapping handles variations: 'Python', 'Python 3', 'Python Programming', and 'FastAPI' without false negatives.", c_indigo),
        ("Proficiency Suitability (+10 Pts)", "Ensures the teacher possesses equal or greater proficiency rank than the learner's desired target level.", RGBColor(56, 189, 248)),
        ("Format & Schedule Match (+20 Pts)", "Cross-verifies learning method (Online vs In-Person) and overlaps weekly day/time matrices.", RGBColor(245, 158, 11))
    ]

    for i, (title, desc, color) in enumerate(factors):
        x = 1.2 if i % 2 == 0 else 7.0
        y = 2.3 if i < 2 else 4.6
        c = add_card(s4, x, y, 5.2, 2.0)
        ctf = c.text_frame
        ctf.word_wrap = True
        p = ctf.paragraphs[0]
        p.text = title
        p.font.size = Pt(16)
        p.font.bold = True
        p.font.color.rgb = color
        p_d = ctf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(12)
        p_d.font.color.rgb = c_slate_300
        p_d.space_before = Pt(8)

    # ==========================================
    # SLIDE 5: USER JOURNEY
    # ==========================================
    s5 = prs.slides.add_slide(blank_layout)
    set_bg(s5)

    hdr = s5.shapes.add_textbox(Inches(1.2), Inches(0.8), Inches(11.0), Inches(1.2))
    htf = hdr.text_frame
    hp1 = htf.paragraphs[0]
    hp1.text = "USER EXPERIENCE"
    hp1.font.size = Pt(12)
    hp1.font.bold = True
    hp1.font.color.rgb = c_indigo
    hp2 = htf.add_paragraph()
    hp2.text = "From Registration to Verified Mastery"
    hp2.font.size = Pt(32)
    hp2.font.bold = True
    hp2.font.color.rgb = c_white

    steps = [
        ("01", "Onboard", "Profile, teaching skills, learning interests & availability schedule."),
        ("02", "Match", "Algorithm highlights reciprocal cards with score & explainability."),
        ("03", "Request", "Propose swap with offered & requested topics and personal message."),
        ("04", "Schedule", "Accepted pairs book calendar sessions with meeting links & conflict checks."),
        ("05", "Review", "Completed swaps unlock 1-5 star ratings & verified peer testimonials.")
    ]

    for i, (num, name, text) in enumerate(steps):
        c = add_card(s5, 1.2 + i * 2.2, 2.3, 2.0, 4.3)
        ctf = c.text_frame
        ctf.word_wrap = True
        p = ctf.paragraphs[0]
        p.text = num
        p.font.size = Pt(28)
        p.font.bold = True
        p.font.color.rgb = c_indigo
        
        p_n = ctf.add_paragraph()
        p_n.text = name
        p_n.font.size = Pt(16)
        p_n.font.bold = True
        p_n.font.color.rgb = c_white
        p_n.space_before = Pt(10)
        
        p_t = ctf.add_paragraph()
        p_t.text = text
        p_t.font.size = Pt(11)
        p_t.font.color.rgb = c_slate_300
        p_t.space_before = Pt(10)

    # ==========================================
    # SLIDE 6: ARCHITECTURE & TRUST & SAFETY
    # ==========================================
    s6 = prs.slides.add_slide(blank_layout)
    set_bg(s6)

    hdr = s6.shapes.add_textbox(Inches(1.2), Inches(0.8), Inches(11.0), Inches(1.2))
    htf = hdr.text_frame
    hp1 = htf.paragraphs[0]
    hp1.text = "FULL-STACK ARCHITECTURE"
    hp1.font.size = Pt(12)
    hp1.font.bold = True
    hp1.font.color.rgb = c_emerald
    hp2 = htf.add_paragraph()
    hp2.text = "Built for Production, Reliability & Safety"
    hp2.font.size = Pt(32)
    hp2.font.bold = True
    hp2.font.color.rgb = c_white

    # Left: Tech Stack
    left_c = add_card(s6, 1.2, 2.3, 5.2, 4.3)
    ltf = left_c.text_frame
    ltf.word_wrap = True
    p = ltf.paragraphs[0]
    p.text = "ENGINEERING STACK"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = c_indigo_light
    
    stack = [
        ("Backend", "Node.js (v20), Express.js, TypeScript, REST API"),
        ("Database", "Prisma ORM with persistent SQLite (ACID compliant)"),
        ("Real-time", "Socket.io for instant messaging & notifications"),
        ("Frontend", "React 18, Vite, Tailwind CSS, Lucide Icons"),
        ("Security", "bcryptjs (10 rounds), JWT bearer tokens, Zod validation")
    ]
    for layer, detail in stack:
        p = ltf.add_paragraph()
        p.text = f"• {layer}: {detail}"
        p.font.size = Pt(11)
        p.font.color.rgb = c_slate_300
        p.space_before = Pt(8)

    # Right: Trust & Safety
    right_c = add_card(s6, 6.8, 2.3, 5.2, 4.3)
    rtf = right_c.text_frame
    rtf.word_wrap = True
    p = rtf.paragraphs[0]
    p.text = "TRUST, SAFETY & MODERATION"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = c_emerald
    
    safety = [
        ("Two-Way Blocking", "Blocked members cannot message or request swaps"),
        ("Active Moderation", "Report queue for users, profiles, messages & reviews"),
        ("Admin Console", "Role-based account suspension and live analytics"),
        ("Privacy Controls", "Options to hide location and weekly schedule"),
        ("Fraud Prevention", "Reviews strictly locked until verified exchange completion")
    ]
    for feat, detail in safety:
        p = rtf.add_paragraph()
        p.text = f"✔ {feat}: {detail}"
        p.font.size = Pt(11)
        p.font.color.rgb = c_slate_300
        p.space_before = Pt(8)

    # ==========================================
    # SLIDE 7: VISION, METRICS & ROADMAP
    # ==========================================
    s7 = prs.slides.add_slide(blank_layout)
    set_bg(s7)

    hdr = s7.shapes.add_textbox(Inches(1.2), Inches(0.8), Inches(11.0), Inches(1.2))
    htf = hdr.text_frame
    hp1 = htf.paragraphs[0]
    hp1.text = "VISION & ROADMAP"
    hp1.font.size = Pt(12)
    hp1.font.bold = True
    hp1.font.color.rgb = c_indigo
    hp2 = htf.add_paragraph()
    hp2.text = "Decentralizing Global Knowledge Exchange"
    hp2.font.size = Pt(32)
    hp2.font.bold = True
    hp2.font.color.rgb = c_white

    m1 = add_card(s7, 1.2, 2.3, 3.4, 2.0)
    m1_tf = m1.text_frame
    p = m1_tf.paragraphs[0]
    p.text = "Phase 1: Foundation"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = c_emerald
    p = m1_tf.add_paragraph()
    p.text = "✔ Full-stack platform live\n✔ Reciprocal AI engine\n✔ Real-time chat & calendar\n✔ Verified review protocol"
    p.font.size = Pt(11)
    p.font.color.rgb = c_slate_300
    p.space_before = Pt(8)

    m2 = add_card(s7, 4.9, 2.3, 3.4, 2.0)
    m2_tf = m2.text_frame
    p = m2_tf.paragraphs[0]
    p.text = "Phase 2: Campus Pilot"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = c_indigo
    p = m2_tf.add_paragraph()
    p.text = "✦ University campus deployment\n✦ Academic course skill tagging\n✦ Group study circles\n✦ Mobile app companion"
    p.font.size = Pt(11)
    p.font.color.rgb = c_slate_300
    p.space_before = Pt(8)

    m3 = add_card(s7, 8.6, 2.3, 3.4, 2.0)
    m3_tf = m3.text_frame
    p = m3_tf.paragraphs[0]
    p.text = "Phase 3: Global Network"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = RGBColor(168, 85, 247)
    p = m3_tf.add_paragraph()
    p.text = "✦ Cross-border language hubs\n✦ AI session summaries & notes\n✦ Skill NFT / badge credentials\n✦ Institutional partnerships"
    p.font.size = Pt(11)
    p.font.color.rgb = c_slate_300
    p.space_before = Pt(8)

    cta = add_card(s7, 1.2, 4.7, 10.8, 1.9, fill_color=RGBColor(30, 27, 75), border_color=c_indigo)
    ctf = cta.text_frame
    ctf.word_wrap = True
    p = ctf.paragraphs[0]
    p.text = "Everyone Knows Something That Someone Else Wants to Learn."
    p.font.size = Pt(22)
    p.font.bold = True
    p.font.color.rgb = c_white
    p.alignment = PP_ALIGN.CENTER

    p = ctf.add_paragraph()
    p.text = "Explore the live platform at http://localhost:5000 · Ready for real communities & learners."
    p.font.size = Pt(13)
    p.font.color.rgb = c_indigo_light
    p.space_before = Pt(8)
    p.alignment = PP_ALIGN.CENTER

    out_path = "Skill_Swap_Presentation.pptx"
    prs.save(out_path)
    print(f"Presentation saved to: {out_path}")

if __name__ == "__main__":
    create_deck()

