import { Controller } from 'react-hook-form';
import { View } from 'react-native';

import Field from '@/components/Field';

import { useFormularioCategoria } from '../../hooks/useFormularioCategoria';
import type { CategoriaForm } from '../../types';
import { AccionesForm } from './AccionesForm';
import { CampoImagenProducto } from './CampoImagenProducto';

export function FormularioCategoria({
  valores,
  onCancelar,
  onGuardar,
  guardando,
}: {
  valores: CategoriaForm;
  onCancelar: () => void;
  onGuardar: (datos: CategoriaForm) => Promise<void>;
  guardando?: boolean;
}) {
  const formulario = useFormularioCategoria(valores, onGuardar, guardando);

  return (
    <View className="gap-3 pb-1">
      <Field
        control={formulario.control}
        name="name"
        label="Nombre"
        placeholder="Nombre"
        autoCapitalize="words"
        maxLength={60}
        variante="linea"
        rules={{
          required: 'Escribe el nombre',
          minLength: { value: 2, message: 'Mínimo 2 caracteres' },
          maxLength: { value: 60, message: 'Máximo 60 caracteres' },
        }}
      />
      <Field
        control={formulario.control}
        name="description"
        label="Descripción"
        placeholder="Descripción"
        maxLength={300}
        variante="linea"
        rules={{
          required: 'Escribe la descripción',
          minLength: { value: 3, message: 'Mínimo 3 caracteres' },
          maxLength: { value: 300, message: 'Máximo 300 caracteres' },
        }}
      />
      <Controller
        control={formulario.control}
        name="imageUrl"
        render={({ fieldState: { error } }) => (
          <CampoImagenProducto
            etiqueta="Imagen de la categoría"
            uri={formulario.preview}
            error={error?.message}
            disabled={formulario.ocupado}
            onCamara={formulario.tomarDesdeCamara}
            onGaleria={formulario.tomarDesdeGaleria}
            onArchivo={formulario.tomarDesdeArchivo}
          />
        )}
      />
      <AccionesForm
        onCancelar={onCancelar}
        onGuardar={formulario.guardar}
        guardando={formulario.ocupado}
      />
    </View>
  );
}
