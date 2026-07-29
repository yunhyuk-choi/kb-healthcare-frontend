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

## 8. 개발 컨벤션 적용 + 기능 구현 (2차)

제공된 `conventions/` 16개 문서를 읽고 이 프로젝트 스택에 맞춰 적용했다. 원본은 `docs/conventions/`로
복사, 적용본은 `CLAUDE.md`에 정리(스택 델타 포함).

**사람이 결정한 것**: React Compiler 켬(컨벤션 상정 [A] 경로), 컨벤션을 CLAUDE.md + docs/conventions
양쪽에 반영.

**스택 델타(컨벤션 전제 Next 16 → 이 프로젝트 Vite)**:
- Next 전용 규칙(Server Component·`params await`·`error.tsx` 등)은 미적용, 라우팅은 React Router,
  에러 경계는 `react-error-boundary`.
- 렌더 최적화 [A]: React Compiler(`@rolldown/plugin-babel` + `reactCompilerPreset`, Vite 8/oxc 환경).
  수동 memo 없이 Rules of React 준수 + eslint 플러그인.
- React 19 `ref`는 일반 prop(`forwardRef` 제거).
- MSW 유지: 과제에 실제 백엔드가 없어 목킹이 요구사항 → 컨벤션의 "테스트 목킹 안 함"은 미적용.

**적용한 핵심 규칙**: UI/비즈니스 로직 3층 분리(hooks/page/sections), 상태 단일 책임·colocation,
디자인 토큰 Primitive→Semantic 2계층 + `cn()`/`tailwind-variants`, Radix Dialog(a11y), TanStack Query
위임(무한쿼리·invalidate), 가상화(react-virtual), 폼 RHF+Zod, 라우트 레벨 Error Boundary.

**구현**: 대시보드 · 로그인(폼 검증·에러 모달) · 할 일 목록(가상+무한 스크롤) · 상세(404·삭제 확인
모달·redirect) · 회원정보.

**실무 이슈**: Vite 8 + `@vitejs/plugin-react` 6은 oxc 기반이라 `react({babel})`가 없음 →
`@rolldown/plugin-babel` + `reactCompilerPreset`로 React Compiler 연결. jsdom 테스트에서 MSW는 요청을
jsdom origin(`localhost:3000`)으로 해석 → 테스트 fetch/axios를 같은 origin으로 맞춤.

**검증(2차)**: 타입 0 에러 · lint 0 에러(경고 3: Fast Refresh 2 + 가상화 컴포넌트 compiler skip 1) ·
테스트 17개 통과 · 빌드 성공(번들에 React Compiler 산출물 확인).

## 9. 이후 개선 (3차) — v0.1.0 → v0.2.0

> 이 문서는 자동 갱신이 아니라 마일스톤마다 사람이 갱신한다(전 이력은 git 커밋에 남음).

- **UX**: 사이드바 로그아웃 버튼(로그인 반복 테스트용, 토큰·쿼리캐시·목 쿠키 정리), 할 일 카드
  `cursor-pointer`(Tailwind v4가 버튼 기본 커서를 default로 두는 점 보정).
- **소개 문서**: 지원자가 직접 만든 오케스트레이션 프레임워크 `ai-dlc-orchestrator` 소개 + GitHub 링크
  (`docs/ai-dlc-orchestrator.md`).
- **Lighthouse 개선(프로덕션 유효)**: 인증 부트스트랩을 첫 페인트 크리티컬 패스에서 제거(렌더 후 백그라운드
  실행 + `authStore.isReady()` 가드), 라우트 기반 코드 스플리팅(React.lazy) — 메인 청크 203kB→64kB gzip.
  접근성 대비(배지 색), heading-order(TaskCard h3→span), SEO(meta description·robots.txt).
- **요구사항 체크리스트 검증**: `requirement.md` 전 항목을 동작 테스트로 실측(28 tests). 미검증 항목
  (가상 스크롤·카드 클릭 이동·삭제 플로우·상세/404·대시보드 매핑·회원정보·GNB 토글·카드 title/memo)에
  회귀 테스트 추가 + 테스트 격리(`resetDb`) + `docs/REQUIREMENTS-CHECKLIST.md` 문서화.
  → 이슈 #1 등록 후 PR #2로 머지·닫음(GitHub API, gh 미설치 환경).

## 10. 추가 기능 개발 (4차) — v0.2.0 → v0.3.0

오케스트레이터(메인)가 이슈 등록·브랜치·PR·머지·검증을 맡고, 각 기능 구현은 **서브 에이전트에 위임**
(프로젝트 `CLAUDE.md`/컨벤션 준수). 매 기능마다 요구사항 체크리스트와 대조해 회귀 방지.

- 순서(직렬, 파일 충돌·의존성 근거): #4 API 상태 필터(목/OAS 최소 수정) → #2 목록 상태 필터
  (ButtonGroup, URL searchParam 유지) → #3 대시보드 카드 클릭 → 필터된 목록 이동 → #1 상세 상태 토글
  (재사용 Switch 컴포넌트 + 최소 PATCH 엔드포인트).

**완료(전부 이슈→서브에이전트 구현→오케스트레이터 검증→PR→머지→이슈 닫기):**
- API 상태 필터 — 이슈 #3 / PR #4 (GET /api/task 에 optional status)
- 목록 필터 UI — 이슈 #5 / PR #6 (재사용 ButtonGroup + URL searchParam)
- 대시보드 카드 링크 — 이슈 #7 / PR #8 (dl 대신 div+Link — a11y 유효성)
- 상세 상태 토글 — 이슈 #9 / PR #10 (재사용 Switch + PATCH /api/task/{id} + invalidate)

**오케스트레이션 규율**: 코드 구현은 서브에이전트에 위임하되, 각 결과를 **독립 지상검증**
(typecheck/lint/test/build 재실행). #3에서 서브에이전트가 `<dl>` 아래 `<a>`를 둔 유효성 위반을
검증 중 발견해 오케스트레이터가 직접 수정. 매 기능마다 원본 요구사항 테스트(28개) 회귀 없음 확인.
최종 **44 tests** 통과.

**API 최소 수정 원칙**: 필터는 optional `status` query param, 상태 변경은 최소 PATCH 엔드포인트 +
TaskDetailResponse.status 추가 — 모두 OAS/목에 반영하고 가정 주석 명시.
