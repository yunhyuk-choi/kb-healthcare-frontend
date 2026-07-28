# 코드 컨벤션 — 인덱스 (먼저 이 파일을 읽어)

이 폴더는 이 키트를 선물한 **프론트엔드 개발자의 검증 기준**입니다.
코드를 작성하거나 `code-reviewer`로 검수할 때는 여기 기준을 적용합니다.

## 두 사람의 역할

- **컨벤션 저자 = 선물한 사람.** 프론트엔드 개발자. 렌더링 비용·구조 설계·디자인 시스템에 깊다. → 아래 문서들은 이 사람이 실제로 파본 기준이다.
- **이 프로젝트 개발자 = 받는 사람.** AI를 능숙하게 다루고 개발도 여러 면에서 능숙하다. 다만 **프론트엔드 세부**는 저자가 좀 더 파봤다.

→ 검수의 목적은 "가르치기"가 아니라 **저자의 프론트엔드 기준을 동료에게 빌려주는 것**이다. 지적할 때는 잘난척이 아니라 **왜 이 기준인지 근거를 짧게** 곁들인다. 받는 사람이 이미 아는 일반 개념을 구구절절 설명하지 않는다. 백엔드/DB는 저자의 전문 영역이 아니므로 `fullstack-baseline.md`의 안전 기본값 수준에서만 본다.

> 스택 전제: **Next.js 16 + React 19 + React Compiler**, Tailwind v4, shadcn/Radix, TanStack(Query/Store/Form), Zod. 프로젝트 스택이 다르면 해당 문서를 조정한다. **버전에 따라 규칙이 갈리는 곳**(`react-rendering.md`, `nextjs.md`)은 문서 안에서 버전별 섹션으로 나눠 두었으니, 프로젝트 버전에 맞는 섹션을 본다.

> ⭐ **항상 최우선으로 보는 것:** `react-components-state.md`의 0번 — **상태 단일 책임**(한 컴포넌트에 책임과 무관한 상태를 몰아넣어 렌더 최적화를 막지 않기). 코드를 만들 때도, 검수할 때도 매번 체크한다.

## 리뷰 결과 분류

- 🔴 **반드시 고쳐야 함** — 보안 구멍, 데이터 손상, 크래시
- 🟡 **고치는 게 좋음** — 버그 가능성, 성능, 유지보수성
- 🔵 **참고** — 더 나은 방법 제안

각 지적에 (1) 무엇이 (2) 왜 (3) 어떻게 + 짧은 예시. 잘한 부분도 짚는다.

## 파일 지도 — 무엇을 볼 때 무엇을 읽나

| 검수/작성 대상 | 읽을 파일 |
|---|---|
| 항상 (모든 코드) | `general.md`, `review-checklist.md` |
| 핵심 철학 | `philosophy.md` |
| React 컴포넌트·상태 | `react-components-state.md` |
| 렌더링 / 최적화 (버전별 섹션) | `react-rendering.md` |
| Context | `react-context.md` |
| 전역 상태 / 데이터 패칭 | `state-and-data.md` |
| 리스트 / 폼 | `lists-and-forms.md` |
| Next.js | `nextjs.md` |
| 구조·폴더 설계 | `architecture.md` |
| 디자인 시스템·토큰·스타일링 | `design-system.md` |
| 테스트 / QA | `testing.md` |
| 에러 처리 / Error Boundary | `error-handling.md` |
| 접근성 | `accessibility.md` |
| 백엔드 / DB / 외부 API | `fullstack-baseline.md` |

> 받는 분께: 각 파일 끝의 `★ 직접 더 채우세요` 칸은 비워둬도 됩니다.
