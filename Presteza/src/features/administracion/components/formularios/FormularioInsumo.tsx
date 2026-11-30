import { View } from 'react-native';

import Field from '@/components/Field';
import { useFormulario } from '@/shared/hooks/useFormulario';
import { reglasPrecio } from '@/shared/validacion';
import type { InsumoForm } from '../../types';
import { AccionesForm } from './AccionesForm';
import { CampoStepper } from './CampoStepper';

export function FormularioInsumo({
  valores,
  onCancelar,
  onGuardar,
  guardando,
}: {
  valores: InsumoForm;
  onCancelar: () => void;
  onGuardar: (datos: InsumoForm) => Promise<void>;
  guardando?: boolean;
}) {
  const { control, guardar } = useFormulario(valores, onGuardar);

  return (
    <View className="gap-3 pb-1">
      <Field
        control={control}
        name="name"
        label="Nombre"
        placeholder="Sal, aceite…"
        autoCapitalize="words"
        variante="linea"
        rules={{ required: 'Escribe el nombre' }}
      />
      <Field
        control={control}
        name="description"
        label="Descripción"
        placeholder="Detalle del insumo"
        variante="linea"
        rules={{ required: 'Escribe una descripción' }}
      />
      <Field
        control={control}
        name="unit_price"
        label="Precio"
        placeholder="0"
        keyboardType="numeric"
        variante="linea"
        rules={reglasPrecio}
      />
      <CampoStepper
        control={control}
        name="quantity"
        label="Cantidad"
        minimo={0}
        rules={{
          required: 'Indica la cantidad',
          validate: (valor: string) => {
            const n = Number(valor);
            if (!Number.isFinite(n)) return 'Cantidad inválida';
            if (n < 0) return 'La cantidad no puede ser negativa';
            return true;
          },
        }}
      />
      <AccionesForm onCancelar={onCancelar} onGuardar={guardar} guardando={guardando} />
    </View>
  );
}
