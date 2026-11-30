import { useCallback, useEffect, useState } from 'react';

import { guardarSedeMedia, obtenerSedeMedia, type SedeMedia } from '@/api/site';
import { elegirDesdeGaleria } from '@/services/imagen/elegir';
import { subirImagenACloudinary } from '@/services/imagen/subirACloudinary';

import { useSesionAdmin } from './adminComun';

const VACIO: SedeMedia = { heroUrl: '', calleUrl: '', mesaUrl: '' };

export type SlotSede = keyof SedeMedia;

export function useSedeAdmin() {
  const { conToken, aviso } = useSesionAdmin();
  const [media, setMedia] = useState<SedeMedia>(VACIO);
  const [cargando, setCargando] = useState(true);
  const [subiendo, setSubiendo] = useState<SlotSede | null>(null);

  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      setMedia(await obtenerSedeMedia());
    } catch (err) {
      aviso.errorDe(err, 'No se pudieron cargar las fotos de Sede.', 'Sede');
    } finally {
      setCargando(false);
    }
  }, [aviso]);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  const subirSlot = useCallback(
    async (clave: SlotSede) => {
      setSubiendo(clave);
      try {
        const elegido = await elegirDesdeGaleria();
        if (!elegido) return;
        const { url } = await subirImagenACloudinary(elegido);
        const jwt = conToken();
        if (!jwt) return;
        const actualizado = await guardarSedeMedia(jwt, { [clave]: url });
        setMedia(actualizado);
        aviso.ok('Sede', 'Foto de la sede actualizada.');
      } catch (err) {
        aviso.errorDe(err, 'No se pudo subir la imagen a Cloudinary.', 'Sede');
      } finally {
        setSubiendo(null);
      }
    },
    [aviso, conToken],
  );

  return { media, cargando, subiendo, subirSlot, recargar };
}
