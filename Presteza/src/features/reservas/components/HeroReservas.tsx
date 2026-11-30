import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useReservasAdmin } from '@/features/administracion/hooks/useReservasAdmin';
import { useSession } from '@/session/context';
import { esAdmin } from '@/session/roles';
import {
  BotonEditarFoto,
  HuecoFotoEditable,
} from '@/shared/components/foto/HuecoFotoEditable';

import { useReservasMedia } from '../hooks/useReservasMedia';

export function HeroReservas({ onVolver }: { onVolver?: () => void }) {
  const { user } = useSession();
  const admin = esAdmin(user);
  const { media, recargar } = useReservasMedia();
  const { subiendo, subirHero } = useReservasAdmin();

  const subir = () => {
    void (async () => {
      await subirHero();
      await recargar();
    })();
  };

  const contenido = (conBoton: boolean) => (
    <>
      {onVolver ? (
        <Pressable
          onPress={onVolver}
          accessibilityRole="button"
          accessibilityLabel="Volver a mis reservas"
          className="absolute left-6 top-6 z-10 min-h-12 justify-center">
          <Text className="font-roboto text-[12px] tracking-[3px] text-oro">←  MIS RESERVAS</Text>
        </Pressable>
      ) : null}
      <View className="items-center px-6">
        <Text className="font-roboto text-[12px] tracking-[4px] text-oro">PRESTEZA · MILÁN</Text>
        <Text className="mt-3 text-center font-serif-light text-5xl text-white">Reservas</Text>
        <View className="mt-3 h-px w-12 bg-oro/70" />
        <Text className="mt-3 text-center font-serif-italic text-base text-white">
          Elige una mesa de madera y reserva tu experiencia
        </Text>
        {admin && conBoton ? (
          <View className="mt-5">
            <BotonEditarFoto
              tieneFoto={!!media.heroUrl}
              ocupado={subiendo}
              onPress={subir}
            />
          </View>
        ) : null}
      </View>
    </>
  );

  if (media.heroUrl) {
    return (
      <ImageBackground
        source={{ uri: media.heroUrl }}
        className="h-[300px] justify-center"
        imageStyle={estilos.foto}>
        <LinearGradient
          colors={['rgba(107,29,61,0.72)', 'rgba(58,12,32,0.92)']}
          style={StyleSheet.absoluteFill}
        />
        {contenido(true)}
      </ImageBackground>
    );
  }

  if (admin) {
    return (
      <View className="bg-marca-oscura">
        <HuecoFotoEditable
          uri={undefined}
          alto={160}
          admin
          ocupado={subiendo}
          onSubir={subir}
          placeholderOscuro
        />
        <View className="items-center px-6 py-8">{contenido(false)}</View>
      </View>
    );
  }

  return (
    <View className="h-[300px] justify-center bg-marca-oscura">{contenido(false)}</View>
  );
}

const estilos = StyleSheet.create({
  foto: { resizeMode: 'cover' },
});
