# UI 패턴 결정 (patterns.md)

반복되는 화면 구조의 결정을 기록한다(design-system.md §4). 비슷한 화면을 매번 다르게 만들지 않기 위함.

## 페이지 구성 (3층)

모든 기능은 동일하게 나눈다.

- `feature/*/page/*Page.tsx` — **컨테이너**. 훅을 호출하고 로딩/에러/빈 상태를 분기, 프레젠테이션에 props로 조립.
- `feature/*/sections/*` — **프레젠테이션**. props만 받아 그린다. 데이터/도메인 로직 없음.
- `feature/*/hooks/*` — **비즈니스 로직**. 패칭(react-query)·가공·뮤테이션·도메인 규칙.

## 로딩 / 에러 / 빈 상태

컨테이너에서 `body` 변수로 분기(early-return 대신 heading은 유지):

```
isLoading            → <Spinner />
isError              → <ErrorState onRetry={refetch} />   (예상된 에러: query error를 UI로)
empty(length === 0)  → <EmptyState />
else                 → <Section data />
```

- **예상된 에러**(4xx·검증·빈 결과)는 위처럼 UI 흐름으로. **예상 못한 렌더 에러**만 라우트 레벨
  `ErrorBoundary`(AppLayout에서 Outlet을 감쌈)로. → error-handling.md.

## 리스트 + 상세

- 목록: `/task` — 가상 스크롤(react-virtual) + 무한 스크롤(useInfiniteQuery). 카드 클릭 → `/task/:id`.
- 상세: `/task/:id` — 404는 "목록으로" 버튼이 있는 전용 화면(`TaskNotFound`).
- 삭제 후: 리스트 쿼리 invalidate → `/task`로 redirect.

## 모달 vs 별도 페이지

- 짧은 확인/입력(삭제 확인, 에러 알림) → **모달(Radix Dialog)**.
- 독립 흐름(로그인, 상세) → **별도 라우트**.
- 삭제 확인 모달의 입력값 리셋: 부모가 `key`로 remount(파생 상태 effect-set 금지 규칙 준수).

## 폼

- RHF + Zod(`mode: 'onChange'`), 제출 버튼은 `formState.isValid`로 활성/비활성.
- 필드는 `FormField`(composite) = Label + 컨트롤 + Error/Helper. 에러는 색이 아닌 텍스트 + `role="alert"` + `aria-describedby`.

## 토큰 / 스타일

- 색·radius·z-index는 `src/app/theme.css`의 semantic 토큰만 사용. 컴포넌트에서 raw hex/임의 간격 금지.
- variant는 `tailwind-variants`(Button), 클래스 병합은 `cn()`.
