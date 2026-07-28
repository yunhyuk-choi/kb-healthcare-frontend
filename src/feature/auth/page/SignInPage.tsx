import { Navigate } from 'react-router-dom';
import { useIsAuthenticated } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useSignIn } from '../hooks/useSignIn';
import { SignInForm } from '../sections/SignInForm';

/** Container: wires the sign-in hook to the form and the error modal. */
export function SignInPage() {
  const authed = useIsAuthenticated();
  const { form, submit, isSubmitting, isValid, errorMessage, clearError } = useSignIn();

  if (authed) return <Navigate to="/" replace />;

  return (
    <section className="mx-auto max-w-sm py-12">
      <h1 className="text-2xl font-bold text-fg">로그인</h1>
      <p className="mt-1 text-sm text-fg-muted">데모 계정: test@example.com / password123</p>

      <div className="mt-6">
        <SignInForm form={form} onSubmit={submit} isSubmitting={isSubmitting} isValid={isValid} />
      </div>

      {/* Non-200 → modal showing the server's errorMessage (requirement). */}
      <Dialog
        open={errorMessage !== null}
        onOpenChange={(open) => {
          if (!open) clearError();
        }}
        title="로그인 실패"
        description={errorMessage ?? ''}
      >
        <div className="flex justify-end">
          <Button onClick={clearError}>확인</Button>
        </div>
      </Dialog>
    </section>
  );
}
