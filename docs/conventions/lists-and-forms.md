# 리스트 · 폼 (lists-and-forms.md)

## 긴 리스트는 Virtualization(가상화)을 쓴다

화면 밖 항목까지 전부 DOM으로 그리면 메모리·렌더 비용이 폭증한다. 보이는 것만 그린다.

```text
적용 기준: 대략 100개 이상
권장:      @tanstack/react-virtual · react-window
```

## Infinite Scroll + Virtualization 조합

긴 목록을 다루는 핵심 패턴.

```text
초기 20개 로드
  ↓ 스크롤
20개 추가 로드
  ↓
화면 밖 아이템은 Virtualization으로 DOM에서 제외
```

효과: 네트워크 비용 ↓, DOM 수 ↓, 메모리 ↓.

## 폼: Controlled Input 남용 금지

모든 입력을 `useState`로 제어하면 키 입력마다 리렌더가 돈다.

```text
Bad:   모든 입력 = useState
Good:  React Hook Form 사용
```

### 대규모 폼 (수십~수백 개 입력)

```text
폼 라이브러리(React Hook Form 또는 TanStack Form) + Uncontrolled 방식을 우선 고려
```

### 검증
- 스키마 검증은 **Zod**로. 스키마는 `feature/*/types/`에 둔다.
- 프론트 검증은 UX용일 뿐 — 진짜 검증은 서버에서도 한다(`fullstack-baseline.md`).

> ★ 직접 더 채우세요
