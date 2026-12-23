(function () {
  const { CATEGORIES, DISEASES, NO_ADJUST_DRUGS, RENAL_GROUPS, RENAL_META, APPENDIX_B_META, APPENDIX_B_PAGES } = window.EUMC_ASP;

  // 앱 버전 · 자료 기준일 (지침 개정 시 sw.js의 CACHE_NAME과 함께 올려 주세요)
  const APP_INFO = {
    version: '1.3.0',
    updated: '2026-12-23',
    appendixA: '원내 신기능/HD 항균제 Guideline 2026.6',
    appendixB: '2026-09-15 (초안)'
  };
  const standaloneFile = !document.querySelector('link[rel="manifest"]');
  const NO_ORDER_ROUTE = '전용 처방루트 없음.';
  const {
    calcCockcroftGault,
    calcWeightBasedDoses,
    convertSteroidToPrednisone,
    getRenalBucket,
    getRenalBucketLabel,
    lactateMgToMmol,
    lactateMmolToMg,
    matchRenalRow,
    calcVancomycin,
    interpretCsf,
    interpretSynovial,
    renderVancoWidget,
    renderCsfWidget,
    renderSynovialWidget,
    renderCurb65Widget,
    renderLactateWidget,
    renderMcIsaacWidget,
    renderSteroidWidget
  } = window.EUMC_ASP.tools;

// ===== Persisted State =====
const STORAGE_KEY = 'eumc_asp_pocketbook_v1';

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

const saved = loadSaved();

const state = {
  tab: 'diseases', // 'diseases' | 'renal' | 'mdr' | 'tools' | 'settings'
  mdrPage: 'genotype',
  category: 'all',
  search: '',
  onlyFavs: false,
  selectedId: saved.lastDiseaseId || DISEASES[0].id,
  mobileDetailOpen: false,
  renalSearch: '',
  renalGroup: 'all',
  favorites: new Set(Array.isArray(saved.favorites) ? saved.favorites : []),
  recent: Array.isArray(saved.recent) ? saved.recent : [],
  theme: saved.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  font: saved.font || 'md',
  patientCrcl: saved.patientCrcl ?? null,
  patientHD: Boolean(saved.patientHD),
  deferredPrompt: null
};

function persist() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        favorites: [...state.favorites],
        recent: state.recent.slice(0, 10),
        lastDiseaseId: state.selectedId,
        theme: state.theme,
        font: state.font,
        patientCrcl: state.patientCrcl,
        patientHD: state.patientHD
      })
    );
  } catch {
    // ignore storage quota errors
  }
}

// ===== Helpers =====
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

let toastTimer = null;
function showToast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/호중구/g, '중성구')
    .replace(/\s+/g, ' ')
    .trim();
}

// ===== 환자 CrCl → 약제별 실제 구간 강조 =====
function renalMatch(row) {
  if (state.patientHD || state.patientCrcl === null || state.patientCrcl === undefined) return null;
  return matchRenalRow(row, state.patientCrcl);
}

// 용량 셀 1칸. m = { hit, lines }; 셀 안에 구간이 여러 줄이면 해당 줄만 진하게, 나머지는 흐리게 표시
function renalCell(text, m, extraCls = '') {
  const hit = Boolean(m && m.hit);
  const str = text === undefined || text === null ? '' : String(text);
  let inner;
  if (hit && m.lines) {
    inner = str
      .split('\n')
      .map((ln, i) => `<span class="rl ${m.lines[i] ? 'rl-on' : 'rl-off'}">${escapeHtml(ln)}</span>`)
      .join('');
  } else {
    inner = escapeHtml(str);
  }
  return `<td class="${hit ? 'col-hl' : ''} ${extraCls}">${inner}</td>`;
}

// ◎ ○ ✕ ⊕ 기호 색 입히기 (부록 B)
function symHtml(text) {
  return escapeHtml(text)
    .replace(/◎/g, '<span class="sym sym-first">◎</span>')
    .replace(/○/g, '<span class="sym sym-alt">○</span>')
    .replace(/✕/g, '<span class="sym sym-no">✕</span>');
}

function matchesAppendixB(rawQuery) {
  const q = normalize(rawQuery);
  if (q.length < 2) return false;
  return q.split(' ').some((tok) => tok.length >= 2 && APPENDIX_B_META.keywords.some((k) => k === tok || (tok.length >= 3 && k.includes(tok))));
}

function matchesDisease(d, q) {
  if (!q) return true;
  const hay = normalize([
    d.title,
    d.titleSub,
    d.english,
    d.categoryLabel,
    d.orderRoutes?.length === 0 ? NO_ORDER_ROUTE : d.orderPath,
    d.orderNote,
    d.orderReminder,
    ...(d.keywords || []),
    ...(d.drugs || []),
    ...(d.sec1?.items || []),
    ...(d.sec2?.items || []),
    ...(d.sec3?.rows?.map((r) => `${r.label} ${r.regimen}`) || []),
    ...(d.sec4?.items || []),
    ...(d.tips || [])
  ].join(' '));
  return q.split(' ').every((tok) => hay.includes(tok));
}

function getFilteredDiseases() {
  const q = normalize(state.search);
  return DISEASES.filter((d) => {
    if (state.category !== 'all' && d.categoryId !== state.category) return false;
    if (state.onlyFavs && !state.favorites.has(d.id)) return false;
    return matchesDisease(d, q);
  });
}

function findRelatedDiseases(drugName) {
  const target = normalize(drugName.split('(')[0].replace(/\/.*/, '').trim());
  const full = normalize(drugName);
  return DISEASES.filter((d) =>
    (d.drugs || []).some((dr) => {
      const nd = normalize(dr);
      return nd === full || nd.includes(target) || full.includes(nd.split('(')[0].trim());
    })
  );
}

function addRecent(id) {
  state.recent = [id, ...state.recent.filter((x) => x !== id)].slice(0, 8);
  persist();
}

function applyThemeAndFont() {
  document.documentElement.setAttribute('data-theme', state.theme);
  document.documentElement.setAttribute('data-font', state.font);
  const metaTheme = $('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', state.theme === 'dark' ? '#161f1b' : '#006838');
  }
}

// ===== Patient Renal State UI =====
function renderRenalStatusBar() {
  const bucket = getRenalBucket(state.patientCrcl, state.patientHD);
  const pillBtn = $('#openCrclBtn');
  const bar = $('#renalActiveBar');
  const label = $('#renalActiveLabel');

  if (bucket) {
    const txt = getRenalBucketLabel(state.patientCrcl, state.patientHD);
    pillBtn.classList.add('active-renal');
    pillBtn.innerHTML = `<span>${state.patientHD ? 'HD 투석' : `CrCl ${state.patientCrcl}`}</span>`;
    label.innerHTML = state.patientHD
      ? `<strong>환자 신기능 적용 중:</strong> ${escapeHtml(txt)} — 부록 A·B의 혈액투석 열이 강조됩니다. 질환별 표에는 HD 용량이 없으니 부록 A를 확인하세요.`
      : `<strong>환자 신기능 적용 중:</strong> ${escapeHtml(txt)} — 약제마다 다른 괄호( ) 구간에 맞는 칸·줄이 녹색으로 강조됩니다. 처방 전 괄호 구간을 직접 확인하세요.`;
    bar.classList.add('visible');
  } else {
    pillBtn.classList.remove('active-renal');
    pillBtn.innerHTML = `<span>CrCl 설정</span>`;
    bar.classList.remove('visible');
  }
}

// ===== Navigation =====
function setTab(tab) {
  state.tab = tab;
  if (tab !== 'diseases') {
    document.body.classList.remove('mobile-detail-open');
    state.mobileDetailOpen = false;
  }

  $$('.view-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${tab}`);
  });
  $$('.tab-btn, .desktop-nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  if (tab === 'renal') renderRenalView();
  if (tab === 'mdr') renderMdrView();
  if (tab === 'settings') renderSettingsView();
  if (tab === 'diseases') {
    renderDiseaseList();
    renderDiseaseDetail();
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function openDisease(id, { pushHistory = true } = {}) {
  const exists = DISEASES.find((d) => d.id === id);
  if (!exists) return;
  state.selectedId = id;
  addRecent(id);
  persist();

  if (state.tab !== 'diseases') {
    setTab('diseases');
  }

  const isMobile = window.innerWidth < 960;
  if (isMobile) {
    state.mobileDetailOpen = true;
    document.body.classList.add('mobile-detail-open');
    if (pushHistory) {
      history.pushState({ view: 'detail', id }, '', `#${id}`);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else {
    const pane = $('#detailPane');
    if (pane) pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  renderDiseaseList();
  renderDiseaseDetail();

  if (!isMobile) {
    const activeItem = $('#diseaseList .disease-item.selected');
    if (activeItem) {
      activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
}

function closeMobileDetail() {
  state.mobileDetailOpen = false;
  document.body.classList.remove('mobile-detail-open');
}

// ===== Render Diseases List =====
function renderUrgentStrip() {
  const urgents = DISEASES.filter((d) => d.urgent);
  $('#urgentStrip').innerHTML = `
    <span class="urgent-label">ER 응급</span>
    ${urgents
      .map(
        (d) => `
      <button type="button" class="urgent-chip" data-open-disease="${d.id}">
        ${escapeHtml(d.title)}${d.urgentTag ? ` · ${escapeHtml(d.urgentTag)}` : ''}
      </button>
    `
      )
      .join('')}
  `;
}

function renderCategoryStrip() {
  $('#catStrip').innerHTML = CATEGORIES.map((c) => {
    const count = c.id === 'all' ? DISEASES.length : DISEASES.filter((d) => d.categoryId === c.id).length;
    return `
      <button type="button" class="cat-chip ${state.category === c.id ? 'active' : ''}" data-cat="${c.id}">
        ${escapeHtml(c.short)} (${count})
      </button>
    `;
  }).join('');
}

function renderDiseaseList() {
  renderDiseaseListCore();
  if (matchesAppendixB(state.search)) {
    $('#diseaseList').insertAdjacentHTML(
      'afterbegin',
      `<button type="button" class="mdr-hint" data-tab="mdr">
        <strong>부록 B · 다제내성균 신규 항균제</strong>
        <span>Ceftolozane-tazobactam · Ceftazidime-avibactam · Cefiderocol / 내성유전자별 선택 보기 →</span>
      </button>`
    );
  }
}

function renderDiseaseListCore() {
  const filtered = getFilteredDiseases();
  $('#listCount').textContent = `총 ${filtered.length}개 질환`;
  const favBtn = $('#favFilterBtn');
  favBtn.classList.toggle('active', state.onlyFavs);
  favBtn.textContent = `★ 즐겨찾기 (${state.favorites.size})`;

  if (filtered.length === 0) {
    $('#diseaseList').innerHTML = `
      <div class="empty-state">
        <p style="margin:0 0 8px;font-weight:700;">일치하는 질환이 없습니다.</p>
        <button type="button" class="secondary-btn" id="resetFilterBtn">검색·필터 초기화</button>
      </div>
    `;
    return;
  }

  $('#diseaseList').innerHTML = filtered
    .map((d) => {
      const isSelected = d.id === state.selectedId;
      const isStarred = state.favorites.has(d.id);
      const firstReg = d.sec3?.rows?.[0]?.regimen?.replace(/<[^>]+>/g, '').replace(/\n/g, ' / ') || '';
      return `
        <div class="disease-item ${isSelected ? 'selected' : ''}" role="button" tabindex="0" data-open-disease="${d.id}">
          <div class="disease-item-main">
            <div class="disease-item-top">
              <span class="page-tag">p.${d.page}</span>
              <span class="cat-tag">${escapeHtml(d.categoryLabel)}</span>
              ${d.urgent ? `<span class="urgent-badge">${escapeHtml(d.urgentTag || '응급')}</span>` : ''}
            </div>
            <div class="disease-item-title">
              ${escapeHtml(d.title)} ${d.titleSub ? `<span class="sub">${escapeHtml(d.titleSub)}</span>` : ''}
            </div>
            <div class="disease-item-eng">${escapeHtml(d.english)}</div>
            <div class="disease-item-preview">${escapeHtml(firstReg)}</div>
          </div>
          <button type="button" class="star-btn ${isStarred ? 'starred' : ''}" data-toggle-star="${d.id}" aria-label="즐겨찾기">
            ${isStarred ? '★' : '☆'}
          </button>
        </div>
      `;
    })
    .join('');
}

// ===== Render Disease Detail =====
function renderSection6(sec6, bucket) {
  if (!sec6 || sec6.type === 'none') return '';

  if (sec6.type === 'malaria') {
    const hlRenal = bucket === 'mid' || bucket === 'low' ? 'col-hl' : '';
    const hlHd = bucket === 'hd' ? 'col-hl' : '';
    return `
      <section class="clin-sec">
        <h3 class="sec-heading"><span class="sec-num">6</span> 신기능 저하 시 용량 조절</h3>
        <div class="table-scroll">
          <table class="renal-table">
            <thead>
              <tr>
                <th>약제</th>
                <th>용량</th>
                <th class="${hlRenal}">신기능 감소</th>
                <th class="${hlHd}">혈액투석</th>
              </tr>
            </thead>
            <tbody>
              ${sec6.rows
                .map(
                  (r) => `
                <tr>
                  <td>${escapeHtml(r.drug)}</td>
                  <td>${escapeHtml(r.dose)}</td>
                  <td class="${hlRenal} ${/금기/.test(r.renal) ? 'avoid-cell' : ''}">${escapeHtml(r.renal)}</td>
                  <td class="${hlHd} ${/금기/.test(r.hd) ? 'avoid-cell' : ''}">${escapeHtml(r.hd)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
        ${
          sec6.prophylaxis
            ? `
          <div class="prophylaxis-box">
            <h5>${escapeHtml(sec6.prophylaxis.title)}</h5>
            <ul class="bullet-list">
              ${sec6.prophylaxis.items.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}
            </ul>
          </div>
        `
            : ''
        }
      </section>
    `;
  }

  // Standard CrCl table
  // 열 전체가 아니라, 약제별 괄호 구간에 실제로 해당하는 칸·줄만 강조한다 (HD는 부록 A 참조)
  const hlNormal = bucket === 'normal' ? 'col-hl' : '';
  const hlSpan = bucket === 'mid' || bucket === 'low' ? 'col-hl' : '';

  return `
    <section class="clin-sec">
      <h3 class="sec-heading"><span class="sec-num">6</span> 신기능 저하 시 용량 조절 <small style="font-weight:500;color:var(--text-muted);font-size:0.78rem;">( ) = CrCl, mL/min</small></h3>
      ${
        bucket === 'hd'
          ? `<div class="no-adjust-bar" style="margin:0 0 8px;border-color:var(--ewha-green);"><strong>혈액투석(HD) 환자:</strong> 이 표에는 HD 용량이 없습니다(CrCl &lt;10 용량과 다른 약제가 있음). 투석 용량(⊕ 투석 후 투여)은 <strong>신기능·HD(부록 A)</strong> 탭에서 확인하세요.</div>`
          : ''
      }
      <div class="table-scroll">
        <table class="renal-table">
          <thead>
            <tr>
              <th>약제</th>
              <th>정상</th>
              <th>CrCl 10–50</th>
              <th>CrCl &lt;10</th>
            </tr>
          </thead>
          <tbody>
            ${sec6.rows
              .map((r) => {
                if (r.spanMidLow) {
                  return `
                    <tr>
                      <td>${escapeHtml(r.drug)}</td>
                      <td class="${hlNormal}">${escapeHtml(r.normal)}</td>
                      <td colspan="2" class="${hlSpan}" style="text-align:center;">${escapeHtml(r.spanMidLow)}</td>
                    </tr>
                  `;
                }
                const lowDanger = /avoid|not recommended|금기|권고 안 함/i.test(r.low);
                const m = renalMatch(r);
                return `
                  <tr>
                    <td>${escapeHtml(r.drug)}</td>
                    ${renalCell(r.normal, m && m.normal)}
                    ${renalCell(r.mid, m && m.mid)}
                    ${renalCell(r.low, m && m.low, lowDanger ? 'avoid-cell' : '')}
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
      ${
        sec6.noAdjust
          ? `<div class="no-adjust-bar"><strong>용량 조절 없음:</strong> ${escapeHtml(sec6.noAdjust)}</div>`
          : ''
      }
    </section>
  `;
}

function getInlineCalcButtonLabel(calcId) {
  switch (calcId) {
    case 'curb65':
      return 'CURB-65 점수 바로 계산하기';
    case 'mcisaac':
      return 'McIsaac 점수 바로 계산하기';
    case 'lactate':
      return 'Lactate (mmol/L ↔ mg/dL) 바로 변환';
    case 'steroid':
      return '스테로이드 등가용량 바로 계산';
    case 'csf':
      return 'CSF 결과 판정기 열기 (세균성 · 바이러스성 · 결핵성 · 진균성)';
    case 'synovial':
      return '관절액 결과 판정기 열기';
    default:
      return '계산기 열기';
  }
}

function renderInlineCalcBody(calcId) {
  if (calcId === 'curb65') return renderCurb65Widget('inline-curb');
  if (calcId === 'mcisaac') return renderMcIsaacWidget('inline-mcisaac');
  if (calcId === 'lactate') return renderLactateWidget('inline-lactate');
  if (calcId === 'steroid') return renderSteroidWidget('inline-steroid');
  if (calcId === 'csf') return renderCsfWidget('inline-csf');
  if (calcId === 'synovial') return renderSynovialWidget('inline-syn');
  return '';
}

// EMR에서 선택할 메뉴를 순서대로 표시합니다.
function renderOrderRoutes(d) {
  if (!Array.isArray(d.orderRoutes)) {
    return '<p class="order-warning">EMR 경로 자료의 버전이 다릅니다. 온라인에서 앱을 다시 열어 주세요.</p>';
  }
  const routes = d.orderRoutes;
  const routeCount = routes.reduce((total, r) => total + Math.max(1, r.choices.length), 0);
  const groups = routes.map(({ base, choices }) => {
    const heading = escapeHtml(base);
    if (choices.length <= 1) {
      const item = choices[0];
      return `<div class="order-route order-line">${heading}${item ? ` ▸ <strong>${escapeHtml(item.label)}</strong>` : ''}</div>`;
    }
    const children = choices.map(({ label }) =>
      `<li class="order-line"><strong>${escapeHtml(label)}</strong></li>`
    ).join('');
    const list = `<ul class="order-choices">${children}</ul>`;
    // 긴 목록은 진단 단위로 펼칩니다.
    if (routeCount > 3) {
      return `<details class="order-route"><summary>${heading} <span>하위 경로 ${choices.length}개</span></summary>${list}</details>`;
    }
    return `<div class="order-route"><div>${heading}</div>${list}</div>`;
  }).join('');
  return `<section class="order-path-box" aria-label="EMR 항생제 처방 경로">
    <div class="order-path-title">
      <span class="order-path-badge">EMR 항생제 처방</span>
      ${routes.length ? '' : `<strong>${NO_ORDER_ROUTE}</strong>`}
    </div>
    ${groups}
    ${d.orderNote ? `<p class="order-note">${escapeHtml(d.orderNote)}</p>` : ''}
    ${d.orderReminder ? `<p class="order-reminder">${escapeHtml(d.orderReminder)}</p>` : ''}
  </section>`;
}

function renderDiseaseDetail() {
  const d = DISEASES.find((x) => x.id === state.selectedId) || DISEASES[0];
  const withDuke = d.sec1.calculatorId === 'duke';
  const currentDuke = withDuke && document.getElementById('dukeChecklist');
  const idx = DISEASES.findIndex((x) => x.id === d.id);
  const prev = idx > 0 ? DISEASES[idx - 1] : null;
  const next = idx < DISEASES.length - 1 ? DISEASES[idx + 1] : null;
  const isStarred = state.favorites.has(d.id);
  const bucket = getRenalBucket(state.patientCrcl, state.patientHD);

  $('#detailPane').innerHTML = `
    <div class="detail-toolbar">
      <button type="button" class="back-btn" id="mobileBackBtn">← 목록</button>
      <div class="detail-nav-group">
        <button type="button" class="nav-mini-btn" ${prev ? `data-open-disease="${prev.id}"` : 'disabled'}>‹ 이전</button>
        <button type="button" class="nav-mini-btn" ${next ? `data-open-disease="${next.id}"` : 'disabled'}>다음 ›</button>
        <button type="button" class="star-btn ${isStarred ? 'starred' : ''}" data-toggle-star="${d.id}" aria-label="즐겨찾기" style="border:1px solid var(--border);background:var(--surface);">
          ${isStarred ? '★' : '☆'}
        </button>
      </div>
    </div>

    <article class="detail-card">
      <header class="detail-head">
        <div class="detail-head-meta">
          <span class="detail-cat">${escapeHtml(d.categoryLabel)}</span>
          <div style="display:flex;gap:6px;align-items:center;">
            ${d.urgent ? `<span class="urgent-badge">${escapeHtml(d.urgentTag || '응급')}</span>` : ''}
            <span class="page-tag">p.${d.page} / ${DISEASES.length}</span>
          </div>
        </div>
        <h1 class="detail-title">
          ${escapeHtml(d.title)} ${d.titleSub ? `<span class="sub">${escapeHtml(d.titleSub)}</span>` : ''}
        </h1>
        <p class="detail-eng">${escapeHtml(d.english)}</p>
      </header>

      ${renderOrderRoutes(d)}

      <section class="clin-sec">
        <h3 class="sec-heading"><span class="sec-num">1</span> ${escapeHtml(d.sec1.title)}</h3>
        <ul class="bullet-list">
          ${d.sec1.items.map((it) => `<li>${it}</li>`).join('')}
        </ul>
        ${d.sec1.callout ? `<div class="sec-callout">${escapeHtml(d.sec1.callout)}</div>` : ''}
        ${
          withDuke ? '<div id="dukeHost"></div>' : d.sec1.calculatorId
            ? `
          <button type="button" class="inline-calc-toggle" id="inlineCalcToggle" data-calc-id="${d.sec1.calculatorId}">
            🧮 ${getInlineCalcButtonLabel(d.sec1.calculatorId)}
          </button>
          <div class="inline-calc-container" id="inlineCalcContainer" hidden></div>
        `
            : ''
        }
      </section>

      <section class="clin-sec">
        <h3 class="sec-heading"><span class="sec-num">2</span> ${escapeHtml(d.sec2.title)}</h3>
        <ul class="bullet-list">
          ${d.sec2.items.map((it) => `<li>${it}</li>`).join('')}
        </ul>
      </section>

      <section class="first-line-box">
        <h3 class="sec-heading"><span class="sec-num">3</span> ${escapeHtml(d.sec3.title)}</h3>
        <div class="first-line-rows">
          ${d.sec3.rows
            .map(
              (r) => `
            <div class="fl-row">
              <div class="fl-label">${escapeHtml(r.label)}</div>
              <div class="fl-regimen">${r.regimen}</div>
            </div>
          `
            )
            .join('')}
        </div>
        ${d.sec3.note ? `<div class="fl-note">${escapeHtml(d.sec3.note)}</div>` : ''}
      </section>

      <div class="sec-two-col">
        <section class="sec-panel">
          <h3 class="sec-heading"><span class="sec-num">4</span> ${escapeHtml(d.sec4.title)}</h3>
          <ul class="bullet-list">
            ${d.sec4.items.map((it) => `<li>${it}</li>`).join('')}
          </ul>
        </section>
        <section class="sec-panel">
          <h3 class="sec-heading"><span class="sec-num">5</span> ${escapeHtml(d.sec5.title)}</h3>
          <ul class="bullet-list">
            ${d.sec5.items.map((it) => `<li>${it}</li>`).join('')}
          </ul>
          ${d.sec5.extraNote ? `<div class="extra-note-box">${escapeHtml(d.sec5.extraNote)}</div>` : ''}
        </section>
      </div>

      ${renderSection6(d.sec6, bucket)}

      <aside class="tips-box">
        <div class="tips-title">⚑ 임상 팁</div>
        <ul class="tips-list">
          ${d.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
        </ul>
      </aside>

      <div class="detail-footer-meta">
        <span>이화의료원 항생제 사용 포켓북 (EUMC ASP)</span>
        <span>Page ${d.page}</span>
      </div>
    </article>
  `;
  if (withDuke) {
    const host = $('#dukeHost');
    // 즐겨찾기나 신기능 변경으로 같은 쪽을 다시 그릴 때만 현재 입력을 유지합니다.
    if (currentDuke) host.append(currentDuke);
    else if (window.EUMC_ASP.duke) window.EUMC_ASP.duke.mount(host);
    else host.textContent = 'Duke 체크리스트를 불러오지 못했습니다. 온라인에서 새로고침해 주세요.';
  }
}

function openDuke(pushHistory = true) {
  openDisease('endocarditis', { pushHistory });
  const panel = $('#dukeChecklist');
  if (panel) {
    panel.open = true;
    panel.querySelector('summary').focus({ preventScroll: true });
  }
  $('#dukeHost')?.scrollIntoView({ block: 'start', behavior: 'instant' });
}

// ===== Render Appendix A (Renal & HD) View =====
function renderRenalView() {
  const q = normalize(state.renalSearch);
  const bucket = getRenalBucket(state.patientCrcl, state.patientHD);

  const hlHd = bucket === 'hd' ? 'col-hl' : '';

  const groupChips = [
    { id: 'all', label: '전체 약제' },
    { id: 'beta-lactam', label: 'β-lactam 주사' },
    { id: 'other-iv', label: '기타·신약' },
    { id: 'oral-antiviral', label: '경구·항바이러스' },
    { id: 'no-adjust', label: '조절 불필요' }
  ];

  const chipsHtml = groupChips
    .map(
      (g) => `
    <button type="button" class="cat-chip ${state.renalGroup === g.id ? 'active' : ''}" data-renal-group="${g.id}">
      ${escapeHtml(g.label)}
    </button>
  `
    )
    .join('');

  let groupsHtml = '';

  if (state.renalGroup !== 'no-adjust') {
    for (const grp of RENAL_GROUPS) {
      if (state.renalGroup !== 'all' && state.renalGroup !== grp.id) continue;
      const rows = grp.rows.filter((r) => {
        if (!q) return true;
        const hay = normalize([r.drug, r.variant, ...(r.aliases || []), r.normal, r.mid, r.low, r.hd, r.note].join(' '));
        return q.split(' ').every((tok) => hay.includes(tok));
      });
      if (rows.length === 0) continue;

      groupsHtml += `
        <section class="renal-group-card">
          <div class="renal-group-head">
            <h3>${escapeHtml(grp.title)}</h3>
            <span class="badge-soft">${escapeHtml(grp.badge)} · ${rows.length}건</span>
          </div>
          <div class="table-scroll">
            <table class="renal-table">
              <thead>
                <tr>
                  <th>${escapeHtml(grp.colHeaders[0])}</th>
                  <th>${escapeHtml(grp.colHeaders[1])}</th>
                  <th>${escapeHtml(grp.colHeaders[2])}</th>
                  <th>${escapeHtml(grp.colHeaders[3])}</th>
                  <th class="${hlHd}">${escapeHtml(grp.colHeaders[4])}</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map((r) => {
                    const rel = findRelatedDiseases(r.drug);
                    const lowAvoid = /avoid|권고 안 함|not recommended|No data/i.test(r.low);
                    const hdAvoid = /avoid|권고 안 함/i.test(r.hd);
                    const m = renalMatch(r);
                    return `
                      <tr>
                        <td>
                          <div class="drug-name-cell">
                            <span>${escapeHtml(r.drug)}${r.tdm ? '<span class="tdm-tag">★ TDM</span>' : ''}</span>
                            ${r.variant ? `<span class="drug-variant">${escapeHtml(r.variant)}</span>` : ''}
                            ${r.note ? `<span class="drug-note">${escapeHtml(r.note)}</span>` : ''}
                            ${
                              rel.length
                                ? `<div class="related-diseases">${rel
                                    .slice(0, 4)
                                    .map(
                                      (d) =>
                                        `<button type="button" class="rel-pill" data-open-disease="${d.id}">${escapeHtml(d.title)}</button>`
                                    )
                                    .join('')}${rel.length > 4 ? `<span class="drug-variant">+${rel.length - 4}</span>` : ''}</div>`
                                : ''
                            }
                          </div>
                        </td>
                        ${renalCell(r.normal, m && m.normal)}
                        ${renalCell(r.mid, m && m.mid)}
                        ${renalCell(r.low, m && m.low, lowAvoid ? 'avoid-cell' : '')}
                        <td class="${hlHd} ${hdAvoid ? 'avoid-cell' : ''}">${escapeHtml(r.hd)}</td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>
      `;
    }
  }

  // No adjustment section
  let noAdjHtml = '';
  if (state.renalGroup === 'all' || state.renalGroup === 'no-adjust') {
    const filteredNoAdj = NO_ADJUST_DRUGS.filter((d) => {
      if (!q) return true;
      return normalize(`${d.name} ${d.note}`).includes(q);
    });
    if (filteredNoAdj.length > 0) {
      noAdjHtml = `
        <section class="renal-group-card">
          <div class="renal-group-head">
            <h3>신기능 조절이 필요 없는 약 (정상 용량 그대로)</h3>
            <span class="badge-soft">${filteredNoAdj.length}종</span>
          </div>
          <div class="no-adjust-grid">
            ${filteredNoAdj
              .map(
                (d) => `
              <div class="no-adjust-chip ${d.core ? '' : 'secondary'}">
                <strong>${escapeHtml(d.name)}</strong>
                <span>${escapeHtml(d.note)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      `;
    }
  }

  $('#renalContent').innerHTML = `
    <div class="section-hero">
      <h2>부록 A · 신기능 저하 및 혈액투석 용량 조절</h2>
      <p>${escapeHtml(RENAL_META.subtitle)} · 근거: ${escapeHtml(RENAL_META.source)}</p>
      <div class="legend-row">
        ${RENAL_META.legend.map((l) => `<span class="legend-pill"><strong>${escapeHtml(l.symbol)}</strong>${escapeHtml(l.text)}</span>`).join('')}
      </div>
    </div>

    <div class="search-wrap">
      <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      <input type="search" id="renalSearchInput" class="search-input" value="${escapeHtml(state.renalSearch)}" placeholder="약제명 검색 (예: cefepime, 타조신, 오구멘틴, meropenem, 타미플루)" />
      <button type="button" id="renalSearchClear" class="search-clear ${state.renalSearch ? 'visible' : ''}" aria-label="지우기">×</button>
    </div>

    <div class="cat-strip">${chipsHtml}</div>

    ${groupsHtml || noAdjHtml ? groupsHtml + noAdjHtml : `<div class="empty-state">일치하는 약제가 없습니다.</div>`}

    <aside class="tips-box">
      <div class="tips-title">⚑ 중요 안내</div>
      <ul class="tips-list">
        <li>환자 CrCl을 설정하면 약제별 괄호 구간에 맞는 칸·줄이 강조됩니다. 괄호가 없는 약제는 열 머리글 구간을 따르며, 어느 구간에도 들지 않으면 강조하지 않습니다.</li>
        <li>${escapeHtml(RENAL_META.vancoNotice)}</li>
        <li>${escapeHtml(RENAL_META.crrtNotice)}</li>
      </ul>
    </aside>
  `;

  // Bind renal search without losing focus on re-render if needed
  const input = $('#renalSearchInput');
  const clearBtn = $('#renalSearchClear');
  if (input) {
    input.addEventListener('input', (e) => {
      state.renalSearch = e.target.value;
      const pos = input.selectionStart;
      renderRenalView();
      const nextInput = $('#renalSearchInput');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(pos, pos);
      }
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.renalSearch = '';
      renderRenalView();
    });
  }
}

// ===== Render Appendix B (다제내성균 신규 항균제) View =====
function renderMdrBlock(b) {
  if (b.type === 'lead') {
    return `<div class="mdr-lead"><strong>${escapeHtml(b.label)}</strong> ${escapeHtml(b.text)}</div>`;
  }
  if (b.type === 'callout') {
    return `
      <aside class="${b.kind === 'warn' ? 'tips-box' : 'info-box'}">
        <div class="${b.kind === 'warn' ? 'tips-title' : 'info-title'}">${escapeHtml(b.title)}</div>
        <ul class="${b.kind === 'warn' ? 'tips-list' : 'bullet-list'}">
          ${b.items.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}
        </ul>
      </aside>`;
  }
  if (b.type === 'table') {
    return `
      ${b.title ? `<h3 class="mdr-h3">${escapeHtml(b.title)}</h3>` : ''}
      <div class="table-scroll">
        <table class="renal-table mdr-table">
          <thead><tr>${b.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>
            ${b.rows.map((r) => `<tr>${r.map((c) => `<td>${symHtml(c)}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
      ${b.caption ? `<p class="mdr-caption">${escapeHtml(b.caption)}</p>` : ''}`;
  }
  if (b.type === 'renal') {
    const hlHd = state.patientHD ? 'col-hl' : '';
    return `
      <h3 class="mdr-h3">${escapeHtml(b.title)}</h3>
      ${b.note ? `<p class="mdr-caption">${escapeHtml(b.note)}</p>` : ''}
      <div class="table-scroll">
        <table class="renal-table">
          <thead><tr>${b.colHeaders.map((h, i) => `<th class="${i === 4 ? hlHd : ''}">${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>
            ${b.rows
              .map((r) => {
                const m = renalMatch(r);
                return `
                  <tr>
                    <td>${escapeHtml(r.drug)}</td>
                    ${renalCell(r.normal, m && m.normal)}
                    ${renalCell(r.mid, m && m.mid)}
                    ${renalCell(r.low, m && m.low, /자료 없음/.test(r.low) ? 'avoid-cell' : '')}
                    <td class="${hlHd}">${escapeHtml(r.hd)}</td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;
  }
  if (b.type === 'crcl') {
    const hasCrcl = !state.patientHD && state.patientCrcl !== null && state.patientCrcl !== undefined;
    const c = hasCrcl ? Math.round(state.patientCrcl) : null;
    return `
      <h3 class="mdr-h3">${escapeHtml(b.title)}</h3>
      ${b.note ? `<p class="mdr-caption">${escapeHtml(b.note)}</p>` : ''}
      <div class="table-scroll">
        <table class="renal-table">
          <thead><tr>${b.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>
            ${b.rows
              .map((r) => {
                const on = state.patientHD ? Boolean(r.hd) : hasCrcl && c >= r.lo && c <= r.hi;
                const cls = on ? 'col-hl' : '';
                return `<tr><td class="${cls}">${escapeHtml(r.label)}</td><td class="${cls}"><strong>${escapeHtml(r.dose)}</strong></td><td class="${cls}">${escapeHtml(r.note)}</td></tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;
  }
  return '';
}

function renderMdrView() {
  const page = APPENDIX_B_PAGES.find((p) => p.id === state.mdrPage) || APPENDIX_B_PAGES[0];
  $('#mdrContent').innerHTML = `
    <div class="section-hero">
      <h2>${escapeHtml(APPENDIX_B_META.title)}</h2>
      <p>${escapeHtml(APPENDIX_B_META.subtitle)} · 개정일 ${escapeHtml(APPENDIX_B_META.revised)}</p>
      <div class="legend-row">
        ${APPENDIX_B_META.legend.map((l) => `<span class="legend-pill"><strong>${symHtml(l.symbol)}</strong>${escapeHtml(l.text)}</span>`).join('')}
      </div>
      <p class="mdr-abbr">${escapeHtml(APPENDIX_B_META.abbreviations)}</p>
    </div>

    <div class="cat-strip">
      ${APPENDIX_B_PAGES.map(
        (p) => `<button type="button" class="cat-chip ${p.id === page.id ? 'active' : ''}" data-mdr-page="${p.id}">${escapeHtml(p.chip)}</button>`
      ).join('')}
    </div>

    <section class="renal-group-card mdr-page">
      <div class="mdr-eyebrow">${escapeHtml(page.eyebrow)}</div>
      <h3 class="mdr-title">${escapeHtml(page.title)}</h3>
      <p class="mdr-sub">${escapeHtml(page.subtitle)}</p>
      ${page.blocks.map(renderMdrBlock).join('')}
      <p class="mdr-source">${escapeHtml(page.source)}</p>
    </section>

    <aside class="tips-box">
      <div class="tips-title">⚑ 사용 전 확인</div>
      <ul class="tips-list">
        <li>세 약제 모두 감염내과와 협의 후 처방합니다. 급여·허가 문구와 약가는 변경될 수 있으므로 최신 고시를 확인하십시오.</li>
        <li>본 부록은 ${escapeHtml(APPENDIX_B_META.revised)} 기준이며, CRRT 환자는 이 표의 대상이 아닙니다(약제부 협의).</li>
      </ul>
    </aside>
  `;
}

// ===== Render Tools View =====
function renderToolsView() {
  $('#toolsGrid').innerHTML = `
    <div class="calc-card" id="toolCrclCard">
      <div class="calc-card-head">
        <div>
          <h4>CrCl 계산기 (Cockcroft-Gault)</h4>
          <p class="calc-sub">계산 후 적용하면 모든 질환·부록 표에서 약제별 괄호 구간에 맞는 칸이 강조됩니다.</p>
        </div>
        <div class="calc-score-badge" id="tool-crcl-badge">${state.patientHD ? 'HD' : state.patientCrcl !== null ? `${state.patientCrcl}` : '—'}</div>
      </div>
      <div class="grid-2">
        <label class="input-field">
          <span>나이 (세)</span>
          <input type="number" id="tool-age" inputmode="decimal" placeholder="예: 65" value="65" />
        </label>
        <label class="input-field">
          <span>체중 (kg)</span>
          <input type="number" id="tool-wt" inputmode="decimal" placeholder="예: 60" value="60" />
        </label>
        <label class="input-field">
          <span>혈청 Cr (mg/dL)</span>
          <input type="number" step="0.01" id="tool-scr" inputmode="decimal" placeholder="예: 1.5" value="1.5" />
        </label>
        <div class="input-field">
          <span>성별</span>
          <div class="seg-btns">
            <button type="button" class="seg-btn tool-sex active" data-sex="M">남성</button>
            <button type="button" class="seg-btn tool-sex" data-sex="F">여성 (×0.85)</button>
          </div>
        </div>
      </div>
      <div class="calc-result" id="tool-crcl-result"></div>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
        <button type="button" class="primary-btn" id="toolApplyCrcl" style="flex:1;">모든 용량표에 적용</button>
        <button type="button" class="secondary-btn" id="toolSetHD">혈액투석(HD) 적용</button>
        <button type="button" class="secondary-btn" id="toolClearCrcl">해제</button>
      </div>
    </div>

    ${renderVancoWidget('tool-vanco', { crcl: state.patientCrcl, hd: state.patientHD })}
    ${renderCurb65Widget('tool-curb')}
    ${renderMcIsaacWidget('tool-mcisaac')}
    ${renderCsfWidget('tool-csf')}
    ${renderSynovialWidget('tool-syn')}
    <div class="calc-card">
      <div class="calc-card-head">
        <div>
          <h4>감염성 심내막염 판정</h4>
          <p class="calc-sub">2023 Duke-ISCVID · 주기준과 부기준, 병리 및 배제 근거를 확인합니다.</p>
        </div>
      </div>
      <button type="button" class="secondary-btn" data-open-duke>18쪽 체크리스트 열기 →</button>
    </div>
    ${renderLactateWidget('tool-lactate')}
    ${renderSteroidWidget('tool-steroid')}

    <div class="calc-card" id="toolWeightCard">
      <div class="calc-card-head">
        <div>
          <h4>체중 기반 용량 계산기</h4>
          <p class="calc-sub">포켓북 주요 mg/kg · mL/kg 약제 즉시 계산</p>
        </div>
      </div>
      <label class="input-field">
        <span>환자 체중 (kg)</span>
        <input type="number" step="0.5" min="1" id="tool-weight-kg" inputmode="decimal" value="60" placeholder="예: 60" />
      </label>
      <div class="wt-dose-list" id="toolWeightResults"></div>
    </div>
  `;

  updateToolCrcl();
  updateVanco('tool-vanco');
  updateCsf('tool-csf');
  updateSynovial('tool-syn');
  updateSteroid('tool-steroid');
  updateWeightDoses();
}

function updateToolCrcl() {
  const age = $('#tool-age')?.value;
  const weight = $('#tool-wt')?.value;
  const scr = $('#tool-scr')?.value;
  const sex = $('.tool-sex.active')?.dataset.sex || 'M';
  const crcl = calcCockcroftGault({ age, weight, scr, sex });
  const badge = $('#tool-crcl-badge');
  const res = $('#tool-crcl-result');
  if (!res) return;
  if (crcl === null) {
    if (badge) badge.textContent = '—';
    res.innerHTML = '나이·체중·혈청 Cr을 입력해 주세요.';
    return;
  }
  if (badge) badge.textContent = `${crcl} mL/min`;
  const zone = crcl > 50 ? '정상 (>50)' : crcl >= 10 ? '신기능 감소 (10–50)' : '중증 저하 (<10)';
  res.innerHTML = `<strong>예상 CrCl: ${crcl} mL/min</strong> — ${zone}`;
  res.classList.toggle('warn', crcl < 30);
}

function updateWeightDoses() {
  const wt = $('#tool-weight-kg')?.value;
  const box = $('#toolWeightResults');
  if (!box) return;
  const rows = calcWeightBasedDoses(wt);
  if (!rows.length) {
    box.innerHTML = '<div class="calc-sub">체중을 입력하면 용량이 자동 계산됩니다.</div>';
    return;
  }
  box.innerHTML = rows
    .map(
      (r) => `
    <div class="wt-dose-row">
      <div class="wt-name">${escapeHtml(r.name)}</div>
      <div class="wt-val">${escapeHtml(r.result)}</div>
      <div class="wt-sub">${escapeHtml(r.sub)}</div>
    </div>
  `
    )
    .join('');
}

function updateCurb65(prefix) {
  const checks = $$(`.curb-check[data-prefix="${prefix}"]:checked`);
  const score = checks.length;
  const badge = $(`#${prefix}-score`);
  const res = $(`#${prefix}-result`);
  if (badge) badge.textContent = `${score}점`;
  if (!res) return;
  if (score <= 1) {
    res.classList.remove('warn');
    res.innerHTML = `<strong>${score}점 (저위험):</strong> 외래 치료 고려 — 기저질환 유무에 따라 Amoxicillin 또는 Amox/clav + Azithromycin`;
  } else if (score === 2) {
    res.classList.add('warn');
    res.innerHTML = `<strong>2점 (입원 권고, CURB-65 ≥2):</strong> 입원 경증/중등증 — Ceftriaxone 2 g IV qd 또는 Levofloxacin 750 mg qd`;
  } else {
    res.classList.add('warn');
    res.innerHTML = `<strong>${score}점 (고위험·중증 평가 필요):</strong> 입원 중증(Ceftriaxone + Azithromycin) 및 ICU 중증 기준 확인`;
  }
}

function updateMcIsaac(prefix) {
  const checks = $$(`.mcisaac-check[data-prefix="${prefix}"]:checked`);
  const ageBtn = $(`.mcisaac-age.active[data-prefix="${prefix}"]`);
  const score = checks.length + parseInt(ageBtn?.dataset.val || '0', 10);
  const badge = $(`#${prefix}-score`);
  const res = $(`#${prefix}-result`);
  if (badge) badge.textContent = `${score}점`;
  if (!res) return;
  if (score >= 3) {
    res.classList.add('warn');
    res.innerHTML = `<strong>${score}점 (≥3점):</strong> RADT 시행 — 양성 시 Amoxicillin 500 mg PO bid(또는 1 g qd) × 10일 (검사 불가 시 경험적 투약)`;
  } else {
    res.classList.remove('warn');
    res.innerHTML = `<strong>${score}점 (&lt;3점):</strong> 바이러스성 가능성 높음 — 항생제 불필요, 대증치료`;
  }
}

function updateLactate(prefix, source) {
  const mmolEl = $(`.lactate-mmol[data-prefix="${prefix}"]`);
  const mgEl = $(`.lactate-mg[data-prefix="${prefix}"]`);
  const res = $(`#${prefix}-result`);
  if (!mmolEl || !mgEl || !res) return;

  let mmolVal;
  let mgVal;
  if (source === 'mmol') {
    mmolVal = parseFloat(mmolEl.value);
    mgVal = lactateMmolToMg(mmolVal);
    mgEl.value = mgVal !== null ? mgVal : '';
  } else {
    mgVal = parseFloat(mgEl.value);
    mmolVal = lactateMgToMmol(mgVal);
    mmolEl.value = mmolVal !== null ? mmolVal : '';
  }

  if (mmolVal === null || Number.isNaN(mmolVal)) {
    res.innerHTML = '수치를 입력하면 양방향 자동 변환됩니다.';
    res.classList.remove('warn');
    return;
  }

  let msg = '정상/경계 범위';
  if (mmolVal >= 4) {
    msg = '젖산 ≥4 mmol/L — Crystalloid 30 mL/kg 수액소생(3h 내) 강력 적응';
    res.classList.add('warn');
  } else if (mmolVal > 2) {
    msg = '젖산 >2 mmol/L — 패혈성 쇼크 기준 해당(수액소생 후 승압제 필요 시)';
    res.classList.add('warn');
  } else if (mmolVal === 2) {
    msg = '패혈증 지침 기준점 (2 mmol/L = 18.02 mg/dL)';
    res.classList.remove('warn');
  } else {
    res.classList.remove('warn');
  }
  res.innerHTML = `<strong>${mmolVal} mmol/L = ${mgVal} mg/dL</strong> — ${msg}`;
}

// ===== Vancomycin 초기 용량 =====
function updateVanco(prefix) {
  const res = $(`#${prefix}-result`);
  if (!res) return;
  const mode = $(`#${prefix}-mode`).value;
  const crclEl = $(`#${prefix}-crcl`);
  crclEl.disabled = mode === 'hd';
  const out = calcVancomycin({
    weight: $(`#${prefix}-wt`).value,
    crcl: crclEl.value,
    isHD: mode === 'hd',
    targetAuc: $(`#${prefix}-auc`).value
  });
  res.classList.remove('warn');
  if (!out) {
    res.innerHTML = '실제 체중(30–300 kg)을 입력해 주세요.';
    return;
  }
  const mg = (v) => `${Math.round(v).toLocaleString()} mg`;
  const loadLine = `<div><strong>부하 용량: ${mg(out.loading.dose)}</strong> 1회 (25 mg/kg · 범위 20–35 mg/kg = ${mg(out.loading.low)}–${mg(out.loading.high)} · 최대 3,000 mg)</div>
    <div class="calc-note">부하는 중증 감염(패혈증 · 수막염 · 심내막염 · 폐렴 등)에서 고려 · 비만은 20–25 mg/kg</div>`;
  const tail = `<ul class="calc-notes">
      <li>집단 약동학 추정치에 따른 <strong>초기 제안</strong>입니다. 첫 24–48시간 안에 약제부 TDM(AUC)을 의뢰해 용량 · 간격을 확정하십시오.</li>
      <li>신기능 변동 · 중환자(과여과) · 비만 · 고령 · 저체중에서는 오차가 큽니다. 수막염은 p.15 용량(45–60 mg/kg/일)을 따르십시오.</li>
      <li>1회 1 g 이하는 1시간 이상, 그보다 많으면 10 mg/분 이하 속도로 주입합니다.</li>
    </ul>`;

  if (out.mode === 'hd') {
    res.innerHTML = `
      <div><strong>부하 용량: ${mg(out.loading.dose)}</strong> 1회 (25 mg/kg · 최대 3,000 mg)</div>
      <div><strong>유지 용량: ${out.hdMaint.low === out.hdMaint.high ? mg(out.hdMaint.high) : `${mg(out.hdMaint.low)}–${mg(out.hdMaint.high)}`}</strong> (7.5–10 mg/kg) 매 투석 종료 후 ⊕</div>
      <div class="calc-note">목표: 투석 전 농도 15–20 mg/L · 투석막 종류와 투여 시점(투석 중/후)에 따라 달라지므로 약제부 TDM으로 조정</div>
      ${tail}`;
    return;
  }
  if (out.mode === 'need-crcl') {
    res.innerHTML = `${loadLine}
      <div style="margin-top:6px;">유지 용량을 계산하려면 CrCl을 입력해 주세요. (통상 15–20 mg/kg = ${mg(out.conv.low)}–${mg(out.conv.high)} q8–12h)</div>`;
    return;
  }
  if (out.mode === 'tdm-only') {
    res.classList.add('warn');
    res.innerHTML = `${loadLine}
      <div style="margin-top:6px;"><strong>유지 용량: CrCl &lt;10 — 고정 간격을 제안하지 않습니다.</strong> 부하 후 24–48시간에 농도를 측정하고, 농도가 15–20 mg/L 아래로 내려오면 재투여(약제부 TDM).</div>
      <div class="calc-note">추정 반감기 약 ${Math.round(out.halfLife)}시간</div>
      ${tail}`;
    return;
  }
  const offTarget = out.auc < 400 || out.auc > 600;
  const highPerKg = out.mgkg > 20;
  res.classList.toggle('warn', offTarget);
  res.innerHTML = `${loadLine}
    <div style="margin-top:6px;"><strong>유지 용량: ${mg(out.dose)} q${out.tau}h</strong> (${out.mgkg.toFixed(1)} mg/kg/회 · 1일 ${mg(out.daily)})</div>
    <div>예상 AUC<sub>24</sub> ≈ <strong>${Math.round(out.auc)}</strong> mg·h/L (목표 ${out.targetAuc} · 허용 400–600)${offTarget ? ' — <span style="color:var(--danger);font-weight:800;">목표 범위를 벗어남: 용량 한도에 걸렸습니다. TDM 필수</span>' : ''}</div>
    <div class="calc-note">추정 청소율 ${out.clLh.toFixed(2)} L/h · 반감기 약 ${out.halfLife.toFixed(1)}시간 (Matzke 식) / 통상 범위 15–20 mg/kg = ${mg(out.conv.low)}–${mg(out.conv.high)}</div>
    ${highPerKg ? '<div class="calc-note" style="color:var(--danger);font-weight:700;">체중당 용량이 20 mg/kg/회를 넘습니다 — 입력한 CrCl과 체중을 다시 확인하십시오.</div>' : ''}
    ${tail}`;
}

// ===== CSF 결과 판정 =====
function fitMark(pts) {
  if (pts === null || pts === undefined) return '<span class="fit-na">–</span>';
  if (pts === 2) return '<span class="sym sym-first">◎</span>';
  if (pts === 1) return '<span class="sym sym-alt">○</span>';
  return '<span class="sym sym-no">✕</span>';
}

function updateCsf(prefix) {
  const res = $(`#${prefix}-result`);
  if (!res) return;
  const out = interpretCsf({
    wbc: $(`#${prefix}-wbc`).value,
    pmn: $(`#${prefix}-pmn`).value,
    protein: $(`#${prefix}-protein`).value,
    glucose: $(`#${prefix}-glucose`).value,
    serumGlucose: $(`#${prefix}-serum`).value
  });
  res.classList.remove('warn');
  if (!out) {
    res.innerHTML = 'CSF WBC · protein · glucose를 입력하면 판정 결과가 표시됩니다. 중성구 %와 혈청 glucose를 함께 넣으면 더 정확합니다.';
    return;
  }
  let headline;
  let strongLine = '';
  const bacterialClose = out.close.some((r) => r.id === 'bacterial');
  if (out.strong.length && bacterialClose) {
    res.classList.add('warn');
    headline = `<div><strong style="color:var(--danger);">세균성 수막염 강력 시사</strong> — ${out.strong.map(escapeHtml).join(' · ')} (급성 수막염에서 각 항목 단독으로 세균성 가능성 ≥99%)</div>`;
  } else if (out.normal) {
    headline = '<div><strong>정상 범위</strong> — WBC ≤5 · protein ≤45 · glucose 정상. 초기 감염 · 면역저하에서는 정상일 수 있어 임상 양상으로 판단합니다.</div>';
  } else if (out.close.length > 1) {
    headline = `<div><strong>${out.close.map((r) => escapeHtml(r.label)).join(' · ')}</strong> 소견에 비슷하게 가깝습니다 — 수치만으로 구분되지 않으므로 아래 확인 검사로 감별하십시오.</div>`;
  } else {
    headline = `<div><strong>${escapeHtml(out.top.label)}</strong> 소견에 가장 가깝습니다 (부합도 ${out.top.pct}%).</div>`;
  }
  if (out.strong.length && !bacterialClose) {
    res.classList.add('warn');
    strongLine = `<div style="margin-top:4px;"><strong style="color:var(--danger);">주의:</strong> ${out.strong.map(escapeHtml).join(' · ')} — 급성 경과라면 이 수치만으로도 세균성을 강력히 시사하는 기준입니다. 아급성 경과(결핵 · 진균)에서도 나타날 수 있으므로 경과와 함께 판단하되, 세균성을 배제하지 못하면 항생제를 시작합니다.</div>`;
  }
  const extra = [];
  if (out.hasRatio) extra.push(`CSF/혈청 glucose 비 ${out.ratio.toFixed(2)}`);
  if (out.neutrophils !== null) extra.push(`중성구 ${out.neutrophils.toLocaleString()}/µL`);

  res.innerHTML = `
    ${headline}
    ${strongLine}
    ${extra.length ? `<div class="calc-note">${extra.join(' · ')}</div>` : ''}
    <div class="fit-list">
      ${out.results
        .map(
          (r) => `
        <div class="fit-row">
          <span class="fit-label">${escapeHtml(r.label)}</span>
          <span class="fit-bar"><span style="width:${r.pct}%"></span></span>
          <span class="fit-pct">${r.pct}%</span>
        </div>`
        )
        .join('')}
    </div>
    <div class="table-scroll">
      <table class="renal-table fit-table" style="min-width:620px;">
        <thead><tr><th>전형 소견</th><th>WBC (/µL)</th><th>분획</th><th>Protein (mg/dL)</th><th>Glucose (mg/dL)</th><th>확인 검사 · 조치</th></tr></thead>
        <tbody>
          ${out.results
            .map(
              (r) => `
            <tr>
              <td>${escapeHtml(r.label)}</td>
              <td>${fitMark(r.marks.wbc)} ${escapeHtml(r.wbc)}</td>
              <td>${fitMark(r.marks.pmn)} ${escapeHtml(r.diff)}</td>
              <td>${fitMark(r.marks.protein)} ${escapeHtml(r.protein)}</td>
              <td>${fitMark(r.marks.glucose)} ${escapeHtml(r.glucose)}</td>
              <td>${escapeHtml(r.next)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    <div class="calc-note">◎ 전형 범위 · ○ 가능 범위 · ✕ 벗어남 · – 미입력</div>
    <ul class="calc-notes">
      <li>전형 소견 범위와의 부합도일 뿐 진단이 아닙니다. 범위가 서로 겹치며, 결핵성과 진균성은 이 수치만으로 구분되지 않습니다.</li>
      <li>초기 세균성 수막염 · 항생제 선행 투여 · <em>Listeria</em>는 림프구 우세일 수 있고, 초기 바이러스성은 중성구 우세일 수 있습니다.</li>
      <li>세균성을 배제하지 못하면 결과를 기다리지 말고 항생제를 시작합니다.</li>
    </ul>`;
}

// ===== 관절액 결과 판정 =====
function updateSynovial(prefix) {
  const res = $(`#${prefix}-result`);
  if (!res) return;
  const out = interpretSynovial({
    wbc: $(`#${prefix}-wbc`).value,
    pmn: $(`#${prefix}-pmn`).value,
    crystal: $(`#${prefix}-crystal`).value,
    joint: $(`#${prefix}-joint`).value
  });
  res.classList.remove('warn');
  if (!out) {
    res.innerHTML = '관절액 WBC를 입력하면 판정 결과가 표시됩니다.';
    return;
  }
  res.classList.toggle('warn', out.level === 'danger');
  const color = out.level === 'danger' ? 'var(--danger)' : out.level === 'warn' ? '#a06a00' : 'inherit';
  res.innerHTML = `
    <div><strong style="color:${color};">${escapeHtml(out.verdict)}</strong></div>
    <div>${escapeHtml(out.detail)}</div>
    <ul class="calc-notes">${out.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>
    ${
      out.category === 'native'
        ? `<div class="table-scroll">
      <table class="renal-table fit-table">
        <thead><tr><th>분류</th><th>WBC (/µL)</th><th>PMN</th></tr></thead>
        <tbody>
          <tr><td>정상</td><td>&lt;200</td><td>&lt;25%</td></tr>
          <tr><td>비염증성</td><td>200–2,000</td><td>&lt;25%</td></tr>
          <tr><td>염증성</td><td>2,000–50,000</td><td>≥50%</td></tr>
          <tr><td>화농성</td><td>&gt;50,000 (흔히 &gt;100,000)</td><td>≥75% (흔히 ≥90%)</td></tr>
        </tbody>
      </table>
    </div>`
        : ''
    }
    <div class="calc-note">수치는 보조 지표입니다. 화농성 관절염이 임상적으로 의심되면 수치와 무관하게 배농 · 배양 · 경험적 항생제를 진행합니다.</div>`;
}

function updateSteroid(prefix) {
  const sel = $(`.steroid-select[data-prefix="${prefix}"]`);
  const doseEl = $(`.steroid-dose[data-prefix="${prefix}"]`);
  const res = $(`#${prefix}-result`);
  if (!sel || !doseEl || !res) return;
  const out = convertSteroidToPrednisone(sel.value, doseEl.value);
  if (!out) {
    res.innerHTML = '스테로이드 종류와 1일 용량을 입력해 주세요.';
    res.classList.remove('warn');
    return;
  }
  res.classList.toggle('warn', out.isHighRiskPjp);
  res.innerHTML = `
    <div>
      <strong>Prednisone 환산: ${out.prednisoneMg} mg/일</strong>
      ${
        out.isHighRiskPjp
          ? ' — <span style="color:var(--danger);font-weight:800;">≥20 mg/일 해당 (4주 이상 사용 시 PJP 고위험 · 예방 TMP-SMX 1T qd 고려)</span>'
          : ' — Prednisone 20 mg/일 미만'
      }
    </div>
    <div class="steroid-grid">
      ${out.conversions
        .map(
          (c) => `
        <div class="steroid-pill">
          <span>${escapeHtml(c.name.split(' ')[0])}</span>
          <strong>${c.dose} mg</strong>
        </div>
      `
        )
        .join('')}
    </div>
  `;
}

// ===== Render Settings / Favorites View =====
function renderSettingsView() {
  const favList = DISEASES.filter((d) => state.favorites.has(d.id));
  const recentList = state.recent
    .map((id) => DISEASES.find((d) => d.id === id))
    .filter(Boolean);
  const online = navigator.onLine;

  $('#settingsContent').innerHTML = `
    <div class="settings-grid">
      <div class="calc-card">
        <div class="calc-card-head">
          <div>
            <h4>★ 즐겨찾기 (${favList.length})</h4>
            <p class="calc-sub">자주 보는 질환을 저장해 빠르게 이동하세요.</p>
          </div>
        </div>
        ${
          favList.length
            ? `<div class="quick-chips">${favList
                .map(
                  (d) =>
                    `<button type="button" class="mini-chip" data-open-disease="${d.id}">p.${d.page} ${escapeHtml(d.title)}</button>`
                )
                .join('')}</div>`
            : `<p class="calc-sub">질환 우측의 ☆ 버튼을 누르면 여기에 표시됩니다.</p>`
        }

        <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border);">
          <h4 style="margin:0 0 8px;font-size:0.95rem;">최근 조회한 질환</h4>
          ${
            recentList.length
              ? `<div class="quick-chips">${recentList
                  .map(
                    (d) =>
                      `<button type="button" class="mini-chip" data-open-disease="${d.id}">p.${d.page} ${escapeHtml(d.title)}</button>`
                  )
                  .join('')}</div>`
              : `<p class="calc-sub">아직 조회 기록이 없습니다.</p>`
          }
        </div>
      </div>

      <div class="calc-card">
        <div class="calc-card-head">
          <div>
            <h4>화면 및 앱 설정</h4>
            <p class="calc-sub">야간 당직 모드 및 글자 크기 조절</p>
          </div>
        </div>

        <div class="setting-row">
          <div>
            <strong>화면 테마</strong>
            <div class="calc-sub">야간 당직 시 다크 모드로 눈의 피로를 줄입니다.</div>
          </div>
          <div class="seg-btns">
            <button type="button" class="seg-btn ${state.theme === 'light' ? 'active' : ''}" data-set-theme="light">라이트</button>
            <button type="button" class="seg-btn ${state.theme === 'dark' ? 'active' : ''}" data-set-theme="dark">다크</button>
          </div>
        </div>

        <div class="setting-row">
          <div>
            <strong>글자 크기</strong>
            <div class="calc-sub">스마트폰·iPad 가독성에 맞게 조절</div>
          </div>
          <div class="seg-btns">
            <button type="button" class="seg-btn ${state.font === 'sm' ? 'active' : ''}" data-set-font="sm">작게</button>
            <button type="button" class="seg-btn ${state.font === 'md' ? 'active' : ''}" data-set-font="md">보통</button>
            <button type="button" class="seg-btn ${state.font === 'lg' ? 'active' : ''}" data-set-font="lg">크게</button>
          </div>
        </div>

        <div class="setting-row">
          <div>
            <strong>오프라인 상태</strong>
            <div class="calc-sub">
              <span class="status-dot ${online ? '' : 'offline'}"></span>
              ${standaloneFile ? '단일 HTML 파일로 실행 중입니다. 인터넷 없이도 열 수 있습니다.' : online ? '온라인 연결됨 (오프라인 캐시 활성화)' : '오프라인 모드 — 로컬 캐시로 정상 동작 중'}
            </div>
          </div>
        </div>
      </div>

      <div class="calc-card" ${standaloneFile ? 'hidden' : ''}>
        <div class="calc-card-head">
          <div>
            <h4>📱 iOS · iPad · Android 앱 설치 방법</h4>
            <p class="calc-sub">홈 화면에 추가하면 오프라인에서도 일반 앱처럼 실행됩니다.</p>
          </div>
        </div>
        ${
          state.deferredPrompt
            ? `<button type="button" class="primary-btn" id="pwaInstallBtn" style="width:100%;margin-bottom:12px;">홈 화면에 앱 바로 설치</button>`
            : ''
        }
        <strong style="font-size:0.86rem;">iPhone / iPad (Safari)</strong>
        <ol class="install-steps">
          <li>Safari 브라우저에서 이 페이지를 엽니다.</li>
          <li>하단(iPad는 우측 상단) <strong>공유(□↑)</strong> 버튼을 누릅니다.</li>
          <li><strong>"홈 화면에 추가"</strong>를 선택 후 <strong>추가</strong>를 누릅니다.</li>
        </ol>
        <div style="margin-top:12px;">
          <strong style="font-size:0.86rem;">Android (Chrome / Samsung Internet)</strong>
          <ol class="install-steps">
            <li>우측 상단 <strong>메뉴(⋮)</strong> → <strong>"앱 설치"</strong> 또는 <strong>"홈 화면에 추가"</strong>를 선택합니다.</li>
          </ol>
        </div>
      </div>

      <div class="calc-card">
        <div class="calc-card-head">
          <div>
            <h4>자료 출처 및 임상 참고 안내</h4>
            <p class="calc-sub">원내 의료진(전공의 · PA · 응급의학과) 내부 참고용</p>
          </div>
        </div>
        <ul class="bullet-list" style="font-size:0.84rem;">
          <li><strong>원본 자료</strong> 이화의료원 항생제 사용 포켓북 (EUMC ASP) p.1–${DISEASES.length}</li>
          <li><strong>EMR 처방 경로</strong> 이대서울병원 항생제 처방 화면 (2026-12-22). 메뉴명과 선택 순서를 대조했습니다. 실제 연결 약제와 용량은 대조 범위에 포함하지 않았습니다.</li>
          <li><strong>19쪽 MASCC 위험 구분</strong> ASCO/IDSA 중성구감소열 외래 관리 지침 (2018), 표 2 및 그림 1</li>
          <li><strong>18쪽 심내막염 판정</strong> 2023 Duke-ISCVID 표 1·2 및 2024년 저자 해설. Fowler 등, Clin Infect Dis. DOI 10.1093/cid/ciad271, 10.1093/cid/ciae032</li>
          <li><strong>부록 A 근거:</strong> ${escapeHtml(APP_INFO.appendixA)}</li>
          <li><strong>부록 B (다제내성균 신규 항균제):</strong> 개정일 ${escapeHtml(APP_INFO.appendixB)}</li>
          <li><strong>앱 버전</strong> v${escapeHtml(APP_INFO.version)} · 자료 갱신 ${escapeHtml(APP_INFO.updated)}${standaloneFile ? '' : ' · 오프라인 캐시로 이전 판이 보이면 온라인 상태에서 앱을 다시 여세요.'}</li>
          <li>본 앱은 원내 의료진의 신속한 처방 참고를 위해 제작되었으며, 중증·특수 환자(CRRT, 임신, 소아, 다제내성균 등)에서는 최신 원내 지침, 병동 antibiogram, 약제부 TDM 및 감염내과 협진을 우선하십시오.</li>
        </ul>
      </div>
    </div>
  `;
}

// ===== Quick CrCl Modal =====
function openCrclModal() {
  $('#crclModal').classList.add('open');
  updateModalCrcl();
}

function closeCrclModal() {
  $('#crclModal').classList.remove('open');
}

function updateModalCrcl() {
  const crcl = calcCockcroftGault({
    age: $('#modal-age').value,
    weight: $('#modal-wt').value,
    scr: $('#modal-scr').value,
    sex: $('.modal-sex.active')?.dataset.sex || 'M'
  });
  const out = $('#modal-crcl-preview');
  if (crcl === null) {
    out.textContent = '나이·체중·혈청 Cr을 입력하면 CrCl이 계산됩니다.';
    return;
  }
  out.innerHTML = `계산된 CrCl: <strong>${crcl} mL/min</strong>`;
}

function setPatientRenal(crcl, isHD) {
  state.patientCrcl = crcl;
  state.patientHD = Boolean(isHD);
  persist();
  renderRenalStatusBar();
  renderDiseaseDetail();
  if (state.tab === 'renal') renderRenalView();
  if (state.tab === 'mdr') renderMdrView();
  if (state.tab === 'tools') {
    const b = $('#tool-crcl-badge');
    if (b) b.textContent = state.patientHD ? 'HD' : state.patientCrcl !== null ? `${state.patientCrcl}` : '—';
  }
}

// ===== Global Event Delegation =====
function bindEvents() {
  // Tab navigation
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-duke]')) {
      openDuke();
      return;
    }
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      setTab(tabBtn.dataset.tab);
      return;
    }

    const starBtn = e.target.closest('[data-toggle-star]');
    if (starBtn) {
      e.stopPropagation();
      const id = starBtn.dataset.toggleStar;
      if (state.favorites.has(id)) {
        state.favorites.delete(id);
        showToast('즐겨찾기에서 해제했습니다.');
      } else {
        state.favorites.add(id);
        showToast('즐겨찾기에 추가했습니다.');
      }
      persist();
      renderDiseaseList();
      renderDiseaseDetail();
      if (state.tab === 'settings') renderSettingsView();
      return;
    }

    const openBtn = e.target.closest('[data-open-disease]');
    if (openBtn) {
      openDisease(openBtn.dataset.openDisease);
      return;
    }

    const catBtn = e.target.closest('[data-cat]');
    if (catBtn) {
      state.category = catBtn.dataset.cat;
      renderCategoryStrip();
      renderDiseaseList();
      return;
    }

    const renalGrpBtn = e.target.closest('[data-renal-group]');
    if (renalGrpBtn) {
      state.renalGroup = renalGrpBtn.dataset.renalGroup;
      renderRenalView();
      return;
    }

    if (e.target.closest('#mobileBackBtn')) {
      closeMobileDetail();
      if (history.state?.view === 'detail') history.back();
      return;
    }

    if (e.target.closest('#resetFilterBtn')) {
      state.search = '';
      state.category = 'all';
      state.onlyFavs = false;
      $('#diseaseSearch').value = '';
      $('#diseaseSearchClear').classList.remove('visible');
      renderCategoryStrip();
      renderDiseaseList();
      return;
    }

    const inlineToggle = e.target.closest('#inlineCalcToggle');
    if (inlineToggle) {
      const box = $('#inlineCalcContainer');
      const calcId = inlineToggle.dataset.calcId;
      if (box.hidden) {
        box.innerHTML = renderInlineCalcBody(calcId);
        box.hidden = false;
        if (calcId === 'steroid') updateSteroid('inline-steroid');
        if (calcId === 'csf') updateCsf('inline-csf');
        if (calcId === 'synovial') updateSynovial('inline-syn');
      } else {
        box.hidden = true;
      }
      return;
    }

    const ageBtn = e.target.closest('.mcisaac-age');
    if (ageBtn) {
      const prefix = ageBtn.dataset.prefix;
      $$(`.mcisaac-age[data-prefix="${prefix}"]`).forEach((b) => b.classList.remove('active'));
      ageBtn.classList.add('active');
      updateMcIsaac(prefix);
      return;
    }

    const lacPreset = e.target.closest('.lactate-preset');
    if (lacPreset) {
      const prefix = lacPreset.dataset.prefix;
      const mmolEl = $(`.lactate-mmol[data-prefix="${prefix}"]`);
      if (mmolEl) {
        mmolEl.value = lacPreset.dataset.mmol;
        updateLactate(prefix, 'mmol');
      }
      return;
    }

    const toolSex = e.target.closest('.tool-sex');
    if (toolSex) {
      $$('.tool-sex').forEach((b) => b.classList.remove('active'));
      toolSex.classList.add('active');
      updateToolCrcl();
      return;
    }

    const modalSex = e.target.closest('.modal-sex');
    if (modalSex) {
      $$('.modal-sex').forEach((b) => b.classList.remove('active'));
      modalSex.classList.add('active');
      updateModalCrcl();
      return;
    }

    if (e.target.closest('#toolApplyCrcl')) {
      const crcl = calcCockcroftGault({
        age: $('#tool-age').value,
        weight: $('#tool-wt').value,
        scr: $('#tool-scr').value,
        sex: $('.tool-sex.active')?.dataset.sex || 'M'
      });
      if (crcl === null) {
        showToast('유효한 나이·체중·Cr 값을 입력해 주세요.');
        return;
      }
      setPatientRenal(crcl, false);
      showToast(`환자 CrCl ${crcl} mL/min 적용 완료`);
      return;
    }

    if (e.target.closest('#toolSetHD')) {
      setPatientRenal(null, true);
      showToast('혈액투석(HD) 환자 기준 적용 완료');
      return;
    }

    if (e.target.closest('#toolClearCrcl') || e.target.closest('#clearRenalBarBtn')) {
      setPatientRenal(null, false);
      showToast('환자 신기능 필터를 해제했습니다.');
      return;
    }

    const themeBtn = e.target.closest('[data-set-theme]');
    if (themeBtn) {
      state.theme = themeBtn.dataset.setTheme;
      persist();
      applyThemeAndFont();
      renderSettingsView();
      return;
    }

    const fontBtn = e.target.closest('[data-set-font]');
    if (fontBtn) {
      state.font = fontBtn.dataset.setFont;
      persist();
      applyThemeAndFont();
      renderSettingsView();
      return;
    }

    if (e.target.closest('#pwaInstallBtn') && state.deferredPrompt) {
      state.deferredPrompt.prompt();
      state.deferredPrompt.userChoice.then(() => {
        state.deferredPrompt = null;
        renderSettingsView();
      });
      return;
    }

    const mdrChip = e.target.closest('[data-mdr-page]');
    if (mdrChip) {
      state.mdrPage = mdrChip.dataset.mdrPage;
      renderMdrView();
      return;
    }

    const presetBtn = e.target.closest('[data-crcl-preset]');
    if (presetBtn) {
      const p = presetBtn.dataset.crclPreset;
      if (p === 'hd') {
        setPatientRenal(null, true);
        showToast('혈액투석(HD) 적용됨');
      } else if (p === 'clear') {
        setPatientRenal(null, false);
        showToast('신기능 적용 해제');
      } else {
        const val = parseFloat(p);
        setPatientRenal(val, false);
        showToast(`CrCl ${val} mL/min 구간 적용됨`);
      }
      closeCrclModal();
      return;
    }
  });

  // Change / Input delegation for calculators
  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('curb-check')) {
      updateCurb65(e.target.dataset.prefix);
    } else if (e.target.classList.contains('mcisaac-check')) {
      updateMcIsaac(e.target.dataset.prefix);
    } else if (e.target.classList.contains('steroid-select')) {
      updateSteroid(e.target.dataset.prefix);
    } else if (e.target.classList.contains('vanco-in')) {
      updateVanco(e.target.dataset.prefix);
    } else if (e.target.classList.contains('syn-in')) {
      updateSynovial(e.target.dataset.prefix);
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.classList.contains('lactate-mmol')) {
      updateLactate(e.target.dataset.prefix, 'mmol');
    } else if (e.target.classList.contains('lactate-mg')) {
      updateLactate(e.target.dataset.prefix, 'mg');
    } else if (e.target.classList.contains('steroid-dose')) {
      updateSteroid(e.target.dataset.prefix);
    } else if (e.target.classList.contains('vanco-in')) {
      updateVanco(e.target.dataset.prefix);
    } else if (e.target.classList.contains('csf-in')) {
      updateCsf(e.target.dataset.prefix);
    } else if (e.target.classList.contains('syn-in')) {
      updateSynovial(e.target.dataset.prefix);
    } else if (['tool-age', 'tool-wt', 'tool-scr'].includes(e.target.id)) {
      updateToolCrcl();
    } else if (e.target.id === 'tool-weight-kg') {
      updateWeightDoses();
    } else if (['modal-age', 'modal-wt', 'modal-scr'].includes(e.target.id)) {
      updateModalCrcl();
    }
  });

  // Search box (Diseases)
  const searchEl = $('#diseaseSearch');
  const clearEl = $('#diseaseSearchClear');
  searchEl.addEventListener('input', (e) => {
    state.search = e.target.value;
    clearEl.classList.toggle('visible', Boolean(state.search));
    renderDiseaseList();
  });
  clearEl.addEventListener('click', () => {
    state.search = '';
    searchEl.value = '';
    clearEl.classList.remove('visible');
    renderDiseaseList();
    searchEl.focus();
  });

  $('#favFilterBtn').addEventListener('click', () => {
    state.onlyFavs = !state.onlyFavs;
    renderDiseaseList();
  });

  // Header actions
  $('#brandHomeBtn').addEventListener('click', () => {
    closeMobileDetail();
    setTab('diseases');
  });

  $('#themeQuickBtn').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    persist();
    applyThemeAndFont();
    if (state.tab === 'settings') renderSettingsView();
    showToast(state.theme === 'dark' ? '야간 다크 모드' : '라이트 모드');
  });

  $('#openCrclBtn').addEventListener('click', openCrclModal);
  $('#closeCrclModal').addEventListener('click', closeCrclModal);
  $('#crclModal').addEventListener('click', (e) => {
    if (e.target.id === 'crclModal') closeCrclModal();
  });
  const applyDirectCrcl = () => {
    const v = parseFloat($('#modal-crcl-direct').value);
    if (Number.isNaN(v) || v < 0 || v > 300) {
      showToast('CrCl 값을 0–300 사이로 입력해 주세요.');
      return;
    }
    setPatientRenal(Math.round(v * 10) / 10, false);
    closeCrclModal();
    showToast(`CrCl ${Math.round(v * 10) / 10} mL/min 적용됨`);
  };
  $('#modalApplyDirect').addEventListener('click', applyDirectCrcl);
  $('#modal-crcl-direct').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') applyDirectCrcl();
  });

  $('#modalApplyCalc').addEventListener('click', () => {
    const crcl = calcCockcroftGault({
      age: $('#modal-age').value,
      weight: $('#modal-wt').value,
      scr: $('#modal-scr').value,
      sex: $('.modal-sex.active')?.dataset.sex || 'M'
    });
    if (crcl === null) {
      showToast('나이·체중·혈청 Cr을 입력해 주세요.');
      return;
    }
    setPatientRenal(crcl, false);
    closeCrclModal();
    showToast(`환자 CrCl ${crcl} mL/min 적용 완료`);
  });

  // Browser back button on mobile
  window.addEventListener('popstate', () => {
    if (state.mobileDetailOpen) {
      closeMobileDetail();
    }
  });

  // Online/offline listeners
  window.addEventListener('online', () => {
    showToast('온라인에 다시 연결되었습니다.');
    if (state.tab === 'settings') renderSettingsView();
  });
  window.addEventListener('offline', () => {
    showToast('오프라인 모드 — 저장된 자료로 계속 사용 가능합니다.');
    if (state.tab === 'settings') renderSettingsView();
  });

  // PWA install prompt (Android Chrome / Edge)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredPrompt = e;
    if (state.tab === 'settings') renderSettingsView();
  });
}

// ===== Init =====
function init() {
  applyThemeAndFont();
  const brandSub = $('.brand-title span');
  if (brandSub) brandSub.textContent = `EUMC ASP · 원내 의료진용 · v${APP_INFO.version}`;
  renderRenalStatusBar();
  renderUrgentStrip();
  renderCategoryStrip();
  renderDiseaseList();
  renderDiseaseDetail();
  renderToolsView();
  bindEvents();

  // Check initial hash
  const hashId = location.hash.replace('#', '');
  if (hashId === 'duke') {
    openDuke(false);
  } else if (hashId && DISEASES.some((d) => d.id === hashId)) {
    state.selectedId = hashId;
    renderDiseaseList();
    renderDiseaseDetail();
  }
  window.addEventListener('hashchange', () => {
    if (location.hash === '#duke') openDuke(false);
  });

  // Register Service Worker for 100% offline support (http/https only)
  if (!standaloneFile && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

init();
})();
