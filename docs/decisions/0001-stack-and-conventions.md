# 결정: 스택 및 개발 컨벤션 적용

날짜: 2026-07-28

## 배경

프론트엔드 과제. React 18/19 + TypeScript 필수, 그 외 라이브러리는 자유(선택 근거가 평가 대상).
별도 제공된 개발 컨벤션(`docs/conventions/`, Next.js 16 전제)을 이 프로젝트에 적용해야 함.

## 결정

- **빌드/런타임**: Vite 8 + React 19 + TypeScript(strict). SSR/SEO 요구가 없어 Next를 쓰지 않음
  → 컨벤션의 Next 전용 규칙은 스택 델타로 대체(`CLAUDE.md` 참조).
- **React Compiler 켬**: 컨벤션이 전제하는 [A] 경로. `@rolldown/plugin-babel` + `reactCompilerPreset`
  로 활성화, `eslint-plugin-react-compiler`로 Rules of React 위반 감지. 수동 memo 노이즈 제거.
- **서버 상태 = TanStack Query v5**, 폼 = React Hook Form + Zod, 가상화 = @tanstack/react-virtual.
- **스타일 = Tailwind v4**: `@theme` 토큰(Primitive→Semantic 2계층 + z-index) 단일 원천,
  `cn()`(tailwind-merge) + `tailwind-variants`. 인라인 스타일/raw hex 금지.
- **모달 = Radix Dialog**: 포커스 트랩·Esc·복귀·aria 내장(직접 구현 지양).
- **API 모킹 = MSW v2**: 과제에 실제 백엔드가 없어 `openapi.yaml`(OAS 3.1) 계약 기반 모킹이
  요구사항이자 유일한 데이터 소스. 컨벤션의 "테스트에 목킹 안 함" 지침은 이 프로젝트엔 미적용.

## 대안

- **Next.js**: App Router/서버 컴포넌트 이점이 이 과제에 쓰이지 않고, MSW·토큰 처리 설명 부담만 증가 → 제외.
- **React Compiler 끔([B])**: 유효하나, 저자 상정 스택과 어긋나고 수동 memo 규율이 늘어 채택하지 않음.
- **styled-components/emotion**: React 19 마찰·런타임 비용(가상 스크롤 상성) → 제외.

## 영향

- 폴더 구조가 feature 기반(`feature/*/{page,sections,hooks,services,types}`) + 공용 계층으로 정리됨.
- UI/비즈니스 로직 분리(훅+컨테이너+프레젠테이션)를 전 기능에 적용.
