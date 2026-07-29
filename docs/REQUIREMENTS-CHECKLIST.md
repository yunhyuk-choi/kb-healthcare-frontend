# 요구사항 체크리스트 (requirement.md 기준)

원본 과제 요구사항을 항목화하고, 각 항목을 **자동 테스트(동작 검증)** 또는 구현 파일로 대응시킨 표.
전 항목 통과 — `npm run test` (28 tests).

## 공통 / 설명

| # | 요구사항 | 상태 | 근거 |
|---|---|---|---|
| C1 | React 18/19 + TypeScript | ✅ | React 19 + TS strict ([package.json](../package.json), [tsconfig.app.json](../tsconfig.app.json)) |
| C2 | 아이콘을 항목별로 겹치지 않게 사용 | ✅ | LayoutDashboard·ListTodo·User·LogIn·LogOut·ArrowLeft (모두 상이) — [AppLayout.tsx](../src/app/AppLayout.tsx) |
| C3 | 색상은 토큰으로 관리 (primary: blue, disabled: gray) | ✅ | [theme.css](../src/app/theme.css) `@theme` — `--color-primary`/`--color-disabled` 등 |
| C4 | 폰트 Pretendard | ✅ | npm 셀프 호스팅 import — [theme.css](../src/app/theme.css) |
| C5 | 추가 결정사항은 코멘트/문서로 명시 | ✅ | [README](../README.md) "프로덕션과 다른 가정", 코드 주석 |
| C6 | AI 활용 시 AI_USAGE.md 제출(도구/모델·범위·프롬프트 요약·검증·비밀정보 제거) | ✅ | [AI_USAGE.md](../AI_USAGE.md) |

## GNB / LNB

| # | 요구사항 | 상태 | 근거 |
|---|---|---|---|
| N1 | 대시보드 아이콘 → `/` | ✅ | [AppLayout.tsx](../src/app/AppLayout.tsx) · test `AppLayout nav` |
| N2 | 할 일 아이콘 → `/task` | ✅ | 동일 |
| N3 | 로그인 시 회원정보 아이콘 → 회원정보 | ✅ | `AppLayout.test.tsx`: 로그인 시 회원정보/로그아웃 노출 |
| N4 | 미로그인 시 로그인 아이콘 → 로그인 | ✅ | `AppLayout.test.tsx`: 미로그인 시 로그인 노출 |

## 대시보드 (`/`)

| # | 요구사항 | 상태 | 근거 |
|---|---|---|---|
| D1 | 일 = numOfTask | ✅ | [DashboardMetrics.tsx](../src/feature/dashboard/sections/DashboardMetrics.tsx) · `DashboardPage.test.tsx` |
| D2 | 해야 할 일 = numOfRestTask | ✅ | 동일 (total = rest + done 불변식 검증) |
| D3 | 한 일 = numOfDoneTask | ✅ | 동일 |

## 로그인 (`/sign-in`)

| # | 요구사항 | 상태 | 근거 |
|---|---|---|---|
| L1 | POST /api/sign-in 제출 | ✅ | [authService.ts](../src/feature/auth/services/authService.ts) |
| L2 | 200 아닌 경우 errorMessage 모달 | ✅ | `SignInPage.test.tsx`: 잘못된 자격 → 모달 + errorMessage |
| L3 | input label 표기 | ✅ | [FormField.tsx](../src/components/composite/FormField.tsx) (`<label htmlFor>`) |
| L4 | 유효성 미통과 시 적절히 표시 | ✅ | FormField error + `aria-invalid`/`aria-describedby` |
| L5 | email: email 규약, 필수 | ✅ | [signInSchema.ts](../src/feature/auth/types/signInSchema.ts) · `signInSchema.test.ts` |
| L6 | 비밀번호: 영문·숫자 8~24, 필수 (OAS `^[A-Za-z0-9]+$` 우선) | ✅ | 동일 (경계값 테스트) |
| L7 | 제출: 조건 만족 시 활성화/아니면 비활성화 | ✅ | `SignInPage.test.tsx`: 유효 시에만 활성화 |

## 목록 (`/task`)

| # | 요구사항 | 상태 | 근거 |
|---|---|---|---|
| T1 | GET /api/task 결과를 카드 목록으로 | ✅ | [TaskListPage.tsx](../src/feature/tasks/page/TaskListPage.tsx) |
| T2 | 각 카드 title + memo | ✅ | [TaskCard.tsx](../src/feature/tasks/sections/TaskCard.tsx) · `TaskCard.test.tsx` |
| T3 | 가상 스크롤(보이는 것만 렌더) | ✅ | [TaskList.tsx](../src/feature/tasks/sections/TaskList.tsx) · `TaskListPage.test.tsx` (원거리 항목 미렌더 확인) |
| T4 | 끝 도달 시 다음 페이지 API(무한 스크롤) | ✅ | [useTaskList.ts](../src/feature/tasks/hooks/useTaskList.ts) · `useTaskList.test.tsx` (fetchNextPage 누적) |
| T5 | 카드 클릭 시 상세로 이동 | ✅ | `TaskListPage.test.tsx`: 클릭 → 상세 이동 |

## 상세 (`/task/:id`)

| # | 요구사항 | 상태 | 근거 |
|---|---|---|---|
| S1 | GET /api/task/:id 결과 표시 | ✅ | [TaskDetail.tsx](../src/feature/tasks/sections/TaskDetail.tsx) · `TaskDetailPage.test.tsx` |
| S2 | 404 시 목록으로 버튼 포함 화면 | ✅ | [TaskNotFound.tsx](../src/feature/tasks/sections/TaskNotFound.tsx) · `TaskDetailPage.test.tsx` |
| S3 | 삭제 버튼 제공 | ✅ | [TaskDetail.tsx](../src/feature/tasks/sections/TaskDetail.tsx) |
| S4 | 삭제 클릭 → 확인 input 모달 | ✅ | [DeleteTaskDialog.tsx](../src/feature/tasks/sections/DeleteTaskDialog.tsx) |
| S5 | input==:id 시 제출 → 목록 redirect | ✅ | `TaskDetailPage.test.tsx`: 일치 시 활성화 → /task redirect |
| S6 | input≠:id 시 제출 비활성화 | ✅ | 동일 (불일치 시 비활성) |

## 회원정보

| # | 요구사항 | 상태 | 근거 |
|---|---|---|---|
| U1 | GET /api/user 결과 표시 | ✅ | [UserProfile.tsx](../src/feature/user/sections/UserProfile.tsx) · `ProfilePage.test.tsx` |

## API 전문

| # | 요구사항 | 상태 | 근거 |
|---|---|---|---|
| A1 | MSW 등 최소 방법 + 구성 코드 제출 | ✅ | [src/mocks/](../src/mocks/) (handlers·browser·node·seed) |
| A2 | openapi.yaml (OAS 3.1) 기준 우선 | ✅ | [openapi.yaml](../openapi.yaml) → openapi-typescript 생성, 핸들러 응답이 스키마와 일치 (`handlers.test.ts`) |

---

## 추가 기능 (v0.3.0) — 원본 요구사항과 별개, 회귀 없음

아래는 과제 원본 이후 추가 개발한 기능. **원본 요구사항 항목은 전부 통과 유지**(총 44 tests).
각 기능은 이슈→PR→머지→닫기로 진행.

| 기능 | 상태 | 근거 |
|---|---|---|
| API 상태 필터 (GET /api/task?status, optional) | ✅ | 이슈 #3 / PR #4 · `handlers.test.ts`·`useTaskList.test.tsx` |
| 목록 상태 필터 UI (전체/할일/완료, URL searchParam) | ✅ | 이슈 #5 / PR #6 · [ButtonGroup.tsx](../src/components/ui/ButtonGroup.tsx)·`TaskListPage.test.tsx` |
| 대시보드 카드 클릭 → 필터된 목록 이동 | ✅ | 이슈 #7 / PR #8 · `DashboardPage.test.tsx` |
| 상세 상태 토글 (할일↔완료, 재사용 Switch + PATCH) | ✅ | 이슈 #9 / PR #10 · [Switch.tsx](../src/components/ui/Switch.tsx)·`TaskDetailPage.test.tsx` |
