// 부록 A · 신기능 저하 시 용량 조절 (근거: 원내 신기능/HD 항균제 Guideline 2026.6)
// + 본문 31개 질환 수록 경구/항바이러스제 통합 데이터
window.EUMC_ASP = window.EUMC_ASP || {};

const RENAL_META = {
  source: '원내 신기능/HD 항균제 Guideline 2026.6',
  subtitle: '성인 · CrCl(mL/min) 기준 · 통상 용량 기준으로 단순화',
  legend: [
    { symbol: '( )', text: '괄호 안은 원 지침의 실제 CrCl(mL/min) 구간' },
    { symbol: '★', text: '농도감시(TDM) 필요' },
    { symbol: '⊕', text: '투석날은 투석 후 투여' }
  ],
  crrtNotice: '괄호 안 숫자는 원 지침의 실제 CrCl(mL/min) 구간입니다. CRRT는 이 표의 대상이 아니며 타지침을 참조합니다.',
  vancoNotice: 'Vancomycin은 원 지침에 없어 약제부 TDM(AUC) 의뢰로 용량·간격을 정합니다.'
};

const NO_ADJUST_DRUGS = [
  { name: 'Ceftriaxone', note: '2 g qd (신기능 저하 조절 불필요)', core: true },
  { name: 'Nafcillin', note: '정상 용량 그대로', core: true },
  { name: 'Azithromycin', note: '250–500 mg qd', core: true },
  { name: 'Clindamycin', note: '정상 용량 그대로', core: true },
  { name: 'Moxifloxacin', note: '정상 용량 그대로', core: true },
  { name: 'Linezolid', note: '600 mg q12h', core: true },
  { name: 'Tigecycline', note: '정상 용량 그대로', core: true },
  { name: 'Micafungin', note: '100 mg IV q24h', core: true },
  { name: 'Amphotericin B', note: '정상 용량 그대로', core: true },
  { name: 'Caspofungin', note: '70→50 mg qd (본문 p.22)', core: false },
  { name: 'Metronidazole', note: '500 mg q8h (본문 p.11)', core: false },
  { name: 'Rifampin', note: '정상 용량 그대로 (본문 p.18)', core: false },
  { name: 'Baloxavir', note: '40/80 mg 단회 (본문 p.29)', core: false },
  { name: 'Chloroquine / Primaquine', note: '신기능·HD 조절 불필요 (본문 p.30)', core: false },
  { name: 'Artesunate / Pyramax', note: '신기능·HD 조절 불필요 (본문 p.31)', core: false }
];

const RENAL_GROUPS = [
  {
    id: 'beta-lactam',
    title: '주사 항균제 ① — β-lactam',
    badge: '부록 A-1',
    colHeaders: ['약제', '정상 (CrCl >30–50)', '신기능 감소 (CrCl 10–50)', 'CrCl <10–15', '혈액투석 (HD)'],
    rows: [
      {
        drug: 'Ampicillin',
        aliases: ['암피실린'],
        normal: '1–2 g q6h',
        mid: '(30–50) 1–2 g q8h\n(15–30) 1–2 g q12h',
        low: '(<15) 1–2 g q24h',
        hd: '1–2 g q24h ⊕',
        note: '수막염/심내막염 고용량(2 g q4h)은 각 질환 페이지 참조'
      },
      {
        drug: 'Amp/sulbactam',
        aliases: ['유나신', 'unasyn', 'ampicillin/sulbactam'],
        normal: '(>30) 1.5–3 g q6h',
        mid: '(15–30) 1.5–3 g q12h',
        low: '(<15) 1.5–3 g q24h',
        hd: '1.5–3 g q12–24h ⊕'
      },
      {
        drug: 'Amox/clav (IV)',
        aliases: ['오구멘틴 주사', 'augmentin iv', 'amoxicillin/clavulanate'],
        normal: '(>30) 1.2 g q8h',
        mid: '(10–30) (1.2g loading 후)\n0.6 g q12h',
        low: '(1.2g loading 후)\n0.6 g q12–24h',
        hd: '0.6 g q24h ⊕'
      },
      {
        drug: 'Cefazolin',
        aliases: ['세파졸린'],
        normal: '1–2 g q8h',
        mid: '(30–50) 1–2 g q8–12h\n(10–30) 0.5–2 g q12h',
        low: '0.5–1 g q24h',
        hd: '0.5–1 g q24h ⊕'
      },
      {
        drug: 'Cefotaxime',
        aliases: ['세포탁심'],
        normal: '1–2 g q8h',
        mid: '1–2 g q12h',
        low: '1–2 g q24h',
        hd: '1–2 g q24h ⊕'
      },
      {
        drug: 'Cefotetan',
        aliases: ['세포테탄'],
        normal: '(>30) 1–2 g q12h',
        mid: '(10–30) 1–2 g q24h',
        low: '1–2 g q48h',
        hd: '0.25–0.5 g q24h\n(투석일에는 0.5–1 g)'
      },
      {
        drug: 'Cefoxitin',
        aliases: ['세폭시틴'],
        normal: '1–2 g q6h',
        mid: '(30–50) 1–2 g q8h\n(10–30) 1–2 g q12h',
        low: '1 g q24h',
        hd: '1 g q24h ⊕'
      },
      {
        drug: 'Cefepime',
        variant: '고용량 (q8h · 중증/녹농균/FN)',
        aliases: ['세페핌', '맥스핌'],
        normal: '(>60) 2 g q8h',
        mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h',
        low: '(<11) 1 g q24h',
        hd: '1 g q24h ⊕'
      },
      {
        drug: 'Cefepime',
        variant: '통상 (q12h)',
        aliases: ['세페핌'],
        normal: '(>60) 2 g q12h',
        mid: '(30–60) 1 g q12h\n(11–29) 1 g q24h',
        low: '(<11) 0.5 g q24h',
        hd: '1 g 투여 후 0.5 g q24h'
      },
      {
        drug: 'Ceftazidime',
        aliases: ['세프타지딤'],
        normal: '2 g q8h',
        mid: '(31–50) 2 g q12h\n(16–30) 2 g q24h',
        low: '(≤15) 1 g q24h',
        hd: '0.5–1 g q24h ⊕'
      },
      {
        drug: 'Ertapenem',
        aliases: ['어타페넴', '인반즈', 'invanz'],
        normal: '(>30) 1 g q24h',
        mid: '(10–30) 500 mg q24h',
        low: '500 mg q24h',
        hd: '500 mg q24h ⊕'
      },
      {
        drug: 'Imipenem',
        aliases: ['이미페넴', '티에남'],
        normal: '(>60) 0.5 g q6h',
        mid: '(30–60) 0.5 g q8h\n(15–30) 0.25 g q8h',
        low: '(<15) 권고 안 함',
        hd: '0.25–0.5 g q12h ⊕'
      },
      {
        drug: 'Meropenem',
        aliases: ['메로페넴', '메로펜'],
        normal: '1 g q8h',
        mid: '(25–50) 1 g q12h\n(10–25) 500 mg q12h',
        low: '500 mg q24h',
        hd: '500 mg q24h ⊕',
        note: 'CNS(수막염·뇌농양): 정상 2 g q8h / (25–50) 2 g q12h / (10–25) 1 g q12h / <10: 1 g q24h'
      },
      {
        drug: 'Pip/tazobactam',
        variant: '4.5 g q6h (녹농균/폐렴/중증)',
        aliases: ['타조신', '피페라실린', '타조페란', 'pip/tazo', 'tazocin'],
        normal: '(>40) 4.5 g q6h',
        mid: '(20–40) 4.5 g q8h',
        low: '(<20) 4.5 g q12h',
        hd: '2.25 g q8h\n(투석 후 0.75 g 추가투여)'
      },
      {
        drug: 'Pip/tazobactam',
        variant: '3.375 g q6h (복강내/통상)',
        aliases: ['타조신', 'pip/tazo'],
        normal: '(>40) 3.375 g q6h',
        mid: '(20–40) 2.25 g q6h',
        low: '(<20) 2.25 g q8h',
        hd: '2.25 g q12h\n(투석 후 0.75 g 추가투여)'
      },
      {
        drug: 'Pip/sulbactam',
        aliases: ['피페라실린/설박탐'],
        normal: '(>90) 9 g q8h\n(60–90) 6 g q8h',
        mid: '(30–60) 3 g q6h\n(15–30) 3 g q8h',
        low: '(<15) 3 g q12h',
        hd: '3 g q12h ⊕'
      },
      {
        drug: 'Ceftazidime/Avibactam (Zavicefta)',
        aliases: ['자비세프타', 'zavicefta', '세프타지딤 아비박탐'],
        normal: '2.5 g q8h',
        mid: '(31–50) 1.25 g q8h\n(16–30) 0.94 g q12h',
        low: '(6–15) 0.94 g q24h\n(≤5) 0.94 g q48h',
        hd: '(6–15) 0.94 g q24h ⊕\n(≤5) 0.94 g q48h ⊕'
      },
      {
        drug: 'Ceftolozane/Tazobactam (Zerbaxa)',
        variant: '1.5 g 기준 (cUTI/cIAI)',
        aliases: ['저박사', 'zerbaxa', 'ceftozane'],
        normal: '(>50) 1.5 g q8h',
        mid: '(30–50) 750 mg q8h\n(15–29) 375 mg q8h',
        low: '(<15) No data',
        hd: '750 mg Loading 후\n150 mg q8h',
        note: 'CrCl 30–50 구간 효능 저하 주의 — 매일 CrCl 추적 권고'
      },
      {
        drug: 'Ceftolozane/Tazobactam (Zerbaxa)',
        variant: '3 g 기준 (HAP/VAP)',
        aliases: ['저박사', 'zerbaxa', 'ceftozane'],
        normal: '(>50) 3 g q8h',
        mid: '(30–50) 1.5 g q8h\n(15–29) 750 mg q8h',
        low: '(<15) No data',
        hd: '2.25 g Loading 후\n450 mg q8h'
      }
    ]
  },
  {
    id: 'other-iv',
    title: '주사 항균제 ② — 기타 · 신약',
    badge: '부록 A-2',
    colHeaders: ['약제', 'CrCl >50', 'CrCl 10–50', 'CrCl <10', '혈액투석 (HD)'],
    rows: [
      {
        drug: 'Amikacin',
        tdm: true,
        aliases: ['아미카신'],
        normal: '(>60) 15–20 mg/kg q24h',
        mid: '(40–60) 15–20 mg/kg q36h\n(20–40) 15–20 mg/kg q48h',
        low: '(<20) 15–20 mg/kg loading.\n이후 농도 기반 조절',
        hd: '3 mg/kg q72h ⊕'
      },
      {
        drug: 'Gentamicin',
        variant: '1일 1회 요법',
        tdm: true,
        aliases: ['겐타마이신'],
        normal: '(>60) 5–7 mg/kg q24h',
        mid: '(40–60) 5–7 mg/kg q36h\n(20–40) 5–7 mg/kg q48h',
        low: '(<20) 5–7 mg/kg loading.\n이후 농도 기반 조절',
        hd: '2 mg/kg q72h ⊕'
      },
      {
        drug: 'Gentamicin',
        variant: '분할 요법 (1회 용량)',
        tdm: true,
        aliases: ['겐타마이신'],
        normal: '(>60) 1–1.7 mg/kg q8h\n(총 3–5 mg/kg/일 분할)',
        mid: '(40–60) 1–1.7 mg/kg q12h\n(20–40) 1–1.7 mg/kg q24h',
        low: '(<20) 1–1.7 mg/kg q36–48h',
        hd: '1.7–2.0 mg/kg q48h ⊕\n(투석 후 0.85–1 mg/kg 추가투여)',
        note: '1일 총량 3–5 mg/kg 기준 1회 분할 용량 · 반드시 TDM 추적'
      },
      {
        drug: 'Teicoplanin',
        aliases: ['테이코플라닌', '타고시드'],
        normal: '(>80) 6–12 mg/kg q12h로 3회 부하투여.\n이후 6–12 mg/kg q24h',
        mid: '(30–80) 6–12 mg/kg q12h로 3회 부하투여.\n이후 6–12 mg/kg q48h',
        low: '(<30) 6–12 mg/kg q12h로 3회 부하투여.\n이후 6–12 mg/kg q72h',
        hd: '6–12 mg/kg q12h로 3회 부하투여.\n이후 6–12 mg/kg q72h\n(투석 제거 X)'
      },
      {
        drug: 'Ciprofloxacin (IV)',
        aliases: ['시프로플록사신 주사', 'cipro'],
        normal: '(>30) 400 mg q8–12h',
        mid: '(10–30) 200–400 mg q12–24h',
        low: '200–400 mg q12–24h',
        hd: '200–400 mg q24h ⊕'
      },
      {
        drug: 'Ciprofloxacin (PO)',
        aliases: ['시프로플록사신 경구', 'cipro'],
        normal: '500–750 mg q12h',
        mid: '(30–50) 250–750 mg q12h\n(10–30) 500–750 mg q24h',
        low: '500–750 mg q24h',
        hd: '500–750 mg q24h ⊕'
      },
      {
        drug: 'Levofloxacin (주사/경구)',
        aliases: ['레보플록사신', '크라비트', 'levo'],
        normal: '750 mg q24h',
        mid: '(20–50) 750 mg q48h',
        low: '(<20) 750 loading\n→ 500 q48h',
        hd: '750 → 500 q48h ⊕'
      },
      {
        drug: 'Colistin',
        aliases: ['콜리스틴'],
        normal: '부하 300 → 150–180 q12h',
        mid: 'CrCl별 160–220 mg/일',
        low: '(5–10) 145 mg/일\n(<5) 130 mg/일',
        hd: '130 / 투석일 180 ⊕'
      },
      {
        drug: 'Fluconazole',
        aliases: ['플루코나졸', '디푸루칸'],
        normal: '400 mg q24h\n(6–12 mg/kg)',
        mid: '100% 용량 Loading\n→ 50% 용량 qd 사용',
        low: '100% 용량 Loading\n→ 50% 용량 qd',
        hd: '100% 용량 Loading\n→ 50% 용량 qd ⊕'
      },
      {
        drug: 'Vancomycin',
        tdm: true,
        aliases: ['반코마이신', 'vanco'],
        normal: '15–20 mg/kg q8–12h\n(부하 20–35 mg/kg)',
        mid: '약제부 TDM(AUC) 의뢰',
        low: '약제부 TDM(AUC) 의뢰',
        hd: '약제부 TDM(AUC) 의뢰',
        note: '원내 신기능/HD 지침 별표 미수록 — 반드시 약제부 TDM 의뢰로 용량 결정'
      }
    ]
  },
  {
    id: 'oral-antiviral',
    title: '경구 항균제 · 항바이러스제',
    badge: '부록 A-3 · 본문',
    colHeaders: ['약제', '정상', 'CrCl 10–50', 'CrCl <10', '혈액투석 / 비고'],
    rows: [
      {
        drug: 'Amoxicillin',
        aliases: ['아목시실린'],
        normal: '(>30) 500 mg tid (q8h)',
        mid: '(10–30) 250–500 mg bid (q12h)',
        low: '(<10) 250–500 mg q24h',
        hd: '500 mg q24h ⊕'
      },
      {
        drug: 'Amox/clav (PO)',
        aliases: ['오구멘틴', 'augmentin'],
        normal: '(>30) 500/125 mg tid\n/ 875 mg bid',
        mid: '(10–30) 250–500 mg bid',
        low: '(<10) 250–500 mg q24h',
        hd: '500/125 mg q24h ⊕'
      },
      {
        drug: 'Cefuroxime (IV)',
        aliases: ['세푸록심'],
        normal: '(>20) 0.75–1.5 g q8h',
        mid: '(10–20) 0.75 g q12h',
        low: '(<10) 0.75 g q24h',
        hd: '본문 p.8 참조'
      },
      {
        drug: 'Cephalexin',
        aliases: ['세팔렉신'],
        normal: '500 mg qid',
        mid: '(10–50) 500 mg bid',
        low: '(<10) 500 mg q24h',
        hd: '본문 p.9, 12, 13 참조'
      },
      {
        drug: 'Cefadroxil',
        aliases: ['세파드록실'],
        normal: '(>50) 1 g bid',
        mid: '(10–50) 1 g then 500 mg q12–24h',
        low: '(<10) 1 g then 500 mg q36h',
        hd: '본문 p.3 참조'
      },
      {
        drug: 'Cefpodoxime',
        aliases: ['세포독심'],
        normal: '(>50) 200 mg bid',
        mid: '(10–50) 200 mg bid',
        low: '(<10) 200 mg qd',
        hd: '본문 p.3, 4 참조'
      },
      {
        drug: 'TMP-SMX (TMP 기준)',
        aliases: ['박트림', '셉트린', 'bactrim', 'cotrimoxazole'],
        normal: '5–20 mg/kg/일',
        mid: '(10–29) 5–10 mg/kg/일 (q12h 분할)',
        low: '(<10) not recommended',
        hd: '권고 안 함'
      },
      {
        drug: 'Nitrofurantoin',
        aliases: ['니트로푸란토인', 'NFT'],
        normal: '50–100 mg qid\n(서방형 100 mg bid)',
        mid: '(30–50) 정상 용량\n(<30) avoid',
        low: '(<30) avoid',
        hd: 'avoid (CrCl<30 금기)'
      },
      {
        drug: 'Fosfomycin',
        aliases: ['포스포마이신', '모누롤', 'FOS'],
        normal: '3 g PO',
        mid: '3 g PO',
        low: '(<10) avoid',
        hd: 'avoid (CrCl<10 금기)'
      },
      {
        drug: 'Valacyclovir',
        aliases: ['발라시클로버', '발트렉스'],
        normal: '대상포진 1 g tid\nHSV 1 g bid',
        mid: '(30–49) 1 g q12h\n(10–29) 1 g q24h',
        low: '(<10) 500 mg q24h',
        hd: '감량 필수 (신경독성 주의)'
      },
      {
        drug: 'Acyclovir (PO)',
        aliases: ['아시클로버 경구'],
        normal: '800 mg 5회/일',
        mid: '(10–25) 800 mg q8h',
        low: '(<10) 800 mg q12h',
        hd: '감량 필수 (신경독성 주의)'
      },
      {
        drug: 'Acyclovir (IV)',
        aliases: ['아시클로버 주사'],
        normal: '10 mg/kg q8h',
        mid: '(25–50) 10 mg/kg q12h\n(10–25) 10 mg/kg q24h',
        low: '(<10) 5 mg/kg q24h',
        hd: '감량 필수 (신경독성 주의)'
      },
      {
        drug: 'Oseltamivir',
        aliases: ['타미플루', '오셀타미비르'],
        normal: '75 mg bid',
        mid: '(30–60) 30 mg bid\n(10–30) 30 mg qd',
        low: '(투석) 30 mg 매 투석 후',
        hd: '30 mg 매 투석 후'
      },
      {
        drug: 'Peramivir',
        aliases: ['페라미플루', '페라미비르'],
        normal: '600 mg 1회',
        mid: '(30–49) 200 mg\n(10–29) 100 mg',
        low: '(투석) 100 mg 투석 후',
        hd: '100 mg 투석 후'
      }
    ]
  }
];

window.EUMC_ASP.RENAL_META = RENAL_META;
window.EUMC_ASP.NO_ADJUST_DRUGS = NO_ADJUST_DRUGS;
window.EUMC_ASP.RENAL_GROUPS = RENAL_GROUPS;
