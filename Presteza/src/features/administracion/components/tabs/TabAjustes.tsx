import { type ReactNode } from 'react';
import { Text, View } from 'react-native';

import { BiometricSettings } from '@/session/BiometricSettings';

import type { Usuario } from '@/types';
import { BotonPerfil, Comanda } from '@/features/perfil/components/elementos';
import { TarjetaPerfil } from '@/features/perfil/components/TarjetaPerfil';

import { useContactoAdmin } from '../../hooks/useContactoAdmin';
import { useReservasAdmin } from '../../hooks/useReservasAdmin';
import type { AjustesForm } from '../../types';
import { FormularioAjustes } from '../formularios/FormularioAjustes';
import { FotosHeroAdmin } from './FotosHeroAdmin';
import { FotosNosotrosAdmin } from './FotosNosotrosAdmin';
import { FotosSedeAdmin } from './FotosSedeAdmin';

type TabAjustesProps = {
  user: Usuario;
  guardando?: boolean;
  onGuardar: (datos: AjustesForm) => Promise<boolean>;
  onSalir: () => void;
};

function Bloque({
  sello,
  titulo,
  children,
}: {
  sello: string;
  titulo: string;
  children: ReactNode;
}) {
  return (
    <View className="mb-8">
      <Text className="font-roboto text-[11px] tracking-[3px] text-marca">{sello}</Text>
      <Text className="mt-1 mb-4 font-serif-light text-[28px] text-tinta">{titulo}</Text>
      <Comanda>{children}</Comanda>
    </View>
  );
}

function FotosContactoBloque() {
  const { media, cargando, subiendo, subirHero } = useContactoAdmin();
  return (
    <FotosHeroAdmin
      titulo="Hero de Contacto"
      ayuda="Sube la foto del encabezado de Contacto."
      uri={media.heroUrl || undefined}
      cargando={cargando}
      subiendo={subiendo}
      onSubir={() => void subirHero()}
    />
  );
}

function FotosReservasBloque() {
  const { media, cargando, subiendo, subirHero } = useReservasAdmin();
  return (
    <FotosHeroAdmin
      titulo="Hero de Reservas"
      ayuda="Sube la foto del encabezado de Reservas."
      uri={media.heroUrl || undefined}
      cargando={cargando}
      subiendo={subiendo}
      onSubir={() => void subirHero()}
    />
  );
}

export function TabAjustes({ user, guardando, onGuardar, onSalir }: TabAjustesProps) {
  return (
    <View>
      <Bloque sello="I · CUENTA" titulo="Tu usuario">
        <FormularioAjustes
          key={`${user.id}-${user.email}-${user.phone}`}
          valores={{ name: user.name, email: user.email, phone: user.phone }}
          onGuardar={async (datos) => {
            await onGuardar(datos);
          }}
          guardando={guardando}
        />
      </Bloque>

      <Bloque sello="II · NOSOTROS" titulo="Fotos de Nosotros">
        <FotosNosotrosAdmin />
      </Bloque>

      <Bloque sello="III · SEDE" titulo="Fotos de Sede">
        <FotosSedeAdmin />
      </Bloque>

      <Bloque sello="IV · CONTACTO" titulo="Foto de Contacto">
        <FotosContactoBloque />
      </Bloque>

      <Bloque sello="V · RESERVAS" titulo="Foto de Reservas">
        <FotosReservasBloque />
      </Bloque>

      <Bloque sello="VI · SEGURIDAD" titulo="Acceso al dispositivo">
        <BiometricSettings />
      </Bloque>

      <TarjetaPerfil compacto numero="VII" badge="SESIÓN" titulo="Salir">
        <BotonPerfil etiqueta="CERRAR SESIÓN" onPress={onSalir} variante="peligro" />
      </TarjetaPerfil>
    </View>
  );
}
