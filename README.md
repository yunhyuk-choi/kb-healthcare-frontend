# kb-healthcare-frontend

프론트엔드 과제 — 대시보드 / 로그인 / 할 일 목록·상세 / 회원정보.

API 서버는 별도 구축 없이 **MSW(Mock Service Worker)** 로 `openapi.yaml`(OAS 3.1) 계약에
맞춰 모킹합니다. 모킹 구성 코드는 [`src/mocks/`](src/mocks/) 에 포함되어 있습니다.

## 실행

```bash
npm install
npm run dev        # http://localhost:5173 — MSW가 자동 기동됩니다
```

기타 스크립트:

```bash
npm run build      # 타입체크(tsc -b) + 프로덕션 번들
npm run preview    # 빌드 결과 미리보기
npm run typecheck  # 타입 검사만
npm run lint       # ESLint
npm run test       # Vitest
npm run gen:api    # openapi.yaml → src/shared/types/schema.d.ts 재생성
```

### 데모 계정

MSW 핸들러가 아래 자격증명만 200으로 처리하고, 그 외에는 400 + `errorMessage` 를 반환합니다.

| email              | password      |
| ------------------ | ------------- |
| `test@example.com` | `password123` |

## 기술 스택 & 선택 근거

> 요구사항이 "라이브러리 사용 판단은 개발자마다 다를 수 있다"고 명시했으므로, 선택마다 근거를 남깁니다.

| 영역        | 선택                             | 근거                                                                                     |
| ----------- | -------------------------------- | ---------------------------------------------------------------------------------------- |
| 빌드/런타임 | **Vite + React 19 + TS(strict)** | SSR/SEO 요구가 없어 Next의 이점이 쓰이지 않음. 번들·MSW 구성이 단순.                      |
| 라우팅      | **React Router v7**              | 보호 라우트 가드 + 404 처리 표준.                                                        |
| 서버 상태   | **TanStack Query v5**            | `useInfiniteQuery` 가 무한 스크롤 요구와 정확히 일치. 삭제 후 캐시 무효화도 일원화.       |
| 가상 스크롤 | **@tanstack/react-virtual**      | 보이는 카드만 렌더 + 무한 스크롤 결합 레시피가 표준. 가변 높이 카드에 유리.               |
| HTTP        | **axios + 인터셉터**             | 401→refresh→재시도(단일 비행) 로직을 읽기 쉽게 구현.                                      |
| 타입        | **openapi-typescript**           | OAS를 단일 진실 원천으로 삼아 타입 생성(런타임 코드 0). "OAS 기준 우선" 요구에 대한 답.   |
| 폼          | **react-hook-form + zod**        | 제출 버튼 활성화 = `formState.isValid`(onChange). 스키마 검증을 OAS 제약과 일치.          |
| 스타일      | **Tailwind CSS v4**              | `@theme` 토큰이 곧 색상 토큰 레이어(요구: "색상은 토큰으로 관리"). CSS 변수로도 노출됨.   |
| 아이콘      | **lucide-react**                 | 트리셰이킹, 항목별로 겹치지 않게 선택 용이.                                               |
| 폰트        | **Pretendard(npm 셀프 호스팅)**  | CDN 의존 없이 번들. dynamic-subset + `font-display: swap`.                                |
| 모킹        | **MSW v2**                       | 요구사항이 사실상 지목. 브라우저·테스트에서 동일 핸들러 재사용.                           |
| 테스트      | **Vitest + Testing Library**     | Vite와 동일 파이프라인, 핸들러 재사용.                                                    |

## 프로덕션과 다른 가정 (요구사항: 주석으로 명시)

코드 주석에도 표기했으며, 요점은 다음과 같습니다.

1. **토큰 저장** — accessToken은 메모리 보관(XSS 완화), refreshToken은 서버가 httpOnly·Secure
   쿠키로 내려준다고 **가정**. MSW는 브라우저에서 진짜 httpOnly 쿠키를 만들 수 없어, 세션 존재를
   나타내는 일반 쿠키로 대체함. 새로고침 시 `POST /api/refresh` 로 세션 복원.
   → [`src/shared/lib/tokenStore.ts`](src/shared/lib/tokenStore.ts),
   [`src/mocks/handlers.ts`](src/mocks/handlers.ts)
2. **비밀번호 규칙** — 요구사항 본문은 "영문+숫자"지만 OAS 패턴은 `^[A-Za-z0-9]+$`(숫자만도 통과).
   "OAS 기준 우선"에 따라 **OAS 패턴을 채택**.
3. **회원정보 라우트** — 경로 미지정이라 `/profile` 로 자율 결정.
4. **대시보드 소스** — 요구 본문엔 API 언급이 없으나 OAS에 `/api/dashboard` 가 있어 이를 사용.
5. **할 일 상세에 id 없음** — 삭제 확인 input은 URL의 `:id` 와 비교.
6. **로그아웃 엔드포인트 부재** — 클라이언트 토큰 폐기로 처리.
7. **MSW를 프로덕션 번들에서도 기동** — 실백엔드가 없으므로 배포 데모가 동작하도록 모든 환경에서 모킹.
   실제 서비스라면 env 플래그로 게이팅.

## 구조

```
src/
  app/        라우터 · 프로바이더 · 레이아웃(GNB/LNB) · 인증 가드
  shared/     ui(Button/Modal/TextField) · lib(axios·tokenStore·queryClient) · styles/theme.css(토큰) · types(생성물)
  features/   auth · dashboard · tasks · user · common
  mocks/      handlers(OAS 1:1) · browser · node · seed
```

## AI 활용

본 과제는 AI(Claude Code)를 활용해 진행했습니다. 사용 도구/모델, 적용 범위, 사람이 검증한 내용은
[`AI_USAGE.md`](AI_USAGE.md) 에, 진행 과정의 의사결정 기록은
[`docs/AI_SESSION_LOG.md`](docs/AI_SESSION_LOG.md) 에 정리했습니다.
