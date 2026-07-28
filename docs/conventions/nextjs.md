# Next.js (nextjs.md)

> 기준: **Next.js 16 App Router + React 19**. 아래 규칙 위반은 빌드 실패 또는 패턴 오류로 이어진다.

## Server Component 우선, 경계는 말단(leaf)에서

기본은 **Server Component**다. `"use client"`는 꼭 필요할 때만, 그리고 **가능한 한 트리의 말단 컴포넌트**에 붙인다.

`"use client"`가 필요한 경우(이때만):
- 이벤트 핸들러(onClick 등), `useState`/`useEffect`/`useReducer`
- `useContext` (Context 소비)
- 브라우저 API(window, document, localStorage 등)

**`page.tsx`에 `"use client"`를 붙이지 않는다.** 페이지 전체 하위 트리가 클라이언트로 전환돼 Server Component 이점(서버 페칭, 번들 감소)을 통째로 잃는다. 인터랙션이 필요한 부분만 하위 컴포넌트로 분리해 거기에 붙인다.

## Next.js 16에서 바뀐 것들

- **`params`는 `Promise`다.** `const { id } = await params;`
- **`next/router` 금지.** App Router에서는 `next/navigation`(`useRouter`, `redirect` 등)을 쓴다.
- **`dynamic()`은 Client Component 파일(`"use client"`)에서 사용한다.** Server Component에서 `dynamic()`을 쓰지 않는다.
- `next/dynamic`은 내부적으로 Suspense를 처리하므로, 바깥에서 `<Suspense>`로 또 감싸지 않는다. **`loading` 옵션**을 쓴다.
  ```tsx
  const AdminDashboard = dynamic(
    () => import("@/feature/admin/AdminDashboard"),
    { ssr: false, loading: () => <Skeleton /> }
  );
  ```
- `ssr: false`는 **브라우저 전용 의존성**(window 등)을 가진 컴포넌트에 한해 App Router에서도 유효하다(hydration 에러 방지용). 그 외엔 불필요하게 쓰지 않는다.

## React 19 — ref는 일반 prop

`forwardRef`가 더 이상 필요 없다. `ref`를 그냥 props로 받는다.
```tsx
const Input = ({ ref, ...props }: InputProps & { ref?: React.Ref<HTMLInputElement> }) => (
  <input ref={ref} {...props} />
);
```
> React 18 이하 프로젝트라면 여전히 `forwardRef`를 쓴다.

## 데이터 페칭은 가능하면 서버에서

Server Component에서 `async/await`로 직접 가져오면 클라이언트 번들·요청 수가 준다. (클라이언트 서버 상태는 `state-and-data.md` 참고.)

## Layout · Streaming
- 중복 UI(헤더·사이드바)는 `layout.tsx`에.
- 점진적으로 보여도 되는 것(AI 응답, 대용량, 느린 API)은 Streaming.

## 성능
- **이미지**: LCP 영향 큰 이미지는 CSS `background-image` 대신 `<Image priority />`.
- **Dynamic Import**: 초기 렌더에 불필요한 무거운 것(Chart·Editor·Map)은 `dynamic()`으로 지연 로드.
- **Bundle Size**: 라이브러리 도입 전 번들 크기 / Tree Shaking / SSR 지원 여부 확인.

> ★ 직접 더 채우세요
