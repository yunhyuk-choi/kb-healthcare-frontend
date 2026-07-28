import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { authStore } from '@/stores/authStore';
import { getErrorMessage } from '@/lib/apiError';
import { signIn } from '../services/authService';
import { signInSchema, type SignInInput } from '../types/signInSchema';

interface FromState {
  from?: { pathname?: string };
}

/**
 * Sign-in business logic: RHF form (onChange validation) + sign-in mutation.
 * On success stores the token and returns to where the user came from.
 * On a non-200 response, exposes `errorMessage` for the error modal.
 */
export function useSignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as FromState | null)?.from?.pathname ?? '/';

  const form = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    mode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: signIn,
    onSuccess: (tokens) => {
      authStore.setToken(tokens.accessToken);
      navigate(from, { replace: true });
    },
  });

  const submit = form.handleSubmit((values) => mutation.mutate(values));

  return {
    form,
    submit,
    isSubmitting: mutation.isPending,
    isValid: form.formState.isValid,
    errorMessage: mutation.isError ? getErrorMessage(mutation.error) : null,
    clearError: mutation.reset,
  };
}
