# CLAUDE.md — 프로젝트 개발 규칙

이 저장소의 코드를 작성·리뷰할 때 따르는 규칙이다. 정본 컨벤션은
[`docs/conventions/`](docs/conventions/) 16개 문서에 있고(먼저 `README.md`), 이 파일은 **이
프로젝트 스택에 맞춘 적용본 + 델타**다. 충돌 시 이 파일의 "스택 델타"가 우선한다.

## 스택

Vite · React 19 (**React Compiler 켜짐**) · TypeScript(strict) · Tailwind v4 ·
Radix(Dialog) · TanStack Query v5 · React Hook Form + Zod · axios · MSW v2 · Vitest + RTL.

## 컨벤션 전제와의 델타 (중요 — 여기부터 읽어라)

컨벤션은 **Next.js 16** 전제로 쓰였다. 이 프로젝트는 **Vite SPA**라 아래를 조정한다.

- **Next 전용 규칙은 해당 사항 없음**: Server Component / `"use client"` 경계 / `params await`
  / `<Image>` / `error.tsx`·`not-found.tsx` / `next/navigation`. → [`nextjs.md`](docs/conventions/nextjs.md)는
  참고만. 라우팅은 **React Router v7**, 404는 `*` 라우트, 에러 경계는 **`react-error-boundary`**.
- **렌더링 최적화는 [A] 경로**([`react-rendering.md`](docs/conventions/react-rendering.md)):
  React Compiler가 켜져 있으므로 **단순 값/핸들러에 수동 `useMemo`/`useCallback`/`memo`를 쓰지
  않는다.** 대신 **Rules of React를 지킨다**(조건/루프 안 훅 금지, 상태·props 직접 변이 금지,
  effect 의존성 명시). `eslint-plugin-react-compiler`가 위반을 잡는다.
- **React 19 — `ref`는 일반 prop**: `forwardRef` 쓰지 않는다. `({ ref, ...props })` 로 받는다.
- **MSW를 유지한다(컨벤션의 "목킹 안 함"과 배치되지만 정당)**: 과제 특성상 실제 백엔드가 없어
  `openapi.yaml` 계약 기반 MSW가 **요구사항이자 유일한 데이터 소스**다. 테스트도 같은 핸들러를
  재사용한다. → [`testing.md`](docs/conventions/testing.md)의 "목킹 안 함"은 이 프로젝트엔 적용하지 않는다.
- **shadcn 대신 자체 `components/ui`**: shadcn CLI를 깔지 않되, 그 구조(semantic 토큰 기반,
  Radix primitive 위에 래핑)를 따른다.

## 항상 지키는 핵심 (컨벤션 ⭐)

1. **상태 단일 책임 + colocation** ([`react-components-state.md`](docs/conventions/react-components-state.md) §0):
   한 컴포넌트는 자기 책임 상태만 소유. 상태는 쓰는 곳에 가깝게. 불필요한 리렌더는 결함으로 본다.
2. **UI ↔ 비즈니스 로직 분리** (§0-2): 세 층 —
   `feature/*/page`(컨테이너: 훅 호출+조립) · `feature/*/hooks`(비즈니스: 패칭·가공·도메인·뮤테이션)
   · `feature/*/sections`(프레젠테이션: props만 받아 그림). 조합 레벨 아래는 순수 UI.
3. **파생 상태 저장 금지**, **`useEffect`에서 렌더용 상태 set 금지**(🔴 무한렌더). 파생값은 렌더 중 계산.
4. **서버 상태 = TanStack Query**, 클라 상태와 구분. `useEffect + fetch` 금지. 뮤테이션 후 `invalidateQueries`.
5. **긴 리스트(100+) 가상화** (`@tanstack/react-virtual`) + 무한 스크롤.
6. **폼 = RHF + Zod**(스키마는 `feature/*/types`), 제출 버튼은 `formState.isValid`.
7. **디자인 토큰 경유**([`design-system.md`](docs/conventions/design-system.md)): 컴포넌트는 semantic 토큰만
   쓴다(primitive 직접 금지). 임의 간격/raw hex 금지. 클래스 병합 `cn()`, variant `tailwind-variants`.
8. **접근성**: 시맨틱 태그, 폼 `label`+`aria-describedby`, 모달/드롭다운은 Radix(포커스 트랩·Esc·복귀 내장).
9. **에러 2종 구분**([`error-handling.md`](docs/conventions/error-handling.md)): 예상된 에러(4xx·검증·빈 결과)는
   UI 흐름(query error·폼 에러·빈 상태)으로, 예상 못한 에러는 라우트 레벨 Error Boundary로.
10. **테스트는 동작 중심**, 비즈니스 로직(훅·서비스)에 집중. `getByRole` 우선.

## 폴더 구조 ([`architecture.md`](docs/conventions/architecture.md) 적용)

```
src/
├── app/                    # 라우터 · 프로바이더 · 레이아웃(GNB/LNB) · 가드 · 에러 경계 (Vite 진입)
├── feature/{name}/
│   ├── page/               # 컨테이너 컴포넌트 (훅 호출 + 조립)
│   ├── sections/           # 프레젠테이션 (순수 UI)
│   ├── hooks/              # 비즈니스 로직 (use*)
│   ├── services/           # 기능 전용 API 호출
│   └── types/              # 타입 · Zod 스키마
├── components/
│   ├── ui/                 # 원자 (Button, Input, Dialog) — Radix/semantic 토큰
│   └── composite/          # 조합 (FormField = Label+Input+Error)
├── stores/                 # 클라 전역 상태 (authStore) — slice + 선택적 구독
├── lib/                    # apiClient · queryClient · cn · 공용 유틸
├── mocks/                  # MSW (handlers = OAS 1:1)
└── shared/types/           # openapi-typescript 생성물
```

네이밍: 컴포넌트 `PascalCase`, 훅/서비스/유틸 `camelCase`. `any` 금지. 절대경로 `@/`.
새 컴포넌트 전에 `components/ui`·`composite`에서 재사용 가능한 것부터 찾는다(섣부른 추상화 금지, 3번째 중복에서 추출).
