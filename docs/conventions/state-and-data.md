# 전역 상태 · 데이터 패칭 (state-and-data.md)

## 서버 상태와 클라이언트 상태를 구분한다

성격이 다르므로 같은 도구로 다루지 않는다.

```text
서버 상태 (서버가 원본, 캐시·동기화 필요)   → TanStack Query (React Query) · SWR
클라이언트 상태 (UI 토글, 폼, 선택값 등)     → TanStack Store · Zustand · Context
```

## 서버 상태가 필요하면 — `@tanstack/react-query`를 도입한다 ⭐

서버에서 받아오는 데이터(목록, 상세, 사용자 정보 등)를 프론트에서 다룬다면 **raw `fetch`만으로 때우지 말고 `@tanstack/react-query`(또는 SWR)를 도입**한다. 캐싱·중복요청 제거·재시도·동기화를 라이브러리에 맡겨야 최적화가 된다.

```text
Bad:   컴포넌트에서 fetch 직접 호출 + useState로 보관       (캐시 없음, 매번 재요청)
Good:  @tanstack/react-query 로 캐싱·동기화 위임
```

### 도입 여부는 Claude가 판단한다 (사용자가 묻지 않아도)

받는 사람이 "react-query를 써야 하나"를 스스로 판단하기 어렵다. 그러니 **코드를 만들 때 Claude가 먼저 판단**해서, 아래에 해당하면 자동으로 도입·세팅을 제안하고 그 패턴으로 작성한다:

- 같은 서버 데이터를 **여러 화면/컴포넌트에서 반복 조회**한다
- **리스트/목록**을 불러온다 (특히 페이지네이션·무한스크롤·필터)
- 데이터가 자주 바뀌어 **갱신·재요청**이 필요하다
- 생성/수정/삭제 후 **목록을 다시 맞춰야** 한다 (mutation → invalidate)

> 반대로 한 번 쓰고 마는 단순 정적 데이터, 또는 Server Component에서 서버 페칭으로 끝나는 경우엔 굳이 도입하지 않는다. (아래 "어디서 페칭하나" 참고)
> 도입할 때는 왜 도입하는지 한 줄로 설명하고, 처음이면 `QueryClientProvider` 세팅도 같이 만들어 준다.

## 캐시는 서버 상태 라이브러리에 맡긴다

서버 데이터를 `useState`로 직접 들고 캐싱·갱신을 손으로 짜지 않는다. 로딩/에러/리패치/무효화를 직접 만들면 버그의 온상이 된다.

```text
Bad:   useState + 직접 캐싱
Good:  TanStack Query에 위임 (캐싱·재요청·동기화)
```

## 어디서 페칭하나 / 데이터 페칭 패턴

```tsx
// ✅ Server Component — async/await 직접
export default async function Page() {
  const data = await fetchData();
  return <Component data={data} />;
}

// ✅ 클라이언트 서버 상태 — TanStack Query (구조화된 queryKey + staleTime)
const { data, isLoading, error } = useQuery({
  queryKey: ["catalog", "list", { page, filter }],
  queryFn: () => fetchCatalogList({ page, filter }),
  staleTime: 1000 * 60 * 5,
});

// ✅ mutation 후 관련 쿼리 invalidate
const mutation = useMutation({
  mutationFn: (id: string) => deleteItem(id),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["catalog", "list"] }),
});
```

- **`useEffect + fetch` 조합 금지.** 위 패턴으로 대체한다.
  ```tsx
  useEffect(() => { fetch("/api/data").then(/* ... */); }, []); // ❌
  ```
- API 호출 코드는 `lib/` 또는 `feature/*/services/`에 분리한다(컴포넌트에 직접 박지 않는다).

## 클라이언트 전역 상태 — Slice 분리 + 선택적 구독

라이브러리(TanStack Store / Zustand 등)와 무관하게 원칙은 같다:

- 하나의 거대 스토어에 모든 상태를 넣지 않는다 → 도메인별 slice(`authStore` · `themeStore` · `chatStore`).
- **필요한 조각만 구독**한다. 전체 구독은 무관한 변경에도 리렌더된다.
  ```tsx
  const user = useStore((s) => s.user);  // ✅ user 바뀔 때만
  const state = useStore();              // ❌ 무엇이 바뀌어도 리렌더
  ```

> 참고: 검수 시 라이브러리 선택 자체보다 위 원칙(서버/클라 분리, 캐시 위임, 선택적 구독, useEffect+fetch 금지)을 본다.

> ★ 직접 더 채우세요
