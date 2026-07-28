import type { UseFormReturn } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { FormField, fieldDescriptionId } from '@/components/composite/FormField';
import type { SignInInput } from '../types/signInSchema';

interface SignInFormProps {
  form: UseFormReturn<SignInInput>;
  onSubmit: () => void;
  isSubmitting: boolean;
  isValid: boolean;
}

/** Presentational sign-in form — no data logic; drives the form via props. */
export function SignInForm({ form, onSubmit, isSubmitting, isValid }: SignInFormProps) {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <FormField label="이메일" htmlFor="email" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="test@example.com"
          invalid={!!errors.email}
          aria-describedby={errors.email ? fieldDescriptionId('email', 'error') : undefined}
          {...register('email')}
        />
      </FormField>

      <FormField label="비밀번호" htmlFor="password" error={errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          invalid={!!errors.password}
          aria-describedby={errors.password ? fieldDescriptionId('password', 'error') : undefined}
          {...register('password')}
        />
      </FormField>

      {/* Enabled only when the form is valid (requirement: 조건 만족 시에만 활성화). */}
      <Button type="submit" className="mt-2" disabled={!isValid || isSubmitting}>
        {isSubmitting ? '로그인 중…' : '로그인'}
      </Button>
    </form>
  );
}
