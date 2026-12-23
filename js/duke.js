// Duke-ISCVID 2023, Tables 1–2 (ciad271, ciad510) and author clarification (ciae032).
// 화면 내 체크 상태로만 평가하며 환자별 정보는 저장하거나 전송하지 않습니다.
(function () {
'use strict';
const MINOR = {
  predisposition: '소인', fever: '발열', vascular: '혈관 현상', immune: '면역 현상',
  minorMicro: '미생물학', petEarly: '조기 PET/CT', murmur: '청진'
};
const REJECTION = {
  alternativeInfection: '다른 감염원으로 설명되는 균혈증',
  alternativeOther: '비감염성 대체 진단 확립',
  noRelapse: '항생제 4일 미만 투여 후 재발 없음',
  negativeSurgery: '항생제 4일 미만 투여 후 수술·부검에서 증거 없음'
};

function evaluate(checked) {
  const s = new Set(checked);
  const has = key => s.has(key);
  const micro = ['typical', 'atypical', 'naat', 'coxiella', 'bartonella'].some(has);
  const echo = has('echo') || has('regurg');
  const imaging = echo || has('ct') || has('dehiscence') || has('petMajor');
  const pathology = has('organism') || has('histology');
  const blocked = {};
  // 수술 중 육안 소견은 영상 주기준이나 수술 검체의 확증이 없을 때만 적용합니다.
  if (imaging || pathology) blocked.surgery = '영상 주기준 또는 병리 기준을 충족해 수술 소견을 따로 세지 않습니다.';
  if (micro) blocked.minorMicro = '미생물학 주기준을 충족해 부기준에서는 제외합니다.';
  if (has('petMajor')) blocked.petEarly = 'PET/CT를 주기준으로 선택했습니다. 삽입 시점을 다시 확인하세요.';
  if (echo) blocked.murmur = '심초음파 소견을 선택해 청진 부기준을 적용하지 않습니다.';

  const used = key => has(key) && !blocked[key];
  const major = [];
  if (micro) major.push('미생물학');
  if (imaging) major.push('영상');
  if (used('surgery')) major.push('수술');
  const minor = Object.keys(MINOR).filter(used).map(key => MINOR[key]);
  const M = major.length, m = minor.length;
  const positive = M >= 2 ? '주기준 2개' : M >= 1 && m >= 3 ? '주기준 1개와 부기준 3개 이상' : m >= 5 ? '부기준 5개 이상' : '';
  const possible = M >= 1 && m >= 1 ? '주기준 1개와 부기준 1개 이상' : m >= 3 ? '부기준 3개 이상' : '';
  const exclusions = Object.keys(REJECTION).filter(has).map(key => REJECTION[key]);
  const result = (status, title, reason) => ({ status, title, reason, major, minor, blocked, pathology, exclusions });
  const conflict = reason => result('conflict', '입력 재확인', reason);

  if (exclusions.length && (pathology || positive)) {
    return conflict('확정 기준과 배제 근거가 동시에 선택되었습니다. 해당 소견을 다시 확인하세요.');
  }
  if (has('alternativeInfection') && (imaging || has('typical') || has('petEarly'))) {
    return conflict('전형균 또는 양성 심장 영상이 있으면 다른 감염원만으로 배제할 수 없습니다.');
  }
  if (has('alternativeOther') && (micro || used('minorMicro'))) {
    return conflict('비감염성 대체 진단과 심내막염의 미생물학적 근거를 함께 선택했습니다.');
  }
  if (has('negativeSurgery') && used('surgery')) {
    return conflict('수술 중 심내막염 소견의 유무를 다시 확인하세요.');
  }
  if (pathology) {
    const proof = [has('organism') && '검체에서 원인균 확인', has('histology') && '조직에서 활동성 심내막염 확인'].filter(Boolean);
    return result('definite', 'Definite IE · 병리 확정', proof.join(' · '));
  }
  if (positive) return result('definite', 'Definite IE · 임상 확정', positive + ' 충족');
  if (exclusions.length) return result('rejected', 'Rejected IE · 기준상 배제', exclusions.join(' · '));
  if (possible) return result('possible', 'Possible IE · 가능', possible + ' 충족');
  if (has('complete')) return result('rejected', 'Rejected IE · 기준상 배제', '평가 완료 후에도 Possible 기준 미충족');
  if (M || m) return result('pending', '평가 중 · 기준 미달', '현재 Possible 기준 미충족. 평가가 끝나기 전에는 배제할 수 없습니다.');
  return result('empty', '평가 전', '해당 소견을 선택하면 바로 판정합니다.');
}

function check(key, title, note = '') {
  return `<label class="duke-check">
    <input type="checkbox" data-duke="${key}" autocomplete="off">
    <span><strong>${title}</strong>${note ? `<small>${note}</small>` : ''}<small class="duke-lock" hidden></small></span>
  </label>`;
}

function guide(title, contents) {
  return `<details class="duke-guide"><summary>${title}</summary><div>${contents}</div></details>`;
}

function majorSection() {
  return `<section class="duke-section" aria-label="주기준">
    <h4>주기준 <span>Major</span></h4>
    <h5>미생물학</h5>
    ${check('typical', '전형균 · 혈액배양 2세트 이상', '서로 다른 세트에서 같은 전형균이 확인된 경우')}
    ${check('atypical', '비전형균 · 혈액배양 3세트 이상', '심내막염을 드물게 일으키는 동일 균이 확인된 경우')}
    ${guide('전형균 목록과 혈액배양 세트 정의', `
      <p><b>공통</b> · <i>Staphylococcus aureus, S. lugdunensis, Enterococcus faecalis</i>, <i>Streptococcus</i> spp. (<i>S. pneumoniae, S. pyogenes</i> 제외), <i>Granulicatella, Abiotrophia, Gemella</i> spp. 및 HACEK.</p>
      <p><b>심장 내 인공물이 있을 때 추가</b> · CoNS, <i>Corynebacterium striatum, C. jeikeium, Serratia marcescens, Pseudomonas aeruginosa, Cutibacterium acnes</i>, 비결핵항산균(특히 <i>M. chimaera</i>), <i>Candida</i> spp.</p>
      <p><b>세트 수</b> · 한 번에 채혈한 호기성·혐기성 각 1병이 한 세트입니다. 둘 중 한 병 이상 양성이면 양성 1세트입니다. Duke 분류에는 채혈 간격이나 서로 다른 천자 부위가 필수 조건은 아닙니다.</p>`)}
    ${guide('혈액 분자검사·혈청검사 등 추가 주기준', `
      ${check('naat', '혈액 PCR 또는 기타 핵산검사 양성', '<i>Coxiella burnetii, Bartonella</i> spp. 또는 <i>Tropheryma whipplei</i>')}
      ${check('coxiella', '<i>C. burnetii</i> phase I IgG ≥1:800', '또는 혈액배양 1회에서 해당 균 분리')}
      ${check('bartonella', '<i>B. henselae</i> 또는 <i>B. quintana</i> IgG ≥1:800', '간접면역형광법(IFA) 또는 이에 상응하는 역가')}
      <p>2023년 표 2의 <i>C. burnetii</i> 표기는 &gt;1:800입니다. 2024년 저자 해설을 반영해 두 균 모두 1:800을 포함합니다.</p>`)}
    <h5>영상</h5>
    <p class="duke-explain">증식물(vegetation), 판막·판엽 천공 또는 동맥류, 농양, 가성동맥류, 심장 내 누공 중 하나 이상이 보인 검사를 선택하세요.</p>
    <div class="duke-pair">${check('echo', '심초음파')}${check('ct', '심장 CT')}</div>
    ${check('regurg', '심초음파에서 새로 발생한 유의한 판막 역류', '이전 영상과 비교합니다. 기존 역류의 악화나 변화만으로는 해당하지 않습니다.')}
    ${check('dehiscence', '새로 발생한 인공판막 부분 열개', '이전 영상과 비교해 인공판막의 일부가 분리된 소견')}
    ${check('petMajor', '¹⁸F-FDG PET/CT에서 비정상 섭취', '자연판막 또는 삽입 후 3개월 이상 지난 인공물. 인공물 삽입 3개월 미만은 부기준에서 확인하세요.')}
    ${guide('PET/CT 적용 부위와 섭취 양상', `
      <p>자연판막·심장 내 기기 전극선은 병적인 섭취, 인공판막은 강한 섭취, 국소·다발성 또는 불균일한 섭취가 해당합니다. 정상적인 수술 후 섭취와 구별하세요.</p>
      <p>기타 심장 내 인공물도 포함합니다. 상행대동맥 인조혈관은 판막 침범을 동반해야 하며, 기기 본체 포켓만의 섭취는 해당하지 않습니다.</p>`)}
    <h5>수술</h5>
    ${check('surgery', '심장 수술 중 직접 확인한 심내막염 소견', '수술 기록에 증식물·농양·판막 파괴·인공판막 이탈 등이 있고, 영상 주기준과 이후 수술 검체의 조직학적·미생물학적 확증이 모두 없을 때만 적용합니다.')}
  </section>`;
}

function minorSection() {
  return `<section class="duke-section" aria-label="부기준">
    <h4>부기준 <span>Minor</span></h4>
    ${check('predisposition', '심내막염 소인', '과거 심내막염, 인공판막·판막성형술(경피적 시술 포함), 선천심질환, 경도를 초과하는 판막 역류·협착, 혈관 내 전극이 있는 심장삽입기기(CIED), 폐쇄성 비후성 심근병증 또는 주사 약물 남용')}
    ${check('fever', '발열 · 기록된 체온 &gt;38.0°C', '정확히 38.0°C인 경우는 제외합니다.')}
    ${check('vascular', '혈관 현상', '임상 또는 영상에서 동맥 색전, 패혈성 폐경색, 뇌·비장 농양, 감염성 동맥류, 두개내 출혈, 결막 출혈, Janeway 병변 또는 화농성 자반')}
    ${check('immune', '면역 현상', '류마티스인자 양성, Osler 결절, Roth 반점 또는 면역복합체 매개 사구체신염')}
    ${guide('면역복합체 매개 사구체신염의 정의', `
      <p>신장 생검이 면역복합체 매개 신질환에 부합하거나, 원인 불명의 급성 신손상(만성 신질환의 급성 악화 포함)에 아래 4항목 중 2개 이상이 동반된 경우입니다.</p>
      <p>혈뇨 · 단백뇨 · 요침사 세포성 원주 · 혈청 이상(저보체혈증, 한랭글로불린혈증, 순환 면역복합체 중 하나 이상).</p>
      <p>이 기준에서 신손상은 eGFR이 새로 60 미만으로 감소하거나 기존 신질환에서 한 단계 이상 악화된 경우입니다. 구간은 ≥60, 30–59, 15–29, &lt;15 mL/min/1.73 m²입니다.</p>`)}
    ${check('minorMicro', '주기준 미충족 미생물학적 근거', '심내막염에 부합하는 혈액배양 양성 또는 아래 조건에 맞는 무균 부위 검체·분자검사 결과')}
    ${guide('단일 양성·무균 검체·분자검사 해석', `
      <p>흔한 오염균 또는 드문 원인균의 단일 혈액배양·시퀀싱 양성은 제외합니다. 심장 내 인공물이 있으면 해당 상황에서의 전형균(CoNS 등) 단일 혈액배양 양성은 부기준으로 인정할 수 있습니다.</p>
      <p>심장 조직·심장 인공물·동맥 색전을 제외한 무균 부위에서 심내막염에 부합하는 균이 배양·PCR·기타 핵산검사로 검출된 경우를 포함합니다.</p>
      <p>판막·전극선 PCR에서 피부 상재균이 한 번만 검출되고 다른 임상·미생물 근거가 없을 때는 부기준으로만 셉니다.</p>`)}
    ${check('petEarly', '인공물 삽입 후 3개월 미만의 PET/CT', '인공판막, 판막 침범을 동반한 상행대동맥 인조혈관, 심장 내 전극선 또는 기타 심장 내 인공물의 비정상 FDG 섭취')}
    ${check('murmur', '청진에서 새 판막 역류 확인', '심초음파를 이용할 수 없을 때만 적용합니다. 기존 심잡음의 변화·악화는 제외합니다.')}
  </section>`;
}

function specialCriteria() {
  return `<details class="duke-extra" data-extra="pathology">
    <summary>병리 기준 <span>한 항목만으로 확정</span></summary>
    <p class="duke-explain">대상 검체는 증식물, 심장 조직, 제거한 인공판막·봉합륜, 판막 침범이 동반된 상행대동맥 인조혈관, 혈관 내 CIED 또는 동맥 색전입니다.</p>
    ${check('organism', '활동성 심내막염의 임상 소견과 함께 대상 검체에서 원인 미생물 확인', '배양·염색·면역검사·PCR·시퀀싱 등으로 확인합니다. 과거 감염의 잔존 신호 또는 근거가 부족한 피부 상재균 단독 PCR은 제외합니다.')}
    ${check('histology', '대상 검체의 조직검사에서 활동성 심내막염 확인', '급성 또는 아급성·만성 활동성 병변을 포함합니다.')}
  </details>
  <details class="duke-extra" data-extra="rejection">
    <summary>별도 배제 근거 <span>해당 시 선택</span></summary>
    ${check('alternativeInfection', '다른 감염원으로 임상 소견이 모두 설명됨', '비전형균 균혈증의 감염원이 확인되고, 균혈증이 신속히 소실되며, 심장 영상에서 심내막염 증거가 없어야 합니다.')}
    ${check('alternativeOther', '비감염성 대체 진단 확립', '비세균성 혈전성 심내막염 등으로 영상 소견을 설명할 수 있고 심내막염을 지지하는 미생물학적 근거가 없는 경우')}
    ${check('noRelapse', '항생제를 4일 미만 투여하고 종료한 뒤 추적 관찰에서 재발 없음', '치료 중이거나 추적 결과를 아직 모르면 선택하지 마세요.')}
    ${check('negativeSurgery', '항생제 투여 4일 미만에 수술·부검에서 심내막염 증거 없음', '육안 소견과 병리 소견이 모두 음성이어야 합니다.')}
    <p class="duke-explain">4일은 분류를 위한 조건입니다. 이를 확인하려고 항생제를 중단하지 마세요.</p>
  </details>`;
}

function render() {
  return `<details class="duke" id="dukeChecklist">
    <summary class="duke-head">
      <span class="duke-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m6.5 8 1.4 1.5L10 7M13 8.5h4.5m-11 6 1.4 1.5 2.1-2.5m3 1.5h4.5"/></svg></span>
      <span>심내막염 판정 체크리스트<small>2023 Duke-ISCVID · Modified Duke</small><span class="duke-brief"></span></span>
      <span aria-hidden="true" class="duke-chevron"></span>
    </summary>
    <div class="duke-body">
      <div class="duke-bar">
        <div class="duke-result" role="status" aria-live="polite" aria-atomic="true">
          <div class="duke-line"><strong data-title>평가 전</strong><span data-score>주 0 · 부 0</span></div>
          <div data-reason>해당 소견을 선택하면 바로 판정합니다.</div>
        </div>
        <button type="button" data-duke-reset>초기화</button>
      </div>
      <div class="duke-instructions">
        <p>확인한 소견만 선택하세요. 한 영역에서 여러 항목을 선택해도 한 번만 셉니다. 환자가 바뀌면 초기화하세요.</p>
        <p>임상 판단을 돕는 분류입니다. 이 결과만으로 심내막염을 배제하거나 치료를 결정하지 마세요.</p>
        ${guide('판정 조합과 참고문헌', `
          <dl class="duke-rules">
            <dt>Definite</dt><dd>병리 기준 충족, 주 2개, 주 1개 + 부 3개 이상, 또는 부 5개 이상</dd>
            <dt>Possible</dt><dd>확정·배제 근거 없이 주 1개 + 부 1~2개, 또는 부 3~4개</dd>
            <dt>Rejected</dt><dd>별도 배제 근거가 있거나, 평가를 마친 후에도 Possible 기준 미충족</dd>
          </dl>
          <p>평가 전·평가 중·입력 재확인은 체크리스트의 진행 상태입니다. 서로 모순되는 근거는 직접 재검토하세요.</p>
          <p>Fowler 등. <i>Clin Infect Dis</i>. 2023, 77권 518–526쪽. <a href="https://doi.org/10.1093/cid/ciad271" target="_blank" rel="noopener noreferrer">표 1·2 원문</a> · <a href="https://doi.org/10.1093/cid/ciad510" target="_blank" rel="noopener noreferrer">정정</a> · <a href="https://doi.org/10.1093/cid/ciae032" target="_blank" rel="noopener noreferrer">2024년 저자 해설</a></p>`)}
      </div>
      <div class="duke-columns">${majorSection()}${minorSection()}</div>
      ${specialCriteria()}
      <div class="duke-finish">
        ${check('complete', '필요한 임상 평가와 검사 결과 확인을 마쳤습니다', '결과를 기다리는 중이라면 선택하지 마세요. 다른 항목을 변경하면 이 확인은 해제됩니다.')}
      </div>
      <div class="duke-bottom">
        <div data-basis>선택한 항목은 저장되지 않습니다.</div>
        <button type="button" data-duke-close>체크리스트 접기</button>
      </div>
    </div>
  </details>`;
}

function update(root, changed) {
  const items = Array.from(root.querySelectorAll('input[data-duke]'));
  // 입력 소견이 달라지면 이전 평가의 완료 표시를 해제합니다.
  if (changed !== 'complete') items.find(el => el.dataset.duke === 'complete').checked = false;
  if (changed === 'reset') items.forEach(el => { el.checked = false; });
  const result = evaluate(items.filter(el => el.checked).map(el => el.dataset.duke));
  for (const el of items) {
    const reason = result.blocked[el.dataset.duke];
    el.disabled = Boolean(reason);
    if (reason) el.checked = false;
    const row = el.closest('label');
    row.classList.toggle('is-checked', el.checked);
    row.classList.toggle('is-locked', el.disabled);
    const lock = row.querySelector('.duke-lock');
    lock.hidden = !reason;
    lock.textContent = reason || '';
  }
  for (const fold of root.querySelectorAll('details')) {
    const count = fold.querySelectorAll('input:checked').length;
    const summary = fold.querySelector('summary');
    let badge = summary.querySelector('.duke-selected');
    if (count && !badge) {
      badge = document.createElement('b');
      badge.className = 'duke-selected';
      summary.append(badge);
    }
    if (badge) {
      badge.hidden = !count;
      badge.textContent = count ? `${count}개 선택` : '';
    }
  }
  const { status, major, minor, title, reason, pathology, exclusions } = result;
  const totals = `주 ${major.length} · 부 ${minor.length}`;
  root.dataset.status = status;
  root.querySelector('[data-title]').textContent = title;
  root.querySelector('[data-score]').textContent = totals;
  root.querySelector('[data-reason]').textContent = reason;
  root.querySelector('.duke-brief').textContent = status === 'empty' ? '' : `${title} · ${totals}`;
  const basis = [
    major.length && `주기준  ${major.join(' · ')}`,
    minor.length && `부기준  ${minor.join(' · ')}`,
    pathology && '병리 기준 충족',
    exclusions.length && `배제 근거  ${exclusions.join(' · ')}`
  ].filter(Boolean);
  root.querySelector('[data-basis]').textContent = basis.length ? basis.join('\n') : '선택한 항목은 저장되지 않습니다.';
}

function mount(host) {
  host.innerHTML = render();
  const root = host.querySelector('#dukeChecklist');
  root.addEventListener('change', event => {
    if (event.target.matches('input[data-duke]')) update(root, event.target.dataset.duke);
  });
  root.querySelector('[data-duke-reset]').addEventListener('click', () => {
    update(root, 'reset');
    root.querySelectorAll('details').forEach(fold => { fold.open = false; });
    root.scrollIntoView({ block: 'start' });
  });
  root.querySelector('[data-duke-close]').addEventListener('click', () => {
    root.open = false;
    root.querySelector('summary').focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start' });
  });
  // 새 평가에는 브라우저의 이전 체크 상태를 사용하지 않습니다.
  update(root, 'reset');
}

window.EUMC_ASP.duke = { evaluate, mount };
})();
