# React 컴포넌트 · 상태 (react-components-state.md)

## 0. ⭐ 단일 책임 원칙 — 상태 관점 (가장 자주 어기는 것, 항상 체크)

> **이 프로젝트에서 가장 중요하게 보는 규칙.** 코드를 **만들 때도, 검토할 때도** 매번 점검한다.

AI로 프론트를 만들면 한 컴포넌트가 **자기 책임과 무관한 상태까지 잔뜩 떠안는** 패턴이 자주 나온다. 이러면 상태 하나만 바뀌어도 거대한 서브트리가 통째로 리렌더되고, **렌더 최적화 자체가 불가능해진다.** 동작은 맞아도 결함으로 본다.

**원칙: 한 컴포넌트는 자기 책임에 속한 상태만 소유한다.**

```tsx
// ❌ Bad — 한 컴포넌트가 모든 상태를 떠안음
function Dashboard() {
  const [search, setSearch] = useState("");        // 검색바 책임
  const [selectedRow, setSelectedRow] = useState(); // 테이블 책임
  const [isModalOpen, setIsModalOpen] = useState(); // 모달 책임
  const [theme, setTheme] = useState("light");      // 전역 책임
  // → search 한 글자 칠 때마다 테이블·모달·전체가 전부 리렌더
}

// ✅ Good — 상태를 책임 단위로 분산, 쓰는 곳에 가깝게
function Dashboard() {
  return (
    <>
      <SearchBar />     {/* search 상태는 여기서 소유 */}
      <DataTable />     {/* selectedRow는 여기서 소유 */}
      <CreateModal />   {/* isModalOpen은 여기서 소유 */}
    </>
  );
}
```

**체크 순서:**
1. 이 상태가 **누구의 책임**인가? → 그 책임을 가진 컴포넌트로 내린다(colocation).
2. 이 상태가 바뀌면 **무엇이 리렌더되나?** → 책임과 무관한 게 같이 리렌더되면 분리 신호.
3. 정말 여러 곳이 공유하는 상태만 위로 올린다(그조차 Context/스토어 분리 + 선택적 구독).

> 이 원칙을 먼저 지키면 memo 같은 미세 최적화의 필요 자체가 줄어든다. 구조가 먼저, 메모이제이션은 나중이다.

---

## 0-2. ⭐ UI 로직과 비즈니스 로직을 철저히 분리한다

> 이 프로젝트에서 가장 중요하게 보는 규칙 중 하나. **렌더(UI) 컴포넌트 안에 실제 비즈니스 로직을 두지 않는다.**

세 층으로 나눈다:

```
조합(컨테이너) 컴포넌트   ← 훅을 호출해 데이터·핸들러를 얻고, UI 컴포넌트에 props로 내려 조립
  ├─ 커스텀 훅 (use*)     ← 비즈니스 로직: 데이터 패칭(react-query)·가공·상태 전이·도메인 규칙·외부 연동
  └─ 프레젠테이션 컴포넌트 ← UI 로직만: 받은 props를 그리고, 이벤트를 콜백으로 위로 올림
```

**조합 레벨 아래(프레젠테이션)는 순수 UI여야 한다.** 비즈니스 로직은 모두 커스텀 훅으로 빠져 있어야 한다.

```tsx
// ❌ Bad — 한 컴포넌트에 패칭·가공·도메인 규칙·렌더가 다 섞임
function UserList() {
  const { data } = useQuery(/* ... */);
  const active = data?.filter(u => u.status === "ACTIVE" && !u.blocked); // 도메인 규칙
  const onDelete = async (id) => { await api.delete(id); /* ... */ };     // 비즈니스 로직
  return <ul>{active?.map(/* ... */)}</ul>;
}

// ✅ Good — 비즈니스 로직은 훅, 렌더는 순수 컴포넌트, 조합 레벨이 잇는다
function useActiveUsers() {                 // 비즈니스 로직
  const { data, isLoading } = useUsersQuery();
  const users = useMemo(() => data?.filter(u => u.status === "ACTIVE" && !u.blocked) ?? [], [data]);
  const { mutate: remove } = useDeleteUser();
  return { users, isLoading, remove };
}

function UserListContainer() {              // 조합 레벨: 훅 호출 + 조립
  const { users, isLoading, remove } = useActiveUsers();
  return <UserList users={users} isLoading={isLoading} onDelete={remove} />;
}

function UserList({ users, isLoading, onDelete }: UserListProps) {  // 순수 UI
  if (isLoading) return <Skeleton />;
  if (!users.length) return <EmptyState />;
  return <ul>{users.map(u => <UserRow key={u.id} user={u} onDelete={onDelete} />)}</ul>;
}
```

이득: 훅은 단위 테스트, UI는 props만으로 확인 / UI 재사용 / 렌더 최적화 / 책임이 한눈에. (폴더는 `feature/*/hooks` = 로직, `feature/*/sections`·`page` = UI, `services` = API.)

**예외(어쩔 수 없는 경우 — 억지로 쪼개지 않는다):**
- 사소한 로컬 UI 상태(열림/닫힘 토글, hover, 인풋 포커스)와 단순 표시용 포맷팅(날짜·통화 변환)은 컴포넌트 안에 있어도 된다. 이건 "UI 로직"이지 비즈니스 로직이 아니다.
- 분리해도 의미 없을 만큼 작은 컴포넌트.

즉 빼야 하는 건 **도메인 규칙·데이터 패칭/가공·상태 전이·외부 연동** 같은 "실제 비즈니스 로직"이다. 이게 렌더 컴포넌트 본문에 보이면 커스텀 훅으로 분리하고 조합 레벨을 둔다.



이름만 봐도 무슨 책임을 지는지 드러나야 한다.

```text
Good:  Header · Sidebar · UserCard · CommentItem
Bad:   Section · Wrapper · Container2
```

분리의 기준은 "재사용"이 아니라 "책임"이다. 의미 없는 래퍼 분리는 구조만 복잡하게 한다.

## 2. 상태는 가능한 한 아래로 내린다 (colocation)

```text
Bad                      Good
App                      App
 └ 모든 상태 보유          └ UserSection
                              └ UserCard (필요한 상태를 여기서 보유)
```

상태를 쓰는 곳에 가깝게 두면 **리렌더링 범위가 줄어든다.** 무지성 전역 상태 끌어올리기 금지.

## 3. Derived State(파생 상태)를 저장하지 않는다

원본으로부터 계산 가능한 값은 상태로 저장하지 않는다. 저장하면 원본과 어긋나는 버그가 생긴다.

```tsx
// Bad — 원본과 따로 노는 상태가 생김
const [filteredUsers, setFilteredUsers] = useState([]);

// Good — 원본에서 계산
const filteredUsers = useMemo(() => users.filter(/* ... */), [users]);
```

## 3-1. ⛔ useEffect 안에서 렌더용 상태를 set 하지 않는다 (🔴 하드 금지)

가장 흔한 안티패턴이자 **무한 렌더의 주원인**이다. React 공식 문서 *"You Might Not Need an Effect"*에서도 지양한다. effect는 렌더 후 실행되는데 거기서 상태를 set하면 → 또 렌더 → 그 값이 의존성에 걸리면 무한 루프, 아니면 최소한 매번 두 번씩 렌더된다.

**금지(절대 쓰지 않는다):**
```tsx
// ❌ 파생 상태를 effect로 set — 불필요한 더블 렌더, 무한 루프 위험
const [fullName, setFullName] = useState("");
useEffect(() => { setFullName(`${first} ${last}`); }, [first, last]);

// ❌ effect가 set한 상태가 또 다른 effect를 트리거하는 체인
// ❌ prop이 바뀌면 effect로 state를 맞추는 패턴
```

**대신:**
```tsx
// ✅ 파생값은 렌더 중 계산 (필요하면 useMemo)
const fullName = `${first} ${last}`;

// ✅ 사용자 액션으로 인한 상태 변화는 이벤트 핸들러에서
// ✅ prop 변화로 컴포넌트를 리셋해야 하면 key prop 사용
```

**그럼 useEffect는 언제 쓰나? — 오직 "React 바깥 시스템과의 동기화"뿐이다.** 커스텀 훅은 effect의 대체가 아니라 그 effect를 감싸는 포장이다(훅 안에 effect가 들어간다). 그리고 동기화 대부분은 effect를 직접 쓰기보다 더 나은 도구가 있다:

- **외부 스토어 구독** → useEffect로 직접 짜지 않는다. 스토어 라이브러리의 셀렉터 훅을 쓰거나 `useSyncExternalStore`. (Zustand·TanStack Store 등은 이미 내부에서 그걸 쓴다.)
- **데이터 패칭** → react-query / 서버 컴포넌트 (state-and-data.md). effect 대상 아님.

진짜로 effect가 필요한 **잔여 케이스**(이때만 OK, 그리고 이름 있는 커스텀 훅으로 감싼다):
- 브라우저 이벤트 리스너 (resize·scroll·pointer·keydown·visibility·online)
- 옵저버 (Resize / Intersection / Mutation)
- 비-React 명령형 위젯·라이브러리 연결 (지도·차트·플레이어 등), WebSocket/EventSource/타이머
- DOM 측정 (`useLayoutEffect` + set)

이 경우에도 **async·비즈니스 로직은 effect 밖으로** 뺀다(effect 콜백은 async가 될 수 없다 — 안에서 호출만). 즉 금지 대상은 "**렌더로 계산 가능한 값을 effect로 set**"하는 모든 경우이고, 허용은 "**바깥 명령형 시스템과의 동기화**"로 한정된다.

## 4. 컴포넌트 작성 규칙

- **함수형 컴포넌트만** 쓴다(클래스 금지). Props는 `interface`로 명시한다.
- **로딩 / 에러 / 빈 상태를 항상** early return으로 처리한다.
  ```tsx
  export const DataList = ({ data, isLoading, error }: DataListProps) => {
    if (isLoading) return <DataListSkeleton />;
    if (error) return <ErrorMessage error={error} />;
    if (!data?.length) return <EmptyState />;
    return <ul>{data.map((item) => <DataItem key={item.id} item={item} />)}</ul>;
  };
  ```
- 접근성: 의미에 맞는 태그(`<button>` vs `<div onClick>`), 필요한 `aria-*`, 폼 요소엔 `label`.
- `key`에 **배열 인덱스를 쓰지 않는다**(추가·삭제·정렬 시 버그). 안정적 id를 쓴다.

> ★ 직접 더 채우세요 — 폴더 구조 / 파일 네이밍 규칙 등
