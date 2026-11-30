import { ImageBackground, ScrollView, Text, View } from 'react-native';

import Button from '@/components/Button';
import { useSedeAdmin } from '@/features/administracion/hooks/useSedeAdmin';
import { MarcaCurso } from '@/features/inicio/components/MesaDecor';
import { useSession } from '@/session/context';
import { esAdmin } from '@/session/roles';
import { EvitarTeclado } from '@/shared/components/evitar-teclado/EvitarTeclado';
import {
  BotonEditarFoto,
  HuecoFotoEditable,
} from '@/shared/components/foto/HuecoFotoEditable';
import { Footer } from '@/shared/components/footer';
import { Pergamino } from '@/shared/components/materiales/Pergamino';
import { IconoNav } from '@/shared/components/nav-bar/IconoNav';

import { FormularioSede } from '../components/FormularioSede';
import { MapaSede } from '../components/MapaSede';
import { useSede } from '../hooks/useSede';
import { useSedeMedia } from '../hooks/useSedeMedia';

export function SedeScreen() {
  const { user } = useSession();
  const admin = esAdmin(user);
  const { sede, instalaciones, abrirMapa, comoLlegar } = useSede();
  const { media, recargar } = useSedeMedia();
  const { subiendo, subirSlot } = useSedeAdmin();

  const subir = (clave: 'heroUrl' | 'calleUrl' | 'mesaUrl') => {
    void (async () => {
      await subirSlot(clave);
      await recargar();
    })();
  };

  const encabezado = (
    <>
      <Text className="font-roboto text-[12px] tracking-[3px] text-oro">
        SEDE · MILÁN · MANIZALES
      </Text>
      <Text className="mt-2 font-serif-light text-[38px] leading-[42px] text-crema">
        Estamos en Milán.
      </Text>
      <View className="mt-3 h-px w-16 bg-oro" />
      <Text className="mt-3 font-roboto text-base text-crema/80">
        Torre Plaza 70, piso 2 · Local 8
      </Text>
      <Button
        text="VER MAPA"
        variant="gold"
        compact
        onPress={abrirMapa}
        className="mt-6 self-start"
      />
    </>
  );

  return (
    <EvitarTeclado>
      <View className="flex-1 bg-marca-oscura">
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          {media.heroUrl ? (
            <View>
              <ImageBackground
                source={{ uri: media.heroUrl }}
                style={{ height: 360 }}
                resizeMode="cover">
                <View className="flex-1 justify-end bg-marca-oscura/70 px-5 pb-8 pt-10">
                  {encabezado}
                  {admin ? (
                    <View className="mt-5 self-start">
                      <BotonEditarFoto
                        tieneFoto
                        ocupado={subiendo === 'heroUrl'}
                        onPress={() => subir('heroUrl')}
                      />
                    </View>
                  ) : null}
                </View>
              </ImageBackground>
            </View>
          ) : admin ? (
            <View>
              <HuecoFotoEditable
                uri={undefined}
                alto={220}
                admin
                ocupado={subiendo === 'heroUrl'}
                onSubir={() => subir('heroUrl')}
                placeholderOscuro
              />
              <View className="bg-marca-oscura px-5 pb-8 pt-6">{encabezado}</View>
            </View>
          ) : (
            <View className="bg-marca-oscura px-5 pb-8 pt-10">{encabezado}</View>
          )}

          <View className="px-5 pb-8 pt-10">
            <MarcaCurso numero="I" nombre="UBICACIÓN" />
            <Pergamino>
              <View className="overflow-hidden">
                <HuecoFotoEditable
                  uri={media.calleUrl || undefined}
                  alto={160}
                  admin={admin}
                  ocupado={subiendo === 'calleUrl'}
                  onSubir={() => subir('calleUrl')}
                />
                <View className="px-5 py-6">
                  <Text className="font-roboto text-[12px] tracking-[3px] text-marca">
                    SEDE PRINCIPAL
                  </Text>
                  <Text className="mt-2 font-serif-light text-2xl text-tinta">
                    {sede.direccion}
                  </Text>
                  <Text className="mt-3 font-roboto text-[15px] leading-6 text-tinta/70">
                    {sede.direccionCompleta}
                  </Text>
                  <Text className="mt-3 font-roboto text-sm text-marca">{sede.ciudad}</Text>
                </View>
              </View>
            </Pergamino>
          </View>

          <View className="px-5 pb-8">
            <MarcaCurso numero="II" nombre="HORARIOS" />
            <View className="flex-row gap-3">
              <View className="flex-1 border border-oro/25 px-4 py-5">
                <Text className="font-roboto text-[12px] tracking-[2px] text-oro">01 · SEMANA</Text>
                <Text className="mt-3 font-serif-light text-3xl text-oro">11–22</Text>
                <Text className="mt-2 font-roboto text-sm text-crema/80">Lunes a viernes</Text>
              </View>
              <View className="flex-1 border border-oro/25 px-4 py-5">
                <Text className="font-roboto text-[12px] tracking-[2px] text-oro">02 · FINDE</Text>
                <Text className="mt-3 font-serif-light text-3xl text-oro">12–23</Text>
                <Text className="mt-2 font-roboto text-sm text-crema/80">Sábado y domingo</Text>
              </View>
            </View>
          </View>

          <View className="px-5 pb-8">
            <MarcaCurso numero="III" nombre="CÓMO LLEGAR" />
            <View className="overflow-hidden border border-oro/30">
              <MapaSede alto={340} />
            </View>
            <View className="mt-4 flex-row gap-3">
              <Button text="VER EN MAPS" onPress={abrirMapa} variant="ghost" className="flex-1" />
              <Button text="CÓMO LLEGAR" onPress={comoLlegar} variant="gold" className="flex-1" />
            </View>
          </View>

          <View className="px-5 pb-8">
            <MarcaCurso numero="IV" nombre="INSTALACIONES" />
            <View className="flex-row gap-3">
              {instalaciones.map((item) => (
                <View
                  key={item.titulo}
                  className="flex-1 items-center border border-oro/25 px-2 py-5">
                  <IconoNav name={item.icono} size={28} className="text-oro" />
                  <Text className="mt-3 text-center font-roboto-light text-sm text-crema">
                    {item.titulo}
                  </Text>
                </View>
              ))}
            </View>
            {(media.mesaUrl || admin) ? (
              <View className="mt-4 overflow-hidden border border-oro/25">
                <HuecoFotoEditable
                  uri={media.mesaUrl || undefined}
                  alto={180}
                  admin={admin}
                  ocupado={subiendo === 'mesaUrl'}
                  onSubir={() => subir('mesaUrl')}
                  placeholderOscuro
                />
              </View>
            ) : null}
          </View>

          <FormularioSede />
          <Footer />
        </ScrollView>
      </View>
    </EvitarTeclado>
  );
}
