# 디자인 시스템 · 스타일링 (design-system.md)

스타일링·토큰 규율은 작은 프로젝트에도 바로 도움이 된다. 패턴 문서·ADR은 프로젝트가 커질 때 챙기면 되는 선택 사항이다.

## 1. 토큰은 3계층으로 설계한다

```text
Primitive          →   Semantic              →   Component
(raw 값)               (의미)                    (구체 용도)
blue-500: #3B82F6  →   --color-primary       →   --button-bg-primary
gray-900: #111827  →   --color-text          →   --input-text-color
```

- **컴포넌트에서 primitive를 직접 쓰지 않는다. 항상 semantic을 거친다.** 그래야 "primary를 보라색으로" 같은 변경이 한 줄로 끝난다. (shadcn/ui 구조가 이걸 따르니 깨지 말고 확장한다.)
- 텍스트 컬러는 의미 단위로 충분히 쪼갠다(`text-primary/secondary/muted/disabled`, `border-default/strong` ...). 큰 프로젝트는 텍스트 컬러만 5~7단계가 필요해진다.
- **간격은 4 또는 8 기반 스케일로 고정.** `mt-[13px]` 같은 임의 값 금지. 허용하기 시작하면 무너진다.
- radius · shadow · **z-index**도 토큰화. z-index는 특히 중요 — modal/dropdown/tooltip/toast가 쌓이면 정해진 레이어 없이는 지옥이 된다.

## 2. 스타일링 (Tailwind v4 기준)

- Tailwind v4 문법. v3 혼용 금지.
- 클래스 병합은 `cn()`(tailwind-merge) 필수. variant는 `tailwind-variants` 또는 CVA.
- 인라인 스타일 금지.

## 3. 재사용 컴포넌트는 한곳에 모으고, 만들기 전에 먼저 찾는다

공통 컴포넌트는 `components/ui`(원자) · `components/composite`(조합)에 모은다. **새로 만들기 전에 거기 있는지 먼저 확인**해서 중복을 막는다. (스토리북 같은 카탈로그 도구는 이 규모에선 불필요 — 폴더 구조로 충분하다.)

## 4. 패턴 문서를 별도로 둔다 (`docs/patterns.md`)

컴포넌트 문서와 별개로, **반복되는 UI 구조의 결정**을 기록한다: 폼 페이지 레이아웃, 리스트+디테일, 빈 상태, 로딩(스켈레톤 범위), 에러(인라인 vs 전체), 데이터 테이블(정렬·필터·페이지네이션 위치), 모달 vs 별도 페이지 기준. 패턴이 없으면 비슷한 화면을 매번 다르게 만들게 된다.

## 5. ADR을 가볍게 남긴다 (`docs/decisions/`)

"왜 Zod를 쓰고 Yup을 안 쓰지?" 같은 결정을 6개월 뒤엔 까먹는다. 한 페이지짜리로 충분하다.

```text
## 결정: 폼 검증은 Zod + (RHF 또는 TanStack Form)
날짜: 2026-05-14
배경: Zod / Yup / Valibot 후보
선택 이유: 타입 추론 강력, 폼 라이브러리와 통합 좋음
대안: Valibot은 번들 작지만 생태계 작음
```

> ★ 직접 더 채우세요
