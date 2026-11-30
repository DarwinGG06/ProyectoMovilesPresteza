import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { resetPassword } from '@/api/auth';

export type ResetForm = {
  token: string;
  newPassword: string;
  confirmPassword: string;
};

export function useRestablecerContrasena() {
  const params = useLocalSearchParams<{ token?: string }>();
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState, getValues } = useForm<ResetForm>({
    defaultValues: { token: params.token ?? '', newPassword: '', confirmPassword: '' },
  });

  const enviar = handleSubmit(async (datos) => {
    setError(null);
    try {
      await resetPassword(datos.token, datos.newPassword);
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar la contraseña.');
    }
  });

  return { control, error, enviando: formState.isSubmitting, enviar, getValues };
}
