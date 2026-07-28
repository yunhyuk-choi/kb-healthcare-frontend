# 구조 설계 · 추상화 (architecture.md)

## 재사용성보다 응집도를 우선한다

```text
응집도 > 재사용성
```

재사용 가능성이 낮은 컴포넌트를 "혹시 몰라서" 억지로 공용화하지 않는다. 함께 바뀌는 것은 함께 둔다. 잘못된 공용화는 한 곳을 고치면 엉뚱한 곳이 깨지게 만든다.

## Premature Abstraction(섣부른 추상화) 금지

처음부터 만능 컴포넌트를 설계하지 않는다.

```text
Bad:   UniversalInput · UniversalModal · UniversalTable (처음부터 만능)
Good:  필요해질 때 추출 (중복이 실제로 쌓이면 그때 공용화)
```

규칙: **세 번째 중복쯤에서 추출을 고민**한다. 한두 번 비슷하다고 바로 추상화하지 않는다.

## 폴더 구조 — feature 기반 + 공용 계층

기능 전용 코드는 `feature/{기능명}/` 아래로 응집시키고, 공용은 계층으로 나눈다.

```text
src/
├── feature/{기능명}/
│   ├── page/        # 페이지 루트 컴포넌트 (PascalCase)
│   ├── sections/    # 페이지 섹션 단위 (PascalCase)
│   ├── hooks/       # 기능 전용 훅 (camelCase, use*)
│   ├── services/    # 기능 전용 API 호출 (camelCase)
│   └── types/       # 타입 / Zod 스키마 (camelCase)
├── components/
│   ├── ui/          # 원자 단위 (Button, Input, Dialog ...) — shadcn/Radix 패턴
│   ├── commons/     # 공통 복합 컴포넌트
│   └── composite/   # ui를 조합한 표준 컴포넌트 (FormField = Label+Input+Error+Helper)
├── blocks/          # 재사용 블록 (Table, DnD 등)
├── hooks/           # 전역 훅
├── stores/          # 전역 스토어
└── lib/             # 유틸 · API 클라이언트
```

**새 컴포넌트 만들기 전에 위 계층에서 재사용 가능한 것을 먼저 확인한다.** 네이밍: 컴포넌트 `PascalCase`, 훅/서비스/유틸 `camelCase`. `any` 금지, 절대경로 임포트(`@/`).

> `composite` 계층이 응집도의 핵심이다. `FormField`처럼 자주 함께 쓰이는 조합은 ui에서 매번 조립하지 말고 여기서 표준화해 일관성을 강제한다.

> ★ 직접 더 채우세요
