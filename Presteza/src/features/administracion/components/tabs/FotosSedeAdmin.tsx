import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { colores } from '@/theme/tokens';

import { useSedeAdmin, type SlotSede } from '../../hooks/useSedeAdmin';

function Slot({
  titulo,
  uri,
  ocupado,
  onPress,
}: {
  titulo: string;
  uri?: string;
  ocupado: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={ocupado}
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
        {ocupado ? (
          <ActivityIndicator color={colores.marca} />
        ) : (
          <Text className="font-roboto text-[11px] tracking-[2px] text-marca">
            {uri ? 'CAMBIAR' : 'SUBIR'}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

export function FotosSedeAdmin({ onCambio }: { onCambio?: () => void }) {
  const { media, cargando, subiendo, subirSlot } = useSedeAdmin();

  const slots: { clave: SlotSede; titulo: string; uri?: string }[] = [
    { clave: 'heroUrl', titulo: 'Hero de Sede', uri: media.heroUrl },
    { clave: 'calleUrl', titulo: 'Foto de ubicación', uri: media.calleUrl },
    { clave: 'mesaUrl', titulo: 'Foto de instalaciones', uri: media.mesaUrl },
  ];

  return (
    <View>
      <Text className="mb-3 font-roboto text-[13px] leading-5 text-tinta/70">
        Sube fotos a Cloudinary. Se ven en la pantalla Sede.
      </Text>
      {cargando ? (
        <ActivityIndicator color={colores.marca} />
      ) : (
        slots.map((slot) => (
          <Slot
            key={slot.clave}
            titulo={slot.titulo}
            uri={slot.uri}
            ocupado={subiendo === slot.clave}
            onPress={() => {
              void (async () => {
                await subirSlot(slot.clave);
                onCambio?.();
              })();
            }}
          />
        ))
      )}
    </View>
  );
}
