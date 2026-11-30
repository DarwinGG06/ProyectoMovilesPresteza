import { Text, View } from 'react-native';

import Button from '@/components/Button';
import Field from '@/components/Field';
import MensajeError from '@/components/MensajeError';
import { ContenedorPantalla } from '@/shared/components/contenedor-pantalla/ContenedorPantalla';

import { reglasContrasena } from '@/shared/validacion';

import { useRestablecerContrasena } from '../hooks/useRestablecerContrasena';

export function RestablecerContrasenaScreen() {
  const { control, error, enviando, enviar, getValues } = useRestablecerContrasena();

  return (
    <ContenedorPantalla titulo="Restablecer contraseña">
      <Text className="mt-3 font-roboto text-base text-texto/70">
        Pega el token del correo y escribe la nueva clave.
      </Text>

      <View className="mt-8 gap-5">
        <Field
          control={control}
          name="token"
          label="Token"
          placeholder="Token del correo"
          maxLength={200}
          rules={{
            required: 'Pega el token',
            maxLength: { value: 200, message: 'Máximo 200 caracteres' },
          }}
        />
        <Field
          control={control}
          name="newPassword"
          label="Nueva contraseña"
          placeholder="Mínimo 8 caracteres"
          secureTextEntry
          maxLength={72}
          rules={reglasContrasena}
        />
        <Field
          control={control}
          name="confirmPassword"
          label="Confirmar contraseña"
          placeholder="Repite la contraseña"
          secureTextEntry
          maxLength={72}
          rules={{
            required: 'Confirma la contraseña',
            maxLength: { value: 72, message: 'Máximo 72 caracteres' },
            validate: (valor) =>
              valor === getValues('newPassword') || 'Las contraseñas no coinciden',
          }}
        />

        <MensajeError texto={error ?? undefined} />
        <Button
          text={enviando ? 'ENVIANDO…' : 'GUARDAR'}
          onPress={enviar}
          disabled={enviando}
        />
      </View>
    </ContenedorPantalla>
  );
}
