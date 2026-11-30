import { useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { BotonPerfil } from '@/features/perfil/components/elementos';

import { useSession } from './context';

export function BiometricSettings() {
  const { biometricEnabled, biometricSupport, biometricBusy, setBiometricEnabled } = useSession();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggle = async () => {
    setMessage(null);
    setError(null);
    try {
      await setBiometricEnabled(!biometricEnabled);
      setMessage(
        biometricEnabled
          ? 'Desbloqueo biométrico desactivado.'
          : 'Acceso guardado en este teléfono. Podrás ingresar con biometría tras cerrar sesión.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar el desbloqueo.');
    }
  };

  // En iOS/web no aplica; el padre igual puede montarlo.
  if (Platform.OS !== 'android') {
    return (
      <Text className="font-roboto text-sm leading-5 text-tinta/70">
        La huella está disponible en la app de Android.
      </Text>
    );
  }

  const disponible = biometricSupport.available;

  return (
    <View className="gap-3">
      <Text className="font-roboto text-[12px] tracking-[2px] text-marca">
        {biometricEnabled ? 'ACTIVADA' : disponible ? 'DISPONIBLE' : 'NO DISPONIBLE'}
      </Text>
      <Text className="font-roboto text-sm leading-5 text-tinta">
        {biometricEnabled
          ? 'Puedes volver a entrar con huella después de cerrar sesión.'
          : disponible
            ? 'Protege la cuenta al abrir la app. Usa la huella, el código del teléfono o tu contraseña.'
            : biometricSupport.reason ||
              'Configura una huella en el teléfono o prueba en la APK (en Expo Go a veces no está).'}
      </Text>
      <Text className="font-roboto text-xs leading-5 text-tinta/70">
        Tu huella se queda en el teléfono. Presteza no la recibe ni la guarda.
      </Text>

      {disponible ? (
        <BotonPerfil
          etiqueta={
            biometricBusy
              ? 'Verificando…'
              : biometricEnabled
                ? 'Desactivar huella'
                : 'Activar huella'
          }
          onPress={() => void toggle()}
          variante={biometricEnabled ? 'outline' : 'primario'}
          disabled={biometricBusy}
        />
      ) : null}

      {error || message ? (
        <Text
          accessibilityRole="alert"
          className={`font-roboto text-sm leading-5 ${error ? 'text-red-700' : 'text-marca'}`}>
          {error || message}
        </Text>
      ) : null}
    </View>
  );
}
