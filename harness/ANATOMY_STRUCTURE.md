# Anatomy 2D/3D Project Structure

## 목적

이 문서는 MediGuide에서 신체 기관 카테고리별 2D SVG 이미지 퀴즈와 3D 구조 학습을 확장하기 위한 폴더 구조 계획이다.

현재 단계에서는 개발을 진행하지 않는다. 이 문서는 향후 소스 분리, 리소스 정리, 콘텐츠 검증, 무료/유료 콘텐츠 분리에 사용할 기준 문서다.

## 핵심 원칙

- 기관별로 소스 코드를 복사하지 않는다.
- 2D/3D 공통 기능은 `src/anatomy-2d`, `src/anatomy-3d`에 둔다.
- 기관별로 달라지는 데이터는 `content/anatomy/{category}`에 둔다.
- 실제 SVG, 3D 설정, 썸네일 리소스는 `assets/anatomy/{category}`에 둔다.
- MVP에서는 무료 콘텐츠만 public GitHub Pages에 공개한다.
- 유료 콘텐츠 원문은 public Git에 넣지 않는다.
- 외부 이미지나 3D 모델은 파일별 라이선스 확인 전까지 사용하지 않는다.
- `lung.png` 같은 썸네일은 초기에는 직접 제작하거나, 직접 제작 SVG에서 export한 이미지만 사용한다.

## 전체 프로젝트 폴더 Tree

```text
MediGuide/
  index.html
  README.md
  PLAN.md
  MARKETING.md
  DEVLOG.md
  STORAGE_STRATEGY.md
  PROJECT_STRUCTURE.md
  ANATOMY_STRUCTURE.md

  .github/
    workflows/
      pages.yml
      validate-content.yml
      check-encoding.yml

  docs/
    ui/
      dashboard.md
      quiz.md
      anatomy-2d.md
      anatomy-3d.md
      category.md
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
      ad-slots.js

    quiz/
      quiz-engine.js
      quiz-renderer.js
      scoring.js
      wrong-review.js
      question-randomizer.js

    anatomy/
      anatomy-router.js
      anatomy-loader.js
      anatomy-progress.js
      anatomy-types.js

    anatomy-2d/
      svg-loader.js
      svg-label-quiz.js
      label-hit-test.js
      label-renderer.js
      label-state.js

    anatomy-3d/
      three-scene.js
      camera-controls.js
      three-labels.js
      organ-factory.js
      organ-materials.js
      organ-state.js

    i18n/
      i18n.js
      en.json
      ko.json
      es.json
      ja.json
      de.json

    ads/
      ad-manager.js
      ad-slots.js
      consent-state.js

    access/
      tier-checker.js
      premium-lock.js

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
    anatomy.css
    anatomy-2d.css
    anatomy-3d.css
    footer.css
    warnings.css
    ads.css

  content/
    catalog.json
    categories.json

    packs/
      abbreviations-basic.json
      basic-nursing-basic.json
      cardiovascular-basic.json
      respiratory-basic.json
      urinary-basic.json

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

      musculoskeletal/
        metadata.json
        skeleton-basic-2d.json
        skeleton-basic-3d.json

      nervous/
        metadata.json
        brain-basic-2d.json
        brain-basic-3d.json

      digestive/
        metadata.json
        digestive-basic-2d.json
        digestive-basic-3d.json

      endocrine/
        metadata.json
        endocrine-basic-2d.json
        endocrine-basic-3d.json

      immune/
        metadata.json
        lymph-basic-2d.json
        lymph-basic-3d.json

      reproductive/
        metadata.json
        reproductive-preview.json

  assets/
    anatomy/
      cardiovascular/
        2d/
          heart-basic.svg
        3d/
          heart-basic-procedural.json
        thumbnails/
          heart-basic.png

      respiratory/
        2d/
          lung-basic.svg
        3d/
          lung-basic-procedural.json
        thumbnails/
          lung-basic.png

      urinary/
        2d/
          kidney-basic.svg
        3d/
          kidney-basic-procedural.json
        thumbnails/
          kidney-basic.png

      musculoskeletal/
        2d/
          skeleton-basic.svg
        3d/
          skeleton-basic-procedural.json
        thumbnails/
          skeleton-basic.png

      nervous/
        2d/
          brain-basic.svg
        3d/
          brain-basic-procedural.json
        thumbnails/
          brain-basic.png

      digestive/
        2d/
          digestive-basic.svg
        3d/
          digestive-basic-procedural.json
        thumbnails/
          digestive-basic.png

      endocrine/
        2d/
          endocrine-basic.svg
        3d/
          endocrine-basic-procedural.json
        thumbnails/
          endocrine-basic.png

      immune/
        2d/
          lymph-basic.svg
        3d/
          lymph-basic-procedural.json
        thumbnails/
          lymph-basic.png

      reproductive/
        preview/
          reproductive-locked.svg

    icons/
      category/
        cardiovascular.svg
        respiratory.svg
        urinary.svg
        musculoskeletal.svg
        nervous.svg
        digestive.svg
        endocrine.svg
        immune.svg
        reproductive.svg
      ui/
        lock.svg
        play.svg
        review.svg

    thumbnails/
      dashboard/
        visual-learning.png
        text-quiz.png

  tests/
    content/
      validate-categories.test.js
      validate-packs.test.js
      validate-anatomy.test.js
    security/
      sanitize-svg.test.js
    quiz/
      quiz-engine.test.js
    anatomy/
      svg-label-quiz.test.js
      three-scene.test.js

  scripts/
    validate-content.js
    validate-anatomy.js
    validate-svg.js
    build-catalog.js
    check-encoding.js
```

## 핵심 구조 설명

### `src/`

기능 엔진을 보관한다.

- `src/anatomy-2d`: SVG 로드, 라벨 클릭 판정, 라벨 렌더링, 2D 퀴즈 상태
- `src/anatomy-3d`: Three.js scene, 카메라 제어, 3D 라벨, 장기 도형 생성
- `src/anatomy`: 2D/3D 공통 로더와 라우터
- `src/quiz`: 텍스트 퀴즈 엔진
- `src/dashboard`: 메인 대시보드
- `src/security`: 데이터 검증과 SVG sanitize

### `content/`

학습 데이터를 보관한다.

- 문제팩 JSON
- 카테고리 JSON
- 2D 라벨 좌표
- 3D 라벨/설명 데이터
- 무료/유료 구분 메타데이터
- 검수 상태

### `assets/`

실제 이미지와 시각 리소스를 보관한다.

- 직접 제작 SVG
- procedural 3D 설정 JSON
- 썸네일 PNG
- UI 아이콘

## `lung.png` 같은 이미지는 어디서 가져오나?

초기 MVP에서는 외부에서 가져오지 않는다.

`lung.png`, `heart-basic.png`, `kidney-basic.png` 같은 썸네일은 아래 방식 중 하나로 공급한다.

### 1. 직접 제작 SVG에서 export

가장 권장하는 방식이다.

Flow:

```text
직접 제작 SVG
-> 검수
-> PNG 썸네일로 export
-> assets/anatomy/{category}/thumbnails/에 저장
```

예:

```text
assets/anatomy/respiratory/2d/lung-basic.svg
assets/anatomy/respiratory/thumbnails/lung-basic.png
```

이 경우 `lung.png`의 출처는 MediGuide original이다.

### 2. 코드 기반 생성

Canvas, SVG, Three.js scene에서 thumbnail을 생성할 수 있다.

예:

```text
Three.js lung procedural sample
-> screenshot/export
-> lung-basic.png
```

이 경우에도 직접 생성 리소스로 기록한다.

### 3. 라이선스가 명확한 외부 자료

MVP 이후에만 검토한다.

후보:

- Servier Medical Art
- BioIcons
- Wikimedia Commons
- OpenStax/CNX 기반 자료

단, 파일별로 아래 항목을 반드시 확인한다.

- 저작자
- 라이선스
- 상업적 사용 가능 여부
- 수정 가능 여부
- 출처 표시 필요 여부
- 동일 라이선스 공유 조건 여부

## 이미지 메타데이터 예시

직접 제작한 `lung-basic.png`도 메타데이터를 둔다.

```json
{
  "id": "lung-basic-thumbnail",
  "path": "assets/anatomy/respiratory/thumbnails/lung-basic.png",
  "sourceName": "MediGuide",
  "sourceUrl": null,
  "author": "MediGuide",
  "license": "MediGuide original",
  "licenseUrl": null,
  "aiAssisted": true,
  "clinicalReference": false,
  "modified": false,
  "attributionRequired": false,
  "commercialUseAllowed": true,
  "reviewStatus": "sample"
}
```

외부 자료라면 예시는 아래처럼 둔다.

```json
{
  "id": "heart-servier-001",
  "path": "assets/anatomy/cardiovascular/2d/heart-servier-001.svg",
  "sourceName": "Servier Medical Art",
  "sourceUrl": "https://smart.servier.com/",
  "author": "Servier Medical Art",
  "license": "CC BY 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
  "aiAssisted": false,
  "clinicalReference": false,
  "modified": true,
  "attributionRequired": true,
  "commercialUseAllowed": true,
  "reviewStatus": "reviewed"
}
```

## 리소스 사용 원칙

### MVP에서 허용

- 직접 제작 SVG
- 직접 제작 SVG에서 export한 PNG
- Three.js primitives로 만든 procedural 3D 구조
- 직접 만든 아이콘

### MVP에서 금지

- Google 이미지 검색 결과 사용
- 교재 스캔 이미지 사용
- 병원/대학 강의자료 이미지 사용
- 출처 불명 PNG/SVG 사용
- 사용자 제출 SVG 원문 사용
- 외부 3D 모델 사용
- 유료 콘텐츠 원문을 public Git에 저장

### MVP 이후 검토

- Servier Medical Art
- BioIcons
- OpenStax/CNX
- Wikimedia Commons의 CC0/Public Domain/CC BY 자료
- 전문 medical illustration 유료 라이선스

## 무료/유료 리소스 배치

### 무료

```text
assets/anatomy/cardiovascular/
assets/anatomy/respiratory/
assets/anatomy/urinary/
```

### 유료 미리보기

```text
content/premium-preview/
assets/anatomy/reproductive/preview/
```

### 유료 원문

public Git에 저장하지 않는다.

향후 Supabase Storage, private CDN, 서버 제어 API로 제공한다.

## 결론

`lung.png` 같은 이미지는 초기에는 외부에서 가져오지 않는다. 직접 제작한 SVG에서 export하거나, 직접 만든 3D/Canvas/SVG 화면에서 생성한다.

외부 리소스를 쓰는 경우에는 반드시 파일별 라이선스와 출처를 확인하고, `sources.html`과 `licenses.html`에 공개한다.

