# Development Log

## 2026-05-18

### 전체 카테고리 콘텐츠 균형화 완료

- 모든 카테고리를 같은 학습 구조로 맞췄다.
  - 퀴즈팩
  - 2D 라벨 콘텐츠
  - 3D 라벨 콘텐츠
  - 통계/집단 오답 인사이트
  - 영어 의학용어 + 사용자 언어 설명 구조
- 순환기계 콘텐츠를 locale-aware 구조로 정리했다.
  - prompt/rationale을 locale 객체로 변경
  - 2D/3D hint를 locale 객체로 변경
  - atrium, ventricle, aorta, pulmonary, vena cava 어원 tip 추가
- 호흡기계 콘텐츠를 확장했다.
  - 퀴즈: COPD, PNA, SpO2, Asthma, Bronchus, Alveoli
  - 2D 라벨: Trachea, Right lung, Left lung, Bronchus, Alveoli, Diaphragm
  - 3D 라벨: Airway, Lobes, Bronchus, Alveoli, Diaphragm
  - trachea, bronchus, alveolus, diaphragm 어원 tip 추가
- 비뇨기계와 생식기계 콘텐츠가 전체 검증에 포함되도록 E2E를 보강했다.
- content validation에 맞춰 호흡기계 새 문항 통계도 추가했다.
- 한국어 카테고리명이 실제 UTF-8 문자열로 유지되는지 Node 검증으로 확인했다.
  - 순환기계
  - 호흡기계
  - 비뇨기계
  - 생식기계
- 검증 결과:
  - `npm.cmd run test:all` 통과
  - `npx.cmd playwright test --workers=1 --reporter=line` desktop/mobile 전체 E2E 42 tests 통과
  - UTF-8 BOM 없음
  - source 500줄 제한 통과
  - content validation 통과

### 비뇨기계/생식기계 콘텐츠 및 다국어 학습 정책 정리

- 비뇨기계 퀴즈를 3문항에서 6문항으로 확장했다.
  - UTI
  - BUN
  - Creatinine
  - Ureter
  - Urethra
  - Nephron
- 비뇨기계 2D/3D 라벨을 확장했다.
  - Right kidney
  - Left kidney
  - Bladder
  - Ureter
  - Urethra
  - Nephron
- 비뇨기계 용어 어원 tip을 추가했다.
  - renal / nephro-
  - bladder
  - ureter
  - urethra
  - nephron
- 생식기계의 prototype/locked preview 문항과 2D/3D 콘텐츠를 실제 교육용 기본 콘텐츠로 교체했다.
  - Uterus
  - Ovary
  - Fallopian tube
  - Testis
  - Prostate
- 생식기계 콘텐츠는 노골적 이미지 없이 단순 교육용 도식과 기본 용어 중심으로 구성했다.
- `content/stats/question-stats.json`에서 `q-repro-preview`, `locked-preview`, premium preview 메시지를 제거하고 실제 문항 통계로 대체했다.
- `content/catalog.json`과 `content/categories.json`에서 생식기계 content status를 ready로 정리했다.
- 1번 다국어 학습 정책을 문서화했다.
  - `harness/LOCALIZATION_POLICY.md`
- 영어 의학용어 학습 앱 방향을 기준으로 렌더링 구조를 보강했다.
  - 의학용어/약어/options/label term은 영어 유지
  - prompt/rationale/hint/tip/subtitle/module description은 locale 객체 지원
- `src/i18n/content-text.js`를 추가해 content JSON의 locale 객체를 현재 언어에 맞게 출력하도록 했다.
- Heart 3D에서 Aorta 표시가 위에 떠 보이던 문제를 수정했다.
  - 3D 전용 스타일을 `styles/anatomy.css`로 분리
  - Aorta가 좌심실 쪽 뒤에서 올라오는 위치로 조정
- 검증 결과:
  - `npm.cmd run check` 통과
  - `npm.cmd run validate:content` 통과
  - anatomy/category/quiz E2E desktop/mobile 22 tests 통과

### 상단 카테고리 select와 학습 화면 문구 정리

- 상단 menu의 `Categories`를 1depth category select box로 변경했다.
  - Cardiovascular
  - Respiratory
  - Urinary
  - Reproductive
- category select 변경 시 `category.html?id={category}`로 이동하고, 선택한 카테고리의 2depth 학습 모드가 표시되도록 했다.
- 본문에 임시로 추가했던 1depth category select는 제거했다.
- 화면에 노출되던 개발자용 문구를 사용자용 학습 문구로 바꾸거나 제거했다.
  - `SVG labeling quiz screen using category-specific JSON content.`
  - `Procedural 3D-style learning screen using category-specific JSON content.`
  - `Prototype task`
  - `MVP scope`
  - `Open sample`
- 퀴즈 문제 화면에 이전/다음 이동을 추가했다.
  - 정답 선택 후 `Next`로 다음 문제 이동
  - `Back`으로 이전 문제 확인
  - 이전 문제로 돌아가도 선택한 답과 해설을 유지
- 2D anatomy 라벨에 용어 어원 tip 구조를 추가했다.
  - `Ventricles` 선택 시 `Tip` 버튼 노출
  - 버튼 터치 시 `ventricle` 어원 핵심 설명 표시
- 검증 결과:
  - `npm.cmd run test:all` 통과
  - `npx.cmd playwright test --workers=1 --reporter=line` desktop/mobile 32 tests 통과

### 카테고리 상세 및 top menu 정리

- `pages/category.html`에서 영어 선택 상태에도 보이던 한글 보조 카테고리명 직접 출력을 제거했다.
- 카테고리명은 `src/app/category-labels.js`를 통해 locale 기준으로 선택한다.
  - Korean locale: `titleKo`
  - 그 외 locale: English `title`
- 학습 화면에 남아 있던 prototype/요금정책 흔적을 제거했다.
  - `Free MVP` 상단 pill 제거
  - 카테고리 카드의 Free/Premium/status pill 제거
  - 2depth module 카드의 Free/Premium pill 제거
  - `MVP limitation` 안내 카드 제거
- category 선택 후 2depth 학습 모드가 바로 보이도록 유지했다.
  - Quiz
  - 2D SVG
  - 3D Structure
- top menu를 MVP 핵심 메뉴로 축소했다.
  - Home
  - Categories
  - Sources
- `pages/sources.html`의 active page 값을 `sources`로 정리했다.
- 검증 결과:
  - `npm.cmd run test:all` 통과
  - `npx.cmd playwright test --workers=1 --reporter=line` desktop/mobile 26 tests 통과

### 언어 선택 위치 조정

- 앱 공통 shell의 언어 선택 UI를 사이드바 하단 영역에서 MediGuide 브랜드 오른쪽 상단 영역으로 이동했다.
- `src/app/shell.js`에 `shell-header` 구조를 추가하고 브랜드와 언어 선택을 같은 상단 그룹으로 묶었다.
- `styles/app.css`에서 desktop/mobile 모두 상단 브랜드 영역에 맞게 배치를 조정했다.
- 검증 결과:
  - `npm.cmd run check` 통과
  - `npm.cmd run test:all` 통과
  - `npx.cmd playwright test --workers=1 --reporter=line` desktop/mobile 24 tests 통과

### 카테고리 1depth/2depth 선택 UI 구현

- 문서의 인체 기능계 카테고리 구조를 기준으로 1depth/2depth 선택 흐름을 구현했다.
- 1depth는 body system 카테고리로 둔다.
  - Cardiovascular
  - Respiratory
  - Urinary
  - Reproductive
- 2depth는 선택한 카테고리 안의 학습 모드로 둔다.
  - Quiz
  - 2D SVG
  - 3D Structure
- 대시보드에서 1depth 카테고리 카드를 클릭하면 페이지 이동 없이 선택 상태가 바뀌고, 아래 2depth 학습 모드 카드가 해당 카테고리 기준 링크로 갱신되도록 구현했다.
- 카테고리 상세 화면에서도 같은 2depth 학습 모드 카드를 표시하도록 공통 모듈을 추가했다.
  - `src/dashboard/category-modules.js`
- `content/categories.json`의 한글 카테고리명 깨짐을 UTF-8 without BOM 기준으로 다시 복구했다.
- 카테고리 카드에 한글 카테고리명을 함께 표시했다.
- 관련 E2E 테스트를 추가/보강했다.
  - `tests/e2e/dashboard.spec.js`
  - `tests/e2e/category.spec.js`

### 검증 결과

- `npm.cmd run test:all`
  - UTF-8 BOM 없음
  - source 500줄 제한 통과
  - content validation 통과
  - unit test 2 files / 4 tests 통과
- `npx.cmd playwright test --workers=1 --reporter=line`
  - desktop/mobile 전체 E2E 24 tests 통과

## 2026-05-13

### 초기 분석 및 문서화

- 기존 `index.html`은 단일 HTML 기반 퀴즈 앱 구조였다.
- 초기 파일에는 한글 깨짐과 사용하지 않는 `crypto-js` CDN이 있었다.
- `README.md`, `PLAN.md`, `MARKETING.md`, `PROJECT_STRUCTURE.md`, `STORAGE_STRATEGY.md`, `DEPLOYMENT_STRATEGY.md`, `MONETIZATION_PLAN.md`를 작성 또는 보강했다.
- 모든 파일은 UTF-8 without BOM으로 저장하고, 소스 파일은 500줄을 넘으면 분리하는 기준을 확정했다.

### 이미지/3D 샘플 및 리소스 원칙

- `image-quiz-example.html`을 추가했다.
  - 직접 제작한 단순 SVG 심장 도식 기반 2D 이미지 퀴즈 샘플이다.
  - 외부 의학 이미지 리소스는 사용하지 않았다.
- `3d-heart-sample.html`을 추가했다.
  - Three.js primitives로 직접 만든 단순 3D 심장 도식 샘플이다.
  - 외부 3D 모델, 텍스처, 의학 이미지는 사용하지 않았다.
- 의학 이미지/SVG/3D 리소스는 직접 제작을 우선하고, 외부 리소스는 출처, 라이선스, 사용 범위, attribution 문구를 기록하기로 했다.

### 면책/고지

- 주요 화면 하단에 작은 고정 footer 형태의 주의 문구를 추가했다.
- 주의 문구에는 다음 내용을 포함한다.
  - 교육용 학습 보조 도구
  - AI-assisted content 포함
  - 의학적 조언, 진단, 치료, 임상 판단 미제공
- 경고 문구가 화면을 가리지 않도록 copyright/footer에 가까운 형태로 조정했다.

### MVP 개발 전환

- 개발 전 전체 프로젝트를 상위 폴더에 백업했다.
  - 백업 경로: `E:\Users\kimsong\projects\MediGuide-backup-20260513-155513`
- 루트의 `.md` 문서를 `harness/` 폴더로 이동했다.
  - 앞으로 프로젝트 진행 기준 문서는 `harness/` 내부 문서를 우선 참조한다.
- 앱 UI 방향은 다음으로 정했다.
  - 토스처럼 깔끔한 흰색/연한 회색 기반
  - 듀오링고처럼 짧은 학습 세션, 정확도, streak 표시
  - 모바일/태블릿 우선 앱 UI
  - PC 루트 페이지는 앱 설치/진입 랜딩과 릴스/쇼츠 안내 중심
- 구현한 폴더 구조:
  - `pages/`: 앱 화면 HTML
  - `src/app/`: 설정, 저장소, 콘텐츠 로더, 공통 shell
  - `src/dashboard/`: 대시보드 렌더링
  - `src/quiz/`: 퀴즈 렌더링과 채점
  - `src/pages/`: 페이지별 초기화 모듈
  - `src/i18n/`: 언어 감지와 번역 텍스트
  - `styles/`: 공통, 앱, 랜딩 스타일
  - `content/`: 카테고리와 문제팩 JSON
  - `scripts/`: 프로젝트 검증 스크립트

### MVP 화면 구현

- `index.html`을 PC용 랜딩 페이지로 교체했다.
  - 앱 진입 버튼
  - 설치/진입 안내
  - 릴스/쇼츠 콘텐츠 계획 카드
- 앱 화면을 추가했다.
  - `pages/dashboard.html`: main dashboard
  - `pages/category.html`: 카테고리 1depth
  - `pages/quiz.html`: 퀴즈 1depth
  - `pages/anatomy-2d.html`: 2D 학습 1depth
  - `pages/anatomy-3d.html`: 3D 학습 1depth
  - `pages/pricing.html`: 무료 MVP/유료 예정 안내
  - `pages/sources.html`: 출처/AI-assisted/라이선스 안내
- `localStorage` 기반 진행률 저장을 추가했다.
  - 정답률
  - 오답 수
  - streak
  - 최근 세션
- MVP에서는 로그인/서버 저장 없이 반응을 보고, 이후 Supabase 전환을 검토한다.

### 언어 설정

- 공통 shell에 언어 선택 UI를 추가했다.
- 지원 언어:
  - English
  - Korean
  - Japanese
  - Spanish
  - German
- 언어 선택값은 `localStorage`에 저장한다.
- 저장된 언어 선택값이 없으면 브라우저/OS 선호 언어를 자동 감지한다.
  - 구현은 `navigator.languages`와 `navigator.language`를 사용한다.
  - 지원하지 않는 언어면 영어로 fallback한다.
- 현재 MVP에서는 공통 내비게이션과 하단 주의 문구부터 언어가 바뀐다.
- 웹에서 키보드 입력 언어 자체를 안정적으로 직접 읽기는 어렵기 때문에, 브라우저/OS 선호 언어를 기본값으로 사용한다.
- `http://127.0.0.1:5173/index.html` 루트 랜딩에서도 언어 감지와 언어 변경이 적용되도록 수정했다.
  - `src/pages/landing-page.js`를 추가했다.
  - 랜딩 문구는 `src/i18n/locale.js`의 공통 번역 데이터를 사용한다.
  - 랜딩의 언어 선택 UI도 앱 shell과 같은 `renderLanguageField()`를 사용한다.
  - 루트 랜딩의 하단 주의 문구도 공통 `mountWarning()`을 사용한다.

### 앱 shell 수정

- 앱 내부에서 `MediGuide` 브랜드를 클릭하면 `../index.html`로 이동하도록 수정했다.
  - 로컬 서버 기준 `http://127.0.0.1:5173/` 루트 랜딩으로 돌아간다.
  - GitHub Pages 배포 시에도 프로젝트 루트 `index.html`로 이동한다.
- 사이드바의 `Today` 메뉴는 앱 내부 dashboard인 `pages/dashboard.html`로 이동한다.
- CLI 출력 혼동을 줄이기 위해 화면 문구의 중간점 문자는 ASCII 하이픈으로 교체했다.
- 공통 header/footer/include 방식:
  - 앱 내부 좌측 메뉴, 브랜드 링크, 언어 선택은 `src/app/shell.js`에서 공통 렌더링한다.
  - 하단 주의 문구 footer도 `src/app/shell.js`의 `mountWarning()`으로 공통 렌더링한다.
  - 루트 랜딩은 별도 레이아웃이지만 언어 선택과 footer는 같은 공통 함수를 사용한다.

### 2D/3D 콘텐츠 작업 예상 시간과 이슈

- 2D SVG 이미지 퀴즈:
  - 단순 심장 샘플 1개: 0.5~1일
  - 한 카테고리당 기본 장기 1~2개와 라벨 8~12개: 2~4일
  - 주요 이슈: 의학적 정확성 검수, 라벨 위치 UX, 모바일 터치 영역, SVG 라이선스, 다국어 용어 길이
- 3D 구조 학습:
  - procedural 샘플 1개: 0.5~1.5일
  - 학습 가능한 장기 1개를 라벨/회전/상태 포함으로 구성: 4~7일
  - 주요 이슈: 실제 해부학 구조 정확도, 모바일 성능, 라벨 겹침, 외부 모델 라이선스, 앱 심사 시 의료 면책 고지
- MVP 1주일 배포 기준:
  - 2D/3D는 완성형 콘텐츠가 아니라 기능 방향을 보여주는 샘플로 제한한다.
  - 출시 후 사용자 반응을 보고 가장 많이 학습되는 카테고리부터 확장한다.

### 검증

- `scripts/check-project.js`를 추가했다.
- 검증 항목:
  - UTF-8 BOM이 있는 파일 실패 처리
  - `.html`, `.css`, `.js`, `.json` 소스 파일 500줄 초과 실패 처리
- 실행 결과:
  - `Project check passed: no UTF-8 BOM and source files are under 500 lines.`
- 로컬 서버 확인:
  - `http://127.0.0.1:5173/`
  - `http://127.0.0.1:5173/pages/dashboard.html`
  - 주요 HTML, JSON 경로 HTTP 200 확인

### SEO 및 출시 준비

- 루트 랜딩과 주요 앱 HTML에 기본 SEO 메타 정보를 추가했다.
  - `description`
  - `keywords`
  - `robots`
  - `canonical`
  - Open Graph 메타
  - Twitter card 메타
  - `theme-color`
- GitHub Pages 기본 주소를 기준 URL로 사용했다.
  - `https://hajenet.github.io/MediGuide/`
  - 커스텀 도메인을 적용하면 canonical과 og:url을 도메인 기준으로 변경해야 한다.
- 다국어 SEO는 현재 단일 URL에서 JS로 문구를 바꾸는 방식이다.
  - 초기 MVP에는 충분하다.
  - 본격 SEO를 하려면 `/en/`, `/ko/`, `/ja/`, `/es/`, `/de/` 같은 정적 언어별 URL 생성이 더 좋다.
- 다국어 처리는 CSS가 아니라 JavaScript DOM 업데이트로 처리한다.
  - 번역 텍스트는 `src/i18n/locale.js`에 둔다.
  - 페이지 초기화 JS가 DOM textContent를 바꾼다.
- SVG 내부 텍스트는 되도록 넣지 않는다.
  - SVG는 언어 중립 도형으로 유지한다.
  - 라벨과 설명은 JSON/HTML overlay로 렌더링한다.
  - SVG 안에 텍스트가 필요한 경우 `data-label-key` 같은 키를 두고 JS로 textContent를 바꾼다.
- 브랜드 네이밍 검토 문서 `harness/BRANDING.md`를 추가했다.
  - 현재 `MediGuide`는 의료 안내 앱처럼 오해될 수 있어 학습 앱 이름으로는 약하다.
  - 추천 후보: `MedTerms Lab`, `MedLabel`, `MedWord`, `MedRecall`, `AnatomyWords`

### 데이터 기반 차별화 전략 보강

- `harness/MARKETING.md`에 AI 개인 생성 앱 대비 차별화 전략을 추가했다.
- 단순 퀴즈/이미지/3D 차별화만으로는 AI가 만든 개인 앱과 경쟁하기 어렵다고 정리했다.
- 장기 차별화 자산을 다음으로 정의했다.
  - 실제 사용자 오답 데이터
  - 문제별 집단 오답률
  - 난이도 보정
  - 개인 약점과 집단 약점 비교
  - 후기, 신고, 개선 요청 기반 품질 개선
  - 검수된 출처와 라이선스 투명성
- 예시:
  - 사용자가 1, 3, 10번을 틀렸을 때, 앱은 1/3번이 쉬운 문제인지, 10번이 많은 사람이 틀리는 중급 문제인지 알려준다.
  - 개인 AI 생성 앱은 이런 집단 통계를 제공하기 어렵다.
- Supabase 전환 후 필요한 이벤트와 집계 테이블 방향도 함께 정리했다.

### Cardiovascular 프로토타입 개발

- `cardiovascular`를 전 기능 프로토타입 카테고리로 지정했다.
- 문제별 집단 통계 샘플을 추가했다.
  - `content/stats/question-stats.json`
  - 난이도, 전체 오답률, 유사 언어권 오답률, 가장 흔한 오답 보기, 인사이트 문구 포함
- 퀴즈 결과와 문제 풀이 중에 집단 데이터 기반 인사이트를 보여주도록 수정했다.
- 2D 심장 라벨 프로토타입을 추가했다.
  - `content/anatomy/cardiovascular/2d.json`
  - `src/anatomy-2d/anatomy-2d-renderer.js`
  - SVG 마커와 라벨 버튼을 클릭해 영어 용어와 설명을 확인한다.
- 광고 샘플 기능을 추가했다.
  - `src/ads/ad-controller.js`
  - dashboard 하단 배너 sample ad
  - quiz 2문제 후 전면 interstitial sample ad
- 20대 여성 간호/보건계열 학생 비중이 높을 가능성을 조사하고 UI 방향을 보완했다.
  - 과한 성별 타깃 디자인 대신 밝고 부드러운 전문 학습앱 톤으로 유지한다.
  - 보조 accent 색상과 insight/ad 스타일을 추가했다.
- 콘텐츠 검증 스크립트 `scripts/validate-content.js`를 추가했다.

### 전체 콘텐츠 카테고리 개발

- 퀴즈 콘텐츠를 카테고리별 JSON으로 분리했다.
  - `content/packs/cardiovascular-basic.json`
  - `content/packs/respiratory-basic.json`
  - `content/packs/urinary-basic.json`
  - `content/packs/reproductive-preview.json`
- `content/categories.json`의 깨진 한글명을 복구했다.
- `category.questionPack` 값을 기준으로 해당 퀴즈 JSON을 동적으로 로드하도록 변경했다.
- 2D 콘텐츠를 카테고리별 JSON으로 추가했다.
  - `content/anatomy/cardiovascular/2d.json`
  - `content/anatomy/respiratory/2d.json`
  - `content/anatomy/urinary/2d.json`
  - `content/anatomy/reproductive/2d.json`
- 3D 콘텐츠를 카테고리별 JSON으로 추가했다.
  - `content/anatomy/cardiovascular/3d.json`
  - `content/anatomy/respiratory/3d.json`
  - `content/anatomy/urinary/3d.json`
  - `content/anatomy/reproductive/3d.json`
- 2D 화면은 공통 SVG 렌더러로 변경했다.
  - shape 값에 따라 heart, lungs, kidneys, locked preview를 렌더링한다.
  - SVG 내부 텍스트는 쓰지 않고 라벨은 HTML 버튼과 JSON hint로 처리한다.
- 3D 화면은 카테고리별 JSON을 읽는 CSS 3D-style procedural prototype으로 변경했다.
  - MVP에서는 외부 3D 모델/텍스처를 쓰지 않는다.
  - 실제 Three.js 정밀 모델은 검수/성능/라이선스 이슈가 있어 후속 단계로 둔다.
- `scripts/validate-content.js`를 전체 카테고리 검증으로 확장했다.
  - category 존재
  - pack 존재
  - question schema
  - question stats 존재
  - 2D/3D anatomy JSON 존재
  - label schema와 2D 좌표 검증

### 테스트 환경 구축

- 테스트 도구를 설치했다.
  - Playwright
  - Vitest
  - axe-core
  - @axe-core/playwright
- `package.json`, `package-lock.json`, `vitest.config.js`, `playwright.config.js`를 추가했다.
- 테스트 문서 `harness/TESTING.md`를 추가했다.
- 단위 테스트를 추가했다.
  - `tests/unit/scoring.test.js`
  - `tests/unit/insights.test.js`
- E2E 테스트를 추가했다.
  - `tests/e2e/landing.spec.js`
  - `tests/e2e/dashboard.spec.js`
  - `tests/e2e/quiz.spec.js`
  - `tests/e2e/anatomy.spec.js`
  - `tests/e2e/accessibility.spec.js`
- Playwright용 Chromium을 설치했다.
- Windows PowerShell에서는 `npm.ps1` 실행 정책 문제가 있어 `npm.cmd`로 테스트를 실행했다.
- Windows 개발 환경에서 npm script 내부 Playwright가 종료되지 않는 경우가 있어 E2E는 직접 명령을 권장한다.
  - `npx.cmd playwright test --workers=1 --reporter=line`
- 하단 warning footer가 모바일 클릭을 가로막는 문제를 발견하고 수정했다.
  - `.app-warning`은 `pointer-events: none`
  - `.app-warning a`는 `pointer-events: auto`
- 접근성 테스트에서 색 대비 문제가 발견되어 보정했다.
  - muted 색상을 더 진하게 조정
  - ghost button 색상을 `brand-dark`로 조정

### 테스트 결과

- `npm.cmd run test:all`
  - `check` 통과
  - `validate:content` 통과
  - unit test 2 files / 4 tests 통과
- `npx.cmd playwright test --workers=1 --reporter=line`
  - desktop/mobile E2E 16 tests 통과
- 수동 테스트는 자동 테스트와 별개로 반드시 수행해야 한다.
  - 랜딩 반응형
  - 모바일 dashboard
  - 언어 변경
  - 퀴즈 흐름
  - 광고 샘플 노출 위치
  - 2D 라벨 터치 영역
  - 3D prototype 움직임과 설명
  - localStorage 초기화 후 동작

### 랜딩 반응형 보완

- `index.html`은 PC용 앱 설치/진입 랜딩이지만 모바일에서도 깨지지 않아야 하므로 상단 레이아웃을 보완했다.
- `styles/landing.css`의 `.landing-nav`를 단순 flex에서 반응형 grid 구조로 조정했다.
- 좁은 화면에서는 브랜드, 언어 선택, 버튼 영역이 여러 줄로 자연스럽게 배치되도록 했다.
- 모바일 dashboard는 별도 파일이 아니라 `pages/dashboard.html`이 반응형 앱 화면 역할을 한다.
  - desktop/tablet: 좌측 사이드바 + 콘텐츠
  - mobile: 상단 sticky navigation + 콘텐츠
- PC 랜딩 `index.html`에 모바일 테스트용 `Mobile Dashboard` 링크를 명확히 추가했다.
## 2026-05-15

### 순환기계 단일 카테고리 MVP 개발

- 개발 대상 카테고리를 `cardiovascular`로 확정하고 2D, 3D, 퀴즈 흐름을 실제 MVP 검증 단위로 보강했다.
- `content/categories.json`의 한글 카테고리명이 깨져 있던 문제를 UTF-8 without BOM 기준으로 복구했다.
  - 순환기계
  - 호흡기계
  - 비뇨기계
  - 생식기계
- 순환기계 퀴즈팩 `content/packs/cardiovascular-basic.json`을 3문항에서 6문항으로 확장했다.
  - CV
  - EKG
  - AMI
  - CHF
  - Aorta
  - Heart valves
- `content/stats/question-stats.json`에 새 순환기계 문항의 난이도, 오답률, 대표 오답, 학습 인사이트를 추가했다.
- `content/anatomy/cardiovascular/2d.json`에 심장 MVP 라벨을 확장했다.
  - Right atrium
  - Left atrium
  - Ventricles
  - Aorta
  - Pulmonary artery
  - Vena cava
- `src/anatomy-2d/anatomy-2d-renderer.js`의 심장 SVG 도식을 보강했다.
  - 대동맥, 정맥계, 폐동맥을 단순 도식으로 표현
  - 외부 이미지 없이 직접 작성한 SVG 구조 유지
- `content/anatomy/cardiovascular/3d.json`에 3D 학습 라벨을 확장했다.
  - Chambers
  - Great vessels
  - Aorta
  - Valves
- `src/anatomy-3d/anatomy-3d-renderer.js`와 `styles/app.css`에 순환기계 3D-style 구조 라벨을 추가했다.
  - Aorta
  - Vena cava
  - Pulmonary
  - Valves
- `tests/e2e/quiz.spec.js`에 순환기계 확장 퀴즈 흐름 검증을 추가했다.
- `tests/e2e/anatomy.spec.js`에 순환기계 2D/3D 라벨 검증을 추가했다.

### 검증 결과

- `npm.cmd run check`
  - UTF-8 BOM 없음
  - source 500줄 제한 통과
- `npm.cmd run validate:content`
  - 카테고리, 퀴즈팩, 통계, 2D/3D JSON 스키마 통과
- `npm.cmd run test:unit`
  - unit test 2 files / 4 tests 통과
- `npm.cmd run test:all`
  - check, validate:content, unit test 통과
- `npx.cmd playwright test tests/e2e/quiz.spec.js tests/e2e/anatomy.spec.js --workers=1 --reporter=line`
  - desktop/mobile 12 tests 통과
- `npx.cmd playwright test --workers=1 --reporter=line`
  - desktop/mobile 전체 E2E 20 tests 통과

### 남은 수동 검증

- 실제 Android/iOS WebView 또는 모바일 브라우저에서 순환기계 퀴즈 완료 흐름을 확인해야 한다.
- 2D 심장 라벨 터치 영역이 작은 화면에서 충분히 누르기 쉬운지 확인해야 한다.
- 3D-style 심장 구조가 실제 기기에서 너무 작거나 텍스트가 겹치지 않는지 확인해야 한다.
- 현재 3D는 실제 의학 3D 모델이 아니라 CSS 기반 MVP 표현이다. 실제 Three.js 정밀 모델은 별도 제작 및 의학 검수 일정이 필요하다.
