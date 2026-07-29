// Convenience aliases over the generated OpenAPI types (schema.d.ts).
// The OAS is the single source of truth — regenerate with `npm run gen:api`.
import type { components } from './schema';

export type SignInRequest = components['schemas']['SignInRequest'];
export type AuthTokenResponse = components['schemas']['AuthTokenResponse'];
export type UserResponse = components['schemas']['UserResponse'];
export type DashboardResponse = components['schemas']['DashboardResponse'];
export type TaskItem = components['schemas']['TaskItem'];
export type TaskStatus = TaskItem['status'];
export type TaskListResponse = components['schemas']['TaskListResponse'];
export type TaskDetailResponse = components['schemas']['TaskDetailResponse'];
export type UpdateTaskStatusRequest = components['schemas']['UpdateTaskStatusRequest'];
export type DeleteTaskResponse = components['schemas']['DeleteTaskResponse'];
export type ErrorResponse = components['schemas']['ErrorResponse'];
