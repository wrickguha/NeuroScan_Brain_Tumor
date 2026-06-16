"""
Chat Service — pluggable AI chat assistant.

Architecture designed so that the provider (Gemini, OpenAI, Mock) can be
swapped without touching the route layer. Configure via CHAT_PROVIDER env var.

Supported providers:
  - "gemini"  → Google Gemini API (google-generativeai)
  - "openai"  → OpenAI ChatCompletion API (openai)
  - "mock"    → Smart keyword-based engine (no external API required)
"""

import logging
import re
from flask import current_app
from app.extensions import db
from app.models.scan import ChatHistory

logger = logging.getLogger(__name__)

# ── Comprehensive Brain Tumor Knowledge Base ───────────────────────────────
# Each entry: list of trigger keywords → detailed response
KNOWLEDGE_BASE = [

    # ── Tumor general ──────────────────────────────────────────────────────
    {
        "keywords": ["what is tumor", "what is a tumor", "define tumor",
                     "tumor mean", "tumor definition", "what is brain tumor",
                     "what are tumors", "about tumor", "explain tumor",
                     "tumor ?", "tumor?"],
        "response": (
            "A **tumor** is an abnormal mass of tissue that forms when cells grow and divide "
            "uncontrollably. In the brain, tumors are classified into two main categories:\n\n"
            "• **Primary brain tumors** — originate inside the brain or its surrounding tissues "
            "(e.g., Glioma, Meningioma, Pituitary Adenoma).\n"
            "• **Secondary (Metastatic) tumors** — cancer that started elsewhere in the body "
            "(lung, breast, etc.) and spread to the brain.\n\n"
            "Brain tumors are further classified as:\n"
            "• **Benign (non-cancerous)** — grow slowly, don't invade nearby tissue (e.g., most Meningiomas).\n"
            "• **Malignant (cancerous)** — grow aggressively and can invade surrounding brain tissue.\n\n"
            "Common symptoms include persistent headaches, seizures, vision or speech problems, "
            "memory changes, and personality shifts. Early detection through MRI is critical for "
            "treatment planning. ⚠️ Always consult a neurologist or oncologist for proper diagnosis."
        )
    },

    # ── Glioma ─────────────────────────────────────────────────────────────
    {
        "keywords": ["glioma", "glioblastoma", "gbm", "astrocytoma",
                     "oligodendroglioma", "glial tumor", "grade iv", "grade 4 tumor"],
        "response": (
            "**Glioma** is the most common type of primary brain tumor, accounting for about 33% "
            "of all brain tumors. It originates from **glial cells** — the supportive cells of the brain.\n\n"
            "**Classification by Grade:**\n"
            "• Grade I–II (Low-grade): Slow-growing, often found in younger patients. Better prognosis.\n"
            "• Grade III (Anaplastic): Moderately aggressive.\n"
            "• Grade IV (Glioblastoma/GBM): Highly aggressive, most common malignant brain tumor in adults.\n\n"
            "**Common Types:**\n"
            "• Astrocytoma (from astrocyte cells)\n"
            "• Oligodendroglioma (from oligodendrocytes)\n"
            "• Glioblastoma Multiforme (GBM) — most aggressive\n\n"
            "**Symptoms:** Headaches, seizures, memory problems, personality changes, weakness on one side.\n\n"
            "**Treatment:** Surgery (resection), radiation therapy, chemotherapy (Temozolomide), "
            "targeted therapy (Bevacizumab). ⚠️ Consult a neuro-oncologist for personalized treatment plans."
        )
    },

    # ── Meningioma ─────────────────────────────────────────────────────────
    {
        "keywords": ["meningioma", "meninges", "dural", "extra-axial",
                     "meningeal tumor", "what is meningioma"],
        "response": (
            "**Meningioma** is a tumor that arises from the **meninges** — the three-layered membrane "
            "surrounding and protecting the brain and spinal cord.\n\n"
            "**Key Facts:**\n"
            "• Most common type of primary brain tumor overall (~36% of all brain tumors).\n"
            "• About 85% are **benign (non-cancerous)** and grow slowly.\n"
            "• More common in women (2:1 ratio) and adults over 60.\n"
            "• Can occur anywhere along the brain or spinal cord.\n\n"
            "**Symptoms** (often develop slowly):\n"
            "• Headaches, vision changes, hearing loss, weakness, seizures.\n"
            "• Many are found incidentally during imaging for unrelated reasons.\n\n"
            "**Treatment Options:**\n"
            "• **Watch & Wait:** Small, asymptomatic meningiomas may just be monitored.\n"
            "• **Surgery (Craniotomy):** Main treatment for symptomatic tumors.\n"
            "• **Stereotactic Radiosurgery (Gamma Knife):** For small/residual tumors.\n"
            "• **Radiation Therapy:** For higher-grade or recurrent cases.\n\n"
            "⚠️ Prognosis is generally favorable for benign meningiomas with complete resection."
        )
    },

    # ── Pituitary ──────────────────────────────────────────────────────────
    {
        "keywords": ["pituitary", "adenoma", "pituitary tumor", "pituitary adenoma",
                     "prolactinoma", "pituitary gland", "sellar", "transsphenoidal",
                     "what is pituitary"],
        "response": (
            "**Pituitary Adenoma** is a benign tumor of the **pituitary gland**, a small "
            "pea-sized gland at the base of the brain that regulates critical hormones.\n\n"
            "**Classification:**\n"
            "• **Microadenoma:** < 10mm — often hormone-secreting.\n"
            "• **Macroadenoma:** ≥ 10mm — may compress nearby structures.\n"
            "• **Functioning:** Secretes excess hormones (Prolactinoma, Acromegaly, Cushing's Disease).\n"
            "• **Non-functioning:** Doesn't secrete hormones but causes pressure symptoms.\n\n"
            "**Symptoms:**\n"
            "• Hormonal imbalances (irregular periods, infertility, abnormal growth, weight gain)\n"
            "• Vision problems (bitemporal hemianopia — loss of peripheral vision)\n"
            "• Headaches, fatigue, low blood pressure\n\n"
            "**Treatment:**\n"
            "• **Medication:** Dopamine agonists (Cabergoline, Bromocriptine) for prolactinomas.\n"
            "• **Surgery:** Transsphenoidal surgery (through the nose) — most common surgical approach.\n"
            "• **Radiation Therapy:** For residual or recurrent tumors.\n\n"
            "⚠️ Consult an endocrinologist and neurosurgeon for a comprehensive treatment plan."
        )
    },

    # ── MRI ────────────────────────────────────────────────────────────────
    {
        "keywords": ["mri", "magnetic resonance", "imaging", "scan", "dicom",
                     "mri scan", "brain scan", "what is mri", "how does mri work",
                     "mri image", "mri slice", "t1", "t2", "flair"],
        "response": (
            "**MRI (Magnetic Resonance Imaging)** is the gold-standard imaging technique for "
            "detecting and monitoring brain tumors.\n\n"
            "**How It Works:**\n"
            "MRI uses powerful magnetic fields and radio waves to create detailed cross-sectional "
            "images of the brain — without using radiation.\n\n"
            "**Common MRI Types for Brain Tumors:**\n"
            "• **T1-weighted:** Best for anatomy; tumors appear dark. With contrast (Gadolinium), "
            "tumors 'light up' (enhance), revealing blood-brain barrier breakdown.\n"
            "• **T2-weighted:** Shows edema (fluid) around tumors as bright areas.\n"
            "• **FLAIR:** Suppresses CSF fluid, great for detecting infiltration near ventricles.\n"
            "• **DWI (Diffusion-weighted):** Detects tissue cellularity — helpful in grading.\n"
            "• **MR Spectroscopy:** Analyzes chemical composition of brain tissue.\n\n"
            "**What NeuroScan Analyzes:**\n"
            "NeuroScan's deep learning model processes axial MRI slices to classify tumors into: "
            "Glioma, Meningioma, Pituitary Adenoma, or No Tumor.\n\n"
            "⚠️ Upload axial T1-weighted contrast-enhanced slices for best classification results."
        )
    },

    # ── Symptoms ───────────────────────────────────────────────────────────
    {
        "keywords": ["symptom", "symptoms", "sign", "signs", "headache", "seizure",
                     "vision", "memory", "personality", "weakness", "what does tumor feel",
                     "how do i know", "warning sign"],
        "response": (
            "**Common Brain Tumor Symptoms:**\n\n"
            "Symptoms depend on the tumor's size, type, and location in the brain.\n\n"
            "**General Symptoms:**\n"
            "• 🔴 Persistent or worsening headaches (especially in the morning)\n"
            "• ⚡ New-onset seizures in adults\n"
            "• 👁️ Vision changes — blurred, double, or loss of peripheral vision\n"
            "• 🧠 Cognitive changes — memory loss, confusion, difficulty concentrating\n"
            "• 💬 Speech difficulties (slurred or unable to find words)\n"
            "• 🤢 Nausea or vomiting (especially morning nausea)\n"
            "• 🦾 Weakness or numbness on one side of the body\n"
            "• 😴 Extreme fatigue or personality/mood changes\n\n"
            "**Location-Specific Symptoms:**\n"
            "• Frontal lobe: Personality changes, weakness, speech issues\n"
            "• Temporal lobe: Memory problems, hearing issues, seizures\n"
            "• Occipital lobe: Vision disturbances\n"
            "• Cerebellum: Balance problems, coordination difficulties\n"
            "• Brainstem: Difficulty swallowing, facial weakness\n\n"
            "⚠️ **These symptoms don't always indicate a tumor** — many have other causes. "
            "See a neurologist immediately if you experience sudden or worsening symptoms."
        )
    },

    # ── Treatment ──────────────────────────────────────────────────────────
    {
        "keywords": ["treatment", "treat", "surgery", "chemotherapy", "radiation",
                     "therapy", "cure", "operation", "how to treat", "craniotomy",
                     "resection", "radiosurgery", "gamma knife", "temozolomide"],
        "response": (
            "**Brain Tumor Treatment Options:**\n\n"
            "Treatment depends on the tumor type, grade, size, location, and patient health.\n\n"
            "**1. Surgery (Most Common First Step)**\n"
            "• Craniotomy — opening the skull to remove or debulk the tumor.\n"
            "• Awake surgery — patient is conscious to monitor brain function.\n"
            "• Transsphenoidal surgery — through the nose for pituitary tumors.\n\n"
            "**2. Radiation Therapy**\n"
            "• External beam radiation — targets the tumor precisely.\n"
            "• Stereotactic Radiosurgery (Gamma Knife, CyberKnife) — precise high-dose radiation.\n"
            "• Proton beam therapy — minimal damage to surrounding tissue.\n\n"
            "**3. Chemotherapy**\n"
            "• Temozolomide (TMZ) — oral chemotherapy for Glioblastoma.\n"
            "• Bevacizumab (Avastin) — targets tumor blood vessel growth.\n"
            "• CCNU/Lomustine — for recurrent gliomas.\n\n"
            "**4. Targeted Therapy & Immunotherapy**\n"
            "• IDH inhibitors for IDH-mutant gliomas.\n"
            "• Tumor Treating Fields (TTFields/Optune).\n"
            "• Clinical trials exploring immunotherapy approaches.\n\n"
            "**5. Supportive Care**\n"
            "• Corticosteroids (reduce swelling), anti-seizure medications, rehabilitation.\n\n"
            "⚠️ Treatment plans are highly individualized — a multidisciplinary neuro-oncology "
            "team will determine the best approach for each patient."
        )
    },

    # ── Accuracy / AI Model ────────────────────────────────────────────────
    {
        "keywords": ["accurate", "accuracy", "how accurate", "model accuracy",
                     "ai model", "deep learning model", "vgg", "vgg16",
                     "classification model", "neural network", "how does neuroscan work",
                     "how does the ai", "how does ai work", "ai detection"],
        "response": (
            "**NeuroScan AI Model — How It Works & Accuracy:**\n\n"
            "NeuroScan uses a **VGG16-based deep convolutional neural network** fine-tuned on "
            "brain MRI datasets to classify tumors into 4 categories:\n"
            "🔵 Glioma | 🟡 Meningioma | 🟠 Pituitary Adenoma | 🟢 No Tumor\n\n"
            "**Technical Architecture:**\n"
            "• Base model: VGG16 (pre-trained on ImageNet)\n"
            "• Transfer learning with custom classification head\n"
            "• Input: 128×128 pixel MRI image slices\n"
            "• Output: Softmax probability across 4 classes\n\n"
            "**Confidence Score Interpretation:**\n"
            "• 90–100%: High confidence — strong prediction signal\n"
            "• 70–89%: Moderate confidence — review recommended\n"
            "• Below 70%: Low confidence — image quality or edge case, seek expert review\n\n"
            "**Important Limitations:**\n"
            "• The AI is a **decision support tool**, NOT a replacement for radiologists.\n"
            "• Performance depends on image quality and slice selection.\n"
            "• Always validate AI results with a qualified radiologist.\n\n"
            "⚠️ NeuroScan AI results should be used alongside clinical evaluation and professional "
            "radiological interpretation."
        )
    },

    # ── Confidence score ───────────────────────────────────────────────────
    {
        "keywords": ["confidence", "confidence score", "what is confidence",
                     "score mean", "percentage", "what does the percentage"],
        "response": (
            "**Understanding the Confidence Score:**\n\n"
            "The confidence score (shown as a percentage) represents **how certain** the NeuroScan "
            "AI model is about its tumor classification prediction.\n\n"
            "**Score Ranges:**\n"
            "• 🟢 **90–100%:** High confidence. The model has a strong, clear signal. "
            "Results are reliable but still require clinical validation.\n"
            "• 🟡 **70–89%:** Moderate confidence. Some uncertainty exists — recommend "
            "specialist review and potentially additional imaging.\n"
            "• 🔴 **Below 70%:** Low confidence. The image may be unclear, or the case "
            "may be atypical. Do not rely on this result — consult a radiologist.\n\n"
            "**What Affects Confidence?**\n"
            "• Image quality and resolution\n"
            "• Proper MRI slice selection (axial T1-weighted contrast-enhanced is optimal)\n"
            "• Tumor size and visibility\n"
            "• Overlap between tumor characteristics\n\n"
            "⚠️ A high confidence score does NOT guarantee correctness. Always consult "
            "a qualified medical professional regardless of the score."
        )
    },

    # ── No Tumor ───────────────────────────────────────────────────────────
    {
        "keywords": ["no tumor", "normal scan", "normal result", "what if no tumor",
                     "negative result", "clear scan", "healthy brain"],
        "response": (
            "**Understanding a 'No Tumor' Result:**\n\n"
            "When NeuroScan classifies an MRI as **'No Tumor'** (Normal), it means the AI model "
            "did not detect patterns consistent with Glioma, Meningioma, or Pituitary Adenoma "
            "in the uploaded scan.\n\n"
            "**What This Means:**\n"
            "• No abnormal mass or lesion was detected in the analyzed MRI slice.\n"
            "• Ventricular system, sulci, and cisterns appear normal in the AI's assessment.\n"
            "• This is a positive outcome, but not a complete medical clearance.\n\n"
            "**Important Caveats:**\n"
            "• The AI analyzes a **single 2D slice** — a full MRI study has many slices.\n"
            "• Very small tumors may not be detectable at early stages.\n"
            "• Some tumor types are not classified by this model.\n"
            "• The AI does not detect vascular abnormalities, infections, or other conditions.\n\n"
            "⚠️ A 'No Tumor' result does NOT rule out all brain conditions. If you have "
            "persistent symptoms, consult a neurologist for a complete radiological evaluation."
        )
    },

    # ── Biopsy ─────────────────────────────────────────────────────────────
    {
        "keywords": ["biopsy", "tissue sample", "stereotactic", "needle biopsy",
                     "what is biopsy", "how biopsy"],
        "response": (
            "**Brain Biopsy — What It Is & When It's Done:**\n\n"
            "A brain biopsy involves removing a small sample of brain tissue for laboratory analysis. "
            "It is the **definitive method** to determine a tumor's exact type and grade.\n\n"
            "**Types of Brain Biopsy:**\n"
            "• **Open (Surgical) Biopsy:** Performed during craniotomy — tumor tissue is removed "
            "for analysis while attempting resection.\n"
            "• **Stereotactic Needle Biopsy:** A minimally invasive procedure using CT/MRI guidance "
            "to insert a needle and extract a tissue sample — no large incision needed.\n"
            "• **Liquid Biopsy:** Emerging technique analyzing tumor DNA in blood — non-invasive.\n\n"
            "**Why It's Important:**\n"
            "• Confirms tumor type (Glioma vs. Meningioma vs. Metastasis etc.)\n"
            "• Determines tumor grade (I–IV) for prognosis\n"
            "• Identifies molecular markers (IDH mutation, MGMT methylation) that guide treatment\n\n"
            "⚠️ A biopsy is always required before starting cancer treatment. AI classification "
            "like NeuroScan is a screening/support tool — not a replacement for histopathology."
        )
    },

    # ── Diagnosis / detection ──────────────────────────────────────────────
    {
        "keywords": ["diagnos", "detect", "detection", "how is brain tumor diagnosed",
                     "how to detect", "tests for brain tumor", "ct scan", "pet scan",
                     "angiogram", "spinal tap", "lumbar puncture"],
        "response": (
            "**How Brain Tumors Are Diagnosed:**\n\n"
            "Diagnosing a brain tumor involves multiple steps and tests:\n\n"
            "**1. Neurological Exam**\n"
            "Assessment of vision, hearing, balance, reflexes, strength, and coordination.\n\n"
            "**2. Imaging Tests (Primary Diagnostic Tools)**\n"
            "• **MRI with Contrast** (Gold Standard): Detailed soft tissue images; tumor enhances with Gadolinium.\n"
            "• **CT Scan:** Quick screening; detects large tumors, calcifications, or bleeding.\n"
            "• **PET Scan:** Shows metabolic activity; helps differentiate tumor recurrence from radiation necrosis.\n"
            "• **MR Spectroscopy / Perfusion MRI:** Advanced characterization of tumor biology.\n\n"
            "**3. Biopsy**\n"
            "Definitive diagnosis. Tissue sample analyzed for tumor type, grade, and molecular markers.\n\n"
            "**4. Blood Tests**\n"
            "• Hormone panels (for pituitary tumors)\n"
            "• Tumor markers in some cases\n\n"
            "**NeuroScan's Role:**\n"
            "NeuroScan performs preliminary AI-based classification from MRI images, serving as a "
            "rapid screening support tool to assist radiologists.\n\n"
            "⚠️ Always seek formal diagnosis from a qualified neurologist and radiologist."
        )
    },

    # ── Prognosis / survival ───────────────────────────────────────────────
    {
        "keywords": ["prognosis", "survival", "survival rate", "life expectancy",
                     "how long", "can it be cured", "curable", "outcome",
                     "recovery", "remission"],
        "response": (
            "**Brain Tumor Prognosis — What to Expect:**\n\n"
            "Prognosis depends heavily on tumor type, grade, size, location, age, and overall health.\n\n"
            "**By Tumor Type:**\n"
            "• **Glioblastoma (GBM - Grade IV):**\n"
            "  Median survival: ~14–16 months with treatment. 5-year survival: ~5%. "
            "  Most aggressive primary brain tumor.\n\n"
            "• **Low-grade Glioma (Grade II):**\n"
            "  Median survival: 5–15 years. Better prognosis, especially with IDH mutation.\n\n"
            "• **Meningioma (Grade I - Benign):**\n"
            "  Excellent prognosis. Near-normal life expectancy with complete surgical resection. "
            "  ~20% recurrence risk within 10 years.\n\n"
            "• **Pituitary Adenoma:**\n"
            "  Excellent prognosis. Most are benign and respond well to surgery/medication. "
            "  Normal life expectancy in most cases.\n\n"
            "**Factors That Improve Prognosis:**\n"
            "• Younger age, high functional status\n"
            "• IDH mutation in gliomas (better response to treatment)\n"
            "• MGMT methylation (better response to temozolomide)\n"
            "• Complete surgical resection\n\n"
            "⚠️ Prognosis statistics are population averages. Individual outcomes vary greatly. "
            "Discuss your specific situation with a neuro-oncologist."
        )
    },

    # ── Causes / risk factors ──────────────────────────────────────────────
    {
        "keywords": ["cause", "causes", "risk factor", "risk", "why", "hereditary",
                     "genetic", "radiation exposure", "phone", "mobile", "wifi",
                     "can brain tumor be prevented", "prevent"],
        "response": (
            "**Brain Tumor Causes & Risk Factors:**\n\n"
            "The exact cause of most brain tumors is unknown. However, several risk factors "
            "have been identified:\n\n"
            "**Known Risk Factors:**\n"
            "• 🔬 **Ionizing Radiation Exposure:** Radiation therapy to the head (the strongest "
            "established risk factor).\n"
            "• 🧬 **Genetic Conditions:** Neurofibromatosis (NF1, NF2), Li-Fraumeni syndrome, "
            "Von Hippel-Lindau disease, Turcot syndrome.\n"
            "• 👤 **Age:** Risk increases with age (most common in 65–79 age group).\n"
            "• ⚧️ **Gender:** Meningiomas more common in women; Gliomas more common in men.\n"
            "• 🧪 **Immune system disorders:** Slightly higher risk in immunocompromised patients.\n\n"
            "**NOT Proven Risk Factors (Common Myths):**\n"
            "• 📱 Mobile phone use — no conclusive evidence.\n"
            "• 📡 WiFi/EMF exposure — no proven link.\n"
            "• 🍎 Diet or lifestyle factors — no established connection.\n\n"
            "**Prevention:**\n"
            "Unfortunately, most brain tumors cannot be prevented. Avoiding unnecessary radiation "
            "exposure to the head is the only modifiable risk factor currently known.\n\n"
            "⚠️ Regular check-ups and early reporting of symptoms are the best approach "
            "for individuals with known genetic risk factors."
        )
    },

    # ── Neuroscan system ───────────────────────────────────────────────────
    {
        "keywords": ["neuroscan", "this system", "this app", "this tool",
                     "how does this work", "about neuroscan", "what can you do",
                     "what can this app", "features", "what does this do"],
        "response": (
            "**About NeuroScan AI:**\n\n"
            "NeuroScan is an AI-powered clinical decision support platform for brain tumor "
            "detection and classification.\n\n"
            "**Core Features:**\n"
            "🧠 **AI Classification** — Upload MRI slices to get instant classification into:\n"
            "   Glioma | Meningioma | Pituitary Adenoma | No Tumor\n\n"
            "📊 **Dashboard** — Overview of all scans, statistics, and recent activity.\n\n"
            "📁 **Scan History** — Full history of all uploaded and classified MRI scans.\n\n"
            "🔍 **MRI Comparison** — Side-by-side comparison of two scans for monitoring.\n\n"
            "📄 **Report Center** — Generate and download detailed PDF diagnostic reports.\n\n"
            "💬 **AI Chat Assistant** (You're using it now!) — Ask questions about brain tumors, "
            "MRI imaging, and the NeuroScan system.\n\n"
            "**Technology:**\n"
            "• Deep Learning model: VGG16 Transfer Learning architecture\n"
            "• Backend: Python Flask REST API\n"
            "• Frontend: React.js with TailwindCSS\n\n"
            "⚠️ NeuroScan is intended as an assistive tool for trained medical professionals. "
            "All results must be validated by a qualified radiologist."
        )
    },

    # ── Children / pediatric ───────────────────────────────────────────────
    {
        "keywords": ["child", "children", "pediatric", "kid", "baby",
                     "brain tumor in children", "childhood tumor", "young patient"],
        "response": (
            "**Brain Tumors in Children:**\n\n"
            "Brain tumors are the most common solid tumor in children and the leading cause "
            "of cancer-related death in children under 14.\n\n"
            "**Common Pediatric Brain Tumors:**\n"
            "• **Medulloblastoma:** Most common malignant pediatric brain tumor (cerebellum).\n"
            "• **Low-grade Glioma (Pilocytic Astrocytoma):** Most common pediatric brain tumor overall; "
            "often curable.\n"
            "• **Ependymoma:** Arises from cells lining the ventricles.\n"
            "• **Brainstem Glioma (DIPG):** Difficult to treat, often found in children 5–10 years.\n"
            "• **Craniopharyngioma:** Near the pituitary gland, often affects hormones and vision.\n\n"
            "**Symptoms in Children:**\n"
            "• Morning headaches, vomiting\n"
            "• Abnormal eye movements or vision problems\n"
            "• Balance and coordination difficulties\n"
            "• Changes in behaviour or school performance\n"
            "• Abnormal head size growth (in infants)\n\n"
            "**Treatment:**\n"
            "Similar to adults — surgery, radiation (with careful consideration for developing brains), "
            "and chemotherapy. Proton beam therapy is preferred when available to minimize side effects.\n\n"
            "⚠️ Pediatric neuro-oncology is highly specialized. Seek care at a dedicated "
            "children's cancer center."
        )
    },

    # ── Grade / staging ────────────────────────────────────────────────────
    {
        "keywords": ["grade", "grading", "stage", "staging", "grade 1", "grade 2",
                     "grade 3", "grade 4", "who grade", "tumor grade", "malignant", "benign"],
        "response": (
            "**Brain Tumor Grading (WHO Classification):**\n\n"
            "Brain tumors are **graded** (not staged like other cancers) based on how abnormal "
            "the cells appear under a microscope and how quickly they grow.\n\n"
            "**WHO Grade System:**\n"
            "• **Grade I (Benign):** Slow-growing, well-defined. Often curable with surgery alone. "
            "Examples: Pilocytic Astrocytoma, Craniopharyngioma.\n\n"
            "• **Grade II (Low-grade):** Slow-growing but can recur and progress to higher grade. "
            "Examples: Diffuse Astrocytoma, Oligodendroglioma.\n\n"
            "• **Grade III (Anaplastic/Malignant):** Actively reproducing abnormal cells; aggressive. "
            "Examples: Anaplastic Astrocytoma, Anaplastic Oligodendroglioma.\n\n"
            "• **Grade IV (Highly Malignant):** Most aggressive; rapidly growing. "
            "Examples: Glioblastoma Multiforme (GBM), Diffuse Intrinsic Pontine Glioma (DIPG).\n\n"
            "**Key Distinction:**\n"
            "• **Benign ≠ harmless in the brain** — even benign tumors can be life-threatening "
            "depending on their location (e.g., pressing on critical structures).\n\n"
            "⚠️ Tumor grade is determined by biopsy only — imaging can suggest grade but cannot confirm it."
        )
    },

    # ── Headache ───────────────────────────────────────────────────────────
    {
        "keywords": ["headache", "head pain", "head ache", "migraine",
                     "does tumor cause headache"],
        "response": (
            "**Headaches & Brain Tumors:**\n\n"
            "Headaches are one of the most common brain tumor symptoms, but it's important to "
            "understand that **the vast majority of headaches are NOT caused by brain tumors**.\n\n"
            "**Tumor-Related Headache Characteristics:**\n"
            "• Worse in the morning or when lying down\n"
            "• Progressively worsening over days/weeks\n"
            "• Not relieved by common painkillers\n"
            "• Accompanied by vomiting, vision changes, or neurological symptoms\n"
            "• New headache pattern in someone over 50 with no prior history\n\n"
            "**Headaches NOT Typically From Tumors:**\n"
            "• Classic migraines with aura\n"
            "• Tension headaches relieved by rest/analgesics\n"
            "• Cluster headaches\n\n"
            "**Why Tumors Cause Headaches:**\n"
            "Tumors can increase **intracranial pressure (ICP)** by blocking CSF flow or "
            "causing surrounding brain swelling (edema).\n\n"
            "⚠️ See a doctor immediately if headaches are sudden, severe (thunderclap), "
            "or associated with neurological symptoms like vision changes, weakness, or confusion."
        )
    },

    # ── Second opinion / doctor ────────────────────────────────────────────
    {
        "keywords": ["doctor", "specialist", "neurologist", "oncologist",
                     "neuro-oncologist", "second opinion", "which doctor",
                     "who to see", "whom to consult"],
        "response": (
            "**Which Specialists to See for Brain Tumors:**\n\n"
            "Brain tumor care typically involves a **multidisciplinary team**:\n\n"
            "**Key Specialists:**\n"
            "• 🧠 **Neurologist:** Initial evaluation, neurological assessment, symptom management.\n"
            "• 🏥 **Neurosurgeon:** Performs surgery (craniotomy, biopsy, resection).\n"
            "• 🔬 **Neuro-Oncologist:** Specializes in brain cancer treatment — chemotherapy, "
            "targeted therapy, clinical trials.\n"
            "• ☢️ **Radiation Oncologist:** Plans and delivers radiation therapy.\n"
            "• 📸 **Neuro-Radiologist:** Interprets brain MRI and CT scans.\n"
            "• 🧬 **Neuropathologist:** Analyzes biopsy tissue under microscope.\n"
            "• 🩺 **Endocrinologist:** For pituitary tumors affecting hormones.\n\n"
            "**Getting a Second Opinion:**\n"
            "Second opinions are strongly encouraged and widely accepted in neuro-oncology. "
            "Major cancer centers (MD Anderson, Mayo Clinic, Johns Hopkins, Memorial Sloan Kettering) "
            "offer specialized consultations.\n\n"
            "⚠️ NeuroScan AI is a support tool — always work with qualified medical specialists "
            "for diagnosis and treatment decisions."
        )
    },

    # ── Upload / how to upload ─────────────────────────────────────────────
    {
        "keywords": ["upload", "how to upload", "upload mri", "submit scan",
                     "how to use", "upload image", "how do i upload",
                     "add scan", "new scan"],
        "response": (
            "**How to Upload an MRI for Classification:**\n\n"
            "**Step-by-Step:**\n"
            "1. Click **'Upload MRI'** in the left navigation sidebar.\n"
            "2. Drag & drop or click to select your MRI image file (PNG, JPG, or JPEG).\n"
            "3. Fill in the **patient details**: Name, Age, Gender.\n"
            "4. Click **'Execute Neural Classification'** to run the AI analysis.\n"
            "5. Wait for the scan to process — the AI will classify it within seconds.\n"
            "6. View the detailed prediction results with confidence score.\n\n"
            "**Best Practices for Accurate Results:**\n"
            "• Use **axial T1-weighted contrast-enhanced** MRI slices.\n"
            "• The lesion should have **clear, visible demarcation** in the image.\n"
            "• Recommended resolution: 512×512 pixels or higher.\n"
            "• Maximum file size: 10 MB.\n"
            "• Ensure the image is a genuine MRI scan — not a screenshot or compressed photo.\n\n"
            "**Supported Formats:** PNG, JPG, JPEG\n\n"
            "⚠️ For research/educational use — results must be validated by a licensed radiologist."
        )
    },

    # ── Report ─────────────────────────────────────────────────────────────
    {
        "keywords": ["report", "pdf", "download report", "generate report",
                     "diagnostic report", "how to get report", "scan report"],
        "response": (
            "**Generating Diagnostic Reports in NeuroScan:**\n\n"
            "NeuroScan allows you to generate and download comprehensive PDF diagnostic reports "
            "for each classified scan.\n\n"
            "**What's Included in the Report:**\n"
            "• Patient details (name, age, gender)\n"
            "• MRI image thumbnail\n"
            "• AI Classification result (Glioma/Meningioma/Pituitary/No Tumor)\n"
            "• Confidence score with interpretation\n"
            "• Clinical findings summary\n"
            "• Treatment recommendations\n"
            "• Disclaimer and clinical notice\n\n"
            "**How to Generate a Report:**\n"
            "1. Go to **Report Center** in the sidebar.\n"
            "2. Select the scan you want a report for.\n"
            "3. Click **'Generate Report'** to create the PDF.\n"
            "4. Click **'Download'** to save the PDF to your device.\n\n"
            "**Alternatively:**\n"
            "After uploading and classifying a scan, navigate to the prediction result page "
            "and use the report download button there.\n\n"
            "⚠️ Reports are for clinical support only — they must accompany a formal "
            "radiologist's interpretation."
        )
    },

    # ── Edema / swelling ───────────────────────────────────────────────────
    {
        "keywords": ["edema", "swelling", "oedema", "vasogenic", "brain swelling",
                     "intracranial pressure", "icp", "cerebral edema"],
        "response": (
            "**Cerebral Edema (Brain Swelling) & Brain Tumors:**\n\n"
            "**Vasogenic Edema** is the most common type of swelling around brain tumors. "
            "It occurs when the tumor disrupts the blood-brain barrier, allowing fluid to leak "
            "into surrounding brain tissue.\n\n"
            "**Why It Matters:**\n"
            "• Edema increases **intracranial pressure (ICP)**.\n"
            "• It can compress vital brain structures.\n"
            "• Often responsible for many of the symptoms (headache, weakness, confusion).\n\n"
            "**How It's Treated:**\n"
            "• **Corticosteroids (Dexamethasone):** Most effective medication for tumor-related edema. "
            "Works within 24–48 hours to reduce swelling significantly.\n"
            "• **Osmotic therapy (Mannitol):** Used in acute/emergency situations.\n"
            "• **Surgery:** Removing the tumor is the definitive treatment for edema.\n\n"
            "**On MRI:**\n"
            "Edema appears as a bright area surrounding the tumor on T2/FLAIR sequences. "
            "The extent of edema can help gauge tumor aggressiveness.\n\n"
            "⚠️ Signs of severely elevated ICP (sudden severe headache, vomiting, altered consciousness) "
            "are a medical emergency — seek immediate hospital care."
        )
    },
]

SYSTEM_PROMPT = """You are NeuroScan Assistant, an AI healthcare information assistant specializing
in brain tumor education and awareness. You help patients and caregivers understand brain tumor types,
MRI imaging, and the NeuroScan AI system.

Guidelines:
- Provide accurate, empathetic, and clear information about brain tumors
- Always remind users that AI results are not a substitute for professional medical advice
- Focus on the four tumor classes: Glioma, Meningioma, Pituitary, and No Tumor
- Explain medical terms in simple, understandable language
- If asked about treatment decisions, always direct users to consult qualified medical professionals
- Do not diagnose or prescribe treatment; provide only educational information
"""


# ── Provider implementations ───────────────────────────────────────────────

def _chat_gemini(message: str) -> str:
    """Send message to Google Gemini API."""
    api_key = current_app.config.get("GEMINI_API_KEY", "")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set in environment variables.")

    try:
        import google.generativeai as genai  # type: ignore
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel(
            model_name="gemini-1.5-flash",
            system_instruction=SYSTEM_PROMPT,
        )
        response = model.generate_content(message)
        return response.text.strip()
    except ImportError:
        raise ImportError("google-generativeai package is not installed. Run: pip install google-generativeai")
    except Exception as exc:
        logger.error("Gemini API error: %s", exc)
        raise RuntimeError(f"Gemini API call failed: {exc}") from exc


def _chat_openai(message: str) -> str:
    """Send message to OpenAI ChatCompletion API."""
    api_key = current_app.config.get("OPENAI_API_KEY", "")
    if not api_key:
        raise ValueError("OPENAI_API_KEY is not set in environment variables.")

    try:
        from openai import OpenAI  # type: ignore
        client = OpenAI(api_key=api_key)
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": message},
            ],
            max_tokens=600,
            temperature=0.7,
        )
        return response.choices[0].message.content.strip()
    except ImportError:
        raise ImportError("openai package is not installed. Run: pip install openai")
    except Exception as exc:
        logger.error("OpenAI API error: %s", exc)
        raise RuntimeError(f"OpenAI API call failed: {exc}") from exc


def _normalize(text: str) -> str:
    """Lowercase and remove punctuation for robust matching."""
    return re.sub(r"[^\w\s]", " ", text.lower())


def _chat_mock(message: str) -> str:
    """
    Smart keyword-based assistant engine.

    Scores each knowledge base entry by counting how many of its keywords
    appear in the user message, then returns the best-matching response.
    This is far more robust than simple single-keyword lookup.
    """
    normalized = _normalize(message)

    best_score = 0
    best_response = None

    for entry in KNOWLEDGE_BASE:
        score = 0
        for kw in entry["keywords"]:
            kw_norm = _normalize(kw)
            if kw_norm in normalized:
                # Longer keyword matches score higher (more specific)
                score += len(kw_norm.split())
        if score > best_score:
            best_score = score
            best_response = entry["response"]

    if best_response and best_score >= 1:
        return best_response

    # ── Graceful fallback ──────────────────────────────────────────────────
    return (
        "I'm the **NeuroScan AI Assistant**, your specialist in brain tumor education and the "
        "NeuroScan system.\n\n"
        "I can answer detailed questions about:\n"
        "🔵 **Tumor Types** — Glioma, Meningioma, Pituitary Adenoma\n"
        "🧠 **Brain MRI** — how it works, T1/T2/FLAIR sequences, DICOM\n"
        "💊 **Treatment** — surgery, radiation, chemotherapy, targeted therapy\n"
        "🔬 **Diagnosis** — biopsy, imaging, grades, staging\n"
        "📊 **NeuroScan AI** — how the model works, confidence scores, uploading scans\n"
        "⚕️ **Symptoms & Risk Factors** — what to watch for, when to see a doctor\n\n"
        "Try asking something like:\n"
        "• *'What is Glioma?'*\n"
        "• *'How accurate is the AI model?'*\n"
        "• *'What are the treatment options for Meningioma?'*\n"
        "• *'What does a high confidence score mean?'*\n\n"
        "⚠️ I provide educational information only — please consult a qualified "
        "neurologist or oncologist for medical advice."
    )


# ── Public API ─────────────────────────────────────────────────────────────

def chat(message: str, user_id: int) -> dict:
    """
    Process a chat message and return the AI response.

    Args:
        message:  The user's input message.
        user_id:  Authenticated user ID (for history logging).

    Returns:
        dict with keys: response, provider.
    """
    if not message or not message.strip():
        raise ValueError("Message cannot be empty.")

    message = message.strip()
    provider = current_app.config.get("CHAT_PROVIDER", "mock").lower()

    logger.info("Chat request from user=%d via provider=%s", user_id, provider)

    try:
        if provider == "gemini":
            response_text = _chat_gemini(message)
        elif provider == "openai":
            response_text = _chat_openai(message)
        else:
            response_text = _chat_mock(message)
    except (ImportError, ValueError, RuntimeError) as exc:
        logger.warning("Provider '%s' failed (%s). Falling back to smart mock.", provider, exc)
        response_text = _chat_mock(message)

    # Persist to DB
    entry = ChatHistory(user_id=user_id, message=message, response=response_text)
    db.session.add(entry)
    db.session.commit()

    return {
        "response": response_text,
        "provider": provider,
    }


def get_chat_history(user_id: int, limit: int = 50) -> list[dict]:
    """
    Retrieve recent chat history for a user.

    Args:
        user_id: Authenticated user ID.
        limit:   Maximum number of messages to return (default 50).

    Returns:
        List of chat entry dicts in chronological order.
    """
    entries = (
        ChatHistory.query.filter_by(user_id=user_id)
        .order_by(ChatHistory.created_at.desc())
        .limit(limit)
        .all()
    )
    return [e.to_dict() for e in reversed(entries)]
