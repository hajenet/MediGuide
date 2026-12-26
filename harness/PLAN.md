# MediGuide Development Plan

MediGuide는 글로벌 간호 학생과 예비 의료인을 위한 다국어 의학용어 학습 앱이다. MVP는 텍스트 기반 퀴즈로 빠르게 출시하고, 이후 인체 부위별 2D SVG/3D 학습 페이지로 차별화한다.

## 1. MVP 원칙

- 개발 초기에는 GitHub Pages 기반 정적 앱으로 출시한다.
- 로그인, 결제, 서버 DB는 MVP에서 제외한다.
- 모든 파일은 UTF-8 without BOM으로 저장한다.
- 소스 파일이 500줄을 넘으면 기능별 파일로 분리한다.
- 복잡한 기능은 함수와 모듈로 분리한다.
- 의료/간호 콘텐츠는 교육용이며 임상 판단 도구가 아님을 명확히 표시한다.
- AI-assisted content 포함 여부와 검수 상태를 명확히 표시한다.

## 2. 메인 대시보드 계획

메인 대시보드는 앱의 첫 화면이자 학습 허브다. 사용자가 오늘 무엇을 학습할지 바로 선택하고, 현재 진행 상태를 빠르게 확인할 수 있어야 한다.

### 핵심 목적

- 오늘 학습할 퀴즈로 빠르게 진입
- 인체 부위 카테고리 탐색
- 2D/3D 샘플 진입
- 오답 복습 진입
- 무료/유료 콘텐츠 상태 표시
- 학습 진행률과 약점 카테고리 확인

### 대시보드 주요 영역

| 영역 | 목적 | MVP 포함 |
|---|---|---|
| 오늘의 학습 | 바로 시작 가능한 짧은 퀴즈 | 포함 |
| 카테고리 카드 | 인체 부위/기능계별 진입 | 포함 |
| 오답 복습 | 틀린 문제 다시 풀기 | 포함 |
| 이미지/3D 샘플 | 2D SVG, 3D 구조 학습 진입 | 포함 |
| 진행률 | 총 풀이 수, 정답률, 최근 학습 | 로컬 저장 기반 |
| 프리미엄 잠금 | 유료 카테고리 미리보기 | 표시만 |
| 출처/라이선스 링크 | Terms, Privacy, Licenses, Sources | 포함 |

### 대시보드 카드 구성

```text
Main Dashboard
  Today
    Start 5-question quiz
    Review wrong answers

  Categories
    Medical Abbreviations
    Cardiovascular
    Basic Nursing
    Respiratory
    Urinary
    Locked: Reproductive System

  Visual Learning
    2D Heart Label Quiz
    3D Heart Sample

  Progress
    Questions answered
    Accuracy
    Weak category
    Streak

  Footer
    Terms
    Privacy
    Licenses
    Sources
```

### MVP 대시보드 UX

- 첫 화면은 마케팅 랜딩이 아니라 학습 대시보드로 시작한다.
- 큰 hero 영역보다 학습 카드 중심의 실용적 화면으로 구성한다.
- 모바일에서 한 손으로 바로 퀴즈를 시작할 수 있게 한다.
- 무료/유료 카테고리는 명확하게 구분하되, MVP에서는 결제 기능을 넣지 않는다.
- 하단 footer는 작게 고정하고 화면을 가리지 않게 한다.

### 대시보드 데이터

MVP에서는 `localStorage`로만 관리한다.

```json
{
  "answeredCount": 42,
  "correctCount": 31,
  "lastCategory": "cardiovascular",
  "wrongQuestionIds": ["abbr-001", "cv-003"],
  "lastStudyAt": "2026-05-13"
}
```

Supabase 도입 후에는 사용자별 진행률을 서버에 동기화한다.

## 3. 인체 부위 카테고리 체계

| ID | 카테고리 | 영어명 | 우선순위 | 무료/유료 |
|---|---|---|---:|---|
| abbreviations | 의학 약어 | Medical Abbreviations | 1 | 무료 |
| basic-nursing | 기본간호 | Basic Nursing | 2 | 무료 |
| cardiovascular | 순환기계 | Cardiovascular System | 3 | 무료 |
| respiratory | 호흡기계 | Respiratory System | 4 | 무료 |
| urinary | 비뇨기계 | Urinary System | 5 | 무료 |
| musculoskeletal | 근골격계 | Musculoskeletal System | 6 | 무료/일부 유료 |
| nervous | 신경계 | Nervous System | 7 | 유료 후보 |
| digestive | 소화기계 | Digestive System | 8 | 유료 후보 |
| endocrine | 내분비계 | Endocrine System | 9 | 유료 후보 |
| immune | 면역/림프계 | Immune and Lymphatic System | 10 | 유료 후보 |
| reproductive | 생식기계 | Reproductive System | 11 | 유료 |

생식기계는 MVP 무료 범위에서 제외하고 유료 고급 카테고리로 둔다. 단순 교육용 도식만 사용하며 성적 콘텐츠, 사실적 누드, 노골적인 이미지는 포함하지 않는다.

## 4. 2D SVG 이미지 퀴즈 계획

### 목표

직접 제작한 단순 SVG 도식에서 인체 부위를 클릭하거나 라벨을 선택해 영어 의학용어를 맞히는 기능을 만든다.

### 우선순위

1. 심장
2. 폐
3. 신장
4. 혈관
5. 뼈/관절
6. 뇌 기본 구조

### 구현 방식

- 외부 이미지를 가져오지 않고 직접 제작한 SVG를 우선 사용한다.
- SVG에는 학습 데이터나 스크립트를 넣지 않는다.
- 라벨 좌표, 용어, 정답, 다국어 텍스트는 JSON으로 분리한다.
- 초기 모드는 단어 보고 부위 클릭, 부위 보고 단어 선택, 라벨 빈칸 채우기 순으로 확장한다.

### 데이터 예시

```json
{
  "id": "heart-basic-2d",
  "category": "cardiovascular",
  "asset": "assets/anatomy/cardiovascular/heart-basic.svg",
  "tier": "free",
  "mode": "label-click",
  "aiAssisted": true,
  "clinicalReference": false,
  "reviewStatus": "sample",
  "labels": [
    {
      "id": "left-ventricle",
      "term": {
        "en": "Left ventricle",
        "ko": "좌심실"
      },
      "x": 62,
      "y": 71
    }
  ]
}
```

## 5. 3D 구조 학습 계획

### 목표

Three.js 기반 단순 3D 장기 구조를 회전/확대하며 보고, 주요 부위의 영어 용어와 위치를 연결하도록 한다.

### 구현 방식

- 초기에는 외부 3D 모델을 쓰지 않는다.
- Three.js 기본 도형 조합으로 단순 구조를 만든다.
- 외부 `.glb`, `.gltf`, `.obj`, 텍스처 이미지는 MVP에서 사용하지 않는다.
- 첫 정식 대상은 심장으로 제한한다.

### 초기 기능

- 자동 회전
- 회전 일시정지
- 마우스/터치 드래그 회전
- 주요 구조 라벨 표시
- 라벨 클릭 시 용어 설명
- 영어/한국어 용어 표시

### 데이터 예시

```json
{
  "id": "heart-basic-3d",
  "category": "cardiovascular",
  "renderer": "threejs",
  "assetType": "procedural",
  "tier": "free",
  "aiAssisted": true,
  "clinicalReference": false,
  "reviewStatus": "sample",
  "labels": [
    {
      "id": "aorta",
      "term": {
        "en": "Aorta",
        "ko": "대동맥"
      }
    }
  ]
}
```

## 6. 폴더 구조 계획

```text
MediGuide/
  index.html
  README.md
  PLAN.md
  MARKETING.md
  DEVLOG.md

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
    dashboard/
      dashboard-renderer.js
      progress-summary.js
    quiz/
      quiz-engine.js
      quiz-renderer.js
      scoring.js
      review.js
    anatomy/
      svg-label-quiz.js
      three-scene.js
      anatomy-router.js
    i18n/
      en.json
      ko.json
      es.json
      ja.json
      de.json
    security/
      validate-pack.js
      sanitize-svg.js

  styles/
    base.css
    dashboard.css
    quiz.css
    anatomy.css
    warnings.css

  content/
    catalog.json
    categories.json
    packs/
      abbreviations-basic.json
      cardiovascular-basic.json
      basic-nursing-basic.json
    anatomy/
      cardiovascular/
        heart-2d.json
        heart-3d.json

  assets/
    anatomy/
      cardiovascular/
        heart-basic.svg
    icons/
    thumbnails/

  .github/
    workflows/
      pages.yml
      validate-content.yml
```

## 7. 무료/유료 접근 전략

### GitHub Pages MVP

- 무료 콘텐츠만 GitHub Pages에 공개한다.
- 유료 콘텐츠는 목록, 설명, 미리보기, 잠금 UI만 공개한다.
- 유료 JSON, SVG, 3D 리소스 원문은 public Git에 올리지 않는다.

### 유료화 이후

- Supabase Auth로 사용자 로그인
- Supabase Database로 구매 권한 저장
- Supabase Storage 또는 private CDN에 유료 콘텐츠 저장
- 서버리스 함수에서 Apple/Google 영수증 또는 purchase token 검증
- 권한이 있는 사용자에게만 API 또는 signed URL로 콘텐츠 제공

## 8. 앱 심사/정책

- 모든 화면에 교육용/비의료기기/비임상 판단 도구 고지를 유지한다.
- AI-assisted content 포함 여부를 명시한다.
- `terms.html`, `privacy.html`, `licenses.html`, `sources.html`를 제공한다.
- Three.js MIT License를 `licenses.html`에 명시한다.
- 직접 제작 SVG/3D는 `sources.html`에 original resource로 표시한다.
- 외부 이미지 사용 시 파일별 출처, 저작자, 라이선스, 수정 여부를 기록한다.

## 9. 추천 우선순위

1. 현재 MVP 화면 안정화
2. 메인 대시보드 설계 반영
3. 텍스트 문제 데이터 JSON 분리
4. 인체 부위 카테고리 데이터 추가
5. 2D SVG 라벨링 엔진 분리
6. 3D 샘플을 카테고리 구조로 이동
7. Terms/Privacy/Licenses/Sources 페이지 추가
8. 콘텐츠 검증 GitHub Actions 추가
9. 사용자 반응 확인 후 Supabase 기반 유료/계정 기능 검토

