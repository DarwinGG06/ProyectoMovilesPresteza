import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { colores } from '@/theme/tokens';

type FotosHeroAdminProps = {
  titulo: string;
  ayuda: string;
  uri?: string;
  cargando?: boolean;
  subiendo?: boolean;
  onSubir: () => void;
};

export function FotosHeroAdmin({
  titulo,
  ayuda,
  uri,
  cargando,
  subiendo,
  onSubir,
}: FotosHeroAdminProps) {
  return (
    <View>
      <Text className="mb-3 font-roboto text-[13px] leading-5 text-tinta/70">{ayuda}</Text>
      {cargando ? (
        <ActivityIndicator color={colores.marca} />
      ) : (
        <Pressable
          onPress={onSubir}
          disabled={subiendo}
          className="mb-3 overflow-hidden border border-marca/20 bg-white">
          {uri ? (
            <Image source={{ uri }} style={{ width: '100%', height: 120 }} resizeMode="cover" />
          ) : (
            <View className="h-[100px] items-center justify-center bg-pergamino">
              <Text className="font-roboto text-[11px] tracking-[2px] text-marca/50">SIN FOTO</Text>
            </View>
          )}
          <View className="flex-row items-center justify-between px-3 py-3">
            <Text className="font-roboto text-[13px] text-tinta">{titulo}</Text>
            {subiendo ? (
              <ActivityIndicator color={colores.marca} />
            ) : (
              <Text className="font-roboto text-[11px] tracking-[2px] text-marca">
                {uri ? 'CAMBIAR' : 'SUBIR'}
              </Text>
            )}
          </View>
        </Pressable>
      )}
    </View>
  );
}
