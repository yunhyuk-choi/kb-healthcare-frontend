import { http, HttpResponse, type PathParams } from 'msw';
import { db, PAGE_SIZE } from './seed';
import type {
  AuthTokenResponse,
  DashboardResponse,
  DeleteTaskResponse,
  ErrorResponse,
  SignInRequest,
  TaskDetailResponse,
  TaskItem,
  TaskListResponse,
  UpdateTaskStatusRequest,
  UserResponse,
} from '@/shared/types/api';

// --- demo credentials (documented in README) --------------------------------
const DEMO_EMAIL = 'test@example.com';
const DEMO_PASSWORD = 'password123';

// --- fake JWT (header.payload.sig) so the client can decode { id, exp } -------
function base64url(value: object): string {
  return btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function makeFakeJwt(id: string, ttlSeconds: number): string {
  const header = base64url({ alg: 'none', typ: 'JWT' });
  const payload = base64url({ id, exp: Math.floor(Date.now() / 1000) + ttlSeconds });
  return `${header}.${payload}.sig`;
}
function issueTokens(id = 'user-1'): AuthTokenResponse {
  return {
    accessToken: makeFakeJwt(id, 60 * 15), // 15m
    refreshToken: makeFakeJwt(id, 60 * 60 * 24 * 7), // 7d
  };
}

const errorJson = (errorMessage: string, status: number) =>
  HttpResponse.json<ErrorResponse>({ errorMessage }, { status });

// Bearer presence check. NOTE: a real API validates the JWT signature + exp;
// the mock only checks the header is present.
const isAuthed = (request: Request) =>
  (request.headers.get('Authorization') ?? '').startsWith('Bearer ');

export const handlers = [
  // POST /api/sign-in
  http.post<PathParams, SignInRequest, AuthTokenResponse | ErrorResponse>('/api/sign-in', async ({ request }) => {
    const body = (await request.json()) as SignInRequest;
    if (body.email !== DEMO_EMAIL || body.password !== DEMO_PASSWORD) {
      return errorJson('이메일 또는 비밀번호가 올바르지 않습니다.', 400);
    }
    // PROD ASSUMPTION: the server would set the refresh token as an httpOnly,
    // Secure cookie. MSW can't set httpOnly in the browser, so we set a plain
    // marker cookie to emulate "a refresh session exists".
    return HttpResponse.json<AuthTokenResponse>(issueTokens(), {
      headers: { 'Set-Cookie': 'token=mock-refresh; Path=/; SameSite=Lax; Max-Age=604800' },
    });
  }),

  // POST /api/refresh — succeeds when the refresh cookie is present.
  http.post<PathParams, never, AuthTokenResponse | ErrorResponse>('/api/refresh', ({ cookies }) => {
    if (!cookies.token) {
      return errorJson('세션이 만료되었습니다. 다시 로그인해 주세요.', 401);
    }
    return HttpResponse.json<AuthTokenResponse>(issueTokens());
  }),

  // GET /api/user
  http.get<PathParams, never, UserResponse | ErrorResponse>('/api/user', ({ request }) => {
    if (!isAuthed(request)) return errorJson('인증이 필요합니다.', 401);
    return HttpResponse.json(db.user);
  }),

  // GET /api/dashboard
  http.get<PathParams, never, DashboardResponse | ErrorResponse>('/api/dashboard', ({ request }) => {
    if (!isAuthed(request)) return errorJson('인증이 필요합니다.', 401);
    const done = db.tasks.filter((t) => t.status === 'DONE').length;
    const body: DashboardResponse = {
      numOfTask: db.tasks.length,
      numOfDoneTask: done,
      numOfRestTask: db.tasks.length - done,
    };
    return HttpResponse.json(body);
  }),

  // GET /api/task?page=n[&status=TODO|DONE]
  http.get<PathParams, never, TaskListResponse | ErrorResponse>('/api/task', ({ request }) => {
    if (!isAuthed(request)) return errorJson('인증이 필요합니다.', 401);
    const params = new URL(request.url).searchParams;
    const page = Math.max(1, Number(params.get('page') ?? '1'));
    // Filter at the API level first so pagination/hasNext are computed against the
    // filtered set (client-side filtering would break infinite scroll page sizes).
    const status = params.get('status');
    const source =
      status === 'TODO' || status === 'DONE'
        ? db.tasks.filter((t) => t.status === status)
        : db.tasks;
    const start = (page - 1) * PAGE_SIZE;
    const slice = source.slice(start, start + PAGE_SIZE);
    const body: TaskListResponse = {
      data: slice,
      hasNext: start + PAGE_SIZE < source.length,
    };
    return HttpResponse.json(body);
  }),

  // GET /api/task/:id
  http.get<{ id: string }, never, TaskDetailResponse | ErrorResponse>('/api/task/:id', ({ request, params }) => {
    if (!isAuthed(request)) return errorJson('인증이 필요합니다.', 401);
    const task = db.tasks.find((t) => t.id === params.id);
    if (!task) return errorJson('해당 할 일을 찾을 수 없습니다.', 404);
    const body: TaskDetailResponse = {
      title: task.title,
      memo: task.memo,
      registerDatetime: new Date(2026, 0, (Number(task.id) % 27) + 1).toISOString(),
      status: task.status,
    };
    return HttpResponse.json(body);
  }),

  // PATCH /api/task/:id — minimal endpoint added for the status-toggle feature.
  // ASSUMPTION: the real OAS may model status updates differently; here we take a
  // single { status } field, mutate the shared DB, and echo back the updated TaskItem.
  http.patch<{ id: string }, UpdateTaskStatusRequest, TaskItem | ErrorResponse>('/api/task/:id', async ({ request, params }) => {
    if (!isAuthed(request)) return errorJson('인증이 필요합니다.', 401);
    const task = db.tasks.find((t) => t.id === params.id);
    if (!task) return errorJson('해당 할 일을 찾을 수 없습니다.', 404);
    const { status } = (await request.json()) as UpdateTaskStatusRequest;
    task.status = status;
    return HttpResponse.json<TaskItem>(task);
  }),

  // DELETE /api/task/:id
  http.delete<{ id: string }, never, DeleteTaskResponse | ErrorResponse>('/api/task/:id', ({ request, params }) => {
    if (!isAuthed(request)) return errorJson('인증이 필요합니다.', 401);
    const idx = db.tasks.findIndex((t) => t.id === params.id);
    if (idx === -1) return errorJson('해당 할 일을 찾을 수 없습니다.', 404);
    db.tasks.splice(idx, 1);
    return HttpResponse.json<DeleteTaskResponse>({ success: true });
  }),
];
