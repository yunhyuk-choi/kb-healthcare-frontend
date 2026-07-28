# React 렌더링 최적화 (react-rendering.md)

> **버전에 따라 "어떻게"가 다르다.** 프로젝트의 React 버전을 먼저 확인하고 해당 섹션을 따른다.
> 원칙(philosophy.md)은 버전 무관이다: **측정 가능할 때만 최적화한다.**

## 어느 섹션을 볼지 (먼저 확인)

| 환경 | 따를 섹션 | 확인 방법 |
|---|---|---|
| React 19 + React Compiler | **[A]** | `package.json`에 `babel-plugin-react-compiler`, 또는 Next 설정에 `reactCompiler: true` |
| React 19 (Compiler 미사용) / React 18 이하 | **[B]** | 위 설정이 없음 |

---

## [A] React 19 + React Compiler

React Compiler는 **Rules of React를 지키는 코드**에 한해 `useMemo`/`useCallback`/`memo` 상당의 최적화를 **컴파일 타임에 자동 적용**한다. 컴포넌트 전체가 아니라 **값(value) 단위**로, 바뀐 의존성에 걸린 표현식만 재계산한다.

- **단순 값/핸들러에 수동 `useMemo`·`useCallback`을 감싸지 않는다.** Compiler가 이미 한다. 중복 래핑은 노이즈다.
  ```tsx
  // ❌ 불필요 — Compiler가 처리
  const value = useMemo(() => count + 1, [count]);
  const onClick = useCallback(() => doThing(id), [id]);
  ```
- 수동 메모이제이션은 **Compiler가 못 잡는 경우 + Profiler로 확인된 경우에만**.
- `map` 같은 순수 렌더 변환도 `items`가 그대로면 Compiler가 재사용한다. 손으로 감싸지 않는다.

### Compiler가 일하게 하려면 — Rules of React 준수 (위반 시 해당 컴포넌트 최적화를 조용히 포기함)
```tsx
// ❌ 조건/루프 안에서 훅 호출
if (cond) { const [s, setS] = useState(false); }
items.forEach(() => { const r = useRef(null); });

// ❌ 상태·props 직접 변이(mutate)
items.push(newItem);                       // 상태 직접 변이
function C({ data }) { data.items.push(x); } // props는 읽기 전용

// ✅ 불변성 유지
setItems(prev => [...prev, newItem]);
setItems(prev => prev.filter(i => i.id !== id));
setItems(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i));

// ❌ useEffect 의존성 배열 누락
useEffect(() => { fetchData(id); });
// ✅ 명시 + 필요 시 cleanup
useEffect(() => {
  const sub = subscribe(id);
  return () => sub.unsubscribe();
}, [id]);
```

### 확인
React DevTools **Components 탭**에서 최적화된 컴포넌트에 **Memo 뱃지(✨)**가 뜬다. (별도 "Compiler" 탭은 없다.) `"use no memo"`를 붙였다 떼며 뱃지 변화로 역확인 가능.

---

## [B] React 18 이하 / Compiler 미사용

자동 메모이제이션이 없으므로 **수동 규율**이 살아난다. 근거가 있을 때만 적용한다(남발 금지, 필요한데 누락도 금지).

### React.memo
- **쓰는 경우**(둘 중 하나 이상): 렌더 비용이 큼 / 동일 props로 자주 렌더됨.
- **안 쓰는 경우**: `Button`·`Icon`·`Text`처럼 매우 가벼운 컴포넌트(memo 비용이 이득보다 큼).

### useMemo
- 정렬·필터 등 **비싼 계산** 캐싱. 단순 연산(`count + 1`)은 캐싱하지 않는다.

### useCallback
- **`React.memo`된 자식에게 함수를 props로 넘길 때만.** 그 외엔 의존성 배열 관리 부담만 늘어 남용 금지.

---

## 공통 (버전 무관)

- **불필요한 렌더링은 결함으로 본다**(philosophy.md). 화면이 맞게 나와도 렌더가 과하면 고친다.
- 리스트 `key`에 배열 인덱스를 쓰지 않는다.
- 가장 큰 레버는 미세 최적화가 아니라 **구조**다 → `react-components-state.md`의 상태 단일 책임 원칙을 먼저 본다. 구조가 틀리면 어떤 메모이제이션도 늦다.

> ★ 직접 더 채우세요
