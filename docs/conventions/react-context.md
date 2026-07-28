# React Context (react-context.md)

## Context는 전역 상태 관리 도구가 아니다

Context의 목적은 **Prop Drilling 제거**다. 전역 상태 저장소처럼 쓰지 않는다.
(여러 컴포넌트가 공유하는 변경 잦은 상태는 `state-and-data.md`의 전역 상태 라이브러리를 본다.)

## Context는 관심사별로 분리한다

```text
Bad:   GlobalContext (모든 걸 한 곳에)
Good:  AuthContext · ThemeContext · LocaleContext
```

한 덩어리 Context는, 그중 하나만 바뀌어도 구독하는 모든 컴포넌트를 리렌더시킨다.

## Provider value는 메모이즈한다

Provider의 `value`에 매 렌더마다 새 객체를 넣으면, 값이 그대로여도 모든 소비자가 리렌더된다.

```tsx
// Bad — 매 렌더마다 새 객체
<Provider value={{ user, login, logout }}>

// Good — 의존성이 바뀔 때만 새 객체
const value = useMemo(
  () => ({ user, login, logout }),
  [user]
);
<Provider value={value}>
```

> ★ 직접 더 채우세요
