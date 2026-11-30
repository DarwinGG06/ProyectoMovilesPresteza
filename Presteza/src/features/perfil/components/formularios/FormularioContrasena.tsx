import { View } from 'react-native';

import Field from '@/components/Field';
import { useFormulario } from '@/shared/hooks/useFormulario';
import { reglasContrasena } from '@/shared/validacion';
import type { ContrasenaForm } from '../../types';
import { AccionesFormulario } from '../elementos';

type FormularioContrasenaProps = {
  onCancelar: () => void;
  onGuardar: (datos: ContrasenaForm) => Promise<void>;
  guardando?: boolean;
};

export function FormularioContrasena({ onCancelar, onGuardar, guardando }: FormularioContrasenaProps) {
  const { control, guardar, getValues } = useFormulario<ContrasenaForm>(
    { newPassword: '', confirmPassword: '' },
    onGuardar,
  );

  return (
    <View className="gap-4">
      <Field
        control={control}
        name="newPassword"
        label="Nueva contraseña"
        placeholder="Ej: Presteza1"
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
          validate: (valor) => valor === getValues('newPassword') || 'Las contraseñas no coinciden',
        }}
      />
      <AccionesFormulario
        onCancelar={onCancelar}
        onGuardar={guardar}
        guardando={guardando}
        etiquetaGuardar="CAMBIAR CONTRASEÑA"
      />
    </View>
  );
}
