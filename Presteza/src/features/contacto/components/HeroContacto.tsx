import { ImageBackground, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';

import { useContactoAdmin } from '@/features/administracion/hooks/useContactoAdmin';
import { useSession } from '@/session/context';
import { esAdmin } from '@/session/roles';
import {
  BotonEditarFoto,
  HuecoFotoEditable,
} from '@/shared/components/foto/HuecoFotoEditable';

import { useContactoMedia } from '../hooks/useContactoMedia';
import { useEntradaHeroContacto } from '../hooks/useEntradaHeroContacto';

export function HeroContacto() {
  const entrada = useEntradaHeroContacto();
  const { user } = useSession();
  const admin = esAdmin(user);
  const { media, recargar } = useContactoMedia();
  const { subiendo, subirHero } = useContactoAdmin();

  const subir = () => {
    void (async () => {
      await subirHero();
      await recargar();
    })();
  };

  const texto = (conBoton: boolean) => (
    <Animated.View style={entrada}>
      <Text className="font-roboto text-[12px] tracking-[4px] text-oro">
        PRESTEZA · MILÁN · MANIZALES
      </Text>
      <Text className="mt-3 font-serif-light text-[42px] leading-[46px] text-crema">
        Hablemos.
      </Text>
      <View className="mt-4 h-px w-14 bg-oro" />
      <Text className="mt-4 max-w-[260px] font-serif-italic text-[17px] leading-6 text-crema/70">
        Una duda, un evento o un comentario. Te respondemos desde la casa.
      </Text>
      {admin && conBoton ? (
        <View className="mt-5 self-start">
          <BotonEditarFoto
            tieneFoto={!!media.heroUrl}
            ocupado={subiendo}
            onPress={subir}
          />
        </View>
      ) : null}
    </Animated.View>
  );

  if (media.heroUrl) {
    return (
      <ImageBackground
        source={{ uri: media.heroUrl }}
        style={estilos.alto}
        imageStyle={estilos.foto}>
        <LinearGradient
          colors={['rgba(107,29,61,0.55)', 'rgba(58,12,32,0.94)']}
          style={StyleSheet.absoluteFill}
        />
        <View className="flex-1 justify-end px-6 pb-10 pt-16">{texto(true)}</View>
      </ImageBackground>
    );
  }

  if (admin) {
    return (
      <View>
        <HuecoFotoEditable
          uri={undefined}
          alto={220}
          admin
          ocupado={subiendo}
          onSubir={subir}
          placeholderOscuro
        />
        <View className="bg-marca-oscura px-6 pb-10 pt-8">{texto(false)}</View>
      </View>
    );
  }

  return (
    <View className="bg-marca-oscura px-6 pb-10 pt-16" style={estilos.alto}>
      <View className="flex-1 justify-end">{texto(false)}</View>
    </View>
  );
}

const estilos = StyleSheet.create({
  alto: { height: 420 },
  foto: { resizeMode: 'cover' },
});
