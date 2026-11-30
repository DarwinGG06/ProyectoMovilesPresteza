import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useForm } from 'react-hook-form';

import { useSession } from '@/session/context';

export type RegisterForm = {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  password: string;
  confirmation: string;
};

export function useRegistro() {
  const { signUp } = useSession();
  const params = useLocalSearchParams<{ volver?: string }>();
  const volverAlFlujo = params.volver === '1';
  const { control, handleSubmit, setError, getValues, watch, formState } = useForm<RegisterForm>({
    defaultValues: { name: '', email: '', phone: '', birthDate: '', password: '', confirmation: '' },
  });

  const password = watch('password');

  // `confirmation` no se envía: solo sirve para verificar que no hubo errata.
  const crearCuenta = handleSubmit(async ({ name, email, phone, password, birthDate }) => {
    try {
      await signUp(name, email, password, phone, birthDate);
      if (volverAlFlujo && router.canGoBack()) {
        router.back();
        return;
      }
      if (volverAlFlujo) {
        router.replace('/home' as Href);
        return;
      }
      router.replace('/perfil' as Href);
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'No se pudo crear la cuenta.',
      });
    }
  });

  const validarConfirmacion = (value: string) =>
    value === getValues('password') || 'Las contraseñas no coinciden';

  return {
    control,
    password,
    error: formState.errors.root?.message,
    enviando: formState.isSubmitting,
    crearCuenta,
    validarConfirmacion,
  };
}
