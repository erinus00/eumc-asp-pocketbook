# 이화의료원 항생제 사용 포켓북 (EUMC ASP) PWA

전공의 · PA · 응급의학과 의료진이 **iOS · iPad · Android · PC**에서 **오프라인 포함** 언제든 빠르게 조회할 수 있도록 만든 정적 웹 앱(PWA)입니다.

## 주요 기능
- **30개 질환 전체 수록** (p.1–30): EMR 항생제처방 경로 원터치 복사, 진단/원인균, 1차 경험적 항생제, 2차/특수상황, 사용기간, 신기능 저하 용량표, 임상 팁
- **부록 A 신기능·혈액투석(HD) 용량조절표** (`원내 신기능/HD 항균제 Guideline 2026.6` 기준): β-lactam 주사, 기타·신약, 경구·항바이러스, 조절 불필요 약제, 약제별 관련 질환 바로가기
- **환자 CrCl / HD 실시간 연동**: 환자 CrCl 또는 혈액투석(HD)을 설정하면 모든 질환과 부록 A 표의 해당 열이 자동 강조됨
- **임상 계산기 6종**: Cockcroft-Gault CrCl, CURB-65, McIsaac(Centor), Lactate 단위 변환(`mmol/L ↔ mg/dL`), 전신 스테로이드 등가용량(PJP 위험 기준), 체중 기반 용량 계산기
- **디바이스 최적화**: iPad/데스크톱 분할 화면(Split View), iPhone/Android 하단 탭 바, 야간 당직용 다크 모드, 글자 크기 조절, 즐겨찾기 및 최근 조회
- **100% 오프라인 동작**: 외부 CDN 없이 Service Worker로 전체 파일 캐싱

## 실행 및 배포 방법
PWA(오프라인 캐시 및 홈 화면 설치)는 **HTTPS** (또는 로컬 테스트 시 `http://localhost`) 환경에서 동작합니다.

### 1) 로컬 미리보기
```powershell
cd C:\Users\user\.gemini\antigravity\scratch\eumc-asp-pocketbook
python -m http.server 8080
```
브라우저에서 `http://localhost:8080` 접속

### 2) 병원 내부 배포 (권장 방식)
별도 빌드나 서버 프로그램 없이 폴더 전체를 정적 웹서버에 올리면 바로 동작합니다:
- **병원 인트라넷 웹서버 (Nginx / Apache / IIS)** — HTTPS 적용 권장
- **Cloudflare Pages / Netlify / GitHub Pages (Private/접근제어 가능)** — 폴더 업로드만으로 즉시 HTTPS 배포

### 3) 기기별 앱 설치 (홈 화면 추가)
- **iPhone / iPad (Safari)**: 주소 접속 → 공유(`□↑`) → **홈 화면에 추가**
- **Android (Chrome)**: 주소 접속 → 메뉴(`⋮`) → **앱 설치** 또는 **홈 화면에 추가**

## 지침 개정 시 수정 방법
1. 질환 내용 수정: `js/data/diseases.js`
2. 부록 A 신기능·HD 표 수정: `js/data/renal.js`
3. 수정 후 모든 기기에 즉시 반영되도록 `sw.js` 상단의 `CACHE_NAME` 버전(예: `v1.0.1`)을 변경합니다.
