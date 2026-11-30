import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { FUNDADORES } from '@/features/nosotros/data';
import { colores } from '@/theme/tokens';

import { useNosotrosAdmin, type SlotNosotros } from '../../hooks/useNosotrosAdmin';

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

export function FotosNosotrosAdmin({ onCambio }: { onCambio?: () => void }) {
  const { media, cargando, subiendo, subirSlot } = useNosotrosAdmin();

  const slots: { clave: SlotNosotros; titulo: string; uri?: string }[] = [
    { clave: 'heroUrl', titulo: 'Hero de Nosotros', uri: media.heroUrl },
    { clave: 'historiaUrl', titulo: 'Foto de historia', uri: media.historiaUrl },
    {
      clave: 'fundador-0',
      titulo: `Foto · ${FUNDADORES[0]?.nombre || 'Fundador 1'}`,
      uri: media.fundadores[0]?.fotoUrl,
    },
    {
      clave: 'fundador-1',
      titulo: `Foto · ${FUNDADORES[1]?.nombre || 'Fundador 2'}`,
      uri: media.fundadores[1]?.fotoUrl,
    },
  ];

  return (
    <View>
      <Text className="mb-3 font-roboto text-[13px] leading-5 text-tinta/70">
        Sube fotos a Cloudinary. Se ven en esta pantalla.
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
