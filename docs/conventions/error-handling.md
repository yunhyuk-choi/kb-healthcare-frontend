# 에러 처리 · Error Boundary (error-handling.md)

## 두 종류의 에러를 구분한다 (핵심)

- **예상된 에러** (API 4xx, 검증 실패, 빈 결과, 권한 없음): **정상 UI 흐름으로 처리**한다. react-query의 `error` 상태, 폼 에러 메시지, 빈 상태 화면 등. Error Boundary로 보내지 않는다.
- **예상 못한 에러** (렌더 중 throw, 버그): **Error Boundary가 잡아** 화이트스크린(앱 전체 다운)을 막는다.

## Error Boundary 기본

- **렌더 단계 에러만 잡는다.** 이벤트 핸들러·비동기(`setTimeout`, `fetch().then`) 안의 에러는 **못 잡는다** → 거긴 `try/catch` 또는 react-query `onError`로 처리한다. (자주 오해하는 지점)
- **경계를 의미 있는 곳에 둔다:**
  - 라우트/페이지 레벨 — 한 페이지가 죽어도 앱 전체·헤더·내비는 살아있게.
  - 위험한 위젯 주변 — 서드파티 차트/지도/에디터 등 일부가 깨져도 나머지 화면은 유지.
- **fallback UI + 복구 경로**를 준다(다시 시도/리셋 버튼). 사용자에겐 친절한 메시지만, **스택 트레이스·내부 정보는 노출 금지**(보안). 실제 에러는 로깅 서비스(예: Sentry)로 보낸다.

## 이 스택에서 (Next.js App Router)

- 세그먼트별 **`error.tsx`** (그리고 루트 **`global-error.tsx`**)가 관용적 방법이다. `not-found.tsx`로 404 처리.
- 클라이언트 컴포넌트 내부 경계는 **`react-error-boundary`** 라이브러리가 편하다. **Suspense와 조합**해 로딩+에러를 함께 처리한다.

> ★ 직접 더 채우세요
