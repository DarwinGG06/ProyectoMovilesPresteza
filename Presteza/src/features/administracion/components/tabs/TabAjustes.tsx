import { View } from 'react-native';

import { BiometricSettings } from '@/session/BiometricSettings';

import type { Usuario } from '@/types';
import { BotonPerfil, Comanda } from '@/features/perfil/components/elementos';
import { TarjetaPerfil } from '@/features/perfil/components/TarjetaPerfil';

import type { AjustesForm } from '../../types';
import { FormularioAjustes } from '../formularios/FormularioAjustes';
import { FotosNosotrosAdmin } from './FotosNosotrosAdmin';

type TabAjustesProps = {
  user: Usuario;
  guardando?: boolean;
  onGuardar: (datos: AjustesForm) => Promise<boolean>;
  onSalir: () => void;
};

export function TabAjustes({ user, guardando, onGuardar, onSalir }: TabAjustesProps) {
  return (
    <View>
      <TarjetaPerfil compacto numero="I" badge="CUENTA" titulo="Tu usuario">
        <Comanda>
          <FormularioAjustes
            key={`${user.id}-${user.email}-${user.phone}`}
            valores={{ name: user.name, email: user.email, phone: user.phone }}
            onGuardar={async (datos) => {
              await onGuardar(datos);
            }}
            guardando={guardando}
          />
        </Comanda>
      </TarjetaPerfil>

      <TarjetaPerfil compacto numero="II" badge="CASA" titulo="Fotos de Nosotros">
        <Comanda>
          <FotosNosotrosAdmin />
        </Comanda>
      </TarjetaPerfil>

      <TarjetaPerfil compacto numero="III" badge="SEGURIDAD" titulo="Acceso al dispositivo">
        <BiometricSettings />
      </TarjetaPerfil>

      <TarjetaPerfil compacto numero="IV" badge="SESIÓN" titulo="Salir">
        <BotonPerfil etiqueta="CERRAR SESIÓN" onPress={onSalir} variante="peligro" />
      </TarjetaPerfil>
    </View>
  );
}
