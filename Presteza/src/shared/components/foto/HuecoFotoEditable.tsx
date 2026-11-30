import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { colores } from '@/theme/tokens';

export function BotonEditarFoto({
  tieneFoto,
  ocupado,
  onPress,
}: {
  tieneFoto: boolean;
  ocupado?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={ocupado}
      accessibilityRole="button"
      accessibilityLabel={tieneFoto ? 'Cambiar foto' : 'Subir foto'}
      className="min-h-10 items-center justify-center rounded-full bg-marca px-4 active:opacity-80">
      {ocupado ? (
        <ActivityIndicator color={colores.crema} />
      ) : (
        <Text className="font-roboto text-[11px] tracking-[2px] text-crema">
          {tieneFoto ? 'CAMBIAR' : 'SUBIR FOTO'}
        </Text>
      )}
    </Pressable>
  );
}

type HuecoFotoEditableProps = {
  uri?: string;
  alto: number;
  admin?: boolean;
  ocupado?: boolean;
  onSubir?: () => void;
  placeholderOscuro?: boolean;
};

export function HuecoFotoEditable({
  uri,
  alto,
  admin,
  ocupado,
  onSubir,
  placeholderOscuro,
}: HuecoFotoEditableProps) {
  if (!uri && !admin) return null;

  return (
    <View className="overflow-hidden" style={{ height: alto, width: '100%' }}>
      {uri ? (
        <Image source={{ uri }} style={{ width: '100%', height: alto }} resizeMode="cover" />
      ) : (
        <View
          className={`h-full w-full items-center justify-center ${
            placeholderOscuro ? 'bg-marca border border-oro/30' : 'bg-pergamino'
          }`}>
          <Text
            className={`font-roboto text-[11px] tracking-[2px] ${
              placeholderOscuro ? 'text-oro/60' : 'text-marca/50'
            }`}>
            SIN FOTO
          </Text>
        </View>
      )}

      {admin ? (
        <View className="absolute bottom-3 right-3">
          <BotonEditarFoto tieneFoto={!!uri} ocupado={ocupado} onPress={onSubir} />
        </View>
      ) : null}
    </View>
  );
}
