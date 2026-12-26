# MediGuide Project Structure

## 목적

이 문서는 MediGuide의 2D SVG 이미지 퀴즈, 3D 구조 학습, 텍스트 퀴즈, 다국어, 무료/유료 콘텐츠, 라이선스/출처 관리를 확장하기 위한 전체 폴더 구조 계획이다.

현재 단계에서는 소스 개발을 진행하지 않는다. 이 문서는 향후 리팩터링과 기능 구현 시 기준이 되는 구조 설계 문서다.

## 설계 원칙

- 소스 파일은 500줄을 넘으면 기능별로 분리한다.
- 모든 파일은 UTF-8 without BOM으로 저장한다.
- 2D SVG, 3D, 텍스트 퀴즈, 대시보드, 결제/권한은 서로 다른 책임으로 분리한다.
- 무료 콘텐츠는 GitHub Pages에서 공개 가능하다.
- 유료 콘텐츠 원문은 public Git에 두지 않는다.
- 이미지/3D 리소스는 출처, 라이선스, AI-assisted 여부, 검수 상태를 메타데이터로 관리한다.
- 사용자 제출 SVG/HTML 원문은 MVP에서 허용하지 않는다.

## 최종 목표 폴더 구조

```text
MediGuide/
  index.html
  README.md
  PLAN.md
  MARKETING.md
  DEVLOG.md
  STORAGE_STRATEGY.md
  PROJECT_STRUCTURE.md

  docs/
    ui/
      dashboard.md
      quiz.md
      anatomy-2d.md
      anatomy-3d.md
      pricing.md
    policies/
      content-policy.md
      license-policy.md
      ai-disclosure.md
      app-review-checklist.md

  pages/
    dashboard.html
    quiz.html
    category.html
    anatomy-2d.html
    anatomy-3d.html
    pricing.html
    terms.html
    privacy.html
    licenses.html
    sources.html

  src/
    app/
      main.js
      router.js
      state.js
      storage.js
      config.js

    dashboard/
      dashboard-renderer.js
      progress-summary.js
      category-cards.js
      premium-preview.js

    quiz/
      quiz-engine.js
      quiz-renderer.js
      scoring.js
      wrong-review.js
      question-randomizer.js

    anatomy-2d/
      svg-loader.js
      svg-label-quiz.js
      label-hit-test.js
      label-renderer.js
      anatomy-2d-state.js

    anatomy-3d/
      three-scene.js
      organ-factory.js
      three-labels.js
      camera-controls.js
      anatomy-3d-state.js

    i18n/
      i18n.js
      en.json
      ko.json
      es.json
      ja.json
      de.json

    access/
      tier-checker.js
      premium-lock.js
      entitlement-client.js

    security/
      validate-pack.js
      validate-anatomy.js
      sanitize-svg.js
      safe-render.js

    analytics/
      local-events.js
      study-progress.js
      migration-export.js

  styles/
    base.css
    layout.css
    dashboard.css
    quiz.css
    anatomy-2d.css
    anatomy-3d.css
    pricing.css
    footer.css
    warnings.css

  content/
    catalog.json
    categories.json
    packs/
      abbreviations-basic.json
      cardiovascular-basic.json
      respiratory-basic.json
      basic-nursing-basic.json

    anatomy/
      cardiovascular/
        metadata.json
        heart-2d.json
        heart-3d.json
      respiratory/
        metadata.json
        lung-2d.json
        lung-3d.json
      urinary/
        metadata.json
        kidney-2d.json
        kidney-3d.json

    premium-preview/
      reproductive-preview.json
      advanced-3d-preview.json

  assets/
    anatomy/
      cardiovascular/
        heart-basic.svg
      respiratory/
        lung-basic.svg
      urinary/
        kidney-basic.svg

    icons/
      category/
      ui/

    thumbnails/
      cardiovascular.png
      respiratory.png
      urinary.png

  tests/
    content/
      validate-packs.test.js
      validate-anatomy.test.js
    ui/
      dashboard-render.test.js
      quiz-engine.test.js

  scripts/
    validate-content.js
    validate-svg.js
    build-catalog.js
    check-encoding.js

  .github/
    workflows/
      pages.yml
      validate-content.yml
      check-encoding.yml
```

## 루트 파일 역할

| 파일 | 역할 |
|---|---|
| `index.html` | MVP 진입점. 향후 `pages/dashboard.html`로 대체 가능 |
| `README.md` | 프로젝트 개요와 실행/배포 안내 |
| `PLAN.md` | 제품/기능 개발 계획 |
| `MARKETING.md` | 시장, 수익화, 경쟁, 앱 심사 전략 |
| `DEVLOG.md` | 개발/기획 변경 이력 |
| `STORAGE_STRATEGY.md` | localStorage에서 Supabase로 확장하는 저장 전략 |
| `PROJECT_STRUCTURE.md` | 전체 폴더 구조 기준 문서 |

## docs 폴더

`docs`는 개발 전 설계와 정책 문서를 보관한다.

```text
docs/
  ui/
  policies/
```

### docs/ui

화면별 와이어프레임과 UI 플로우를 보관한다.

예:

- `dashboard.md`: 메인 대시보드 구조
- `quiz.md`: 텍스트 퀴즈 화면
- `anatomy-2d.md`: 2D SVG 라벨링 화면
- `anatomy-3d.md`: 3D 구조 학습 화면
- `pricing.md`: 무료/유료 등급 안내

### docs/policies

콘텐츠 운영과 앱 심사 대응 문서를 보관한다.

예:

- `content-policy.md`: 의료/간호 콘텐츠 작성 기준
- `license-policy.md`: 이미지/SVG/3D 라이선스 기준
- `ai-disclosure.md`: AI-assisted content 표시 기준
- `app-review-checklist.md`: App Store / Google Play 심사 체크리스트

## pages 폴더

정적 HTML 페이지를 보관한다.

```text
pages/
  dashboard.html
  quiz.html
  category.html
  anatomy-2d.html
  anatomy-3d.html
  pricing.html
  terms.html
  privacy.html
  licenses.html
  sources.html
```

페이지 역할:

- `dashboard.html`: 메인 학습 허브
- `quiz.html`: 텍스트 기반 퀴즈
- `category.html`: 카테고리 상세
- `anatomy-2d.html`: 2D SVG 이미지 퀴즈
- `anatomy-3d.html`: 3D 구조 학습
- `pricing.html`: 무료/유료 등급 안내
- `terms.html`: 이용약관
- `privacy.html`: 개인정보 처리방침
- `licenses.html`: 오픈소스/이미지/3D 라이선스
- `sources.html`: 학습 콘텐츠 출처와 검수 상태

## src 폴더

실제 JavaScript 소스는 기능별로 나눈다.

### src/app

앱 공통 기능.

- `main.js`: 앱 초기화
- `router.js`: 페이지/모드 라우팅
- `state.js`: 전역 상태 관리
- `storage.js`: localStorage 저장/로드
- `config.js`: 환경 설정

### src/dashboard

대시보드 전용 기능.

- `dashboard-renderer.js`: 전체 대시보드 렌더링
- `progress-summary.js`: 정답률, 오답 수, streak 계산
- `category-cards.js`: 카테고리 카드 렌더링
- `premium-preview.js`: 유료 잠금 UI

### src/quiz

텍스트 퀴즈 기능.

- `quiz-engine.js`: 문제 출제 흐름
- `quiz-renderer.js`: 문제/보기/해설 렌더링
- `scoring.js`: 정답률과 점수 계산
- `wrong-review.js`: 오답 복습
- `question-randomizer.js`: 문제/보기 랜덤화

### src/anatomy-2d

2D SVG 이미지 퀴즈 기능.

- `svg-loader.js`: SVG 파일 로드
- `svg-label-quiz.js`: 2D 라벨링 퀴즈 흐름
- `label-hit-test.js`: 좌표/클릭 판정
- `label-renderer.js`: 라벨과 하이라이트 렌더링
- `anatomy-2d-state.js`: 2D 퀴즈 상태

### src/anatomy-3d

3D 구조 학습 기능.

- `three-scene.js`: Three.js scene 초기화
- `organ-factory.js`: 장기별 3D 구조 생성
- `three-labels.js`: 3D 라벨 표시
- `camera-controls.js`: 회전/줌/일시정지 제어
- `anatomy-3d-state.js`: 3D 학습 상태

### src/i18n

다국어 UI 문구.

초기 지원:

- `en.json`
- `ko.json`

확장 후보:

- `es.json`
- `ja.json`
- `de.json`

### src/access

무료/유료 접근 표시와 권한 확인.

MVP에서는 실제 유료 권한 검증을 하지 않고 잠금 UI만 표시한다.

- `tier-checker.js`: free/premium/classroom 구분
- `premium-lock.js`: 잠금 UI 표시
- `entitlement-client.js`: Supabase 도입 후 권한 확인

### src/security

외부 데이터 검증과 안전 렌더링.

- `validate-pack.js`: 문제팩 스키마 검증
- `validate-anatomy.js`: 2D/3D 학습 데이터 검증
- `sanitize-svg.js`: 외부 SVG 정리
- `safe-render.js`: `textContent` 기반 안전 렌더링

### src/analytics

MVP에서는 로컬 이벤트만 기록한다.

- `local-events.js`: localStorage 기반 이벤트 기록
- `study-progress.js`: 학습 진행률 저장
- `migration-export.js`: Supabase 이전용 export

## styles 폴더

CSS는 화면/기능별로 분리한다.

```text
styles/
  base.css
  layout.css
  dashboard.css
  quiz.css
  anatomy-2d.css
  anatomy-3d.css
  pricing.css
  footer.css
  warnings.css
```

분리 기준:

- `base.css`: 색상, 폰트, reset
- `layout.css`: 공통 레이아웃
- `dashboard.css`: 메인 대시보드
- `quiz.css`: 텍스트 퀴즈
- `anatomy-2d.css`: SVG 퀴즈
- `anatomy-3d.css`: Three.js 화면
- `footer.css`: copyright, Terms, Licenses 링크
- `warnings.css`: 의료 면책/AI 고지

## content 폴더

문제와 학습 데이터를 보관한다.

### catalog.json

앱이 처음 읽는 전체 콘텐츠 목록.

```json
{
  "version": "0.1.0",
  "packs": [],
  "anatomy": [],
  "premiumPreview": []
}
```

### categories.json

인체 부위/기능계 카테고리.

```json
{
  "id": "cardiovascular",
  "title": {
    "en": "Cardiovascular System",
    "ko": "순환기계"
  },
  "tier": "free",
  "hasTextQuiz": true,
  "has2d": true,
  "has3d": true
}
```

### content/packs

텍스트 퀴즈 문제팩.

```text
content/packs/
  abbreviations-basic.json
  cardiovascular-basic.json
  respiratory-basic.json
  basic-nursing-basic.json
```

### content/anatomy

2D/3D 해부학 학습 데이터.

```text
content/anatomy/
  cardiovascular/
    metadata.json
    heart-2d.json
    heart-3d.json
```

### content/premium-preview

유료 콘텐츠 원문이 아니라 미리보기 메타데이터만 둔다.

```text
content/premium-preview/
  reproductive-preview.json
  advanced-3d-preview.json
```

## assets 폴더

정적 이미지와 아이콘을 보관한다.

```text
assets/
  anatomy/
    cardiovascular/
      heart-basic.svg
    respiratory/
      lung-basic.svg
    urinary/
      kidney-basic.svg
  icons/
  thumbnails/
```

원칙:

- 직접 제작 SVG 우선
- 외부 SVG는 라이선스 검토 후 저장
- 사용자 제출 SVG는 MVP에서 저장하지 않음
- 유료 리소스 원문은 public Git에 저장하지 않음

## tests 폴더

향후 자동 검증을 위한 테스트.

```text
tests/
  content/
    validate-packs.test.js
    validate-anatomy.test.js
  ui/
    dashboard-render.test.js
    quiz-engine.test.js
```

## scripts 폴더

개발/검증 자동화 스크립트.

```text
scripts/
  validate-content.js
  validate-svg.js
  build-catalog.js
  check-encoding.js
```

## GitHub Actions

```text
.github/workflows/
  pages.yml
  validate-content.yml
  check-encoding.yml
```

역할:

- `pages.yml`: GitHub Pages 배포
- `validate-content.yml`: JSON, SVG, 라이선스 메타데이터 검증
- `check-encoding.yml`: UTF-8 without BOM 확인

## 무료/유료 리소스 배치 원칙

### public Git에 둘 수 있는 것

- 무료 문제팩
- 무료 SVG 샘플
- 무료 3D procedural 샘플 코드
- 유료 콘텐츠 미리보기 메타데이터
- 라이선스/출처 문서

### public Git에 두면 안 되는 것

- 유료 문제팩 원문
- 유료 SVG 리소스
- 유료 3D 모델 파일
- 결제 secret
- API key
- 사용자별 권한 데이터

## Supabase 도입 후 구조

유료화 이후에는 아래 데이터를 Supabase로 이동한다.

```text
Supabase Auth:
  사용자 로그인

Supabase Database:
  profiles
  study_progress
  entitlements
  purchase_receipts
  submissions
  reports

Supabase Storage:
  premium-packs/
  premium-assets/

Serverless Functions:
  Apple receipt validation
  Google purchase token validation
  premium content access check
```

## 이전 순서

1. 현재 단일 HTML 샘플 유지
2. `docs/ui`에 와이어프레임 추가
3. `content/categories.json` 설계
4. 텍스트 퀴즈 데이터를 `content/packs`로 분리
5. 2D SVG 샘플을 `assets/anatomy`와 `content/anatomy` 구조로 이동
6. 3D 샘플 로직을 `src/anatomy-3d`로 분리
7. 대시보드를 `pages/dashboard.html`과 `src/dashboard`로 분리
8. GitHub Actions로 인코딩/콘텐츠 검증 추가
9. 사용자 반응 확인 후 Supabase 도입

