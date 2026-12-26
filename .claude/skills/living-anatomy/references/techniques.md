# 기법

## SVG
- **윤곽은 점 배열로 둔다.** 닫힌 Catmull-Rom 곡선으로 바꾸면 점마다 수축 정도를 다르게 줄 수 있다. 판막이 붙는 점은 두 방이 공유해 틈이 생기지 않게 한다.
- **벽 두께는 빼기로 만든다.** 바깥 윤곽 위에 속공간을 그리면, 속이 줄 때 벽이 저절로 두꺼워진다.
- **재질은 세 겹이다.** 큰 명암(`radialGradient`), 결(근섬유처럼 형태를 따르는 가는 선), 가장자리 빛. 그림자 필터를 매 프레임 바뀌는 요소에 걸지 않는다.
- **관은 선 세 개를 겹친다.** 벽(굵게) → 속(조금 가늘게) → 빛(가늘고 투명하게).
- **입자는 `정거장 + 문이 열린 시간`으로 움직인다.** 문이 닫힌 동안에는 위치가 변하지 않으므로 역류나 벽 통과가 생기지 않는다.
- 생물은 완전한 대칭과 직선을 피한다. 난수는 시드를 고정해 캡처가 늘 같게 한다.

## Three.js
- 반복은 `renderer.setAnimationLoop`, 화면을 떠날 때 `setAnimationLoop(null)` 뒤 geometry, material, texture, renderer를 `dispose()`한다. 자동으로 해제되지 않는다.
- 같은 모양이 많으면(적혈구, 융모) `InstancedMesh`를 쓴다.
- 젖은 조직은 `MeshPhysicalMaterial`의 roughness와 clearcoat로 표현하고, 빛은 주광, 보조광, 윤곽광으로 나눈다.
- 픽셀 비율은 2로 제한하고, 화면 밖이면 멈춘다. WebGL이 없으면 SVG나 정지 그림을 보여 준다.
- 외부 모델은 라이선스와 출처를 리소스에 적은 뒤에만 쓴다.

## 공식 문서
- Three.js: https://threejs.org/docs/ , https://threejs.org/examples/
- D3 곡선: https://d3js.org/d3-shape/curve , 보간: https://d3js.org/d3-interpolate
- SVG 그라디언트: https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/radialGradient
- 움직임 줄이기: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- 멈춤 제공 기준: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
