import { ScrollView, Text, View } from 'react-native';

import { useNosotrosAdmin } from '@/features/administracion/hooks/useNosotrosAdmin';
import { MarcaCurso } from '@/features/inicio/components/MesaDecor';
import { useSession } from '@/session/context';
import { esAdmin } from '@/session/roles';
import { EvitarTeclado } from '@/shared/components/evitar-teclado/EvitarTeclado';
import { HuecoFotoEditable } from '@/shared/components/foto/HuecoFotoEditable';
import { Footer } from '@/shared/components/footer';
import { Pergamino } from '@/shared/components/materiales/Pergamino';

import { FUNDADORES, HISTORIA, MISION, VALORES_CASA, VISION } from '../data';
import { useNosotrosMedia } from '../hooks/useNosotrosMedia';

export function NosotrosScreen() {
  const { user } = useSession();
  const admin = esAdmin(user);
  const { media, recargar } = useNosotrosMedia();
  const { subiendo, subirSlot } = useNosotrosAdmin();

  const subir = (clave: Parameters<typeof subirSlot>[0]) => {
    void (async () => {
      await subirSlot(clave);
      await recargar();
    })();
  };

  return (
    <EvitarTeclado>
      <View className="flex-1 bg-marca-oscura">
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          <View className="overflow-hidden">
            <HuecoFotoEditable
              uri={media.heroUrl || undefined}
              alto={280}
              admin={admin}
              ocupado={subiendo === 'heroUrl'}
              onSubir={() => subir('heroUrl')}
              placeholderOscuro
            />
            <View className="px-5 pb-10 pt-8">
              <View className="flex-row">
                <View className="mr-3 items-center pt-1">
                  {'PRESTEZA'.split('').map((letra, index) => (
                    <Text
                      key={`${letra}-${index}`}
                      className="font-roboto text-[11px] leading-[14px] tracking-[2px] text-oro">
                      {letra}
                    </Text>
                  ))}
                </View>
                <View className="flex-1">
                  <Text className="font-roboto text-[12px] tracking-[3px] text-oro">
                    LA CASA · MANIZALES
                  </Text>
                  <Text className="mt-3 font-serif-light text-[40px] leading-[44px] text-crema">
                    Sobre nosotros
                  </Text>
                  <View className="mt-4 h-px w-14 bg-oro" />
                  <Text className="mt-4 max-w-[300px] font-serif-italic text-lg leading-6 text-crema/70">
                    Historia, oficio y la mesa que armamos desde {HISTORIA.year}.
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View className="px-5 pb-10">
            <MarcaCurso numero="I" nombre="HISTORIA" />
            <Text className="mb-5 font-roboto text-sm text-crema/70">
              Cómo empezó Presteza en el barrio Milán.
            </Text>
            <Pergamino>
              <View className="overflow-hidden">
                <HuecoFotoEditable
                  uri={media.historiaUrl || undefined}
                  alto={180}
                  admin={admin}
                  ocupado={subiendo === 'historiaUrl'}
                  onSubir={() => subir('historiaUrl')}
                />
                <View className="px-5 py-6">
                  <Text className="font-roboto text-[12px] tracking-[3px] text-marca">
                    DESDE {HISTORIA.year}
                  </Text>
                  <Text className="mt-3 font-serif-light text-[28px] leading-8 text-tinta">
                    {HISTORIA.titulo}
                  </Text>
                  <Text className="mt-4 font-roboto text-[15px] leading-6 text-tinta/75">
                    {HISTORIA.texto}
                  </Text>
                  <View className="mt-5 h-px w-10 bg-marca/30" />
                  <Text className="mt-4 font-serif-italic text-[16px] leading-6 text-tinta/70">
                    {HISTORIA.hito}
                  </Text>
                </View>
              </View>
            </Pergamino>
          </View>

          <View className="px-5 pb-10">
            <MarcaCurso numero="II" nombre="VALORES" />
            <Text className="mb-5 font-roboto text-sm text-crema/70">
              Lo que no negociamos en la casa.
            </Text>
            {VALORES_CASA.map((valor, index) => (
              <View key={valor.titulo} className="mb-3 overflow-hidden">
                <Pergamino>
                  <View className="px-5 py-5">
                    <Text className="font-roboto text-[12px] tracking-[3px] text-marca">
                      0{index + 1}
                    </Text>
                    <Text className="mt-2 font-serif-light text-2xl text-tinta">{valor.titulo}</Text>
                    <Text className="mt-2 font-roboto text-[15px] leading-6 text-tinta/70">
                      {valor.texto}
                    </Text>
                  </View>
                </Pergamino>
              </View>
            ))}
          </View>

          <View className="px-5 pb-10">
            <MarcaCurso numero="III" nombre="FUNDADORES" />
            <Text className="mb-5 font-roboto text-sm text-crema/70">
              Quienes firman la casa.
            </Text>
            {FUNDADORES.map((persona, index) => {
              const foto = media.fundadores[index]?.fotoUrl;
              const clave = index === 0 ? 'fundador-0' : 'fundador-1';
              return (
                <View
                  key={persona.nombre}
                  className="mb-3 overflow-hidden border border-oro/25">
                  <HuecoFotoEditable
                    uri={foto || undefined}
                    alto={160}
                    admin={admin}
                    ocupado={subiendo === clave}
                    onSubir={() => subir(clave)}
                    placeholderOscuro
                  />
                  <View className="flex-row items-center px-4 py-4">
                    {!foto && !admin ? (
                      <View className="mr-4 h-12 w-12 items-center justify-center border border-oro/50 bg-marca">
                        <Text className="font-serif-light text-xl text-oro">{persona.inicial}</Text>
                      </View>
                    ) : null}
                    <View className="flex-1">
                      <Text className="font-serif-light text-[24px] text-crema">
                        {persona.nombre}
                      </Text>
                      <Text className="mt-1 font-roboto text-[12px] tracking-[2px] text-oro">
                        {persona.rol.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>

          <View className="px-5 pb-12">
            <MarcaCurso numero="IV" nombre="MISIÓN Y VISIÓN" />
            <Pergamino>
              <View className="px-5 py-6">
                <Text className="font-roboto text-[12px] tracking-[3px] text-marca">MISIÓN</Text>
                <Text className="mt-3 font-serif-light text-xl leading-7 text-tinta">{MISION}</Text>
                <View className="my-6 h-px bg-madera/25" />
                <Text className="font-roboto text-[12px] tracking-[3px] text-marca">VISIÓN</Text>
                <Text className="mt-3 font-serif-light text-xl leading-7 text-tinta">{VISION}</Text>
              </View>
            </Pergamino>
          </View>

          <Footer />
        </ScrollView>
      </View>
    </EvitarTeclado>
  );
}
