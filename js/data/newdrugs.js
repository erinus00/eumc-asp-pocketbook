// 부록 B · 다제내성균 신규 항균제 (ceftolozane-tazobactam · ceftazidime-avibactam · cefiderocol)
// 원본: EUMC_포켓북_신규항균제.pptx (부록 B, 5쪽) · 개정일 2026-09-15 (초안)
// 지침 개정 시 이 파일만 수정하면 「신규 항균제」 탭에 반영됩니다.
window.EUMC_ASP = window.EUMC_ASP || {};

const APPENDIX_B_META = {
  title: '부록 B · 다제내성균 신규 항균제',
  revised: '2026-09-15 (초안)',
  subtitle: '원내 Carba-5 / BCID panel 결과에서 출발 · 성인',
  abbreviations: 'CZA ceftazidime-avibactam · C/T ceftolozane-tazobactam · FDC cefiderocol · ATM aztreonam',
  legend: [
    { symbol: '◎', text: '1차' },
    { symbol: '○', text: '활성 있음 / 대안' },
    { symbol: '✕', text: '활성 없음 / 비권고' },
    { symbol: '⊕', text: '투석날은 투석 후 투여' }
  ],
  // 탭 밖(질환 검색)에서 이 부록으로 안내할 때 쓰는 검색어
  keywords: [
    'cefiderocol', 'fetroja', '페트로자', '세피데로콜', 'fdc',
    'ceftazidime-avibactam', 'ceftazidime/avibactam', 'avibactam', 'zavicefta', '자비쎄프타', '자비세프타', 'cza', 'caz-avi',
    'ceftolozane', 'zerbaxa', '저박사', 'c/t',
    'kpc', 'ndm', 'vim', 'imp', 'oxa-48', 'oxa', 'mbl', 'carba-5', 'carba5', 'carbapenemase', 'bcid',
    'cre', 'cpe', 'crab', 'mdr', 'dtr', 'stenotrophomonas', 'maltophilia', 'aztreonam', '내성유전자', '신규 항균제', '신약'
  ]
};

const APPENDIX_B_PAGES = [
  {
    id: 'genotype',
    chip: '① 내성유전자로 고르기',
    eyebrow: '부록 B · 다제내성균 신규 항균제',
    title: '내성유전자로 고르기',
    subtitle: '원내 Carba-5 / BCID panel 결과에서 출발 · 성인 · 정상 신기능 용량',
    source: '근거: KDCA·감염학회 2024 CRE 지침 · IDSA 2026',
    blocks: [
      {
        type: 'table',
        headers: ['결과 표기', '효소군', '1차 선택', '대안 · 비권고'],
        rows: [
          ['DETECTED KPC', 'A (serine)', '◎ CZA 2.5 g q8h', '○ FDC 2 g q8h\n✕ C/T'],
          ['DETECTED OXA-48', 'D (serine)', '◎ CZA 2.5 g q8h', '○ FDC 2 g q8h\n✕ C/T'],
          ['DETECTED NDM · VIM · IMP', 'B (MBL)', '◎ FDC 2 g q8h\n또는 CZA + aztreonam', '✕ CZA 단독 · ✕ C/T\navibactam·tazobactam은 MBL 억제 못함'],
          ['KPC + MBL 동시 검출', 'A + B', '◎ FDC\n또는 CZA + aztreonam', '✕ CZA 단독\nMBL 기준으로 판단'],
          ['Carbapenemase 미검출 CRE', '—', '◎ Meropenem 1 g q8h\n연장주입(3시간)', '○ CZA\nporin 소실·efflux·AmpC'],
          ['MDR / DTR P. aeruginosa\n효소 음성', '—', '◎ C/T 1.5 g q8h\n폐렴 3 g q8h', '○ CZA · ○ FDC'],
          ['P. aeruginosa + MBL', 'B', '◎ FDC 2 g q8h', '✕ C/T · ✕ CZA'],
          ['CRAB\n(카바페넴 내성 A. baumannii)', 'OXA-23 등 CHDL', '◎ FDC 2 g q8h\n국내 유일한 신규 옵션', '○ 고용량 sulbactam 병합\n✕ C/T · ✕ CZA'],
          ['Stenotrophomonas maltophilia', 'L1 MBL', '◎ FDC (감수성 확인 시)', '○ TMP-SMX · levofloxacin\n✕ C/T · ✕ CZA'],
          ['CTX-M 만 검출 (ESBL)', 'A (ESBL)', '◎ Carbapenem', '신규 3제를 쓰지 않는다\ncarbapenem 내성균에 남긴다']
        ]
      },
      {
        type: 'callout',
        kind: 'info',
        title: 'ⓘ 결과 해석 한계',
        items: [
          'Carba-5·BCID는 Acinetobacter의 OXA-23/-24/-58을 검출하지 않는다 — CRAB에서 음성은 정상 소견이다.',
          'BCID panel은 2종 이상 검출 시 균–유전자 대응을 알려주지 않는다. 콜로니 Carba-5로 확인한다.',
          '검출 음성 + carbapenem 내성이면 감수성 결과가 판단 기준이다.'
        ]
      }
    ]
  },
  {
    id: 'compare',
    chip: '② 세 약제 한눈에',
    eyebrow: '부록 B · 다제내성균 신규 항균제',
    title: '세 약제 한눈에',
    subtitle: '항균 범위 · 국내 허가 · 급여 요약 (2026-09 기준)',
    source: '근거: KDCA·감염학회 2024 CRE 지침 · IDSA 2026',
    blocks: [
      {
        type: 'table',
        headers: ['항목', 'Ceftolozane-tazobactam\n저박사주', 'Ceftazidime-avibactam\n자비쎄프타주', 'Cefiderocol\n페트로자주'],
        rows: [
          ['기전', '항녹농균 cephalosporin + tazobactam', 'Cephalosporin + avibactam (DBO)', 'Siderophore cephalosporin · 철수송체 유입'],
          ['ESBL · AmpC', '○', '○', '○'],
          ['KPC', '✕', '◎', '○ 대안'],
          ['OXA-48-like', '✕', '◎', '○ 대안'],
          ['MBL (NDM·VIM·IMP)', '✕', '✕\nATM 병용 시 ○', '◎'],
          ['MDR-PA (효소 음성)', '◎', '○', '○'],
          ['CRAB', '✕', '✕', '◎ 국내 유일'],
          ['S. maltophilia', '✕', '✕', '○'],
          ['혐기균 · 그람양성', '✕\nmetronidazole 병용', '✕\nmetronidazole 병용', '✕'],
          ['국내 허가', 'cIAI · cUTI\nHAP/VAP', 'cIAI · cUTI\nHAP/VAP', 'cUTI · HAP/VAP\ncIAI 적응증 없음'],
          ['표준 용량', '1.5 g q8h\n폐렴 3 g q8h', '2.5 g q8h', '2 g q8h\nCrCl ≥120 q6h'],
          ['주입 시간', '1시간', '2시간', '3시간'],
          ['급여 조건\n(투여소견서 필수)', 'Carbapenem 실패\n또는 MDR-PA 증명', 'Carbapenem 실패\n또는 MDR-PA · CRE 증명', 'Carbapenem 실패 또는\nMDR-PA · CRE · CRAB 증명\n(CRAB은 HAP에 한함)']
        ]
      },
      {
        type: 'callout',
        kind: 'warn',
        title: '⚑ 국내 미도입 (2026-09)',
        items: [
          'meropenem-vaborbactam · imipenem-relebactam · aztreonam-avibactam · sulbactam-durlobactam',
          'IDSA 2026의 1차 권고 약제가 국내에 없어, 위 3제가 원내 1차 선택이 된다.'
        ]
      },
      {
        type: 'callout',
        kind: 'info',
        title: '공통 원칙',
        items: [
          '3제 모두 감염내과 협의 후 처방 · 급여 청구 시 투여소견서 필수',
          'ESBL 단독이면 carbapenem이 표준 — 신규 3제는 carbapenem 내성균에 남긴다.',
          'CRE 균혈증·폐렴은 감수성 있는 단독요법 (병합 비권고, MBL·CRAB 예외) · 기간 7–14일'
        ]
      }
    ]
  },
  {
    id: 'ct',
    chip: '③ Ceftolozane-tazobactam',
    eyebrow: '부록 B · 신규 항균제 ①',
    title: 'Ceftolozane-tazobactam',
    subtitle: '저박사주 1.5 g (Zerbaxa®) · 성인 18세 이상 · CrCl(mL/min) 기준',
    source: '근거: 식약처 허가사항 · 심평원 급여기준 · IDSA 2026',
    blocks: [
      {
        type: 'lead',
        label: '자리',
        text: 'carbapenemase를 만들지 않는 MDR / DTR 녹농균. AmpC 과발현 · OprD 소실 · efflux를 넘어선다.'
      },
      {
        type: 'table',
        headers: ['표적 / 내성기전', '활성', '비고'],
        rows: [
          ['MDR / DTR P. aeruginosa\n(효소 음성)', '◎', 'IDSA 2026 — DTR 녹농균 폐렴의 선호 약제'],
          ['ESBL · AmpC 장내세균', '○', '활성은 있으나 carbapenem이 표준'],
          ['KPC · OXA-48 생성 CRE', '✕', 'tazobactam은 carbapenemase를 억제 못함 → CZA'],
          ['MBL (NDM·VIM·IMP)', '✕', '→ cefiderocol 또는 CZA + aztreonam'],
          ['A. baumannii', '✕', '→ cefiderocol'],
          ['S. maltophilia', '✕', 'L1 MBL 보유'],
          ['혐기균 · 그람양성', '✕', '복강내감염에는 metronidazole 병용 필수']
        ]
      },
      {
        type: 'renal',
        title: '용법 · 용량',
        note: '1시간 주입 · cIAI 4–14일 / cUTI 7일 / 폐렴 8–14일 · ( ) 괄호 안은 허가사항의 CrCl 구간',
        colHeaders: ['감염부위', '정상', '신기능 감소', 'CrCl <15', '혈액투석 (HD)'],
        rows: [
          {
            drug: 'cIAI · cUTI',
            normal: '(>50) 1.5 g q8h',
            mid: '(30–50) 750 mg q8h\n(15–29) 375 mg q8h',
            low: '(<15) 자료 없음',
            hd: '750 mg 부하 후\n150 mg q8h ⊕'
          },
          {
            drug: 'HAP · VAP (2배 용량)',
            normal: '(>50) 3 g q8h',
            mid: '(30–50) 1.5 g q8h\n(15–29) 750 mg q8h',
            low: '(<15) 자료 없음',
            hd: '2.25 g 부하 후\n450 mg q8h ⊕'
          }
        ]
      },
      {
        type: 'callout',
        kind: 'warn',
        title: '⚑ 가장 흔한 처방 오류',
        items: [
          '폐렴은 1.5 g이 아니라 3 g q8h다 — 폐 상피세포 내막액 농도 확보용 용량이다.',
          '처방 전 Carba-5 · BCID 결과 확인 — 효소가 검출되면 이 약제는 부적합하다.'
        ]
      },
      {
        type: 'callout',
        kind: 'info',
        title: '부작용 · 실무 점검',
        items: [
          '복강·요로: 오심 7.9% · 설사 6.2% · 불면 3.5% · 저K 3.3% / 폐렴: 신장애 8.9% · ALT 증가 5.8%',
          '감수성검사는 디스크확산·자동화 MIC로 가능 — 원내 기본 패널에 없으면 별도 의뢰',
          '3–5일 무호전이면 재배양·감수성 재검(PBP3 변이) + 감염원 조절 재평가 · 호전 시 좁은 약제로 전환'
        ]
      }
    ]
  },
  {
    id: 'cza',
    chip: '④ Ceftazidime-avibactam',
    eyebrow: '부록 B · 신규 항균제 ②',
    title: 'Ceftazidime-avibactam',
    subtitle: '자비쎄프타주 2 g/0.5 g (Zavicefta®) · 2024-03 급여 등재 · CrCl(mL/min)',
    source: '근거: 식약처 허가사항 · Infect Chemother 2026;58:82-90',
    blocks: [
      {
        type: 'lead',
        label: '자리',
        text: 'KPC · OXA-48 생성 CRE. 전국 CP-CRE의 약 85%가 이 두 효소다 (KPC 76.6% + OXA 8.3%).'
      },
      {
        type: 'table',
        headers: ['표적 / 내성기전', '활성', '비고'],
        rows: [
          ['KPC 생성 CRE', '◎', '국내 감수성률 약 97.8% — 100%가 아니므로 감수성 확인'],
          ['OXA-48-like 생성 CRE', '◎', '국내 감수성률 약 100%'],
          ['MBL (NDM·VIM·IMP)', '✕', '단독 무효 (국내 NDM 감수성률 0%) → aztreonam 병용'],
          ['효소 미검출 CRE · ESBL', '○', 'meropenem 감수성이면 연장주입이 우선'],
          ['MDR / DTR P. aeruginosa', '○', '폐렴에서는 ceftolozane-tazobactam이 선호'],
          ['A. baumannii', '✕', 'OXA-23/-24/-58은 avibactam으로 억제되지 않음'],
          ['S. maltophilia', '✕', 'L1 MBL 보유']
        ]
      },
      {
        type: 'crcl',
        title: '용법 · 용량',
        note: '2.5 g q8h · 2시간 주입 · 감염부위 무관 동일 용량 · 5–14일',
        headers: ['신기능', '용량', '비고'],
        rows: [
          { label: 'CrCl > 50', lo: 51, hi: 999, dose: '2.5 g q8h', note: '표준 용량' },
          { label: 'CrCl 31–50', lo: 31, hi: 50, dose: '1.25 g q8h', note: '이 구간에서 임상적 치유율 저하 보고 — 반응 감시 강화' },
          { label: 'CrCl 16–30', lo: 16, hi: 30, dose: '0.94 g q12h', note: '0.94 g = ceftazidime 0.75 g + avibactam 0.1875 g' },
          { label: 'CrCl 6–15', lo: 6, hi: 15, dose: '0.94 g q24h', note: '—' },
          { label: 'CrCl ≤ 5 · HD', lo: 0, hi: 5, hd: true, dose: '0.94 g q48h ⊕', note: '투석 날에는 투석 종료 후 투여' }
        ]
      },
      {
        type: 'table',
        title: 'MBL (NDM · VIM · IMP)일 때 — aztreonam 병용',
        headers: ['eGFR / CrCl', 'Ceftazidime-avibactam', 'Aztreonam'],
        rows: [
          ['> 50', '2.5 g q8h', '2 g q8h'],
          ['30–50', '1.25 g q8h', '2 g q8h'],
          ['10–30', '0.94 g q12h', '2 g q12h'],
          ['< 10', '1.25 g q24h', '2 g q24h']
        ],
        caption: '부하 30분 · 유지 3시간 동시 주입(같은 수액에 섞지 않는다) · 국내 허가 병용법 아님'
      },
      {
        type: 'callout',
        kind: 'warn',
        title: '⚑ 주의',
        items: [
          '신경계 — 경련 · 비경련성 간질지속증 · 뇌증. 신기능 저하 시 감량 누락이 주 원인이며, 의식 변화 시 약제 원인을 우선 고려한다.',
          '치료 중 내성 출현 — KPC-3 D179Y(KPC-31)로 CZA 내성이 새로 생기고 meropenem 감수성이 회복될 수 있다. 실패 시 재배양 · 감수성 재검.',
          '직접 Coombs 양성화 · 설사 · 오심 · 구토 · CrCl 최소 1일 1회 재평가'
        ]
      }
    ]
  },
  {
    id: 'fdc',
    chip: '⑤ Cefiderocol',
    eyebrow: '부록 B · 신규 항균제 ③',
    title: 'Cefiderocol',
    subtitle: '페트로자주 1 g (Fetroja®) · 2026-02 급여 등재 · 상한 210,097원/바이알',
    source: '근거: 식약처 허가사항 · FETROJA PI · Lancet ID 2026',
    blocks: [
      {
        type: 'lead',
        label: '자리',
        text: 'MBL 생성균과 CRAB. 철 수송체로 유입되어 porin 소실 · efflux를 우회하고 4개 class 효소에 안정하다.'
      },
      {
        type: 'table',
        headers: ['표적 / 내성기전', '활성', '비고'],
        rows: [
          ['MBL (NDM·VIM·IMP) CRE', '◎', 'CZA가 무효인 구간 · 단독요법 가능'],
          ['CRAB', '◎', '국내 유일한 신규 옵션 · OXA-23 등 CHDL에 안정'],
          ['KPC · OXA-48 CRE', '○', '1차는 CZA — CZA 내성·불내성일 때 사용'],
          ['MDR / DTR P. aeruginosa', '○', 'MBL 생성 녹농균은 1차 · 효소 음성이면 C/T 우선'],
          ['S. maltophilia', '○', 'IDSA 2026 선호 약제이나 임상 근거는 제한적'],
          ['ESBL 장내세균', '○', '활성은 있으나 사용하지 않는다'],
          ['혐기균 · 그람양성', '✕', 'cIAI 적응증 없음']
        ]
      },
      {
        type: 'crcl',
        title: '용법 · 용량',
        note: '2 g q8h · 3시간 연장주입(용법의 일부) · 7–14일',
        headers: ['신기능', '용량', '비고'],
        rows: [
          { label: 'CrCl ≥ 120 (ARC)', lo: 120, hi: 999, dose: '2 g q6h', note: '증량 구간 — 외상 · 화상 · 패혈증 초기 과여과 신기능' },
          { label: 'CrCl 60–119', lo: 60, hi: 119, dose: '2 g q8h', note: '표준 용량' },
          { label: 'CrCl 30–59', lo: 30, hi: 59, dose: '1.5 g q8h', note: '—' },
          { label: 'CrCl 15–29', lo: 15, hi: 29, dose: '1 g q8h', note: '—' },
          { label: 'CrCl < 15 · HD', lo: 0, hi: 14, hd: true, dose: '0.75 g q12h ⊕', note: '투석 날에는 투석 종료 후 투여' }
        ]
      },
      {
        type: 'callout',
        kind: 'warn',
        title: '⚑ 사망률 신호 — 알고 쓴다',
        items: [
          'CREDIBLE-CR에서 best available therapy 대비 전체 사망률이 높았고 주로 Acinetobacter 환자였다. CRAB에서는 반응을 면밀히 감시하고 감수성 약제 병합을 함께 검토한다.',
          '비용: 2 g q8h = 1일 6바이알 ≈ 126만 원/일 (7일 ≈ 882만 원). 급여기준을 벗어나면 전액 환자 부담.'
        ]
      },
      {
        type: 'callout',
        kind: 'info',
        title: '감수성검사 — 가장 까다로운 부분',
        items: [
          '기준법은 철 결핍 배지 BMD(ID-CAMHB). 일반 배지로 측정하면 MIC가 과대평가된다.',
          '디스크확산 ATU: 장내세균 18–22 mm · P. aeruginosa 14–22 mm · A. baumannii 17–22 mm → BMD 확인',
          'CRAB에서 Carba-5 음성은 정상 — 음성을 근거로 이 약제를 배제하지 않는다.'
        ]
      }
    ]
  }
];

window.EUMC_ASP.APPENDIX_B_META = APPENDIX_B_META;
window.EUMC_ASP.APPENDIX_B_PAGES = APPENDIX_B_PAGES;
