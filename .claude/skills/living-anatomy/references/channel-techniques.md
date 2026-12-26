# 참고 채널에서 가져온 기법

채널: [코드깎는노인](https://www.youtube.com/@codingartisan). 2026-12-27에 자막, 설명란, 공개 저장소를 읽고 정리했다. 영상 화면 자체를 본 것은 아니다.

| 영상 | 가져온 것 |
|---|---|
| [AI 모션 영상의 원리와 스킬](https://www.youtube.com/watch?v=B_s4nWIqCUA) | 시간 t를 넣으면 늘 같은 그림이 나오는 함수로 만든다. 난수는 시드를 고정하고, 물리 계산은 미리 구워 둔다 |
| [애니메이션 용어 24가지](https://www.youtube.com/watch?v=r7iS0Gw3Jq4) | 움직임 요청 공식: **효과 이름 + 속도 + 시작 조건** |
| [UI 용어 24가지](https://www.youtube.com/watch?v=mlhKEy-2bgI) | 화면 요청 공식: **UI 용어 + 원하는 동작 + 적용 조건** |
| [AI 티 없애기](https://www.youtube.com/watch?v=da5i729CwPk) | 형용사 대신 값으로 정한다. 값 파일, 규칙 문서, 직접 만든 예시 화면을 함께 둔다 |
| [펠리컨 시험](https://www.youtube.com/watch?v=VJDXrpCpyv0) | 결과를 직접 그려 보고 고치기를 되풀이한다 |

## 기법 저장소
[kstost/cokacmotion](https://github.com/kstost/cokacmotion)은 데모 166편의 원리 노트와 소스다(MIT). 데모는 `https://kstost.github.io/cokacmotion/<id>/`에서 본다.
필요한 데모의 `skills/aimotion/demos/<id>/NOTES.md`와 소스를 읽고 **기술만** 우리 주제로 다시 짠다. 소재, 구도, 색, 문구는 옮기지 않는다. 코드를 그대로 가져오면 MIT 고지를 남긴다.

| 우리 장면 | 데모 id | 가져올 기술 |
|---|---|---|
| 심장 박동, 호흡 반복 | `120-perfect-loop`, `95-closed-form-physics` | 끝과 처음이 이어지는 닫힌식 움직임 |
| 혈액, 공기의 흐름 | `10-curl-flow`, `68-gsap-morphsvg` | 흐름장 입자, 경로 움직임 |
| 젖은 조직의 입체감 | `113-puffy-type`, `147-product-turntable` | 높이장 법선, 3점 조명과 PBR 재질 |
| 폐포, 투명한 막 | `13-glass-jellyfish` | Three.js 투과 재질 |
| 융모, 적혈구 떼 | `14-instanced-coral` | Three.js 인스턴싱 |
| 기관지, 혈관 가지 | `03-coral-growth` | 가지 자라기(space colonization) |
| 창자 연동운동 | `60-jelly-type` | 말랑한 물체의 거리·면적 제약 |
| 담즙의 지방 유화 | `117-gooey-blobs` | 붙고 갈라지는 메타볼 |
| 장기 → 조직 → 세포 확대 | `128-scale-zoom`, `88-loupe-lens` | 지수 확대, 돋보기 |
| 뼈 단면, 심장 분해 | `148-exploded-view` | 분해 벡터와 3D 설명선 |
| 대뇌 주름 무늬 | `11-reaction-diffusion` | 반응-확산 무늬 |
| 볼 곳 강조 | `131-spotlight-focus` | 스포트라이트 마스크 |
| 압력·용적 그래프 | `32-dataviz-motion` | D3 값 전환 |

## 움직임 용어와 우리 기준
| 용어 | 이 앱에서는 |
|---|---|
| Loop | 장기의 생리적 반복에만 쓴다. 화면마다 주인공 움직임은 하나 |
| Easing, Duration | 화면 전환 0.2초 ease-out. 장기는 실제 생리 시간의 비율을 따른다 |
| Motion Path | 피, 공기, 담즙의 이동 |
| Morphing | 장기의 수축과 이완 |
| Line Drawing | 심전도 |
| Pin · Scrollytelling | 긴 술기 설명 후보 |
| Shared Element Transition | 첫 화면 심장에서 학습 화면으로 이어질 때 후보 |
| Bounce, Confetti, Text Scramble, Magnetic Button, Custom Cursor, Marquee | 쓰지 않는다 |
