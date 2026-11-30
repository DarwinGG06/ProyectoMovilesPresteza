import { router, type Href } from 'expo-router';
import { useForm } from 'react-hook-form';

import { useSession } from '@/session/context';
import { esAdmin, esRepartidor, rutaTrasSesion } from '@/session/roles';
import type { Usuario } from '@/types';

type LoginForm = { email: string; password: string };

type OpcionesLoginModal = {
  onClose: () => void;
  /**
   * Si true, tras login de cliente se queda en la pantalla actual
   * (reserva / pago). Admin y repartidor sí se redirigen a su home.
   */
  quedarse?: boolean;
  onExito?: (user: Usuario) => void;
};

export function useLoginModal({ onClose, quedarse = false, onExito }: OpcionesLoginModal) {
  const { signIn, signInWithBiometrics, biometricSupport, biometricBusy, biometricEnabled } =
    useSession();
  const { control, handleSubmit, reset, setError, clearErrors, formState } = useForm<LoginForm>({
    defaultValues: { email: '', password: '' },
  });

  const close = () => {
    if (biometricBusy || formState.isSubmitting) return;
    reset();
    onClose();
  };

  const trasEntrar = (user: Usuario) => {
    reset();
    onClose();
    onExito?.(user);
    // Flujos contextuales (reserva/pago): el cliente se queda con su borrador.
    if (quedarse && !esAdmin(user) && !esRepartidor(user)) return;
    router.replace(rutaTrasSesion(user) as Href);
  };

  const entrarConBiometria = async () => {
    if (biometricBusy || formState.isSubmitting) return;
    clearErrors('root');
    try {
      const user = await signInWithBiometrics();
      trasEntrar(user);
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'No se pudo iniciar sesión.',
      });
    }
  };

  const entrar = handleSubmit(async ({ email, password }) => {
    try {
      const user = await signIn(email, password);
      trasEntrar(user);
    } catch (error) {
      setError('root', { message: (error as Error).message });
    }
  });

  return {
    control,
    close,
    entrar,
    entrarConBiometria,
    biometricSupport,
    biometricBusy,
    biometricEnabled,
    irARecuperar: () => {
      if (biometricBusy || formState.isSubmitting) return;
      close();
      router.push('/recuperar-contrasena');
    },
    irARegistro: () => {
      if (biometricBusy || formState.isSubmitting) return;
      close();
      // Desde reserva/pago: al terminar el registro vuelve a esa pantalla.
      router.push((quedarse ? '/registro?volver=1' : '/registro') as Href);
    },
    error: formState.errors.root?.message,
    enviando: formState.isSubmitting || biometricBusy,
  };
}
