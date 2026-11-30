import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import { Pressable, Text, View } from 'react-native';

export function Paso({
  valor,
  onCambio,
  minimo = 0,
  maximo,
}: {
  valor: number;
  onCambio: (n: number) => void;
  minimo?: number;
  maximo?: number;
}) {
  return (
    <View className="flex-row items-center">
      <Pressable
        onPress={() => onCambio(Math.max(minimo, valor - 1))}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Quitar uno"
        className="min-h-12 min-w-12 items-center justify-center">
        <Text className="font-roboto text-2xl text-tinta">−</Text>
      </Pressable>
      <Text className="w-8 text-center font-roboto text-lg text-tinta">{valor}</Text>
      <Pressable
        onPress={() => onCambio(maximo != null ? Math.min(maximo, valor + 1) : valor + 1)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Agregar uno"
        className="min-h-12 min-w-12 items-center justify-center">
        <Text className="font-roboto text-2xl text-tinta">+</Text>
      </Pressable>
    </View>
  );
}

export function CampoStepper<T extends FieldValues>({
  control,
  name,
  label,
  minimo = 0,
  maximo,
  rules,
}: {
  control: Control<T>;
  name: Path<T>;
  label: string;
  minimo?: number;
  maximo?: number;
  rules?: object;
}) {
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field: { value, onChange }, fieldState: { error } }) => (
        <View className="border-b border-marca/15 py-2">
          <View className="flex-row items-center justify-between">
            <Text className="font-roboto text-[13px] tracking-[1.5px] text-marca">{label}</Text>
            <Paso
              valor={Number(value) || 0}
              onCambio={(n) => onChange(String(n))}
              minimo={minimo}
              maximo={maximo}
            />
          </View>
          {error?.message ? (
            <Text className="mt-1 font-roboto text-xs text-red-700">{error.message}</Text>
          ) : null}
        </View>
      )}
    />
  );
}
