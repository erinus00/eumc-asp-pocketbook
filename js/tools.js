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

// 전신 스테로이드 등가 비율 (Prednisone 20 mg 기준 — 포켓북 p.23)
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

// Lactate 변환 (포켓북 p.25: 2 mmol/L -> 18.02 mg/dL, 1 mmol/L = 9.01 mg/dL)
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
      sub: 'q8–12h · TDM(AUC) 의뢰 (부하 20–35 mg/kg: ' + `${r(w * 20).toLocaleString()}–${r(w * 35).toLocaleString()} mg)`
    },
    {
      name: 'Crystalloid 패혈증 수액 (30 mL/kg)',
      result: `${r(w * 30).toLocaleString()} mL`,
      sub: '패혈성 쇼크 / 젖산 ≥4 mmol/L 시 3시간 내 투여 (p.25)'
    },
    {
      name: 'Acyclovir IV (10 mg/kg)',
      result: `${r(w * 10).toLocaleString()} mg q8h`,
      sub: '파종성 대상포진 · 수두 중증 · HSV 뇌염 (신기능 감량 필수, p.26–27)'
    },
    {
      name: 'TMP-SMX (TMP 15–20 mg/kg/일)',
      result: `TMP ${r(w * 15).toLocaleString()} – ${r(w * 20).toLocaleString()} mg/일`,
      sub: `PJP 중증 IV (3–4회 분할: 회당 약 ${r((w * 15) / 3)}–${r((w * 20) / 3)} mg q8h 또는 ${r((w * 15) / 4)}–${r((w * 20) / 4)} mg q6h, p.23)`
    },
    {
      name: 'Dexamethasone 수막염 (0.15 mg/kg)',
      result: `${r1(w * 0.15)} mg IV q6h × 4일`,
      sub: '첫 항생제 투여 전 또는 동시 (통상 ≈10 mg, p.14)'
    },
    {
      name: 'Amikacin (15–20 mg/kg)',
      result: `${r(w * 15).toLocaleString()} – ${r(w * 20).toLocaleString()} mg q24h`,
      sub: '신우신염 대안 / CrCl>60 기준 · TDM 필요 (p.5, 부록 A)'
    },
    {
      name: 'Gentamicin (3 / 5–7 mg/kg)',
      result: `심내막염 ${r(w * 3)} mg/일 · 일반 ${r(w * 5)}–${r(w * 7)} mg q24h`,
      sub: 'TDM 하에 투여 간격 조절 (p.17, 부록 A)'
    },
    {
      name: 'Voriconazole (부하 6 → 유지 4 mg/kg)',
      result: `부하 ${r(w * 6)} mg q12h ×2 → 유지 ${r(w * 4)} mg q12h`,
      sub: '침습성 아스페르길루스증 · TDM 목표 1–5.5 µg/mL (p.22)'
    },
    {
      name: 'Artesunate IV (2.4 mg/kg)',
      result: `${r1(w * 2.4)} mg IV`,
      sub: '중증 해외유입 말라리아 0·12·24h → 1일 1회 (p.30)'
    },
    {
      name: 'Chloroquine (총 25 mg base/kg)',
      result: `0h ${r(w * 10)} mg → 24h ${r(w * 10)} mg → 48h ${r(w * 5)} mg`,
      sub: `총 ${r(w * 25)} mg base · 국내 삼일열 말라리아 (p.29)`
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
          <p class="calc-sub">지침 단위(mmol/L) ↔ 원내 ABGA 단위(mg/dL) (p.25)</p>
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
          <p class="calc-sub">Prednisone ≥20 mg/일 4주 이상 → PJP 고위험·예방 기준 (p.23)</p>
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

window.EUMC_ASP.tools = {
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
