# AI 세션 로그 (제출용)

> 이 문서는 과제를 AI(Claude Code, Claude Opus 4.8)와 진행한 세션의 **의사결정 기록**입니다.
> 요구사항의 "AI 활용 사실과 범위 명시" 취지에 맞춰, 사고 과정을 재현 가능한 형태로 남깁니다.
>
> **민감정보 마스킹**: 다음 항목은 의도적으로 제거/일반화했습니다 — 채용 담당자·제출자의 개인
> 이메일과 성명, 채용 공고의 토큰 포함 링크, 그리고 이 세션이 실행된 사내 에이전트 프레임워크의
> 내부 구성. 기술적 판단·대화 흐름은 그대로 보존했습니다.

---

## 1. 과제 이해

- 2차 **과제전형**. React@18/19 + TypeScript 필수, 그 외 라이브러리는 자유(단, 선택 근거가 평가 대상).
- 페이지: GNB/LNB, 대시보드(`/`), 로그인(`/sign-in`), 할 일 목록(`/task`), 상세(`/task/:id`), 회원정보.
- API는 별도 서버 없이 MSW 등 최소 방법으로 모킹하되 **구성 코드도 제출**. API 정의는
  `openapi.yaml`(OAS 3.1) 기준 우선.
- 색상은 토큰으로 관리, 폰트는 Pretendard. 프로덕션과 다른 가정은 주석으로 명시. AI 활용 시
  `AI_USAGE.md` 제출.

## 2. 채점 축 도출 (스택 선택을 지배하는 기준)

| 축                          | 근거                                                     |
| --------------------------- | -------------------------------------------------------- |
| 가상 스크롤 + 무한 스크롤   | "보이는 요소만 렌더" + "끝 도달 시 다음 페이지"           |
| 인증/토큰 라이프사이클      | OAS의 access/refresh 토큰, `/api/refresh`, 전 구간 401    |
| 폼 검증 + 접근성            | label 표기, 유효성 표시, 조건 충족 시에만 제출 활성화     |
| 디자인 토큰                 | "색상은 토큰으로 관리"                                    |
| 모킹 구성 코드 제출         | MSW 구성 코드 포함                                        |
| 판단 근거 문서화            | 라이브러리 선택마다 근거                                 |

## 3. 스택 결정과 근거

- **Vite + React 19 + TS(strict)** — SSR/SEO 요구가 없어 Next의 이점이 쓰이지 않음.
- **React Router v7** — 보호 라우트/404 표준.
- **TanStack Query v5** — `useInfiniteQuery` 가 무한 스크롤 요구와 일치, 삭제 후 캐시 무효화 일원화.
- **@tanstack/react-virtual** — 가변 높이 카드 가상 스크롤 + 무한 스크롤 결합.
- **axios + 인터셉터** — 401→refresh→재시도(단일 비행).
- **openapi-typescript** — OAS 단일 진실 원천, 런타임 코드 0.
- **react-hook-form + zod** — 제출 버튼 활성화 = `isValid`.
- **Tailwind CSS v4** — `@theme` 토큰이 색상 토큰 레이어 요구를 직역으로 충족 (사람이 최종 선택).
- **lucide-react** / **Pretendard(npm)** / **MSW v2** / **Vitest + RTL**.
- React 19 호환성 때문에 styled-components/emotion 계열은 배제.

## 4. 스펙에서 발견한 결정/모호 지점 → 처리

1. 토큰 저장: access=메모리, refresh=httpOnly 쿠키(가정). MSW 한계는 주석·문서화.
2. 비밀번호 규칙 충돌(본문 "영문+숫자" vs OAS `^[A-Za-z0-9]+$`) → OAS 우선 채택.
3. 회원정보 라우트 미지정 → `/profile`.
4. 대시보드 소스 → OAS `/api/dashboard`.
5. 상세 응답에 id 없음 → 삭제 확인 input은 URL `:id` 와 비교.
6. `TaskItem.status`(TODO/DONE) 노출 방식 → 구현 시 결정.
7. 로그아웃 엔드포인트 부재 → 클라이언트 토큰 폐기.
8. `page` required → 초기 로드부터 `page=1`.

## 5. 스캐폴딩 (initial commit 범위)

- 툴체인/설정(Vite·TS strict·Tailwind v4·ESLint flat·Prettier·Vitest·GitHub Actions CI).
- `openapi.yaml` 포함 + 타입 생성 파이프라인, MSW 서비스워커 초기화.
- 디자인 토큰(`src/shared/styles/theme.css`), 공통 UI(Button/Modal/TextField).
- axios 401→refresh 단일 비행 인터셉터, 토큰 스토어, React Query 프로바이더.
- 라우터/레이아웃(GNB/LNB, 로그인·회원정보 아이콘 토글)/인증 가드.
- MSW 핸들러(OAS 1:1) + 시드, 기초 테스트(tokenStore, sign-in/보호 엔드포인트).
- 페이지는 플레이스홀더 — 기능 구현은 다음 단계.

## 6. 진행 중 마주친 실무 이슈

- devDependencies 설치 시 `typescript-eslint` 가 TypeScript 최신(>=6.1)과 peer 충돌 →
  TypeScript를 `~5.9` 로 핀하여 해결.

## 7. 검증

- `npm run typecheck` / `build` / `lint` / `test` 통과 확인 후 커밋.
- MSW 응답이 OAS 스키마와 일치함을 핸들러 테스트로 확인.

_이후 페이지 기능 구현 단계의 기록은 진행하며 갱신합니다._
