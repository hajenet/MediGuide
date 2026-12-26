# Localization Policy

## 방향

MediGuide는 영어 의학용어 학습 앱으로 간다.

따라서 모든 언어에서 의학용어 자체는 영어를 유지하고, 사용자가 이해해야 하는 보조 문장은 선택 언어로 제공한다.

## 영어로 유지하는 항목

- 의학용어
- 약어
- 퀴즈 정답 option
- 2D/3D 라벨 term

예:

```text
Ventricles
Ureter
Urethra
Nephron
Uterus
Ovary
Fallopian tube
Testis
Prostate
```

## 다국어로 제공하는 항목

- 화면 제목과 안내 문구
- 퀴즈 질문 prompt
- 퀴즈 해설 rationale
- 2D/3D hint
- 용어 어원 tip
- 진행 상태, 결과, 버튼 문구

## 데이터 작성 규칙

학습 콘텐츠의 설명성 텍스트는 문자열 하나로 쓰지 않고 locale 객체로 작성한다.

```json
{
  "term": "Ureter",
  "hint": {
    "en": "Carries urine from the kidney to the bladder.",
    "ko": "kidney에서 bladder로 urine을 운반합니다."
  },
  "tip": {
    "en": "Ureter comes from Greek oureter, meaning urinary duct.",
    "ko": "Ureter는 urinary duct를 뜻하는 그리스어 oureter에서 왔습니다."
  }
}
```

## 학습 UX 원칙

- 한글 UI에서도 핵심 의학용어는 영어로 보여준다.
- 한글 설명은 영어 용어를 지우지 않고, 의미와 위치를 이해하도록 돕는다.
- 완전 번역형 앱이 아니라 영어 의학용어 학습 앱이므로 혼합 언어는 의도된 학습 방식이다.
- 단, 개발자용 문구, JSON 구조 설명, MVP/prototype 표현은 사용자 화면에 노출하지 않는다.
