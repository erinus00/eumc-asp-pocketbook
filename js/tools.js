// 임상 실무 계산기 모듈 (포켓북 수록 공식·기준 기반)
window.EUMC_ASP = window.EUMC_ASP || {};

function calcCockcroftGault({ age, weight, scr, sex }) {
  const a = parseFloat(age);
  const w = parseFloat(weight);
  const c = parseFloat(scr);
  if (!a || !w || !c || a <= 0 || w <= 0 || c <= 0) return null;
  let crcl = ((140 - a) * w) / (72 * c);
  if (sex === 'F') crcl *= 0.85;
  return Math.round(crcl * 10) / 10;
}

function getRenalBucket(crcl, isHD) {
  if (isHD) return 'hd';
  if (crcl === null || crcl === undefined || Number.isNaN(crcl)) return null;
  if (crcl > 50) return 'normal';
  if (crcl >= 10) return 'mid';
  return 'low';
}

function getRenalBucketLabel(crcl, isHD) {
  if (isHD) return '혈액투석 (HD)';
  if (crcl === null || crcl === undefined) return '';
  return `CrCl ${crcl} mL/min`;
}

// ===== 약제별 CrCl 구간 매칭 =====
// 용량표 셀의 "(30–60)", "(>60)", "(<11)", "(≤15)" 표기를 읽어 환자 CrCl이 실제로 속하는
// 줄만 강조하기 위한 함수. 약제마다 구간 경계가 다르므로(예: cefepime >60, pip/tazo <20)
// 고정 3구간(>50 / 10–50 / <10)으로 열 전체를 강조하면 다른 용량이 강조될 수 있다.
const CRCL_RANGE_RE = /\(\s*(?:(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)|([<>≤≥])\s*(\d+(?:\.\d+)?))\s*\)/;

function parseCrclRange(line) {
  const m = CRCL_RANGE_RE.exec(String(line || ''));
  if (!m) return null;
  if (m[1] !== undefined) return { lo: parseFloat(m[1]), hi: parseFloat(m[2]) };
  const n = parseFloat(m[4]);
  if (m[3] === '>') return { lo: n + 1, hi: Infinity };
  if (m[3] === '≥') return { lo: n, hi: Infinity };
  if (m[3] === '<') return { lo: -Infinity, hi: n - 1 };
  return { lo: -Infinity, hi: n };
}

// row: { normal, mid, low } 문자열. 반환: 각 열의 { hit, lines } (lines = 줄별 강조 여부, 전체 강조면 null)
// CrCl은 정수로 반올림해 비교한다 (구간 표기가 정수 단위이므로).
function matchRenalRow(row, crcl) {
  const keys = ['normal', 'mid', 'low'];
  const out = { normal: { hit: false, lines: null }, mid: { hit: false, lines: null }, low: { hit: false, lines: null } };
  if (crcl === null || crcl === undefined || Number.isNaN(crcl)) return out;
  const c = Math.round(crcl);
  const all = [];
  const cells = {};
  let explicit = false;

  keys.forEach((k) => {
    const lines = String(row[k] === undefined || row[k] === null ? '' : row[k]).split('\n');
    let current = null;
    let hasRanges = false;
    const on = lines.map((ln) => {
      const r = parseCrclRange(ln);
      if (r) {
        current = r;
        hasRanges = true;
        all.push(r);
      }
      return Boolean(current && c >= current.lo && c <= current.hi);
    });
    cells[k] = { hasRanges, on };
    if (on.some(Boolean)) explicit = true;
  });

  if (explicit) {
    keys.forEach((k) => {
      const on = cells[k].on;
      if (on.some(Boolean)) out[k] = { hit: true, lines: on.every(Boolean) ? null : on };
    });
    return out;
  }

  // 구간 표기가 전혀 없는 약제: 열 머리글의 기본 구간(>50 / 10–50 / <10)을 따른다.
  if (all.length === 0) {
    const b = getRenalBucket(crcl, false);
    if (b && out[b]) out[b] = { hit: true, lines: null };
    return out;
  }

  // 구간 표기는 있으나 환자 CrCl이 어느 괄호에도 속하지 않는 경우:
  // 괄호가 없는 칸이 "나머지 구간"을 뜻할 때만 그 칸을 강조하고, 아니면 강조하지 않는다.
  const above = all.every((r) => r.hi < c);
  const below = all.every((r) => r.lo > c);
  const target = above ? 'normal' : below ? 'low' : 'mid';
  if (!cells[target].hasRanges) out[target] = { hit: true, lines: null };
  return out;
}

// 전신 스테로이드 등가 비율 (Prednisone 20 mg 기준 — 포켓북 p.24)
const STEROID_EQUIV = [
  { id: 'prednisone', name: 'Prednisone / Prednisolone', eq20: 20, unit: 'mg' },
  { id: 'methylpred', name: 'Methylprednisolone', eq20: 16, unit: 'mg' },
  { id: 'dexamethasone', name: 'Dexamethasone', eq20: 3.2, unit: 'mg' },
  { id: 'hydrocortisone', name: 'Hydrocortisone', eq20: 80, unit: 'mg' },
  { id: 'cortisone', name: 'Cortisone', eq20: 100, unit: 'mg' },
  { id: 'betamethasone', name: 'Betamethasone', eq20: 3.2, unit: 'mg' },
  { id: 'triamcinolone', name: 'Triamcinolone', eq20: 16, unit: 'mg' }
];

function convertSteroidToPrednisone(drugId, doseMg) {
  const item = STEROID_EQUIV.find((s) => s.id === drugId);
  const d = parseFloat(doseMg);
  if (!item || !d || d <= 0) return null;
  const predEq = (d / item.eq20) * 20;
  return {
    prednisoneMg: Math.round(predEq * 10) / 10,
    isHighRiskPjp: predEq >= 20,
    conversions: STEROID_EQUIV.map((target) => ({
      ...target,
      dose: Math.round(((predEq / 20) * target.eq20) * 100) / 100
    }))
  };
}

// Lactate 변환 (포켓북 p.26: 2 mmol/L -> 18.02 mg/dL, 1 mmol/L = 9.01 mg/dL)
const LACTATE_FACTOR = 9.01;

function lactateMmolToMg(mmol) {
  const v = parseFloat(mmol);
  if (Number.isNaN(v) || v < 0) return null;
  return Math.round(v * LACTATE_FACTOR * 100) / 100;
}

function lactateMgToMmol(mg) {
  const v = parseFloat(mg);
  if (Number.isNaN(v) || v < 0) return null;
  return Math.round((v / LACTATE_FACTOR) * 100) / 100;
}

// 체중 기반 주요 용량 계산 (포켓북 수록 용법)
function calcWeightBasedDoses(weightKg) {
  const w = parseFloat(weightKg);
  if (!w || w <= 0) return [];
  const r = (n) => Math.round(n);
  const r1 = (n) => Math.round(n * 10) / 10;
  return [
    {
      name: 'Vancomycin 유지 (15–20 mg/kg)',
      result: `${r(w * 15).toLocaleString()} – ${r(w * 20).toLocaleString()} mg /회`,
      sub: 'q8–12h · TDM(AUC) 의뢰 (부하 20–35 mg/kg: ' + `${r(w * 20).toLocaleString()}–${r(Math.min(3000, w * 35)).toLocaleString()} mg, 최대 3,000 mg) · 위 Vancomycin 계산기 참조`
    },
    {
      name: 'Crystalloid 패혈증 수액 (30 mL/kg)',
      result: `${r(w * 30).toLocaleString()} mL`,
      sub: '패혈성 쇼크 / 젖산 ≥4 mmol/L 시 3시간 내 투여 (p.26)'
    },
    {
      name: 'Acyclovir IV (10 mg/kg)',
      result: `${r(w * 10).toLocaleString()} mg q8h`,
      sub: '파종성 대상포진 · 수두 중증 · HSV 뇌염 (신기능 감량 필수, p.27–28)'
    },
    {
      name: 'TMP-SMX (TMP 15–20 mg/kg/일)',
      result: `TMP ${r(w * 15).toLocaleString()} – ${r(w * 20).toLocaleString()} mg/일`,
      sub: `PJP 중증 IV (3–4회 분할: 회당 약 ${r((w * 15) / 3)}–${r((w * 20) / 3)} mg q8h 또는 ${r((w * 15) / 4)}–${r((w * 20) / 4)} mg q6h, p.24)`
    },
    {
      name: 'Dexamethasone 수막염 (0.15 mg/kg)',
      result: `${r1(w * 0.15)} mg IV q6h × 4일`,
      sub: '첫 항생제 투여 전 또는 동시 (통상 ≈10 mg, p.15)'
    },
    {
      name: 'Amikacin (15–20 mg/kg)',
      result: `${r(w * 15).toLocaleString()} – ${r(w * 20).toLocaleString()} mg q24h`,
      sub: '신우신염 대안 / CrCl>60 기준 · TDM 필요 (p.5, 부록 A)'
    },
    {
      name: 'Gentamicin (3 / 5–7 mg/kg)',
      result: `심내막염 ${r(w * 3)} mg/일 · 일반 ${r(w * 5)}–${r(w * 7)} mg q24h`,
      sub: 'TDM 하에 투여 간격 조절 (p.18, 부록 A)'
    },
    {
      name: 'Voriconazole (부하 6 → 유지 4 mg/kg)',
      result: `부하 ${r(w * 6)} mg q12h ×2 → 유지 ${r(w * 4)} mg q12h`,
      sub: '침습성 아스페르길루스증 · TDM 목표 1–5.5 µg/mL (p.23)'
    },
    {
      name: 'Artesunate IV (2.4 mg/kg)',
      result: `${r1(w * 2.4)} mg IV`,
      sub: '중증 해외유입 말라리아 0·12·24h → 1일 1회 (p.31)'
    },
    {
      name: 'Chloroquine (총 25 mg base/kg)',
      result: `0h ${r(w * 10)} mg → 24h ${r(w * 10)} mg → 48h ${r(w * 5)} mg`,
      sub: `총 ${r(w * 25)} mg base · 국내 삼일열 말라리아 (p.30)`
    },
    {
      name: 'Primaquine (국내 0.25–0.5 mg/kg/일)',
      result: `14일 요법 ${r1(w * 0.25)} mg/일 · 7일 요법 ${r1(w * 0.5)} mg/일`,
      sub: `국내 총 ${r1(w * 3.5)} mg/kg (해외유입 vivax 총 ${r1(w * 7)} mg/kg: ${r1(w * 0.5)}/일×14일, G6PD 확인)`
    }
  ];
}

// Inline calculator HTML generators (for embedding inside specific disease pages AND Tools tab)
function renderCurb65Widget(prefix = 'curb') {
  const items = [
    { key: 'c', label: 'C — 의식 저하 (Confusion)', sub: '새로 발생한 지남력/의식 저하' },
    { key: 'u', label: 'U — BUN > 19 mg/dL', sub: 'Urea > 7 mmol/L' },
    { key: 'r', label: 'R — 호흡수 (RR) ≥ 30회/분', sub: 'Respiratory rate ≥ 30/min' },
    { key: 'b', label: 'B — 저혈압 (SBP < 90 또는 DBP ≤ 60)', sub: 'Blood pressure' },
    { key: 'age', label: '65 — 연령 ≥ 65세', sub: 'Age ≥ 65 years' }
  ];
  return `
    <div class="calc-card" data-calc="curb65" data-prefix="${prefix}">
      <div class="calc-card-head">
        <div>
          <h4>CURB-65 점수 계산기</h4>
          <p class="calc-sub">지역사회획득 폐렴(CAP) 입원 결정 기준 (p.1)</p>
        </div>
        <div class="calc-score-badge" id="${prefix}-score">0점</div>
      </div>
      <div class="check-list">
        ${items
          .map(
            (it) => `
          <label class="check-row">
            <input type="checkbox" class="curb-check" data-prefix="${prefix}" value="1" />
            <span class="check-box"></span>
            <span class="check-text">
              <strong>${it.label}</strong>
              <small>${it.sub}</small>
            </span>
          </label>
        `
          )
          .join('')}
      </div>
      <div class="calc-result" id="${prefix}-result">
        <strong>0–1점:</strong> 외래 치료 고려 (기저질환 유무에 따라 1차 경구 약제 선택)
      </div>
    </div>
  `;
}

function renderMcIsaacWidget(prefix = 'mcisaac') {
  const items = [
    { label: '① 체온 > 38℃', pts: 1 },
    { label: '② 기침 없음', pts: 1 },
    { label: '③ 전방경부 임파절 비대 · 압통', pts: 1 },
    { label: '④ 편도 비대 + 삼출물', pts: 1 }
  ];
  return `
    <div class="calc-card" data-calc="mcisaac" data-prefix="${prefix}">
      <div class="calc-card-head">
        <div>
          <h4>McIsaac (Modified Centor) 점수</h4>
          <p class="calc-sub">급성 인두편도염 RADT 및 항생제 기준 (p.3)</p>
        </div>
        <div class="calc-score-badge" id="${prefix}-score">0점</div>
      </div>
      <div class="check-list">
        ${items
          .map(
            (it) => `
          <label class="check-row">
            <input type="checkbox" class="mcisaac-check" data-prefix="${prefix}" value="${it.pts}" />
            <span class="check-box"></span>
            <span class="check-text"><strong>${it.label}</strong> <small>+1점</small></span>
          </label>
        `
          )
          .join('')}
      </div>
      <div class="segment-group" style="margin-top:10px;">
        <span class="field-label">⑤ 연령</span>
        <div class="seg-btns" role="radiogroup">
          <button type="button" class="seg-btn mcisaac-age" data-prefix="${prefix}" data-val="1">3–14세 (+1)</button>
          <button type="button" class="seg-btn mcisaac-age active" data-prefix="${prefix}" data-val="0">15–44세 (0)</button>
          <button type="button" class="seg-btn mcisaac-age" data-prefix="${prefix}" data-val="-1">45세 이상 (−1)</button>
        </div>
      </div>
      <div class="calc-result" id="${prefix}-result">
        <strong>0–2점:</strong> 바이러스성 가능성 높음 — RADT·항생제 불필요 (대증치료)
      </div>
    </div>
  `;
}

function renderLactateWidget(prefix = 'lactate') {
  return `
    <div class="calc-card" data-calc="lactate" data-prefix="${prefix}">
      <div class="calc-card-head">
        <div>
          <h4>Lactate 단위 변환 (우리병원 ABGA)</h4>
          <p class="calc-sub">지침 단위(mmol/L) ↔ 원내 ABGA 단위(mg/dL) (p.26)</p>
        </div>
      </div>
      <div class="grid-2">
        <label class="input-field">
          <span>mmol/L (지침 기준)</span>
          <input type="number" step="0.1" min="0" inputmode="decimal" class="lactate-mmol" data-prefix="${prefix}" value="2.0" placeholder="예: 2.0" />
        </label>
        <label class="input-field">
          <span>mg/dL (우리병원 ABGA)</span>
          <input type="number" step="0.1" min="0" inputmode="decimal" class="lactate-mg" data-prefix="${prefix}" value="18.02" placeholder="예: 18.02" />
        </label>
      </div>
      <div class="quick-chips" style="margin-top:8px;">
        <button type="button" class="mini-chip lactate-preset" data-prefix="${prefix}" data-mmol="2">쇼크 기준: 2 mmol/L (18.02)</button>
        <button type="button" class="mini-chip lactate-preset" data-prefix="${prefix}" data-mmol="4">수액 30mL/kg: 4 mmol/L (36.04)</button>
      </div>
      <div class="calc-result" id="${prefix}-result">
        <strong>2.0 mmol/L = 18.02 mg/dL</strong> — 패혈성 쇼크 기준(&gt;2 mmol/L, 수액소생 후 승압제 필요)
      </div>
    </div>
  `;
}

function renderSteroidWidget(prefix = 'steroid') {
  return `
    <div class="calc-card" data-calc="steroid" data-prefix="${prefix}">
      <div class="calc-card-head">
        <div>
          <h4>전신 스테로이드 등가용량 계산기</h4>
          <p class="calc-sub">Prednisone ≥20 mg/일 4주 이상 → PJP 고위험·예방 기준 (p.24)</p>
        </div>
      </div>
      <div class="grid-2">
        <label class="input-field">
          <span>투여 중인 스테로이드</span>
          <select class="steroid-select" data-prefix="${prefix}">
            ${STEROID_EQUIV.map((s) => `<option value="${s.id}">${s.name}</option>`).join('')}
          </select>
        </label>
        <label class="input-field">
          <span>1일 총 용량 (mg)</span>
          <input type="number" step="0.5" min="0" inputmode="decimal" class="steroid-dose" data-prefix="${prefix}" value="20" placeholder="mg" />
        </label>
      </div>
      <div class="calc-result" id="${prefix}-result"></div>
    </div>
  `;
}

// ===== Vancomycin 초기 용량 (성인 · 간헐 주입) =====
// 근거: 2020 ASHP/IDSA/PIDS/SIDP vancomycin 지침 (AUC24 400–600, 부하 20–35 mg/kg · 최대 3,000 mg · 실제 체중)
// 유지 용량은 집단 약동학 추정식(Matzke 1984: CLvanco[mL/min] = 0.689 × CrCl + 3.66)으로 계산한 "초기 제안"이며,
// 실제 용량·간격은 TDM(AUC) 결과로 정한다.
const roundStep = (v, step) => Math.round(v / step) * step;

function calcVancomycin({ weight, crcl, isHD, targetAuc }) {
  const w = parseFloat(weight);
  if (!w || w < 30 || w > 300) return null;
  const cap = (mg) => Math.min(3000, mg);
  const loading = {
    dose: cap(roundStep(w * 25, 250)),
    low: cap(roundStep(w * 20, 250)),
    high: cap(roundStep(w * 35, 250))
  };
  const conv = { low: roundStep(w * 15, 250), high: roundStep(w * 20, 250) };

  if (isHD) {
    return { mode: 'hd', weight: w, loading, hdMaint: { low: roundStep(w * 7.5, 250), high: roundStep(w * 10, 250) } };
  }

  const c = parseFloat(crcl);
  if (Number.isNaN(c) || c < 0 || c > 300) return { mode: 'need-crcl', weight: w, loading, conv };

  const auc = parseFloat(targetAuc) || 500;
  const clLh = (0.689 * c + 3.66) * 0.06;
  const halfLife = Math.LN2 / (0.00083 * c + 0.0044);
  const tau = c >= 110 ? 8 : c >= 50 ? 12 : c >= 20 ? 24 : c >= 10 ? 48 : null;
  if (tau === null) return { mode: 'tdm-only', weight: w, crcl: c, loading, conv, clLh, halfLife };

  const predAuc = (dose) => (dose * 24) / tau / clLh;
  let dose = Math.max(500, Math.min(2000, roundStep((auc * clLh * tau) / 24, 250)));
  while ((dose * 24) / tau > 4500 && dose > 500) dose -= 250;
  while (predAuc(dose) > 600 && dose > 500) dose -= 250;
  while (predAuc(dose) < 400 && dose < 2000 && ((dose + 250) * 24) / tau <= 4500 && predAuc(dose + 250) <= 600) dose += 250;

  return {
    mode: 'calc',
    weight: w,
    crcl: c,
    loading,
    conv,
    clLh,
    halfLife,
    tau,
    dose,
    daily: (dose * 24) / tau,
    mgkg: dose / w,
    auc: predAuc(dose),
    targetAuc: auc
  };
}

// ===== CSF 결과 판정 =====
// 각 원인군의 "전형적 소견" 범위에 입력값이 얼마나 들어맞는지 항목별 0–2점으로 채점한다.
// 범위는 교과서적 전형 소견이며(겹침이 큼), 강력 시사 기준은 IDSA 2004 세균성 수막염 지침(Spanos 예측인자)이다.
const CSF_PROFILES = [
  {
    id: 'bacterial',
    label: '세균성',
    wbc: '1,000–5,000 (100–10,000↑)',
    diff: '호중구 ≥80%',
    protein: '100–500',
    glucose: '<40 (CSF/혈청 <0.4)',
    next: '즉시 항생제 + dexamethasone · 그람염색/배양 · 혈액배양'
  },
  {
    id: 'viral',
    label: '바이러스성',
    wbc: '10–500 (최대 1,000)',
    diff: '림프구 우세',
    protein: '정상–<100 (최대 200)',
    glucose: '정상 (CSF/혈청 ≥0.6)',
    next: 'HSV/VZV/enterovirus PCR · HSV 뇌염 의심 시 acyclovir'
  },
  {
    id: 'tb',
    label: '결핵성',
    wbc: '50–500',
    diff: '림프구 우세',
    protein: '100–500',
    glucose: '<45 (CSF/혈청 <0.5)',
    next: 'ADA · AFB 도말/배양 · TB PCR(Xpert) · 흉부영상'
  },
  {
    id: 'fungal',
    label: '진균성 (크립토콕쿠스)',
    wbc: '20–500',
    diff: '림프구 우세',
    protein: '50–250',
    glucose: '<45 (CSF/혈청 <0.5)',
    next: 'Cryptococcal Ag(CSF·혈청) · India ink · 진균배양 · 개방압 측정'
  }
];

function interpretCsf({ wbc, pmn, protein, glucose, serumGlucose }) {
  const W = parseFloat(wbc);
  const P = parseFloat(protein);
  const G = parseFloat(glucose);
  const N = parseFloat(pmn);
  const S = parseFloat(serumGlucose);
  if ([W, P, G].some((v) => Number.isNaN(v) || v < 0)) return null;
  const hasPmn = !Number.isNaN(N) && N >= 0 && N <= 100;
  const hasRatio = !Number.isNaN(S) && S > 0;
  const ratio = hasRatio ? G / S : null;

  const wbcPts = {
    bacterial: W >= 1000 ? 2 : W >= 100 ? 1 : 0,
    viral: W >= 10 && W <= 500 ? 2 : (W > 500 && W <= 1000) || (W > 5 && W < 10) ? 1 : 0,
    tb: W >= 50 && W <= 500 ? 2 : (W >= 10 && W < 50) || (W > 500 && W <= 1000) ? 1 : 0,
    fungal: W >= 20 && W <= 500 ? 2 : (W > 5 && W < 20) || (W > 500 && W <= 1000) ? 1 : 0
  };
  const lymph = hasPmn ? (N < 50 ? 2 : N < 80 ? 1 : 0) : null;
  const pmnPts = hasPmn ? { bacterial: N >= 80 ? 2 : N >= 50 ? 1 : 0, viral: lymph, tb: lymph, fungal: lymph } : null;
  const proteinPts = {
    bacterial: P >= 100 ? 2 : P >= 50 ? 1 : 0,
    viral: P < 100 ? 2 : P <= 200 ? 1 : 0,
    tb: P >= 100 && P <= 500 ? 2 : P >= 50 ? 1 : 0,
    fungal: P >= 50 && P <= 250 ? 2 : P > 250 ? 1 : 0
  };
  let glucosePts;
  if (hasRatio) {
    const low = ratio < 0.5 ? 2 : ratio < 0.6 ? 1 : 0;
    glucosePts = {
      bacterial: ratio < 0.4 ? 2 : ratio <= 0.5 ? 1 : 0,
      viral: ratio >= 0.6 ? 2 : ratio >= 0.5 ? 1 : 0,
      tb: low,
      fungal: low
    };
  } else {
    const low = G < 45 ? 2 : G < 60 ? 1 : 0;
    glucosePts = {
      bacterial: G < 40 ? 2 : G < 50 ? 1 : 0,
      viral: G >= 50 ? 2 : G >= 40 ? 1 : 0,
      tb: low,
      fungal: low
    };
  }

  const results = CSF_PROFILES.map((p) => {
    const marks = { wbc: wbcPts[p.id], pmn: pmnPts ? pmnPts[p.id] : null, protein: proteinPts[p.id], glucose: glucosePts[p.id] };
    const vals = Object.values(marks).filter((v) => v !== null);
    const score = vals.reduce((a, b) => a + b, 0);
    const max = vals.length * 2;
    return { ...p, marks, score, max, pct: Math.round((score / max) * 100) };
  }).sort((a, b) => b.score - a.score);

  const strong = [];
  if (G < 34) strong.push('CSF glucose <34 mg/dL');
  if (hasRatio && ratio < 0.23) strong.push('CSF/혈청 glucose 비 <0.23');
  if (P > 220) strong.push('protein >220 mg/dL');
  if (W > 2000) strong.push('WBC >2,000/µL');
  if (hasPmn && (W * N) / 100 > 1180) strong.push('호중구 >1,180/µL');

  const normal = W <= 5 && P <= 45 && (hasRatio ? ratio >= 0.6 : G >= 45);
  const top = results[0];
  const close = results.filter((r) => top.score - r.score <= 1);

  return { results, strong, normal, top, close, hasPmn, hasRatio, ratio, neutrophils: hasPmn ? Math.round((W * N) / 100) : null };
}

// ===== 관절액 결과 판정 =====
// 자연관절: 관절액 WBC·호중구 분율의 통상 분류와 화농성 관절염 우도비(Margaretten, JAMA 2007).
// 인공관절: 2018 ICM PJI 정의의 관절액 기준(급성 >10,000 · PMN >90% / 만성 >3,000 · PMN >80%).
function interpretSynovial({ wbc, pmn, crystal, joint }) {
  const W = parseFloat(wbc);
  if (Number.isNaN(W) || W < 0) return null;
  const N = parseFloat(pmn);
  const hasPmn = !Number.isNaN(N) && N >= 0 && N <= 100;
  const notes = [];
  let level = 'ok';
  let verdict = '';
  let detail = '';

  if (joint === 'pji-acute' || joint === 'pji-chronic') {
    const acute = joint === 'pji-acute';
    const wCut = acute ? 10000 : 3000;
    const nCut = acute ? 90 : 80;
    const wHit = W > wCut;
    const nHit = hasPmn && N > nCut;
    const label = acute ? '급성(수술 후 90일 이내)' : '만성(수술 후 90일 이후)';
    if (wHit && nHit) {
      level = 'danger';
      verdict = '인공관절 감염(PJI) 기준 충족';
      detail = `${label} 기준 WBC >${wCut.toLocaleString()} · PMN >${nCut}% 를 모두 넘습니다.`;
    } else if (wHit || nHit) {
      level = 'warn';
      verdict = 'PJI 기준 일부 충족 — 추가 평가 필요';
      detail = `${label} 기준 중 ${wHit ? 'WBC' : 'PMN'} 항목만 넘습니다. CRP · 반복 천자 · 배양(조직 포함)으로 확인하십시오.`;
    } else {
      verdict = 'PJI 관절액 기준 미만';
      detail = `${label} 기준(WBC >${wCut.toLocaleString()} · PMN >${nCut}%)에 못 미칩니다. 임상적으로 의심되면 재천자 · 배양을 진행하십시오.`;
    }
    if (!hasPmn) notes.push('호중구(PMN) %를 입력하면 두 항목을 모두 평가합니다.');
    notes.push('인공관절은 자연관절보다 훨씬 낮은 수치에서도 감염입니다 — 자연관절 기준(>50,000)을 적용하지 않습니다.');
    notes.push('정형외과 + 감염내과 공동 진료 · 항생제 투여 전 배양 확보(안정된 환자).');
    return { level, verdict, detail, notes, category: 'pji' };
  }

  if (W > 100000) {
    level = 'danger';
    verdict = '화농성 관절염 강력 시사';
    detail = 'WBC >100,000/µL (우도비 약 28). 즉시 배농 + 경험적 항생제.';
  } else if (W > 50000) {
    level = 'danger';
    verdict = '화농성 관절염 시사';
    detail = 'WBC >50,000/µL (우도비 약 7.7). 결정이 보여도 감염이 함께 있을 수 있습니다.';
  } else if (W >= 2000) {
    const high = W >= 25000 || (hasPmn && N >= 90);
    level = high ? 'warn' : 'ok';
    verdict = high ? '염증성 — 화농성 관절염을 배제할 수 없음' : '염증성 관절액';
    detail = high
      ? 'WBC 25,000–50,000/µL(우도비 약 2.9) 또는 PMN ≥90%(우도비 약 3.4)에 해당합니다. 그람염색 · 배양 결과와 임상 양상으로 판단하고, 의심되면 화농성으로 치료합니다.'
      : 'WBC 2,000–50,000/µL 범위입니다(결정 관절염 · 류마티스 관절염 · 반응성 관절염 등).';
  } else if (W >= 200) {
    verdict = '비염증성 관절액';
    detail = 'WBC 200–2,000/µL (퇴행성 관절염 · 외상 등). 화농성 관절염 가능성은 낮습니다.';
  } else {
    verdict = '정상 범위';
    detail = 'WBC <200/µL.';
  }

  if (hasPmn && N >= 90 && W > 50000) notes.push('PMN ≥90% — 화농성 소견을 지지합니다.');
  if (crystal === 'urate' || crystal === 'cppd') {
    notes.push(`${crystal === 'urate' ? '요산(MSU)' : 'CPPD'} 결정 양성 — 결정 관절염을 시사하지만, 결정이 있어도 화농성 관절염을 배제하지 못합니다.`);
  }
  if (W < 50000) {
    notes.push('임균성 · 초기 감염 · 면역저하 · 항생제 선행 투여 시에는 WBC가 50,000 미만일 수 있습니다.');
  }
  notes.push('그람염색 음성이어도 배제하지 못합니다 — 관절액 배양(혈액배양 병 접종)과 혈액배양을 함께 시행합니다.');
  return { level, verdict, detail, notes, category: 'native' };
}

function renderVancoWidget(prefix = 'vanco', init = {}) {
  const crclVal = init.crcl !== null && init.crcl !== undefined ? init.crcl : '';
  return `
    <div class="calc-card" data-calc="vanco" data-prefix="${prefix}">
      <div class="calc-card-head">
        <div>
          <h4>Vancomycin 초기 용량 계산기</h4>
          <p class="calc-sub">성인 · 간헐 주입 · 목표 AUC<sub>24</sub> 400–600 — 초기 용량 제안이며 이후 약제부 TDM(AUC)으로 조정</p>
        </div>
      </div>
      <div class="grid-2">
        <label class="input-field">
          <span>실제 체중 (kg)</span>
          <input type="number" step="0.5" min="30" inputmode="decimal" class="vanco-in" id="${prefix}-wt" data-prefix="${prefix}" value="${init.weight || 60}" placeholder="예: 60" />
        </label>
        <label class="input-field">
          <span>신기능</span>
          <select class="vanco-in" id="${prefix}-mode" data-prefix="${prefix}">
            <option value="crcl" ${init.hd ? '' : 'selected'}>CrCl 입력</option>
            <option value="hd" ${init.hd ? 'selected' : ''}>혈액투석 (HD)</option>
          </select>
        </label>
        <label class="input-field">
          <span>CrCl (mL/min)</span>
          <input type="number" step="1" min="0" inputmode="decimal" class="vanco-in" id="${prefix}-crcl" data-prefix="${prefix}" value="${crclVal}" placeholder="예: 70" />
        </label>
        <label class="input-field">
          <span>목표 AUC<sub>24</sub> (mg·h/L)</span>
          <select class="vanco-in" id="${prefix}-auc" data-prefix="${prefix}">
            <option value="400">400</option>
            <option value="500" selected>500 (기본)</option>
            <option value="600">600</option>
          </select>
        </label>
      </div>
      <div class="calc-result" id="${prefix}-result"></div>
    </div>
  `;
}

function renderCsfWidget(prefix = 'csf') {
  return `
    <div class="calc-card" data-calc="csf" data-prefix="${prefix}">
      <div class="calc-card-head">
        <div>
          <h4>CSF 결과 판정기</h4>
          <p class="calc-sub">WBC · protein · glucose가 세균성 / 바이러스성 / 결핵성 / 진균성 중 어느 전형 소견에 가까운지 표시 (p.15)</p>
        </div>
      </div>
      <div class="grid-2">
        <label class="input-field">
          <span>CSF WBC (/µL)</span>
          <input type="number" min="0" inputmode="decimal" class="csf-in" id="${prefix}-wbc" data-prefix="${prefix}" placeholder="예: 1500" />
        </label>
        <label class="input-field">
          <span>호중구 % (선택)</span>
          <input type="number" min="0" max="100" inputmode="decimal" class="csf-in" id="${prefix}-pmn" data-prefix="${prefix}" placeholder="예: 85" />
        </label>
        <label class="input-field">
          <span>CSF protein (mg/dL)</span>
          <input type="number" min="0" inputmode="decimal" class="csf-in" id="${prefix}-protein" data-prefix="${prefix}" placeholder="예: 180" />
        </label>
        <label class="input-field">
          <span>CSF glucose (mg/dL)</span>
          <input type="number" min="0" inputmode="decimal" class="csf-in" id="${prefix}-glucose" data-prefix="${prefix}" placeholder="예: 30" />
        </label>
        <label class="input-field">
          <span>혈청 glucose (mg/dL, 선택)</span>
          <input type="number" min="0" inputmode="decimal" class="csf-in" id="${prefix}-serum" data-prefix="${prefix}" placeholder="예: 120" />
        </label>
      </div>
      <div class="calc-result" id="${prefix}-result"></div>
    </div>
  `;
}

function renderSynovialWidget(prefix = 'syn') {
  return `
    <div class="calc-card" data-calc="synovial" data-prefix="${prefix}">
      <div class="calc-card-head">
        <div>
          <h4>관절액 결과 판정기</h4>
          <p class="calc-sub">관절액 WBC · 호중구 %로 화농성 관절염 / 인공관절 감염 가능성 표시 (p.21)</p>
        </div>
      </div>
      <div class="grid-2">
        <label class="input-field">
          <span>관절</span>
          <select class="syn-in" id="${prefix}-joint" data-prefix="${prefix}">
            <option value="native" selected>자연관절</option>
            <option value="pji-acute">인공관절 · 수술 후 90일 이내</option>
            <option value="pji-chronic">인공관절 · 수술 후 90일 이후</option>
          </select>
        </label>
        <label class="input-field">
          <span>결정 (편광현미경)</span>
          <select class="syn-in" id="${prefix}-crystal" data-prefix="${prefix}">
            <option value="none" selected>없음 / 미시행</option>
            <option value="urate">요산(MSU) 양성</option>
            <option value="cppd">CPPD 양성</option>
          </select>
        </label>
        <label class="input-field">
          <span>관절액 WBC (/µL)</span>
          <input type="number" min="0" inputmode="decimal" class="syn-in" id="${prefix}-wbc" data-prefix="${prefix}" placeholder="예: 65000" />
        </label>
        <label class="input-field">
          <span>호중구(PMN) % (선택)</span>
          <input type="number" min="0" max="100" inputmode="decimal" class="syn-in" id="${prefix}-pmn" data-prefix="${prefix}" placeholder="예: 92" />
        </label>
      </div>
      <div class="calc-result" id="${prefix}-result"></div>
    </div>
  `;
}

window.EUMC_ASP.tools = {
  calcVancomycin,
  CSF_PROFILES,
  interpretCsf,
  interpretSynovial,
  renderVancoWidget,
  renderCsfWidget,
  renderSynovialWidget,
  calcCockcroftGault,
  getRenalBucket,
  getRenalBucketLabel,
  parseCrclRange,
  matchRenalRow,
  STEROID_EQUIV,
  convertSteroidToPrednisone,
  LACTATE_FACTOR,
  lactateMmolToMg,
  lactateMgToMmol,
  calcWeightBasedDoses,
  renderCurb65Widget,
  renderMcIsaacWidget,
  renderLactateWidget,
  renderSteroidWidget
};
