// 이화의료원 항생제 사용 포켓북 (EUMC ASP) — 전체 31개 질환 데이터
// 향후 지침 개정 시 이 파일만 수정하면 앱 전체에 즉시 반영됩니다.
window.EUMC_ASP = window.EUMC_ASP || {};

const CATEGORIES = [
  { id: 'all', label: '전체', short: '전체' },
  { id: 'respiratory', label: '호흡기 감염', short: '호흡기' },
  { id: 'uti', label: '요로 감염', short: '요로' },
  { id: 'iai', label: '복강내 감염', short: '복강내' },
  { id: 'ssti', label: '피부·연조직 감염', short: '피부·연조직' },
  { id: 'cns', label: '중추신경계 감염', short: '중추신경계' },
  { id: 'gi', label: '위장관 감염', short: '위장관' },
  { id: 'cv', label: '심혈관계 감염', short: '심혈관' },
  { id: 'immuno', label: '면역저하자 감염', short: '면역저하' },
  { id: 'bone', label: '골·관절 감염', short: '골·관절' },
  { id: 'fungal', label: '진균 감염', short: '진균' },
  { id: 'bsi-sepsis', label: '혈류·중증 감염', short: '혈류·패혈증' },
  { id: 'viral', label: '바이러스 감염', short: '바이러스' },
  { id: 'febrile', label: '기타 전신 발열질환', short: '말라리아' }
];

// 이대서울병원 항생제 처방 화면 (2026-12-22). 한 경로의 마지막 선택지는 같은 단계에 둡니다.
// 선택지가 없으면 확인된 진단까지만 복사합니다. 전용 경로 미확인 시 orderRoutes는 빈 배열입니다.
function emrRoute(tab, site, diagnosis, choices) {
  const base = [tab, site, diagnosis].join(' ▸ ');
  return { base, choices: choices.map(label => ({ label, path: base + ' ▸ ' + label })) };
}
const empirical = (site, diagnosis, ...settings) => emrRoute('Empirical antibiotics', site, diagnosis, settings);
const byPathogen = (specimen, group, ...pathogens) => emrRoute('Pathogen-specific', specimen, group, pathogens);

const DISEASES = [
  {
    id: 'cap',
    page: 1,
    categoryId: 'respiratory',
    categoryLabel: '호흡기 감염',
    title: '지역사회획득 폐렴',
    titleSub: '',
    english: 'Community-Acquired Pneumonia (CAP)',
    orderRoutes: [
      empirical('Respiratory tract', 'Pneumonia',
        'community-acquired, non-hospitalized',
        'community-acquired, hospitalized'
      )
    ],
    urgent: false,
    keywords: ['CAP', '폐렴', '지역사회', 'CURB-65', 'amoxicillin', 'doxycycline', 'ceftriaxone', 'azithromycin', 'levofloxacin', 'cefepime', 'pip/tazo', '녹농균', '폐렴구균', '결핵'],
    drugs: ['Amoxicillin', 'Doxycycline', 'Amox/clav (PO)', 'Azithromycin', 'Ceftriaxone', 'Levofloxacin', 'Cefepime', 'Pip/tazobactam'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '발열 · 화농성 객담 · 백혈구증가 · SpO₂ 감소 + 새로운 폐침윤',
        '<strong>입원: CURB-65 ≥2</strong> ① 의식↓ ② BUN>19 ③ RR≥30 ④ SBP<90/DBP≤60 ⑤ ≥65세',
        '<strong>중증:</strong> [주기준] 기계환기 / 승압제 필요 패혈성 쇼크 또는 [부기준] 3개 이상<br><span class="sub-detail">① BUN ≥20 ② 의식↓/지남력 이상 ③ 심부체온 &lt;36℃ ④ 적극적 수액요법 필요 저혈압 ⑤ 다엽 침윤 ⑥ PaO₂/FiO₂ ≤250 ⑦ 혈소판 &lt;10만 ⑧ RR ≥30 ⑨ 백혈구 &lt;4,000</span>'
      ],
      calculatorId: 'curb65'
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>S. pneumoniae</em> · <em>H. influenzae</em> · <em>K. pneumoniae</em> · <em>Mycoplasma</em> · 호흡기 바이러스'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '외래, 기저질환 (−)', regimen: 'Amoxicillin 1 g PO tid 또는 Doxycycline 100 mg bid' },
        { label: '외래, 기저질환 (+)', regimen: 'Amoxicillin/clavulanate 500/125 tid + Azithromycin 250 qd' },
        { label: '입원, 경증/중등증', regimen: 'Ceftriaxone 2 g IV qd 또는 Levofloxacin 750 mg qd 단독' },
        { label: '입원, 중증', regimen: 'Ceftriaxone 2 g IV qd + Azithromycin 500 mg qd' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '녹농균 의심: Cefepime 2 g q8h 또는 Pip/tazo 4.5 g q6h + Azithromycin',
        '외래 대안: Levofloxacin 750 qd 또는 Doxycycline 100 mg PO bid'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '최소 5일, 안정적이면 5–7일 사용',
        '<strong>경구 전환 조건:</strong> ① 24시간 이내 해열 ② 활력징후 안정 ③ 경구 투여 가능',
        '균혈증·농양·<em>Legionella</em>(≥14일)는 연장'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Amoxicillin', normal: '(>30) 1 g tid (CAP)\n[통상 500 mg q8h]', mid: '(10–30) 250–500 mg q12h', low: '(<10) 250–500 mg q24h' },
        { drug: 'Amox/clav (PO)', normal: '500 mg tid / 875 mg bid', mid: '(10–30) 250–500 mg bid', low: '(<10) 250–500 mg qd' },
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' },
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q6h', mid: '(20–40) 4.5 g q8h', low: '(<20) 4.5 g q12h' },
        { drug: 'Levofloxacin (주사/경구)', normal: '750 mg q24h', mid: '(20–50) 750 mg q48h', low: '(<20) 750 mg loading → 500 mg q48h' }
      ],
      noAdjust: 'Ceftriaxone · Azithromycin'
    },
    tips: [
      '1) 녹농균 위험인자: 90일 이내 입원, 정주항생제 사용',
      '2) MRSA 집락 여부 확인 필요',
      '3) 결핵 배제 전 fluoroquinolone 경험적 사용은 피할 것',
      '4) 국내 폐렴구균 macrolide 내성↑ — macrolide 단독요법 금지'
    ]
  },

  {
    id: 'hap-vap',
    page: 2,
    categoryId: 'respiratory',
    categoryLabel: '호흡기 감염',
    title: '병원획득 · 인공호흡기 폐렴',
    titleSub: '',
    english: 'HAP / VAP',
    orderRoutes: [
      empirical('Respiratory tract', 'Pneumonia',
        'hospital-acquired',
        'ventilator-associated'
      )
    ],
    urgent: false,
    keywords: ['HAP', 'VAP', '병원획득', '인공호흡기', '폐렴', 'nosocomial', 'MRSA', 'MDR', 'pip/tazo', 'cefepime', 'vancomycin', 'linezolid', 'meropenem', 'colistin', '흡인'],
    drugs: ['Pip/tazobactam', 'Cefepime', 'Vancomycin', 'Linezolid', 'Levofloxacin', 'Meropenem', 'Cefazolin', 'Nafcillin', 'Colistin'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '입원 48h 이후 발생한 새로운 폐침윤 + 발열 · 화농성 객담 · 백혈구↑ · SpO₂↓ 중 ≥2가지',
        'VAP: 기계환기 48h 후 발생 (Ventilator associated event)',
        '항생제 사용 시작 전 하기도 검체 + 혈액배양 2세트 시행'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '국내: <em>A. baumannii</em> 28.8% · <em>P. aeruginosa</em> 16.2% · <em>K. pneumoniae</em> 15.5% · <em>S. aureus</em> 12.8%',
        'MDR 위험: 90일 내 정주항생제 · 입원 5일↑ · 패혈성 쇼크 · 신대체요법 · 병동 내성률 >10%'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '위험인자 없음', regimen: 'Pip/tazobactam 4.5 g q6h 또는 Cefepime 2 g q8h' },
        { label: 'MRSA 위험', regimen: 'Vancomycin 15 mg/kg q12h 또는 Linezolid 600 mg q12h 병합' },
        { label: 'MDR·녹농균·중증', regimen: '항녹농균 β-lactam + Levofloxacin 750 mg qd' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'ESBL·중증 시: Meropenem 1 g q8h (Pip/tazo·cefepime 간 우열 근거 없음)',
        'MSSA 확인 시 cefazolin·nafcillin으로 하강',
        '녹농균 확인 시 감수성 단일요법 (병합 유지 X)',
        'CR 그람음성균 VAP: 전신+흡입 colistin'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '7–8일 (임상 반응 양호한 경우)',
        '녹농균·<em>Acinetobacter</em>(포도당 비발효균)는 재발↑ — 단기요법 주의',
        '기간 개별화 필요 시 procalcitonin 참고'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' },
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q6h', mid: '(20–40) 4.5 g q8h', low: '(<20) 4.5 g q12h' },
        { drug: 'Meropenem', normal: '1 g q8h', mid: '(25–50) 1 g q12h\n(10–25) 500 mg q12h', low: '500 mg q24h' },
        { drug: 'Levofloxacin (주사/경구)', normal: '750 mg q24h', mid: '(20–50) 750 mg q48h', low: '(<20) 750 mg loading → 500 mg q48h' },
        { drug: 'Vancomycin', normal: '15 mg/kg q12h', spanMidLow: 'TDM(AUC) 기준으로 용량·간격 조절' }
      ],
      noAdjust: 'Linezolid · Nafcillin'
    },
    tips: [
      '병동별 antibiogram이 출발점. 48–72h 배양으로 반드시 de-escalation.',
      '요양병원 거주만으로 광범위 항생제 금지.',
      '흡인이 의심되어도 혐기균 커버 목적의 약제 추가는 권고되지 않음.'
    ]
  },

  {
    id: 'acute-uri',
    page: 3,
    categoryId: 'respiratory',
    categoryLabel: '호흡기 감염',
    title: '급성 상기도감염',
    titleSub: '',
    english: 'Acute URI · 인두편도염 / 부비동염 / 기관지염',
    orderRoutes: [
      empirical('Pharynx', 'Pharyngotonsillitis',
        'acute, exudative',
        'gonococcal',
        'peritonsillar abscess, lemierre\'s syndrome',
        'viral, ulcerative pharyngitis'
      ),
      empirical('Paranasal sinus', 'Sinusitis, acute',
        'community-acquired',
        'nosocomial (usually naso-gastric or -tracheal intubation)'
      )
    ],
    orderNote: '급성 상기도감염의 공통 메뉴는 확인되지 않았습니다. Bronchitis에는 COPD 급성 악화만 표시됩니다.',
    urgent: false,
    keywords: ['URI', '상기도', '인두편도염', '인두염', '편도염', '부비동염', '기관지염', '감기', 'McIsaac', 'Centor', 'RADT', 'amoxicillin', 'cefadroxil', 'cefpodoxime', '후두개염', '편도주위농양'],
    drugs: ['Amoxicillin', 'Amox/clav (PO)', 'Cefadroxil', 'Cephalexin', 'Levofloxacin', 'Cefpodoxime', 'Amp/sulbactam', 'Ceftriaxone'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '인두염: McIsaac* ≥3점에서 RADT 시행 — 양성 시 항생제 (검사 불가 시 경험적 투약)',
        '부비동염: 7일 관찰 후 호전 없음 / 39℃ 3–4일 + 농성비루 / double sickening',
        '감기·기관지염: 폐렴 없으면 대상 아님.'
      ],
      callout: '* McIsaac (Modified Centor) score:\n① 체온 >38℃ ② 기침 없음 ③ 전방경부임파절비대·압통 ④ 편도비대+삼출물 ⑤ 연령 3–14세 (15–44세 0점 / 45세 이상 –1점)',
      calculatorId: 'mcisaac'
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '인두염: 대부분 바이러스(85–95%) · <em>S. pyogenes</em> (성인 5–15%)',
        '부비동염: 바이러스(90–98%) · <em>S. pneumoniae</em> · <em>H. influenzae</em> · <em>M. catarrhalis</em>'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '인두편도염', regimen: 'Amoxicillin 500 mg PO bid (또는 1 g qd) × 10일' },
        { label: '세균성 부비동염', regimen: 'Amoxicillin/clavulanate 875/125 bid (또는 500/125 tid)' },
        { label: '감기·급성 기관지염', regimen: '항생제 불필요 — 대증치료' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'PCN 알레르기(경증): Cefadroxil 1 g qd 또는 Cephalexin 500 mg bid × 10일',
        '부비동염 2차: Levo 500 / Cefpodoxime 200',
        '경구 불가: Amp/sulbactam · Ceftriaxone'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '인두염 10일 (류마티스열 예방 — 조기 중단 금지).',
        '부비동염 호전 후 4–7일 (총 5–10일).',
        '감기·기관지염: 사용하지 않음'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Amoxicillin', normal: '(>30) 500 mg q8h', mid: '(10–30) 250–500 mg q12h', low: '(<10) 250–500 mg q24h' },
        { drug: 'Amox/clav (PO)', normal: '500 mg tid / 875 mg bid', mid: '(10–30) 250–500 mg bid', low: '(<10) 250–500 mg qd' },
        { drug: 'Cefadroxil', normal: '(>50) 1 g bid', mid: '(10–50) 1 g then 500 mg q12–24h', low: '(<10) 1 g then 500 mg q36h' },
        { drug: 'Cefpodoxime', normal: '(>50) 200 mg bid', mid: '(10–50) 200 mg bid', low: '(<10) 200 mg qd' },
        { drug: 'Levofloxacin (주사/경구)', normal: '750 mg q24h', mid: '(20–50) 750 mg q48h', low: '(<20) 750 mg loading → 500 mg q48h' }
      ]
    },
    tips: [
      '누런 가래·콧물만으로는 항생제 사용 근거가 안 됨',
      '편도주위농양(개구장애) · 후두개염(침흘림·stridor)은 즉시 의뢰!!',
      '48–72h 내 반응 평가 — 미반응 시 2차 약제(amox/clav · cephalosporin)'
    ]
  },

  {
    id: 'cystitis',
    page: 4,
    categoryId: 'uti',
    categoryLabel: '요로 감염',
    title: '단순 방광염',
    titleSub: '(하부요로감염)',
    english: 'Acute Cystitis',
    orderRoutes: [
      empirical('Genitourinary tract', 'Cystitis', 'cystitis')
    ],
    urgent: false,
    keywords: ['UTI', '요로감염', '방광염', '하부요로감염', 'cystitis', 'nitrofurantoin', 'fosfomycin', 'TMP-SMX', 'ciprofloxacin', 'cefpodoxime', '무증상 세균뇨', '배뇨통'],
    drugs: ['Nitrofurantoin', 'Fosfomycin', 'TMP-SMX', 'Ciprofloxacin (PO)', 'Ciprofloxacin (IV)', 'Cefpodoxime'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '배뇨통 · 빈뇨 · 절박뇨 · 치골상부 압통 · 육안적 혈뇨 (발열 · 전신증상 없음)',
        '+ 농뇨(≥10 WBC/HPF) 또는 세균뇨(≥10⁵ CFU)'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>E. coli</em> (대부분) · <em>Klebsiella</em> · <em>Proteus</em> · <em>Enterococcus</em> — 국내 ESBL 생성 증가'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '1차 선택', regimen: '<strong>Nitrofurantoin 50–100 mg PO qid × 5일</strong> (서방형 100 mg bid × 5일)\n또는 <strong>Fosfomycin 3 g PO 1회 × 1일</strong>' }
      ],
      note: '(상부 요로감염엔 두 약제 모두 금지)'
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'TMP-SMX 160/800 bid × 3일 또는 Ciprofloxacin 500 bid × 3일 (FQ는 내성·부작용으로 후순위)',
        'β-lactam(cefpodoxime 등) 5–7일 — 실패율↑',
        '남성 단순 방광염은 7일'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        'Nitrofurantoin 5일',
        'Fosfomycin 1일',
        'TMP-SMX 또는 Ciprofloxacin 3일',
        'β-lactam 5–7일 · 남성 7일'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Nitrofurantoin', normal: '50–100 mg qid\n(서방형 100 mg bid)', mid: '(30–50) 정상 용량\n(<30) avoid', low: '(<30) avoid' },
        { drug: 'Fosfomycin', normal: '3 g PO', mid: '3 g PO', low: '(<10) avoid' },
        { drug: 'Ciprofloxacin (IV)', normal: '(>30) 400 mg q8–12h', mid: '(10–30) 200–400 mg q12–24h', low: '200–400 mg q12–24h' },
        { drug: 'Ciprofloxacin (PO)', normal: '500–750 mg q12h', mid: '(30–50) 250–750 mg q12h\n(10–30) 500–750 mg q24h', low: '500–750 mg q24h' },
        { drug: 'Cefpodoxime', normal: '(>50) 200 mg bid', mid: '(10–50) 200 mg bid', low: '(<10) 200 mg qd' }
      ]
    },
    tips: [
      '남성 · 임신 · 발열 동반은 상부(전신) 요로감염으로 간주하고 약제 선정 고려',
      '국내 E. coli 감수성: NFT 98.9% · FOS 96.8% · CIP 50.9%',
      '무증상 세균뇨는 치료하지 않음 (임신부 · 비뇨기 시술 전만 예외)'
    ]
  },

  {
    id: 'pyelonephritis',
    page: 5,
    categoryId: 'uti',
    categoryLabel: '요로 감염',
    title: '급성 신우신염',
    titleSub: '(전신 요로감염)',
    english: 'Acute Pyelonephritis (systemic UTI)',
    orderRoutes: [
      empirical('Genitourinary tract', 'Pyelonephritis',
        'acute uncomplicated',
        'complicated, urosepsis',
        'neobladder, ileal conduit, PCN/DJ stent in situ'
      )
    ],
    urgent: false,
    keywords: ['APN', '신우신염', '상부요로감염', 'UTI', 'CVAT', 'pyelonephritis', 'ceftriaxone', 'cefotaxime', 'ciprofloxacin', 'levofloxacin', 'ertapenem', 'meropenem', 'amikacin', 'ESBL'],
    drugs: ['Ciprofloxacin (PO)', 'Ciprofloxacin (IV)', 'Levofloxacin', 'TMP-SMX', 'Ceftriaxone', 'Cefotaxime', 'Cefepime', 'Pip/tazobactam', 'Ertapenem', 'Meropenem', 'Amikacin', 'Cefpodoxime'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '발열 · 오한 · 옆구리통 · CVAT ± 방광증상',
        '48–72h 항생제 사용 후에도 해열되지 않으면 → CT/US로 요로 폐쇄(stone) · 농양 확인',
        '<strong>치료 전 소변·혈액배양!!</strong>'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>E. coli</em> (가장 흔함) · <em>Klebsiella</em> · <em>Proteus</em> · <em>Enterococcus</em> · <em>Pseudomonas</em> (복잡성)'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '경구(패혈증 없음)', regimen: 'Ciprofloxacin 500 mg bid / Levofloxacin 750 mg qd / TMP-SMX 160/800 bid' },
        { label: '주사(패혈증 없음)', regimen: 'Ceftriaxone 2 g qd / Cefotaxime 1–2 g q8h / Cipro 400 mg q12h' },
        { label: '패혈증 동반', regimen: 'Ceftriaxone 2 g qd / Cefepime 2 g q8h / Cipro 400 mg q12h\nPip/tazobactam 4.5 g q8h / Ertapenem 1 g qd / Meropenem 1 g q8h' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '경구 대안: cefpodoxime 1T bid · cefdinir (경구 β-lactam은 효과 낮아 추적 필요)',
        '주사 대안: Amikacin 15 mg/kg qd',
        'ESBL 위험(최근 ESBL 검출·3개월 내 항생제) → carbapenem 고려'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '총 7일(경구 전환 조건 충족 시 경구 변경)',
        '결석·농양·전립선염 동반 시 연장 (남성 발열 시 2–4주)'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Ciprofloxacin (IV)', normal: '(>30) 400 mg q8–12h', mid: '(10–30) 200–400 mg q12–24h', low: '200–400 mg q12–24h' },
        { drug: 'Ciprofloxacin (PO)', normal: '500–750 mg q12h', mid: '(30–50) 250–750 mg q12h\n(10–30) 500–750 mg q24h', low: '500–750 mg q24h' },
        { drug: 'Levofloxacin (주사/경구)', normal: '750 mg q24h', mid: '(20–50) 750 mg q48h', low: '(<20) 750 mg loading → 500 mg q48h' },
        { drug: 'TMP-SMX (TMP 기준)', normal: '5–20 mg/kg/일', mid: '(10–29) 5–10 mg/kg/일 (q12h 분할)', low: '(<10) not recommended' },
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' },
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q8h\n(표준 3.375 g q6h)', mid: '(20–40) 4.5 g q8h\n(표준 2.25 g q6h)', low: '(<20) 4.5 g q12h\n(표준 2.25 g q8h)' },
        { drug: 'Ertapenem', normal: '(>30) 1 g q24h', mid: '(10–30) 500 mg q24h', low: '500 mg q24h' },
        { drug: 'Meropenem', normal: '1 g q8h', mid: '(25–50) 1 g q12h\n(10–25) 500 mg q12h', low: '500 mg q24h' },
        { drug: 'Cefotaxime', normal: '1–2 g q8h', mid: '1–2 g q12h', low: '1–2 g q24h' },
        { drug: 'Amikacin', normal: '(>60) 15 mg/kg q24h', mid: '(40–60) 15 mg/kg q36h\n(20–40) 15 mg/kg q48h', low: '(<20) 15 mg/kg loading 후 TDM' }
      ],
      noAdjust: 'Ceftriaxone'
    },
    tips: [
      '경험적 quinolone·3세대 cephalosporin 단독 시 원내 내성률 확인',
      '국내 지역사회 E. coli ESBL 4.5%(’08) → 33.1%(’17)',
      'Nitrofurantoin · Fosfomycin은 신우신염에 사용 금지'
    ]
  },

  {
    id: 'prostatitis',
    page: 6,
    categoryId: 'uti',
    categoryLabel: '요로 감염',
    title: '급성 세균성 전립선염',
    titleSub: '(남성 발열성 요로감염)',
    english: 'Acute Bacterial Prostatitis',
    orderRoutes: [
      empirical('Genitourinary tract', 'Prostatitis',
        '< 35yr, STD risk +',
        '> 35yr, STD risk -'
      )
    ],
    orderNote: '전산은 35세 미만과 초과만 구분합니다. 만 35세에 해당하는 항목은 표시되지 않습니다.',
    urgent: false,
    keywords: ['전립선염', '전립선', 'prostatitis', 'ABP', '남성 요로감염', '회음부 통증', '요폐', '전립선 농양', 'prostatic abscess', 'PSA', 'ceftriaxone', 'cefotaxime', 'ciprofloxacin', 'levofloxacin', 'TMP-SMX', 'ertapenem', 'meropenem', 'amikacin', 'ESBL'],
    drugs: ['Ceftriaxone', 'Cefotaxime', 'Cefepime', 'Pip/tazobactam', 'Ertapenem', 'Meropenem', 'Amikacin', 'Ciprofloxacin (PO)', 'Ciprofloxacin (IV)', 'Levofloxacin', 'TMP-SMX'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '남성의 발열 · 오한 + 배뇨통 · 빈뇨 · 급박뇨 · 배뇨곤란(요폐) + 회음부 · 치골상부 · 직장 통증',
        '직장수지검사: 따뜻하고 부은 전립선, 심한 압통 — <strong>전립선 마사지는 금기</strong> (통증 · 세균혈증 유발)',
        '<strong>치료 전 중간뇨 배양 + 혈액배양</strong>',
        '급성기에는 PSA가 상승하므로 전립선암 선별 목적의 해석은 피한다',
        '48–72h 치료에도 호전 없으면 → 경직장 초음파/CT로 전립선 농양 확인'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>E. coli</em> (가장 흔함) · <em>Klebsiella</em> · <em>Proteus</em>',
        '의료관련 · 요로 조작 후(도뇨관, 전립선 생검): <em>Pseudomonas</em> · <em>Enterococcus</em> · ESBL 생성균',
        '위험인자: 도뇨관 삽입 등 요로 조작 · 전립선비대증'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '입원 (기본)', regimen: 'Ceftriaxone 2 g qd / Cefotaxime 1–2 g q8h' },
        { label: '패혈증 · 의료관련 · 요로 조작 후', regimen: 'Pip/tazobactam 4.5 g q8h / Cefepime 2 g q8h / Ertapenem 1 g qd / Meropenem 1 g q8h\n± Amikacin 15 mg/kg qd' },
        { label: '경구 전환 (감수성 확인 후)', regimen: 'Ciprofloxacin 500 mg bid / Levofloxacin 500–750 mg qd / TMP-SMX 160/800 bid' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'ESBL 위험(최근 ESBL 검출 · 3개월 내 항생제 · 전립선 생검 후 발생) → carbapenem 고려',
        '급성 요폐: 치골상부 도뇨관 유지(비뇨의학과 협진) — 요폐가 없는데 요도 도뇨관을 넣는 것은 피한다',
        '배뇨 증상 · 잔뇨: α-차단제 병용 / 통증 · 염증: NSAID',
        '전립선 농양: 항생제에 반응 없으면 배액(경직장 초음파 유도 흡인 · 경요도 절제 등)'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '주사 항생제로 호전되면 경구로 전환하여 <strong>총 2–4주</strong>',
        '농양 · 균혈증 · 반응 지연 시 연장',
        '만성 세균성 전립선염은 별도 — fluoroquinolone 4–6주'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Ciprofloxacin (IV)', normal: '(>30) 400 mg q8–12h', mid: '(10–30) 200–400 mg q12–24h', low: '200–400 mg q12–24h' },
        { drug: 'Ciprofloxacin (PO)', normal: '500–750 mg q12h', mid: '(30–50) 250–750 mg q12h\n(10–30) 500–750 mg q24h', low: '500–750 mg q24h' },
        { drug: 'Levofloxacin (주사/경구)', normal: '750 mg q24h', mid: '(20–50) 750 mg q48h', low: '(<20) 750 mg loading → 500 mg q48h' },
        { drug: 'TMP-SMX (TMP 기준)', normal: '5–20 mg/kg/일', mid: '(10–29) 5–10 mg/kg/일 (q12h 분할)', low: '(<10) not recommended' },
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' },
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q8h\n(표준 3.375 g q6h)', mid: '(20–40) 4.5 g q8h\n(표준 2.25 g q6h)', low: '(<20) 4.5 g q12h\n(표준 2.25 g q8h)' },
        { drug: 'Ertapenem', normal: '(>30) 1 g q24h', mid: '(10–30) 500 mg q24h', low: '500 mg q24h' },
        { drug: 'Meropenem', normal: '1 g q8h', mid: '(25–50) 1 g q12h\n(10–25) 500 mg q12h', low: '500 mg q24h' },
        { drug: 'Cefotaxime', normal: '1–2 g q8h', mid: '1–2 g q12h', low: '1–2 g q24h' },
        { drug: 'Amikacin', normal: '(>60) 15 mg/kg q24h', mid: '(40–60) 15 mg/kg q36h\n(20–40) 15 mg/kg q48h', low: '(<20) 15 mg/kg loading 후 TDM' }
      ],
      noAdjust: 'Ceftriaxone'
    },
    tips: [
      '남성의 발열성 요로감염은 전립선 침범을 염두에 두고 치료 기간을 정한다.',
      '국내 E. coli의 fluoroquinolone 내성 때문에 경험적 단독 사용은 피하고, 감수성 확인 후 경구 전환에 사용한다.',
      '경구 β-lactam · nitrofurantoin · fosfomycin은 전립선 조직 이행이 낮아 급성 전립선염 치료에 적합하지 않다.'
    ]
  },

  {
    id: 'appendicitis',
    page: 7,
    categoryId: 'iai',
    categoryLabel: '복강내 감염 ①',
    title: '급성 충수염',
    titleSub: '',
    english: 'Acute Appendicitis',
    orderRoutes: [
      empirical('Gastrointestinal tract', 'Diverticulitis, appendicitis',
        'diverticulitis, appendicitis (non-perforated)'
      ),
      empirical('Gastrointestinal tract', 'Peritonitis',
        'secondary (bowel perforation, ruptured appendix/diverticulum)'
      )
    ],
    orderNote: '비천공은 충수염과 게실염의 통합 항목에, 충수 파열은 Peritonitis 아래에 있습니다.',
    urgent: false,
    keywords: ['충수염', '맹장염', 'appendicitis', '복강내', 'RLQ', 'cefoxitin', 'cefotetan', 'ceftriaxone', 'metronidazole', 'pip/tazo', 'meropenem'],
    drugs: ['Cefoxitin', 'Cefotetan', 'Ceftriaxone', 'Metronidazole', 'Pip/tazobactam', 'Meropenem', 'Amox/clav (IV)', 'Amox/clav (PO)', 'Ciprofloxacin (IV)', 'Ciprofloxacin (PO)'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '우하복부 이동 통증 · 압통 · 반발통, 발열. WBC · CRP↑',
        '조영증강 CT가 진단에 도움.',
        '<strong>비복잡 vs 복잡(complicated) [천공 · 농양 · 복막염]</strong>'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '장내세균 <em>E. coli</em> 48.9% · 연쇄구균 12.6% · 녹농균 10.0% · <em>Bacteroides</em> 9.5%',
        '중증·의료관련 시 녹농균·장알균·ESBL(+)도 가능'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '비복잡·수술', regimen: 'Cefoxitin 2 g 또는 Cefotetan 2 g (수술 0–60분 전 1회)' },
        { label: '비복잡·수술 안 함 /\n복잡·중증 아님', regimen: 'Ceftriaxone 2 g qd + Metronidazole 500 q8h' },
        { label: '복잡·중증', regimen: 'Piperacillin/tazobactam 4.5 g q6–8h' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '복잡·중증: Meropenem 1 g q8h',
        '경구 전환: Amoxicillin-clavulanate (4:1) tid 또는 Ciprofloxacin 2T bid + Metronidazole 2T tid'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '비복잡성 수술 후 추가 투여 불필요',
        '수술 안 하는 경우 7–10일',
        '복잡·병소제거 후에는 2–4일(96h) 이내'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Cefoxitin', normal: '1–2 g q6h', mid: '(30–50) 1–2 g q8h\n(10–30) 1–2 g q12h', low: '1 g q24h' },
        { drug: 'Cefotetan', normal: '(>30) 1–2 g q12h', mid: '(10–30) 1–2 g q24h', low: '1–2 g q48h' },
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q6–8h\n(표준 3.375 g q6h)', mid: '(20–40) 4.5 g q8h\n(표준 2.25 g q6h)', low: '(<20) 4.5 g q12h\n(표준 2.25 g q8h)' },
        { drug: 'Meropenem', normal: '1 g q8h', mid: '(25–50) 1 g q12h\n(10–25) 500 mg q12h', low: '500 mg q24h' },
        { drug: 'Amox/clav (IV)', normal: '(>30) 1.2 g q8h', mid: '(10–30) 1.2 g loading 후 0.6 g q12h', low: '1.2 g loading 후 0.6 g q12–24h' },
        { drug: 'Amox/clav (PO)', normal: '500 mg tid / 875 mg bid', mid: '(10–30) 250–500 mg bid', low: '(<10) 250–500 mg qd' },
        { drug: 'Ciprofloxacin (IV)', normal: '(>30) 400 mg q8–12h', mid: '(10–30) 200–400 mg q12–24h', low: '200–400 mg q12–24h' },
        { drug: 'Ciprofloxacin (PO)', normal: '500–750 mg q12h', mid: '(30–50) 250–750 mg q12h\n(10–30) 500–750 mg q24h', low: '500–750 mg q24h' }
      ],
      noAdjust: 'Ceftriaxone'
    },
    tips: [
      '1) Carbapenem 우선 고려: ESBL 분리력 · 3개월 내 항생제/입원 · 요양시설',
      '2) 경피 배액: 패혈성 쇼크, 3 cm 이상의 농양'
    ]
  },

  {
    id: 'cholecystitis-cholangitis',
    page: 8,
    categoryId: 'iai',
    categoryLabel: '복강내 감염 ②',
    title: '급성 담낭염 · 담관염',
    titleSub: '',
    english: 'Acute Cholecystitis & Cholangitis',
    orderRoutes: [
      empirical('Hepatobiliary', 'Cholecystitis, Cholangitis', 'cholecystitis, cholangitis')
    ],
    urgent: false,
    keywords: ['담낭염', '담관염', '담도감염', 'cholecystitis', 'cholangitis', 'Tokyo', 'ERCP', 'cefuroxime', 'cefotaxime', 'ceftriaxone', 'pip/tazo', 'ertapenem', 'meropenem', 'vancomycin', 'teicoplanin'],
    drugs: ['Cefuroxime (IV)', 'Cefotaxime', 'Ceftriaxone', 'Pip/tazobactam', 'Ertapenem', 'Meropenem', 'Vancomycin', 'Teicoplanin', 'Metronidazole'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '담낭관(cystic duct)/담도 폐쇄가 있으며 + 감염이 동반된 경우',
        '병소 제거(담낭절제) 혹은 병소 해결(배액)을 함께 해야 함',
        '<strong>중증:</strong> 장기부전 (승압제 · 의식↓ · P/F&lt;300 · Cr&gt;2 · INR&gt;1.5 · PLT&lt;10만)'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '장내세균(<em>E. coli</em> · <em>K. pneumoniae</em> · <em>Enterobacter</em>), 의료관련감염 시 녹농균·장알균'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '경증–중등증', regimen: 'Cefuroxime 1.5 g q8h · Cefotaxime 2 g q8h · Ceftriaxone 2 g qd' },
        { label: '내성위험/중증', regimen: 'Pip/tazo 4.5 g q8h · Ertapenem 1 g qd / 중증은 Meropenem 1 g q8h' },
        { label: '장알균+불안정', regimen: 'Vancomycin 15 mg/kg q12h 또는 Teicoplanin 10–12 mg/kg qd' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '칸디다 고려: ERCP·EST·스텐트·면역저하 후',
        '내성균 위험: 고령·암·당뇨·만성신질환, 담도 스텐트·시술력, 90일 내 항생제',
        '혐기균 의심 시 Metronidazole 500 q8h 추가'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '병소 제거 후: 경증 담낭염 24h 이내 종료',
        '담관 배액 후 4일 이내',
        '중증 · 천공 · 기종성 · 괴저 4–7일',
        '<em>S. aureus</em> 균혈증 동반 시 14일'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Cefuroxime (IV)', normal: '(>20) 0.75–1.5 g q8h', mid: '(10–20) 0.75 g q12h', low: '(<10) 0.75 g q24h' },
        { drug: 'Cefotaxime', normal: '1–2 g q8h', mid: '1–2 g q12h', low: '1–2 g q24h' },
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q8h\n(표준 3.375 g q6h)', mid: '(20–40) 4.5 g q8h\n(표준 2.25 g q6h)', low: '(<20) 4.5 g q12h\n(표준 2.25 g q8h)' },
        { drug: 'Ertapenem', normal: '(>30) 1 g q24h', mid: '(10–30) 500 mg q24h', low: '500 mg q24h' },
        { drug: 'Meropenem', normal: '1 g q8h', mid: '(25–50) 1 g q12h\n(10–25) 500 mg q12h', low: '500 mg q24h' }
      ],
      noAdjust: 'Ceftriaxone'
    },
    tips: [
      '항생제보다 담도 배액이 우선.',
      '중증도(Tokyo 등급) · 내성/칸디다 위험인자 확인'
    ]
  },

  {
    id: 'diverticulitis',
    page: 9,
    categoryId: 'iai',
    categoryLabel: '복강내 감염 ③',
    title: '급성 게실염',
    titleSub: '',
    english: 'Acute Diverticulitis',
    orderRoutes: [
      empirical('Gastrointestinal tract', 'Diverticulitis, appendicitis',
        'diverticulitis, appendicitis (non-perforated)'
      ),
      empirical('Gastrointestinal tract', 'Peritonitis',
        'secondary (bowel perforation, ruptured appendix/diverticulum)'
      )
    ],
    orderNote: '비천공은 게실염과 충수염의 통합 항목에, 게실 파열은 Peritonitis 아래에 있습니다.',
    urgent: false,
    keywords: ['게실염', 'diverticulitis', 'LLQ', '좌하복부', 'amox/clav', 'cephalexin', 'ceftriaxone', 'metronidazole', 'ciprofloxacin', 'tigecycline'],
    drugs: ['Amox/clav (PO)', 'Amox/clav (IV)', 'Cephalexin', 'Metronidazole', 'Ceftriaxone', 'Ciprofloxacin (IV)', 'Ciprofloxacin (PO)', 'Pip/tazobactam', 'Tigecycline'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '좌하복부통 · 압통 · 발열 시 의심',
        '조영증강 CT 확인 필요.',
        '단순 게실염엔 원칙적으로 항생제 사용은 필요하지 않음',
        '장외 공기/액체 · CRP >14 mg/dL · 면역저하 · 패혈증 징후 있을 때 사용 권고'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>E. coli</em> · <em>K. pneumoniae</em> · <em>Pseudomonas</em> · <em>Enterococcus</em> · <em>Bacteroides</em>'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '단순(투여 필요 시)', regimen: 'Amox/clav 875/125 q8–12h 또는 Cephalexin + Metronidazole' },
        { label: '복잡성', regimen: 'Ceftriaxone 2 g qd + Metronidazole 500 mg q8h' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'β-lactam 알레르기: Ciprofloxacin 400 q12h + Metronidazole',
        'MDRO 위험: Pip/tazo · Carbapenem · Tigecycline',
        '고령·면역저하·동반질환은 입원 치료'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '단순 5일.',
        '복잡·병소제거 후 4일(96h)',
        '병소 잔존·농양 시 호전 시까지 (5–14일)'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Amox/clav (IV)', normal: '(>30) 1.2 g q8h', mid: '(10–30) 1.2 g loading 후 0.6 g q12h', low: '1.2 g loading 후 0.6 g q12–24h' },
        { drug: 'Amox/clav (PO)', normal: '500 mg tid / 875 mg bid', mid: '(10–30) 250–500 mg bid', low: '(<10) 250–500 mg qd' },
        { drug: 'Cephalexin', normal: '500 mg qid', mid: '(10–50) 500 mg bid', low: '(<10) 500 mg q24h' },
        { drug: 'Ciprofloxacin (IV)', normal: '(>30) 400 mg q8–12h', mid: '(10–30) 200–400 mg q12–24h', low: '200–400 mg q12–24h' },
        { drug: 'Ciprofloxacin (PO)', normal: '500–750 mg q12h', mid: '(30–50) 250–750 mg q12h\n(10–30) 500–750 mg q24h', low: '500–750 mg q24h' },
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q6–8h\n(표준 3.375 g q6h)', mid: '(20–40) 4.5 g q8h\n(표준 2.25 g q6h)', low: '(<20) 4.5 g q12h\n(표준 2.25 g q8h)' }
      ],
      noAdjust: 'Ceftriaxone'
    },
    tips: [
      '3 cm↑ 게실 농양은 경피 배액 병행.',
      '위험인자 없는 단순 게실염은 항생제 없이 경과 관찰.',
      '반복 발작·협착·누공은 선택적 결장절제 상담.'
    ]
  },

  {
    id: 'gi-perforation',
    page: 10,
    categoryId: 'iai',
    categoryLabel: '복강내 감염 ④',
    title: '위·십이지장·소장 천공',
    titleSub: '',
    english: 'Perforated Peptic Ulcer & Small Bowel Perforation',
    orderRoutes: [
      empirical('Gastrointestinal tract', 'Peritonitis',
        'secondary (bowel perforation, ruptured appendix/diverticulum)'
      )
    ],
    urgent: false,
    keywords: ['천공', '복막염', '이차성 복막염', 'peritonitis', 'PPU', 'perforation', 'ceftriaxone', 'cefotaxime', 'metronidazole', 'moxifloxacin', 'cefepime', 'tigecycline'],
    drugs: ['Ceftriaxone', 'Cefotaxime', 'Metronidazole', 'Ciprofloxacin (IV)', 'Ciprofloxacin (PO)', 'Moxifloxacin', 'Pip/tazobactam', 'Cefepime', 'Tigecycline', 'Ampicillin', 'Vancomycin'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '장 내용물 복강 유출 → 이차성 복막염. 수술적 병소 제거가 가장 중요.',
        '중증·의료관련 시 배양(세균·진균), 발열 시 혈액배양.'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '장내세균(<em>E. coli</em> · <em>Klebsiella</em> · <em>Proteus</em>), 연쇄구균, 혐기균(<em>B. fragilis</em>).',
        '의료관련감염: 녹농균 · <em>Acinetobacter</em> · ESBL.'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '지역사회획득 ·\n경증–중등도 기준', regimen: 'Ceftriaxone 2 g qd + Metronidazole 500 q8h\n또는 Cefotaxime 2 g q8h + Metronidazole 500 q8h' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '알레르기: FQ+Metro · Moxifloxacin.',
        '중증/의료관련: Pip/tazo · Cefepime+Metro.',
        'ESBL: Carbapenem · Tigecycline.',
        '중증에선 장알균 커버(Ampicillin·Vancomycin) 고려',
        '무균부위 <em>Candida</em> 배양 시 항진균제 추가'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '병소 제거 후 4일(96h) 이내',
        '조기 수술 시(장손상 12h · 상부천공 24h 내) 24h 초과 불필요',
        '균혈증 시에는 7일'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Cefotaxime', normal: '1–2 g q8h', mid: '1–2 g q12h', low: '1–2 g q24h' },
        { drug: 'Ciprofloxacin (IV)', normal: '(>30) 400 mg q8–12h', mid: '(10–30) 200–400 mg q12–24h', low: '200–400 mg q12–24h' },
        { drug: 'Ciprofloxacin (PO)', normal: '500–750 mg q12h', mid: '(30–50) 250–750 mg q12h\n(10–30) 500–750 mg q24h', low: '500–750 mg q24h' },
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' }
      ],
      noAdjust: 'Ceftriaxone'
    },
    tips: [
      '치료 실패는 대개 불충분한 병소 제거',
      '4–7일 무호전 시 영상 재평가·재수술 고려',
      '경험적 항생제 선택보다 병소 제거의 신속성이 생존을 좌우.'
    ]
  },

  {
    id: 'liver-abscess',
    page: 11,
    categoryId: 'iai',
    categoryLabel: '복강내 감염 ⑤',
    title: '화농성 간농양',
    titleSub: '',
    english: 'Pyogenic Liver Abscess',
    orderRoutes: [
      empirical('Hepatobiliary', 'Liver abscess',
        'pyogenic, primary (K.pneumoniae)',
        'pyogenic, secondary (biliary or portal vein)'
      )
    ],
    urgent: false,
    keywords: ['간농양', '화농성 간농양', 'liver abscess', 'PLA', 'Klebsiella', '안내염', 'ceftriaxone', 'metronidazole', 'pip/tazo', 'meropenem', '배액'],
    drugs: ['Ceftriaxone', 'Metronidazole', 'Pip/tazobactam', 'Meropenem'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '발열 · 복통, ALP 상승이 가장 흔한 검사 이상(약 70%).',
        '조영증강 CT 혹은 초음파 검사로 진단',
        '3 cm 초과는 경피적 배액 필요, 5 cm↑는 카테터 거치'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>K. pneumoniae</em> · <em>E. coli</em>. 그 외 <em>Streptococcus</em> · <em>Enterococcus</em> · <em>Bacteroides</em>.'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '1차 추천', regimen: 'Ceftriaxone 2 g qd + Metronidazole 500 mg q8h' }
      ],
      note: '지역사회·담도계 수술력 모두 동일 — 광범위 원인균 포함'
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'ESBL 위험 높으면: Pip/tazo 4.5 g q8h 또는 Meropenem 1 g q8h',
        '다발성·점성 농양, 효모 검출, 폐쇄 담도와 교통 시 경피배액 실패 — 수술 고려'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '정맥주사 2–3주 후 경구 전환',
        '총 4–6주(경구 4–8주) 또는 영상상 농양 소실 시까지.'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q8h\n(표준 3.375 g q6h)', mid: '(20–40) 4.5 g q8h\n(표준 2.25 g q6h)', low: '(<20) 4.5 g q12h\n(표준 2.25 g q8h)' },
        { drug: 'Meropenem', normal: '1 g q8h', mid: '(25–50) 1 g q12h\n(10–25) 500 mg q12h', low: '500 mg q24h' }
      ],
      noAdjust: 'Ceftriaxone · Metronidazole'
    },
    tips: [
      '3 cm 초과 농양은 배액 병행. 항생제 전 혈액배양 + 농양 흡인 배양.',
      '배액 후 4–7일 무호전 시 파열·담도질환 재평가.',
      'K. pneumoniae 간농양은 안내염·전이감염 동반 가능 — 시력 증상 확인, 안과 의뢰.'
    ]
  },

  {
    id: 'cellulitis',
    page: 12,
    categoryId: 'ssti',
    categoryLabel: '피부·연조직 감염',
    title: '봉와직염 · 단독',
    titleSub: '(± 피부농양)',
    english: 'Cellulitis & Erysipelas',
    orderRoutes: [
      empirical('Skin & Soft tissue', 'Cellulitis',
        'mild to moderate',
        'severe'
      ),
      empirical('Skin & Soft tissue', 'Erysipelas', 'erysipelas')
    ],
    urgent: false,
    keywords: ['봉와직염', '단독', '피부농양', '연조직염', 'cellulitis', 'erysipelas', 'abscess', 'cephalexin', 'cefazolin', 'nafcillin', 'amp/sulbactam', 'clindamycin', 'vancomycin', 'MRSA'],
    drugs: ['Cephalexin', 'Amox/clav (PO)', 'Cefazolin', 'Nafcillin', 'Amp/sulbactam', 'Vancomycin', 'Clindamycin', 'TMP-SMX', 'Doxycycline'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '편측 발적 · 열감 · 부종 · 압통.',
        '화농성(농양) vs 비화농성.',
        '양측 하지에 발생하면 울혈성 피부염, DVT 등 다른 질환 먼저 감별 필요함'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '비화농성: β-hemolytic streptococcus(주로 <em>S. pyogenes</em>) &gt; <em>S. aureus</em>.',
        '화농성: <em>S. aureus</em> (국내 MRSA 약 10%)'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '비화농성·경증(외래)', regimen: 'Cephalexin 500 mg PO qid (또는 Amox/clav)' },
        { label: '비화농성·중등증(입원)', regimen: 'Cefazolin 2 g IV q8h (또는 Nafcillin · Amp/sulbactam)' },
        { label: '화농성 농양', regimen: '절개배농(I&D) — 경증은 항생제 불필요' },
        { label: '중증·MRSA 위험', regimen: '+ Vancomycin 15–20 mg/kg IV q8–12h' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '페니실린 알레르기: Clindamycin 300–450 mg qid',
        'MRSA 경구: TMP-SMX 2T bid 또는 Doxycycline 100 bid'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '봉와직염·단독: 5일 (호전 없으면 7–10일까지 연장.)',
        '단순 농양 I&D 후 불필요'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Cephalexin', normal: '500 mg qid', mid: '(10–50) 500 mg bid', low: '(<10) 500 mg q24h' },
        { drug: 'Cefazolin', normal: '1–2 g q8h', mid: '(30–50) 1–2 g q8–12h\n(10–30) 0.5–2 g q12h', low: '0.5–1 g q24h' },
        { drug: 'Amox/clav (PO)', normal: '500 mg tid / 875 mg bid', mid: '(10–30) 250–500 mg bid', low: '(<10) 250–500 mg qd' },
        { drug: 'Amp/sulbactam', normal: '(>30) 1.5–3 g q6h', mid: '(15–30) 1.5–3 g q12h', low: '(<15) 1.5–3 g q24h' }
      ],
      noAdjust: 'Clindamycin'
    },
    tips: [
      '양측성 발적은 봉와직염이 드묾 — 울혈성 피부염·DVT를 먼저 배제.',
      '경계를 표시하고 24–48h 재평가. 초기 발적 확대만으로 실패 판단 금지.',
      'MRSA 위험인자 없으면 β-lactam 단독으로 충분.'
    ]
  },

  {
    id: 'dfi',
    page: 13,
    categoryId: 'ssti',
    categoryLabel: '피부·연조직 감염',
    title: '당뇨발 감염',
    titleSub: '',
    english: 'Diabetic Foot Infection',
    orderRoutes: [
      empirical('Skin & Soft tissue', 'Diabetic foot infection')
    ],
    orderNote: '임상 상황은 mild/moderate와 severe ulcer로 시작하는 두 항목입니다. 복사 범위는 진단명까지입니다.',
    urgent: false,
    keywords: ['당뇨발', '당뇨족', 'DFI', 'diabetic foot', '골수염', 'probe-to-bone', 'ABI', 'amp/sulbactam', 'pip/tazo', 'vancomycin', 'cefepime', 'meropenem'],
    drugs: ['Cephalexin', 'Amox/clav (PO)', 'Amp/sulbactam', 'Ceftriaxone', 'Metronidazole', 'Pip/tazobactam', 'Vancomycin', 'Cefepime', 'Meropenem', 'Levofloxacin'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '국소 염증 징후 ≥2로 임상 진단(배양으로 진단하지 않음).',
        '<strong>Grade 2</strong> 경증(≤2 cm) / <strong>3</strong> 중등증(&gt;2 cm·심부) / <strong>4</strong> 중증(SIRS≥2).',
        '골수염 동반 시에는 사용 필요'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '경증: <em>S. aureus</em> · β-hemolytic strep. 만성기: +그람음성간균·혐기균 (다균성)',
        '재발 시 <em>P. aeruginosa</em>.'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '경증 Grade 2', regimen: 'Cephalexin 500 qid 또는 Amox/clav 875/125 bid' },
        { label: '중등증 Grade 3', regimen: 'Ampicillin/sulbactam 3 g IV q6h\n(또는 ceftriaxone 2 g + Metronidazole 500 mg q8h)' },
        { label: '중증 Grade 4', regimen: 'Pip/tazo 4.5 g IV q6h + Vancomycin' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'MRSA 위험: Vancomycin 병합',
        '녹농균 위험: Cefepime · Meropenem 사용',
        '알레르기: Levofloxacin + Metronidazole',
        '경증엔 MRSA·녹농균 경험적 커버 불필요'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '연조직 1–2주 (중증 3–4주).',
        '<strong>골수염:</strong> 절단 후 잔존 감염 없으면 2–5일 후 종료 가능 / 비수술 시 6주'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Cephalexin', normal: '500 mg qid', mid: '(10–50) 500 mg bid', low: '(<10) 500 mg q24h' },
        { drug: 'Amox/clav (PO)', normal: '500 mg tid / 875 mg bid', mid: '(10–30) 250–500 mg bid', low: '(<10) 250–500 mg qd' },
        { drug: 'Amp/sulbactam', normal: '(>30) 1.5–3 g q6h', mid: '(15–30) 1.5–3 g q12h', low: '(<15) 1.5–3 g q24h' },
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q6h', mid: '(20–40) 4.5 g q8h', low: '(<20) 4.5 g q12h' },
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' },
        { drug: 'Meropenem', normal: '1 g q8h', mid: '(25–50) 1 g q12h\n(10–25) 500 mg q12h', low: '500 mg q24h' }
      ],
      noAdjust: 'Ceftriaxone'
    },
    tips: [
      'probe-to-bone · X-ray · ESR/CRP로 골수염 평가,',
      'swab 배양 신뢰 금지(뼈 조직이 기준). ABI 관류 평가 필수.',
      '임상 소견으로 진단 — 배양만으로 감염을 진단하지 않음.'
    ]
  },

  {
    id: 'nsti',
    page: 14,
    categoryId: 'ssti',
    categoryLabel: '피부·연조직 감염',
    title: '괴사성 연조직 감염',
    titleSub: '',
    english: 'Necrotizing Soft Tissue Infection / Fasciitis',
    orderRoutes: [
      empirical('Skin & Soft tissue', 'Necrotizing Fasciitis'),
      empirical('Skin & Soft tissue', 'Gas gangrene', 'gas gangrene')
    ],
    orderNote: 'Necrotizing Fasciitis는 type I과 type II로 나뉩니다. 이 경로는 진단명까지 복사됩니다.',
    urgent: true,
    urgentTag: '응급 수술',
    keywords: ['괴사성', '근막염', 'NSTI', 'necrotizing fasciitis', 'gas gangrene', 'LRINEC', 'vibrio', '비브리오', 'aeromonas', 'clindamycin', 'pip/tazo', 'vancomycin', 'meropenem', 'debridement'],
    drugs: ['Pip/tazobactam', 'Meropenem', 'Vancomycin', 'Clindamycin', 'Penicillin G', 'Doxycycline', 'Ceftriaxone', 'Cefotaxime'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '임상 소견 대비 과도한 통증 · 급속한 진행 · 출혈성 수포 · 염발음 · 쇼크',
        'LRINEC ≥6은 참고일 뿐 낮아도 배제 불가 — 확진은 수술적 탐색.'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        'Type I 다균성(당뇨·간경변·회음부) 70–80%',
        'Type II (monomicrobial) <em>S. pyogenes</em> ± <em>S. aureus</em>',
        'Type III (G(−)/marine/gas gangrene) <em>V. vulnificus</em> (간경변+해산물/해수)'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '① 응급 수술', regimen: '<strong>입원 후 6–12h 이내 debridement → 항생제보다 우선</strong>' },
        { label: '② 광범위', regimen: 'Piperacillin/tazobactam 4.5 g IV q6h (또는 Meropenem)' },
        { label: '③ MRSA', regimen: 'Vancomycin 15–20 mg/kg IV q8–12h 병합' },
        { label: '④ 독소 억제', regimen: 'Clindamycin 600–900 mg IV q8h' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'Group A Strep 확인: Penicillin G 2–4 MU q4–6h + Clindamycin.',
        '<em>Vibrio</em>(해산물·간경변): Doxycycline + Ceftriaxone',
        '<em>Aeromonas</em>(민물 노출): Doxycycline + Cefotaxime'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '정해진 기간 없음 —',
        '추가 debridement 불필요해지고 + 혈역학 안정해진 후 + 48–72h 해열까지(통상 7–14일).'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q6h', mid: '(20–40) 4.5 g q8h', low: '(<20) 4.5 g q12h' },
        { drug: 'Meropenem', normal: '1 g q8h', mid: '(25–50) 1 g q12h\n(10–25) 500 mg q12h', low: '500 mg q24h' }
      ],
      noAdjust: 'Clindamycin · Ceftriaxone'
    },
    tips: [
      '영상 기다리느라 수술 지연 금지(24h 초과 시 사망률 급증).',
      '12–24h 이내 재수술로 병변 재평가(second-look).'
    ]
  },

  {
    id: 'meningitis',
    page: 15,
    categoryId: 'cns',
    categoryLabel: '중추신경계 감염',
    title: '급성 세균성 수막염',
    titleSub: '',
    english: 'Acute Bacterial Meningitis',
    orderRoutes: [
      empirical('Central Nervous system', 'Meningitis, acute bacterial',
        '18-50 yrs, immunocompetent',
        '> 50 yrs, alcoholics, immunocompromised',
        'post-surgical/traumatic'
      )
    ],
    urgent: true,
    urgentTag: '60분 이내 투여',
    keywords: ['수막염', '뇌수막염', 'meningitis', 'CSF', '요추천자', 'Listeria', 'dexamethasone', 'ceftriaxone', 'vancomycin', 'ampicillin', 'ceftazidime', 'cefepime', 'meropenem', 'acyclovir'],
    drugs: ['Ceftriaxone', 'Vancomycin', 'Ampicillin', 'Ceftazidime', 'Cefepime', 'Meropenem', 'TMP-SMX', 'Acyclovir (IV)'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '발열 · 경부강직 · 의식변화 중 ≥2가지',
        '혈액배양 후 즉시 요추천자 시행 — <strong>항생제는 응급실 도착 60분 이내 투여</strong>',
        '(CSF 검사 전 CT 선행해야 하는 경우: 면역저하 · 경련 · 유두부종 · 의식저하 · 국소신경학 징후)',
        '<strong>CSF 전형 소견 (세균성):</strong> WBC 1,000–5,000/µL (호중구 ≥80%) · protein 100–500 mg/dL · glucose &lt;40 mg/dL · CSF/혈청 glucose 비 &lt;0.4',
        '다음 중 하나라도 해당하면 세균성 가능성 ≥99%: glucose &lt;34 mg/dL · CSF/혈청 glucose 비 &lt;0.23 · protein &gt;220 mg/dL · WBC &gt;2,000/µL · 호중구 &gt;1,180/µL'
      ],
      calculatorId: 'csf'
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>S. pneumoniae</em> (최다) · <em>N. meningitidis</em>.',
        '&gt;50세·면역저하·알코올의존증 → <em>Listeria</em>',
        '수술 후·외상 → 포도알균·그람음성간균.'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '18–50세 면역정상', regimen: 'Ceftriaxone 2 g IV q12h + Vancomycin' },
        { label: '>50세 · 면역저하', regimen: '+ Ampicillin 2 g IV q4h (for <em>Listeria</em>) 병합' },
        { label: '수술 후 · 외상 · 원내', regimen: 'Vancomycin + Ceftazidime/Cefepime 또는 Meropenem' },
        { label: '스테로이드', regimen: 'Dexamethasone 0.15 mg/kg (≈10 mg) IV q6h × 4일' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'Vancomycin: 총 45–60 mg/kg/일 분할(부하 25–30). 스테로이드 병용 시 CSF 투과↓. 감량 금지.',
        'HSV 뇌염 감별 위해 acyclovir 병합할 수 있음'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '수막알균 · <em>Haemophilus</em> 7일.',
        '폐렴구균 10–14일(국내 7–10)',
        '<em>Listeria</em> ≥21일 · 그람음성 21–28일.',
        '반응 부진 시 24–36h 추적 요추천자검사'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Ampicillin', normal: '2 g q4h', mid: '(30–50) 2 g q6h\n(10–30) 2 g q8h', low: '(<10) 2 g q12h' },
        { drug: 'Ceftazidime', normal: '2 g q8h', mid: '(10–50) 2 g q12h', low: '(<10) 2 g q24h' },
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' },
        { drug: 'Meropenem', normal: '2 g q8h', mid: '(25–50) 2 g q12h\n(10–25) 1 g q12h', low: '1 g q24h' },
        { drug: 'TMP-SMX (TMP 기준)', normal: '5–20 mg/kg/일', mid: '(10–29) 5–10 mg/kg/일 (q12h 분할)', low: '(<10) not recommended' }
      ],
      noAdjust: 'Ceftriaxone'
    },
    tips: [
      'CT·요추천자 기다리느라 항생제 투약 지연 금지.',
      'Dexamethasone은 첫 항생제 전 또는 동시 — 6시간 넘으면 이득 없음.',
      '국내 폐렴구균 세팔로스포린 비감수성 존재 — vancomycin 병합 유지.'
    ]
  },

  {
    id: 'brain-abscess',
    page: 16,
    categoryId: 'cns',
    categoryLabel: '중추신경계 감염',
    title: '뇌농양',
    titleSub: '',
    english: 'Brain Abscess',
    orderRoutes: [
      empirical('Central Nervous system', 'Brain abscess',
        'primary, immunocompetent',
        'post-surgical/traumatic'
      )
    ],
    urgent: true,
    urgentTag: 'LP 금기',
    keywords: ['뇌농양', 'brain abscess', 'ring enhancement', '요추천자 금기', 'Nocardia', 'Toxoplasma', 'ceftriaxone', 'metronidazole', 'meropenem', 'vancomycin', 'voriconazole', 'TMP-SMX'],
    drugs: ['Ceftriaxone', 'Metronidazole', 'Meropenem', 'Vancomycin', 'Voriconazole', 'TMP-SMX'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '두통(대부분) + 발열(50%) + 국소신경 결손(50%): 세 가지 징후가 다 있는 경우는 절반 미만.',
        '조영 MRI ring enhancement + DWI 확산제한.',
        '<strong class="danger-text">요추천자 금기(뇌탈출 위험).</strong>'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '부비동 · 치성(odontogenic) → <em>S. anginosus</em> · 혐기균',
        '수술 후·외상 → <em>S. aureus</em>',
        '면역저하 → <em>Nocardia</em> · <em>Toxoplasma</em> · 진균.'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '기본', regimen: 'Ceftriaxone 2 g IV q12h + Metronidazole 500 mg q6h' },
        { label: '수술 후·외상·MRSA', regimen: 'Meropenem 2 g q8h + Vancomycin' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '면역저하: +Voriconazole · TMP-SMX (<em>Nocardia</em> · <em>Toxoplasma</em>).',
        '치성 단독(odontogenic): PCN G+Metro.',
        'β-lactam 알레르기: Meropenem.',
        '스테로이드는 부종·종괴효과 시에만.',
        '경련 위험 ~35% — 항경련제 예방 투여.'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '모든 환자 최소 6–8주 정주 투여',
        '완전 절제 시 4주 단축 고려해 볼 수 있음',
        '경구 전환은 개별화(감염 협진)'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Meropenem', normal: '2 g q8h', mid: '(25–50) 2 g q12h\n(10–25) 1 g q12h', low: '1 g q24h' },
        { drug: 'TMP-SMX (TMP 기준)', normal: '5–20 mg/kg/일', mid: '(10–29) 5–10 mg/kg/일 (q12h 분할)', low: '(<10) not recommended' }
      ],
      noAdjust: 'Ceftriaxone'
    },
    tips: [
      '직경 >2.5 cm는 정위적 흡인 원칙(진단+치료 동시)',
      '감염원(부비동 · 치아 · 심내막염) 반드시 찾아 제거.',
      '월 1–2회 영상으로 소실 확인(항생제 단독이면 더 자주).'
    ]
  },

  {
    id: 'cdi',
    page: 17,
    categoryId: 'gi',
    categoryLabel: '위장관 감염',
    title: 'C. difficile 감염',
    titleSub: '',
    english: 'Clostridioides difficile Infection (CDI)',
    orderRoutes: [
      empirical('Gastrointestinal tract', 'Clostridioides difficile colitis',
        'mild to moderate',
        'fulminant, severe complicated (ileus, megacolon, shock)'
      )
    ],
    urgent: false,
    keywords: ['CDI', 'C. diff', 'C. difficile', '설사', '위막성 대장염', '항생제 연관 설사', 'vancomycin', 'fidaxomicin', 'metronidazole', 'rifaximin', '대변이식', '손씻기'],
    drugs: ['Vancomycin', 'Metronidazole'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '24h 동안 형태가 없는 변 ≥3회일 때만 검사 시행. (덩어리가 진 대변이 나오거나, 무증상인 경우, 혹은 완치 확인 목적의 검사는 금지)',
        '<strong>중증:</strong> WBC ≥15,000 또는 Cr ≥1.5',
        '<strong>전격성:</strong> 저혈압 · 장마비 · 거대결장'
      ]
    },
    sec2: {
      title: '위험인자',
      items: [
        '항생제(clindamycin · 3/4세대 세팔로스포린 · fluoroquinolone · carbapenem)',
        '≥65세, 입원 · 요양시설, PPI 사용, 이전 CDI 병력.'
      ]
    },
    sec3: {
      title: '1차 치료 추천 (정상신기능 기준)',
      rows: [
        { label: '비중증·중증', regimen: 'Vancomycin 125 mg PO q6h × 10일' },
        { label: '(우선 권고 대안)', regimen: 'Fidaxomicin 200 mg PO q12h × 10일 <span class="muted-strike">(국내 미도입 약제)</span>' },
        { label: '전격성', regimen: 'Vancomycin 500 mg PO q6h + Metronidazole 500 IV q8h' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '장마비: vancomycin 관장 500 mg q6–8h',
        '1차 재발: vancomycin tapered/pulsed (125 bid 1주 → qd 1주 → q2–3일 2–8주)',
        '2차 이상: +rifaximin 또는 대변이식',
        '재발 고위험군: bezlotoxumab 고려',
        'metronidazole은 대체 불가 시 비중증만'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '초회 10일.',
        '전격성은 2주 이상 필요할 수 있음',
        '치료 종료 시기를 대변 검사로 판단하지 않음.'
      ]
    },
    sec6: { type: 'none' },
    tips: [
      '유발 항생제 즉시 중단이 가장 중요.',
      '접촉주의 + 비누와 물 손씻기(알코올 젤은 안 됨!).',
      '전격성에서 지사제 금기.'
    ]
  },

  {
    id: 'endocarditis',
    page: 18,
    categoryId: 'cv',
    categoryLabel: '심혈관계 감염',
    title: '감염성 심내막염',
    titleSub: '',
    english: 'Infective Endocarditis (IE)',
    orderRoutes: [
      empirical('Cardiovascular system', 'Endocarditis, native valve',
        'acute',
        'subacute'
      ),
      empirical('Cardiovascular system', 'Endocarditis, prosthetic valve',
        'early (<1 year)',
        'late (>1 year)'
      )
    ],
    orderNote: '인공판막 메뉴는 수술 후 1년 미만과 초과로 나뉩니다. 정확히 1년인 시점은 표기에 포함되지 않습니다.',
    urgent: false,
    keywords: ['심내막염', 'IE', 'endocarditis', '판막', '인공판막', 'TTE', 'TEE', 'vegetation', 'amp/sulbactam', 'gentamicin', 'vancomycin', 'rifampin', 'nafcillin', 'cefazolin', 'ampicillin', 'ceftriaxone'],
    drugs: ['Amp/sulbactam', 'Gentamicin', 'Vancomycin', 'Rifampin', 'Nafcillin', 'Cefazolin', 'Ceftriaxone', 'Ampicillin'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '원인불명 발열 + 판막질환(혹은 인공판막) · 정맥약물 · 최근 균혈증이 있었으면 의심',
        '혈액배양, 서로 다른 부위에서 3세트(≥1h 간격) 항생제 사용 전 시행.',
        'TTE → 필요 시 TEE. 배양음성 IE는 사전 항생제·특수 균 고려.'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '자연판막: <em>S. aureus</em>(최다·급성) · viridans strep(아급성) · <em>E. faecalis</em>.',
        '인공판막 조기(&lt;12개월): CNS · <em>S. aureus</em>.'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '안정된 아급성', regimen: '배양 결과를 기다린다 — 서둘러 시작 금지' },
        { label: '자연판막 급성', regimen: 'Amp/sulbactam 3 g q6h + Gentamicin 3 mg/kg/일' },
        { label: '인공판막', regimen: 'Vancomycin + Gentamicin + Rifampin 300 q8h' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'MSSA: Nafcillin · Cefazolin',
        'MRSA: Vancomycin',
        'viridans: Ceftriaxone 2 g qd',
        '장알균: Ampicillin 2 g q4h + Ceftriaxone 2 g q12h.',
        '인공판막 포도알균: +Rifampin +Gentamicin.',
        '배양음성이면 감염내과 협진 후 결정.'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '자연판막 4–6주(포도알균 6주) · 인공판막 ≥6주.',
        '<strong>기간을 산출하는 시작 시점은?</strong> → 혈액배양 첫 음전일.',
        '수술 시 판막 배양 양성이면 수술 시점 후 다시 산정. (그람염색만 양성이면 혈액배양 시점으로 계산)'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Ampicillin', normal: '2 g q4h', mid: '(30–50) 2 g q6h\n(10–30) 2 g q8h', low: '(<10) 2 g q12h' },
        { drug: 'Amp/sulbactam', normal: '(>30) 1.5–3 g q6h', mid: '(15–30) 1.5–3 g q12h', low: '(<15) 1.5–3 g q24h' },
        { drug: 'Cefazolin', normal: '1–2 g q8h', mid: '(30–50) 1–2 g q8–12h\n(10–30) 0.5–2 g q12h', low: '0.5–1 g q24h' },
        { drug: 'Gentamicin', normal: '3 mg/kg/일', spanMidLow: 'TDM 하에 투여 간격 연장' },
        { drug: 'Vancomycin', normal: '15–20 mg/kg q8–12h', spanMidLow: 'TDM(AUC) 기준으로 용량·간격 조절' }
      ],
      noAdjust: 'Ceftriaxone · Nafcillin · Rifampin'
    },
    tips: [
      '모든 심내막염은 감염내과 협진.',
      '수술: 심부전 · 조절 안 되는 감염 · vegetation ≥10 mm+색전.',
      'S. aureus 균혈증이면 TEE로 IE 배제.'
    ]
  },

  {
    id: 'febrile-neutropenia',
    page: 19,
    categoryId: 'immuno',
    categoryLabel: '면역저하자 감염',
    title: '호중구감소 발열',
    titleSub: '',
    english: 'Febrile Neutropenia',
    orderRoutes: [
      empirical('Systemic febrile illness', 'Neutropenic fever')
    ],
    orderWarning: 'MASCC 21점 이상은 합병증 저위험입니다. EMR의 입원(≥21점)과 외래(<21점) 표기는 본문 기준과 반대입니다. 점수만으로 입원 여부를 결정하지 마세요.',
    orderNote: '입원은 bacteria와 fungus로 나뉩니다. 복사 범위는 Neutropenic fever까지입니다.',
    urgent: true,
    urgentTag: '1시간 이내 투여',
    keywords: ['호중구감소', '호중구감소성 발열', 'FN', 'neutropenic fever', 'ANC', 'MASCC', 'pip/tazo', 'cefepime', 'meropenem', 'ciprofloxacin', 'amox/clav', 'vancomycin', '항진균제'],
    drugs: ['Pip/tazobactam', 'Cefepime', 'Meropenem', 'Ciprofloxacin (PO)', 'Ciprofloxacin (IV)', 'Amox/clav (PO)', 'Vancomycin'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        'ANC&lt;500(또는 48–72h 내 감소 예상) + ≥38.3℃ 1회 또는 ≥38.0℃ 1시간 이상 지속.',
        '고위험 = ANC≤100 &gt;7일 · 혈역학 불안정 · MASCC*&lt;21 → 입원하여 IV 항생제 사용.',
        '저위험 = MASCC*≥21.'
      ],
      callout: '* MASCC risk index for febrile neutropenia'
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '그람음성균: <em>E. coli</em> · <em>K. pneumoniae</em> · <em>P. aeruginosa</em> (항녹농균 커버 필수)',
        '그람양성균: CNS · <em>S. aureus</em> · viridans strep.'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '고위험(입원)', regimen: 'Pip/tazo 4.5 g IV q6h 또는 Cefepime 2 g q8h (단독)' },
        { label: '(대안)', regimen: 'Meropenem 1 g q8h — 내성균 위험·불안정 시' },
        { label: '저위험(외래 경구)', regimen: 'Ciprofloxacin 750 bid + Amox/clavulanate 875/125 bid' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'Vancomycin 추가: 쇼크 · 폐렴 · 카테터관련 감염 의심 · MRSA 집락 등에 한함 (48–72h 경과 중 MRSA 미확인 시 중단).',
        '4–7일 지속 발열 → 경험적 항진균제.'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '원인 미확인·안정 시: ANC≥500 회복까지(최소 7일).',
        '원인 확인 시 해당 감염의 표준 기간.'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q6h', mid: '(20–40) 4.5 g q8h', low: '(<20) 4.5 g q12h' },
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' },
        { drug: 'Meropenem', normal: '1 g q8h', mid: '(25–50) 1 g q12h\n(10–25) 500 mg q12h', low: '500 mg q24h' },
        { drug: 'Amox/clav (PO)', normal: '500 mg tid / 875 mg bid', mid: '(10–30) 250–500 mg bid', low: '(<10) 250–500 mg qd' },
        { drug: 'Ciprofloxacin (PO)', normal: '500–750 mg q12h', mid: '(30–50) 250–750 mg q12h\n(10–30) 500–750 mg q24h', low: '500–750 mg q24h' },
        { drug: 'Ciprofloxacin (IV)', normal: '(>30) 400 mg q8–12h', mid: '(10–30) 200–400 mg q12–24h', low: '200–400 mg q12–24h' }
      ]
    },
    tips: [
      '혈액배양 2세트 후 1시간 이내 첫 투여.',
      '염증 징후 없어도 발열만으로 적극 치료. 직장체온·수지검사 금기.'
    ]
  },

  {
    id: 'vertebral-osteomyelitis',
    page: 20,
    categoryId: 'bone',
    categoryLabel: '골·관절 감염',
    title: '감염 척추염',
    titleSub: '(경막외 농양)',
    english: 'Pyogenic Vertebral Osteomyelitis',
    orderRoutes: [
      empirical('Bone & Joint', 'Prosthesis related infection', 'long bone/vertebral osteomyelitis'),
      empirical('Central Nervous system', 'Spinal epidural abscess', 'hematogenous or direct extension from bone')
    ],
    orderNote: '척추 골수염은 인공삽입물 관련 감염 아래에, 척추 경막외 농양은 중추신경계 아래에 표시됩니다.',
    urgent: false,
    keywords: ['척추염', '경막외 농양', 'vertebral osteomyelitis', 'spondylodiscitis', 'epidural abscess', '결핵성 척추염', '요통', 'vancomycin', 'ceftriaxone', 'cefepime', 'nafcillin', 'cefazolin'],
    drugs: ['Vancomycin', 'Ceftriaxone', 'Cefepime', 'Nafcillin', 'Cefazolin'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '새로/악화되는 요통·경부통 + 발열 또는 ESR·CRP↑ 또는 균혈증 → 조영증강 MRI로 확인.',
        '혈액배양 2세트, 혈액배양 음성이면 영상유도 조직 생검 배양 필수 (AFB 도말/배양 · 진균 · 병리검사 동시 의뢰).'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>S. aureus</em> 40–60% · CNS · 연쇄구균 · 장내세균 10–20%.',
        '결핵성 척추염 감별(아급성인 경우 · 흉추 침범 · 큰 척추주위 농양이면서 낮은 CRP).'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '안정 시', regimen: '배양 전 항생제 보류 — 생검 결과까지 기다린다' },
        { label: '불안정·신경악화', regimen: 'Vancomycin 15–20 mg/kg q8–12h + Ceftriaxone 2 g qd' },
        { label: '의료관련·녹농균', regimen: 'Vancomycin + Cefepime 2 g q8h' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'MSSA: Nafcillin · Cefazolin',
        'MRSA: Vancomycin',
        '장내세균: Ceftriaxone',
        '결핵 HREZ 9–12개월 사용 필요.'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '최소 6주 이상.',
        '잔존 농양 · 척추 내 기구 · MRSA · 반응 불량 시 → 8–12주.',
        '경막외 농양 6–8주'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' },
        { drug: 'Cefazolin', normal: '1–2 g q8h', mid: '(30–50) 1–2 g q8–12h\n(10–30) 0.5–2 g q12h', low: '0.5–1 g q24h' }
      ],
      noAdjust: 'Ceftriaxone · Nafcillin'
    },
    tips: [
      '안정적이면 배양 전 항생제 먼저 사용 금지 (이미 투여한 채 온 경우라면 48–72h 중단 후(wash out) 다시 배양)',
      '경막외 농양+진행성 마비는 응급 감압수술 시행!'
    ]
  },

  {
    id: 'osteomyelitis-septic-arthritis',
    page: 21,
    categoryId: 'bone',
    categoryLabel: '골·관절 감염',
    title: '골수염 · 화농성 관절염',
    titleSub: '',
    english: 'Osteomyelitis & Septic Arthritis (± PJI)',
    orderRoutes: [
      empirical('Bone & Joint', 'Acute hematogenous osteomyelitis', 'adult'),
      empirical('Bone & Joint', 'Septic arthritis',
        'acute, polyarticular',
        'acute, monoarticular',
        'prosthetic joint/post operative'
      ),
      empirical('Bone & Joint', 'Prosthesis related infection', 'long bone/vertebral osteomyelitis')
    ],
    orderNote: '인공관절 및 수술 후 항목은 Septic arthritis 아래에 있습니다. Prosthesis related infection의 하위 항목은 장골 및 척추 골수염입니다.',
    urgent: false,
    keywords: ['골수염', '화농성 관절염', '인공관절', 'PJI', 'osteomyelitis', 'septic arthritis', 'DAIR', 'OVIVA', '임균', 'cefazolin', 'vancomycin', 'ceftriaxone', 'cefepime', 'nafcillin', 'rifampin', 'levofloxacin'],
    drugs: ['Cefazolin', 'Vancomycin', 'Ceftriaxone', 'Cefepime', 'Nafcillin', 'Rifampin', 'Levofloxacin', 'Doxycycline'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '화농성 관절염: 급성 단관절통(mono-articular) · 운동제한 → 관절천자 필수 (관절액 WBC&gt;50,000 시사).',
        '골수염: MRI + 뼈 조직배양이 기준 — sinus swab 결과는 신뢰 불가.'
      ],
      calculatorId: 'synovial'
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>S. aureus</em> 최다. 젊은 성 활동성 성인은 임균성(건초염+농포)도 고려.',
        '인공관절 감염은 CNS · <em>S. aureus</em>.'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '화농성 관절염', regimen: 'Cefazolin 2 g q8h (MRSA 위험 시 Vancomycin)' },
        { label: '그람음성·임균', regimen: 'Ceftriaxone 2 g qd · 임균 의심 1 g qd · 녹농균 위험 Cefepime 2 g q8h' },
        { label: '골수염 안정 시', regimen: '배양 확보 후 — Nafcillin 2 g q4h · Cefazolin 2 g q8h' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'MSSA: Nafcillin · Cefazolin',
        'MRSA: Vancomycin 15–20 q8–12h',
        '인공관절 유지 시 Rifampin 450 bid + Levofloxacin 750 qd 병용 (단독 사용은 금지)'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '골수염 총 6주(절제 후 4–6주)',
        '관절염 총 4주(IV 7–14일 후 경구)',
        '연쇄·폐렴구균 2주 · 그람음성 3–4주 · 임균 7일 · DAIR 3/6개월',
        'OVIVA — 조기 경구 전환 가능'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' },
        { drug: 'Cefazolin', normal: '1–2 g q8h', mid: '(30–50) 1–2 g q8–12h\n(10–30) 0.5–2 g q12h', low: '0.5–1 g q24h' }
      ],
      noAdjust: 'Ceftriaxone · Nafcillin'
    },
    tips: [
      '화농성 관절염은 정형외과 응급 — 즉시 충분한 배농.',
      '인공관절 감염은 정형외과+감염내과 공동 진료.',
      '임균성 관절염은 클라미디아 동시 치료 추천(doxycycline 100 bid 7일).'
    ]
  },

  {
    id: 'candidemia',
    page: 22,
    categoryId: 'fungal',
    categoryLabel: '진균 감염',
    title: '칸디다 혈증',
    titleSub: '',
    english: 'Candidemia',
    orderRoutes: [
      byPathogen('Blood', 'Yeast like cell',
        'Candida albicans, tropicalis, parapsilosis, lusitaniae',
        'Candida glabrata, krusei, auris'
      )
    ],
    urgent: false,
    keywords: ['칸디다', '칸디다혈증', 'candidemia', 'candida', '진균', 'caspofungin', 'micafungin', 'fluconazole', 'echinocandin', 'BDG', '안저검사', 'C. auris'],
    drugs: ['Caspofungin', 'Micafungin', 'Fluconazole'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '위험인자(중심정맥관·광범위항생제·TPN·복부수술·CRRT·호중구감소) + 원인불명 발열.',
        '혈액배양 민감도 40–50% — 음성이 배제 근거 아님. BDG는 배제에 유용.'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '국내: <em>C. albicans</em> 45% · <em>C. glabrata</em> 17%(fluconazole 내성↑) · <em>C. tropicalis</em> 17% · <em>C. parapsilosis</em> 15%.'
      ]
    },
    sec3: {
      title: '1차 항진균제 추천 (정상신기능 기준)',
      rows: [
        { label: '1차 추천', regimen: 'Caspofungin 70→50 qd 또는 Micafungin 100 mg IV q24h\n또는 Fluconazole IV 800 mg (12 mg/kg) loading → 400 mg (6 mg/kg) qd' }
      ],
      note: '— echinocandin이 fluconazole보다 우선 (호중구감소·불안정 시 필수)'
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'Fluconazole 전환 가능: v/s 안정적 + 혈액배양 음전 + 감수성 균주 + source control → Fluconazole 800 부하 → 400 qd 전환.',
        '<em>C. parapsilosis</em>의 Caspofungin MIC 상승은 임상적 의미 작아 사용 가능.',
        '<em>C. glabrata</em>(50%가량), <em>C. krusei</em>(90%가량)는 Fluconazole 내성인 경우가 많아 주의 필요'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '첫 음성 혈액배양일로부터 14일 + 증상 소실.',
        '전이 병소(안내염·심내막염) 시 연장.'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Fluconazole', normal: '800 mg 부하 → 400 mg qd', spanMidLow: '(≤50) 부하 후 유지용량 50%' }
      ],
      noAdjust: 'Caspofungin · Micafungin'
    },
    tips: [
      '중심정맥관 48–72h 내 제거. 안저검사 추천(1주 내).',
      '음전까지 추적 혈액배양 시행. 감염내과 협진이 예후를 개선.',
      'C. auris는 다제내성(fluconazole 93% 내성) — 접촉주의·전파 관리.'
    ]
  },

  {
    id: 'aspergillosis',
    page: 23,
    categoryId: 'fungal',
    categoryLabel: '진균 감염',
    title: '침습성 아스페르길루스증',
    titleSub: '',
    english: 'Invasive Aspergillosis (IA)',
    orderRoutes: [
      byPathogen('Respiratory specimen', 'Aspergillosis',
        'proven/probable invasive pulmonary aspergillosis',
        'possible invasive, chronic/subacute pulmonary aspergillosis'
      )
    ],
    orderNote: '호흡기 검체에서 확인한 폐아스페르길루스증 경로입니다. 폐외 감염의 전용 경로는 확인되지 않았습니다.',
    orderReminder: '직접 오더 / ID 협진 (voriconazole · isavuconazole)',
    urgent: false,
    keywords: ['아스페르길루스', '아스페르길루스증', 'IA', 'aspergillosis', 'halo sign', 'air-crescent', 'voriconazole', 'isavuconazole', 'posaconazole', 'L-AmB', 'amphotericin', 'TDM'],
    drugs: ['Voriconazole', 'Isavuconazole', 'Posaconazole', 'Amphotericin B'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '<strong>고위험군 위험인자 (+):</strong> 장기간의 호중구감소 · 동종조혈모이식 · GVHD · 고용량 스테로이드 · 중증 인플루엔자 / COVID-19 후 <strong>+ 폐병변 (영상검사로 확인).</strong>',
        '폐 CT에서 halo sign 확인(초기에 보이는 소견) → 중기~후기에는 air-crescent로 변함'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>A. fumigatus</em> 대다수 · <em>A. flavus</em> · <em>A. terreus</em>(AmB 본태내성).',
        'Azole 내성 국내 6.6% (전 세계 3–20%, 동남아 증가).'
      ]
    },
    sec3: {
      title: '1차 항진균제 추천 (정상신기능 기준)',
      rows: [
        { label: '1차 추천', regimen: 'Voriconazole 6 mg/kg IV q12h ×2 → 4 mg/kg q12h\n또는 Isavuconazole 200 q8h ×6회 → 200 qd (상호작용 적음)' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'Posaconazole도 1차 대안.',
        'Azole 불가·내성: L-AmB 3–5 mg/kg.',
        '중증/치료 실패 시 (salvage 치료): voriconazole + echinocandin 병용 고려.',
        '<em>A. niger</em>는 isavuconazole 내성.'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '최소 6–12주(통상 3개월 이상), 면역억제 지속되는 동안 계속 유지.',
        '재차 면역억제에 돌입할 경우 이차예방.'
      ]
    },
    sec6: { type: 'none' },
    tips: [
      'Voriconazole TDM 필수(CYP2C19 저대사 13–23%) 목표 1–5.5 µg/mL.',
      'tacrolimus 1/3 · cyclosporine 1/2 감량, rifampin 금기.',
      '만성 공동성 폐아스페르길루스증에 스테로이드 단독 사용 금지.'
    ]
  },

  {
    id: 'pjp',
    page: 24,
    categoryId: 'immuno',
    categoryLabel: '면역저하자 감염',
    title: '주폐포자충 폐렴',
    titleSub: '(PJP)',
    english: 'Pneumocystis jirovecii Pneumonia',
    orderRoutes: [
      byPathogen('Respiratory specimen', 'Pneumocystis jirovecii pneumonia (PCP)', 'PCP')
    ],
    orderReminder: '직접 오더 / ID 협진 (TMP-SMX)',
    urgent: false,
    keywords: ['PJP', 'PCP', '주폐포자충', 'pneumocystis', 'TMP-SMX', 'bactrim', 'HIV', '스테로이드', 'prednisone', 'pentamidine', 'atovaquone', 'dapsone', 'primaquine', 'GGO'],
    drugs: ['TMP-SMX', 'Clindamycin'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '<strong>위험군:</strong> HIV CD4&lt;200, prednisone ≥20 mg 4주 이상 사용, 혈액암·장기이식.',
        '<strong>주요 증상:</strong> 마른기침 · 호흡곤란 · 운동 시 SpO₂↓. 불명열',
        'HRCT GGO(정상이면 사실상 배제).'
      ],
      callout: 'Prednisone 20 mg equivalent (systemic steroid): Methylprednisolone 16 mg · Dexamethasone 3.2 mg · Hydrocortisone 80 mg · Cortisone 100 mg · Betamethasone 3.2 mg · Triamcinolone 16 mg',
      calculatorId: 'steroid'
    },
    sec2: {
      title: '진단검사',
      items: [
        '진단에 필요한 검체: 유도객담 혹은 BAL 검체를 이용한 PCP PCR → 양성이면 확진 가능',
        '일반 객담(유도객담 아닌) → 검사는 가능하나 민감도가 낮아 추천하지 않음.',
        '1,3 BDG 혈액 검사 추천 강도 낮음.'
      ]
    },
    sec3: {
      title: '1차 치료 추천 (정상신기능 기준)',
      rows: [
        { label: '1차 (중증 IV)', regimen: 'TMP-SMX: TMP 15–20 mg/kg/일, 3–4회 분할' },
        { label: '기간', regimen: 'HIV 21일 · non-HIV 14–21일' },
        { label: '스테로이드', regimen: 'PaO₂&lt;70 또는 A-a≥35 → prednisone 40 mg bid' }
      ]
    },
    sec4: {
      title: '2차 약제',
      items: [
        '경증: Dapsone+TMP / Atovaquone / Clindamycin+Primaquine.',
        '중증 대안: Pentamidine 4 mg/kg qd.',
        'Dapsone · Primaquine 전 G6PD.',
        'TMP-SMX는 Cr 상승·고칼륨혈증 흔함.'
      ]
    },
    sec5: {
      title: '특수 고려사항',
      items: [
        '<strong>HIV:</strong> 아급성. 수 주간에 걸쳐 발병. 균 부하 높아 진단 쉬움.',
        '<strong>Non-HIV:</strong> 급성. 수 일 내 급속 진행 · 사망률 30–50%. 균 부하가 많지 않아 BAL 필요한 경우가 많음'
      ],
      extraNote: '스테로이드 21일 감량: 40 bid×5 → 40 qd×5 → 20 qd×11. PJP 치료 항생제 시작 72h 이내 시작.\n스테로이드의 효과는 HIV 환자에서 검증. Non-HIV는 스테로이드 근거 약함 (그래도 저산소증 근거에 맞으면 사용하는 추세).'
    },
    sec6: { type: 'none' },
    tips: [
      '예방: CD4<200 또는 prednisone ≥20 mg 4주 이상 사용 → TMP-SMX 1T qd.',
      'leucovorin 병용 금기(치료 실패↑).'
    ]
  },

  {
    id: 'crbsi',
    page: 25,
    categoryId: 'bsi-sepsis',
    categoryLabel: '혈류 감염',
    title: '카테터 관련 혈류감염',
    titleSub: '',
    english: 'Catheter-Related BSI (CRBSI)',
    orderRoutes: [],
    orderNote: '카테터 관련 혈류감염 전용 경로는 확인되지 않았습니다. Systemic febrile illness의 Bacteremia는 균 형태별로 나뉩니다.',
    urgent: false,
    keywords: ['CRBSI', '카테터', '중심정맥관', '혈류감염', '균혈증', 'DTP', 'vancomycin', 'cefepime', 'pip/tazo', 'cefazolin', 'nafcillin', 'ampicillin'],
    drugs: ['Vancomycin', 'Cefepime', 'Pip/tazobactam', 'Cefazolin', 'Nafcillin', 'Ampicillin'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '다른 감염원 확인이 안 되는/명확하지 않은 발열 + 중심정맥관.',
        '카테터·말초 동시 배양 DTP* ≥2h면 확진.',
        '카테터 삽입부 화농 · 터널 감염 · 포트 농양 확인.'
      ],
      callout: '* DTP(Differential time to positivity, 배양양성 시간차): 중심정맥관 채혈 혈액배양에서 균이 자란 시간과 말초혈액 채혈 혈액배양에서 균이 자란 시간 비교 (중심정맥관이 2시간 이상 먼저 자란 경우)'
    },
    sec2: {
      title: '주요 원인균',
      items: [
        'CNS 최다 &gt; <em>S. aureus</em> &gt; <em>Enterococcus</em> &gt; 그람음성간균 &gt; <em>Candida</em>.',
        '메티실린 내성인 비율 높음.'
      ]
    },
    sec3: {
      title: '1차 경험적 항생제 추천 (정상신기능 기준)',
      rows: [
        { label: '경험적', regimen: 'Vancomycin 부하 20–35 mg/kg → 15–20 mg/kg q8–12h' },
        { label: '그람음성 추가', regimen: '불안정·호중구감소·femoral cath/투석 → Cefepime 또는 Pip/tazo' },
        { label: '항진균 추가 고려', regimen: 'TPN · 혈액암 · femoral cath' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'MSSA: Cefazolin · Nafcillin(우월)',
        'MRSA: Vancomycin',
        '장알균: Ampicillin.',
        'Linezolid 경험적 사용 금지.'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        'CNS: 5–7일(카테터 제거 시)',
        'MSSA/MRSA: 최소 14일 · 합병증 있으면 4–6주',
        '<em>Candida</em>: 혈액배양 첫 음성 후 14일.'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' },
        { drug: 'Cefazolin', normal: '1–2 g q8h', mid: '(30–50) 1–2 g q8–12h\n(10–30) 0.5–2 g q12h', low: '0.5–1 g q24h' }
      ],
      noAdjust: 'Ceftriaxone · Nafcillin'
    },
    tips: [
      '카테터 제거 필수: S. aureus · Pseudomonas · Candida · 터널감염 · 72h 지속 균혈증.',
      'S. aureus면 추적 혈액배양 + 심초음파 + 감염내과 협진'
    ]
  },

  {
    id: 'sepsis',
    page: 26,
    categoryId: 'bsi-sepsis',
    categoryLabel: '중증 감염',
    title: '패혈증 · 패혈성 쇼크',
    titleSub: '',
    english: 'Sepsis & Septic Shock — 초기 1시간',
    orderRoutes: [],
    orderNote: '감염원이 추정되면 Empirical antibiotics에서 해당 부위를 확인합니다. 감염원 불명 패혈증 및 패혈성 쇼크의 전용 경로는 확인되지 않았습니다.',
    urgent: true,
    urgentTag: '초기 1시간',
    keywords: ['패혈증', '패혈성 쇼크', 'sepsis', 'septic shock', 'SOFA', 'NEWS', 'MEWS', 'SIRS', 'lactate', '젖산', 'norepinephrine', 'MAP', 'vancomycin', 'pip/tazo', 'cefepime', 'SSC 2026', '연장주입'],
    drugs: ['Vancomycin', 'Pip/tazobactam', 'Cefepime'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '감염 의심 + SOFA 급성 ≥2점 상승.',
        '쇼크 = 수액소생 후에도 승압제 필요 + lactate&gt;2.',
        '선별은 NEWS·MEWS·SIRS 사용(qSOFA 단독 권고 철회, SSC 2026).'
      ],
      callout: 'Lactate 2 mmol/L (패혈증 지침 단위) → 18.02 mg/dL (우리병원 ABGA 단위)',
      calculatorId: 'lactate'
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '감염원별로 다름 — 폐·요로·복강·피부·카테터.',
        '감염원 불명이면 광범위로 시작 후 좁힌다.'
      ]
    },
    sec3: {
      title: '초기 1시간 처치 · 경험적 항생제 (정상신기능 기준)',
      rows: [
        { label: '1시간 이내', regimen: '배양 2쌍 채취 → 즉시 광범위 IV 항생제' },
        { label: '수액', regimen: '저혈압·젖산≥4 → crystalloid 30 mL/kg (3h 내)' },
        { label: '승압제', regimen: 'Norepinephrine, MAP ≥65 (말초정맥 시작 가능)' },
        { label: '감염원 불명', regimen: 'Vancomycin + Pip/tazo 4.5 g q6h(또는 Cefepime)' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'MRSA 커버는 고위험만.',
        '그람음성 이중커버는 MDR 위험만 — 감수성 확인 시 즉시 중단.',
        '경험적 항진균 원칙적 비권고(고위험만 echinocandin).'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '병소 제거 후 대개 7일.',
        '균 확인 시 de-escalation(강한 권고).',
        'PCT는 중단 판단에만.'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Pip/tazobactam', normal: '(>40) 4.5 g q6h', mid: '(20–40) 4.5 g q8h', low: '(<20) 4.5 g q12h' },
        { drug: 'Cefepime', normal: '(>60) 2 g q8h', mid: '(30–60) 2 g q12h\n(11–29) 1 g q12h', low: '(<11) 1 g q24h' },
        { drug: 'Vancomycin', normal: '15–20 mg/kg q8–12h', spanMidLow: 'TDM(AUC) 기준으로 용량·간격 조절' }
      ]
    },
    tips: [
      '쇼크는 1시간 이내 투여 — 배양 때문에 지연 금지.',
      '감염원 제거는 6시간 이내.',
      'β-lactam 유지는 연장주입(SSC 2026).'
    ]
  },

  {
    id: 'herpes-zoster',
    page: 27,
    categoryId: 'viral',
    categoryLabel: '바이러스 감염',
    title: '대상포진',
    titleSub: '',
    english: 'Herpes Zoster',
    orderRoutes: [],
    orderNote: '대상포진 전용 경로는 확인되지 않았습니다. 뇌척수액과 뇌염 메뉴의 VZV는 중추신경계 감염 항목입니다.',
    orderReminder: '직접 오더 (acyclovir · valacyclovir)',
    urgent: false,
    keywords: ['대상포진', 'herpes zoster', 'shingles', 'VZV', 'Hutchinson', 'Ramsay Hunt', 'PHN', 'valacyclovir', 'acyclovir', 'famciclovir', '싱그릭스', '신경독성'],
    drugs: ['Valacyclovir', 'Acyclovir (PO)', 'Acyclovir (IV)'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '한쪽 피부분절 국한 수포성 발진(정중선 안 넘음) + 2–3일 선행 전구통.',
        '임상 진단 원칙. 비전형·파종성·무발진 신경통은 수포액(CSF) PCR.'
      ]
    },
    sec2: {
      title: '위험군 · 합병증',
      items: [
        '50세↑ · 면역저하.',
        '안부대상포진(Hutchinson 징후 → 즉시 안과) · Ramsay Hunt · 파종성 · 대상포진후신경통(PHN).'
      ]
    },
    sec3: {
      title: '1차 항바이러스제 추천 (정상신기능 기준)',
      rows: [
        { label: '경구 1차 (72h 내)', regimen: 'Valacyclovir 1,000 mg PO tid × 7일' },
        { label: '대안', regimen: 'Acyclovir 800 mg PO 5회/일 · Famciclovir 250 mg tid × 7일' },
        { label: 'IV 적응', regimen: '파종성·안부·CNS·면역저하 → Acyclovir 10 mg/kg q8h × 7일' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '통증: gabapentin·pregabalin 조기 병용.',
        '스테로이드는 급성통증만 단축(PHN 예방 못함) — 선택적.',
        'PHN: TCA·리도카인 패치.',
        'Famciclovir 국내 허가 250 tid (Harrison 22e는 500 tid).'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '경구 7일 · IV 7–10일(CNS 10–14일).',
        '면역저하는 호전 후 경구 전환.',
        '백신: 재조합(싱그릭스) 50세↑ 0·2개월 2회 근주.'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Valacyclovir', normal: '1 g tid', mid: '(30–49) 1 g q12h\n(10–29) 1 g q24h', low: '(<10) 500 mg q24h' },
        { drug: 'Acyclovir (PO)', normal: '800 mg 5회/일', mid: '(10–25) 800 mg q8h', low: '(<10) 800 mg q12h' },
        { drug: 'Acyclovir (IV)', normal: '10 mg/kg q8h', mid: '(25–50) 10 mg/kg q12h\n(10–25) 10 mg/kg q24h', low: '(<10) 5 mg/kg q24h' }
      ]
    },
    tips: [
      '국소는 병변 피복(접촉주의), 파종성·면역저하는 공기+접촉주의(가피화까지).',
      'Hutchinson 징후면 즉시 안과.',
      '신기능 저하 시 acyclovir 계열은 반드시 감량 — 신경독성 주의.'
    ]
  },

  {
    id: 'varicella-hsv',
    page: 28,
    categoryId: 'viral',
    categoryLabel: '바이러스 감염',
    title: '수두 · 단순포진',
    titleSub: '',
    english: 'Varicella (VZV) & Herpes Simplex (HSV)',
    orderRoutes: [],
    orderNote: '수두 및 단순포진 전용 경로는 확인되지 않았습니다. 뇌척수액과 뇌염 메뉴의 HSV, VZV는 중추신경계 감염 항목입니다.',
    orderReminder: '직접 오더',
    urgent: false,
    keywords: ['수두', '단순포진', 'VZV', 'HSV', 'varicella', 'herpes simplex', '뇌염', '성기 포진', 'acyclovir', 'valacyclovir', 'VZIG', '제2급'],
    drugs: ['Acyclovir (PO)', 'Acyclovir (IV)', 'Valacyclovir'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '수두: 몸통→전신, 여러 단계 병변 동시(반점·구진·수포·가피). 성인은 중증 — 수두 폐렴 주의.',
        'HSV: 구강·성기 수포성 궤양, 재발성.'
      ]
    },
    sec2: {
      title: '전염력 · 잠복기',
      items: [
        '수두 전염기 = 발진 2일 전 ~ 모든 병변 가피화까지.',
        '공기·접촉 전파, 잠복기 10–21일.'
      ]
    },
    sec3: {
      title: '1차 항바이러스제 추천 (정상신기능 기준)',
      rows: [
        { label: '수두 (성인)', regimen: 'Acyclovir 800 mg PO 5회/일 × 5–7일' },
        { label: '중증·면역저하', regimen: 'Acyclovir 10 mg/kg IV q8h × 7–10일' },
        { label: '성기 herpes 초발', regimen: 'Valacyclovir 1 g PO bid × 7–10일' },
        { label: 'HSV 뇌염', regimen: 'Acyclovir 10 mg/kg IV q8h × 14–21일' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '노출 후 예방: 미면역자 3–5일 내 백신 / 면역저하·임신부 VZIG 125 IU/10 kg — 96h(가급적 72h) 이내, 최대 10일.',
        'VZIG 불가·96h 경과: 노출 7일째부터 acyclovir 예방 투여.',
        '재발 성기 herpes: valacyclovir 500 bid × 3일.'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '수두 5–7일 · HSV 초발 7–10일 · 재발 1–5일 · 뇌염 14–21일.',
        '뇌염은 CSF HSV DNA 음전 확인 후 종료 고려.'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Acyclovir (PO)', normal: '800 mg 5회/일', mid: '(10–25) 800 mg q8h', low: '(<10) 800 mg q12h' },
        { drug: 'Acyclovir (IV)', normal: '10 mg/kg q8h', mid: '(25–50) 10 mg/kg q12h\n(10–25) 10 mg/kg q24h', low: '(<10) 5 mg/kg q24h' },
        { drug: 'Valacyclovir', normal: '1 g bid', mid: '(10–29) 1 g q24h', low: '(<10) 500 mg q24h' }
      ]
    },
    tips: [
      '수두는 공기+접촉주의, 가피화까지. 제2급 — 24시간 내 신고.',
      '미면역 노출 의료진 8–21일 근무 제한.'
    ]
  },

  {
    id: 'influenza',
    page: 29,
    categoryId: 'viral',
    categoryLabel: '바이러스 감염',
    title: '인플루엔자',
    titleSub: '',
    english: 'Influenza',
    orderRoutes: [
      empirical('Respiratory tract', 'Influenza', 'Influenza'),
      byPathogen('Respiratory specimen', 'Influenza', 'influenza')
    ],
    urgent: false,
    keywords: ['인플루엔자', '독감', 'flu', 'influenza', 'oseltamivir', '타미플루', 'peramivir', '페라미플루', 'baloxavir', '조플루자', 'zanamivir'],
    drugs: ['Oseltamivir', 'Peramivir', 'Baloxavir'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '유행기 발열 + 호흡기 증상.',
        '신속항원 민감도 50–70% — 신속항원 검사 음성이어도 고위험 · 입원 · 중증은 결과 기다리지 말고 항바이러스제 투여 고려'
      ]
    },
    sec2: {
      title: '치료 대상',
      items: [
        '입원 전원 · 중증/진행성 · 고위험군(65세↑ · 만성질환 · 임신 · BMI≥40 · 면역저하 · 요양시설).',
        '건강 성인 외래는 48h 이내면 항바이러스제 사용 고려'
      ]
    },
    sec3: {
      title: '1차 항바이러스제 추천 (정상신기능 기준)',
      rows: [
        { label: '1차', regimen: 'Oseltamivir 75 mg PO bid × 5일 (임신부에도 선호)' },
        { label: '경구 불가', regimen: 'Peramivir 600 mg IV 단회 (15분 이상 주입)' },
        { label: '단회 경구', regimen: 'Baloxavir 40 mg(&lt;80 kg) · 80 mg(≥80 kg) 단회' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        'Baloxavir 단독은 아래 상황에서 권고 X: 입원·중증·면역저하·임신부·수유부 (내성 출현 2–10%).',
        'Zanamivir 흡입은 아래 상황에서 권고 X: 천식·COPD.',
        '노출 후 예방: oseltamivir 75 qd × 7일.'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '5일(단회 제제 제외).',
        '중증·면역저하 연장 고려.',
        '고용량(150 bid) 비권고.'
      ]
    },
    sec6: {
      type: 'standard',
      rows: [
        { drug: 'Oseltamivir', normal: '75 mg bid', mid: '(30–60) 30 mg bid\n(10–30) 30 mg qd', low: '(투석) 30 mg 매 투석 후' },
        { drug: 'Peramivir', normal: '600 mg 1회', mid: '(30–49) 200 mg\n(10–29) 100 mg', low: '(투석) 100 mg 투석 후' }
      ],
      noAdjust: 'Baloxavir'
    },
    tips: [
      '48h 이내 시작 원칙, 입원·중증은 48h 지나도 투여.',
      '비말주의(발병 7일 vs 해열 24h 중 긴 쪽).'
    ]
  },

  {
    id: 'malaria-domestic',
    page: 30,
    categoryId: 'febrile',
    categoryLabel: '기타 전신 발열질환',
    title: '말라리아 ①',
    titleSub: '(국내)',
    english: 'Malaria — 국내발생 삼일열 (P. vivax)',
    orderRoutes: [
      byPathogen('Others', 'Malaria', 'vivax malaria')
    ],
    orderNote: 'EMR은 원충 종으로 구분합니다. 국내 삼일열에 해당하는 항목입니다.',
    orderReminder: '클로로퀸·프리마퀸 모두 경구',
    urgent: false,
    keywords: ['말라리아', '삼일열', 'malaria', 'vivax', 'chloroquine', '클로로퀸', 'primaquine', '프리마퀸', 'tafenoquine', 'G6PD', '피라맥스', '제3급'],
    drugs: ['Chloroquine', 'Primaquine'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '위험지역(인천·경기북부·강원 접경) 거주 · 군 복무 · 방문자에서 37.5℃ 이상 발열은 반드시 의심.',
        '48시간 주기 발열·오한·발한, 혈소판감소·비장종대. 장기잠복기로 인해 노출 수개월 뒤 발병 가능.',
        '진단: 말초혈액도말(후층+박층) 표준 — 종 동정 + 무성 기생충혈증 % 산정, Malaria 신속진단 함께 시행.'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>Plasmodium vivax</em>(삼일열원충) 단독 — 국내 토착형. 간 내 hypnozoite로 재발.'
      ]
    },
    sec3: {
      title: '1차 항말라리아제 추천 (정상신기능 기준)',
      rows: [
        { label: '삼일열 혈액기', regimen: 'Chloroquine 총 25 mg base/kg (10 mg/kg 복용 → 24시간째 10 mg/kg → 48시간째 5 mg/kg)' },
        { label: '대안 용법', regimen: '처음 10 mg/kg → 6h · 24h · 48h째 각 5 mg/kg (4회 분할)' },
        { label: '근치·재발예방★', regimen: 'Primaquine 총 3.5 mg base/kg — 0.25/kg×14일 또는 0.5/kg×7일' },
        { label: '임신부', regimen: 'Chloroquine 성인과 동일 — primaquine은 분만·수유 후' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '고정용량 아닌 체중 기반 용량으로 투약.',
        '클로로퀸 금기·치료 실패 시 피라맥스 대체.',
        'G6PD 결핍: 0.75 mg/kg 주 1회 × 8주.',
        '순응도 우선 시 tafenoquine 고려 (투여 전 G6PD 검사 필수).'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '클로로퀸 3일(0·24·48h)로 완료.',
        '프리마퀸 14일 또는 7일 — 중단 없이 완주해야 재발을 막을 수 있음.',
        '치료 후 재발열 시 도말 재검.',
        '복약 순응도 확인이 근치의 핵심.'
      ]
    },
    sec6: {
      type: 'malaria',
      rows: [
        { drug: 'Chloroquine', dose: '25 mg/kg', renal: '조절 불필요', hd: '불필요' },
        { drug: 'Primaquine', dose: '3.5 mg/kg', renal: '조절 불필요', hd: '불필요' },
        { drug: 'Tafenoquine', dose: '300 mg', renal: '자료 부족', hd: '자료 부족' }
      ],
      prophylaxis: {
        title: '국내 위험지역 예방화학요법',
        items: [
          '클로로퀸 310 mg base 주 1회(소아 5 mg/kg) — 1~2주 전부터 노출 후 4주까지.',
          '프리마퀸 30 mg 매일(소아 0.5 mg/kg) — 1~2일 전부터 노출 후 1주까지.',
          '재발 방지 위해 종말예방 도입 가능.'
        ]
      }
    },
    tips: [
      '제3급 감염병 — 진단 즉시(24시간 이내) 신고.',
      '프리마퀸 투여 전 G6PD 검사 시행 — 결핍 시 주 1회 8주 요법으로 변경.',
      '국내 삼일열도 재발 방지 근치요법을 반드시 완료(복약 순응도 확인).'
    ]
  },

  {
    id: 'malaria-imported',
    page: 31,
    categoryId: 'febrile',
    categoryLabel: '기타 전신 발열질환',
    title: '말라리아 ②',
    titleSub: '(해외유입)',
    english: 'Malaria — 해외유입 · 중증 · 예방요법',
    orderRoutes: [
      byPathogen('Others', 'Malaria',
        'vivax malaria',
        'falcifarum malaria'
      )
    ],
    orderNote: 'EMR은 원충 종으로 구분합니다. 열대열 항목은 화면에 falcifarum malaria로 표시되며 표준 종명은 P. falciparum입니다. 이 메뉴에는 중증도 및 예방 분기가 없습니다.',
    orderReminder: '중증은 권역 비축 artesunate 요청',
    urgent: true,
    urgentTag: '열대열 입원',
    keywords: ['말라리아', '해외유입', '열대열', 'malaria', 'falciparum', 'artesunate', '피라맥스', 'pyramax', 'atovaquone', 'mefloquine', 'primaquine', 'quinine', '여행자 예방', '제3급'],
    drugs: ['Artesunate', 'Pyramax', 'Atovaquone-proguanil', 'Primaquine', 'Doxycycline'],
    sec1: {
      title: '언제 의심할까 / 진단',
      items: [
        '말라리아 위험지역 여행력이 있는 발열 환자는 해외유입 말라리아를 의심.',
        '열원충 종이 불확실하면 열대열로 간주해 치료하며, 열대열은 입원치료가 원칙.',
        '진단: 도말로 종 동정 + 무성 기생충혈증 % 필수 산정, RDT 신속 선별 · 필요시 PCR.'
      ]
    },
    sec2: {
      title: '주요 원인균',
      items: [
        '<em>P. falciparum</em>(열대열) 최우선 · <em>P. vivax</em> / <em>P. ovale</em> / <em>P. malariae</em> / <em>P. knowlesi</em>. 종 불명이면 열대열.'
      ]
    },
    sec3: {
      title: '1차 항말라리아제 추천 (정상신기능 기준)',
      rows: [
        { label: '비중증 1차', regimen: 'Artesunate-pyronaridine(피라맥스) 1일 1회 × 3일' },
        { label: '비중증 대안', regimen: 'Atovaquone-proguanil 4정/일 × 3일 / Mefloquine 총 25 mg/kg' },
        { label: '중증', regimen: 'Artesunate 2.4 mg/kg IV 0·12·24h → 1일 1회' },
        { label: 'vivax 근치★', regimen: 'Primaquine 총 7 mg/kg — 0.5/kg×14일 또는 1 mg/kg×7일' }
      ]
    },
    sec4: {
      title: '2차 약제 · 특수상황',
      items: [
        '예방화학요법에 쓴 약물은 치료에서 배제.',
        '활동성 간질환자는 피라맥스 주의.',
        '피라맥스 곤란 시 A-P 3일 → 메플로퀸.',
        '감수성 있는 비열대열: 클로로퀸 3일 가능.',
        'artesunate 금기 시 quinine IV.'
      ]
    },
    sec5: {
      title: '사용 기간',
      items: [
        '비중증은 경구 3일로 완료.',
        '중증: IV artesunate 최소 24h(3회) → 경구 가능 시 3일 경구로 완료.',
        '24h 후 기생충혈증 &gt;1%거나 경구 불가 시 최대 6일 추가(총 7일).'
      ]
    },
    sec6: {
      type: 'malaria',
      rows: [
        { drug: 'Artesunate', dose: '2.4 mg/kg', renal: '조절 불필요', hd: '불필요' },
        { drug: 'Pyramax', dose: '1일 1회', renal: '조절 불필요', hd: '불필요' },
        { drug: 'Atovaquone-proguanil', dose: '치료: 4정/일 × 3일\n(예방: 1정/일)', renal: 'CrCl<30 금기', hd: '금기' }
      ],
      prophylaxis: {
        title: '여행자 예방화학요법',
        items: [
          '메플로퀸 1정/주 — 2~3주 전부터 노출 후 4주(임신·수유 가능).',
          '아토바쿠온-프로구아닐 1정/일 — 1~2일 전부터 노출 후 7일.',
          '독시사이클린 100 mg/일 — 1~2일 전부터 노출 후 4주(8세 미만 금기).'
        ]
      }
    },
    tips: [
      '제3급 감염병 — 진단 즉시(24시간 이내) 신고, 해외유입은 원충형 기입.',
      '주사제 대기 중에도 경구 항말라리아제로 즉시 치료를 시작한다.',
      '임신부 중증은 재태연령 무관 artesunate · primaquine은 분만·수유 후.'
    ]
  }
];

// 검색 및 이전 버전과의 호환용 텍스트. 주의 사항과 미확인 메뉴는 복사할 경로에 넣지 않습니다.
for (const disease of DISEASES) {
  disease.orderPath = disease.orderRoutes.flatMap(({ base, choices }) =>
    choices.length ? choices.map(item => item.path) : [base]
  ).join('\n');
}

window.EUMC_ASP.CATEGORIES = CATEGORIES;
window.EUMC_ASP.DISEASES = DISEASES;
