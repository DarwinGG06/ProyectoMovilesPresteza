import { useCallback, useEffect, useState } from 'react';

import { guardarNosotrosMedia, obtenerNosotrosMedia, type NosotrosMedia } from '@/api/site';
import { elegirDesdeGaleria } from '@/services/imagen/elegir';
import { subirImagenACloudinary } from '@/services/imagen/subirACloudinary';

import { useSesionAdmin } from './adminComun';

const VACIO: NosotrosMedia = {
  heroUrl: '',
  historiaUrl: '',
  fundadores: [{ fotoUrl: '' }, { fotoUrl: '' }],
};

export type SlotNosotros = 'heroUrl' | 'historiaUrl' | 'fundador-0' | 'fundador-1';

export function useNosotrosAdmin() {
  const { conToken, aviso } = useSesionAdmin();
  const [media, setMedia] = useState<NosotrosMedia>(VACIO);
  const [cargando, setCargando] = useState(true);
  const [subiendo, setSubiendo] = useState<SlotNosotros | null>(null);

  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      setMedia(await obtenerNosotrosMedia());
    } catch (err) {
      aviso.errorDe(err, 'No se pudieron cargar las fotos de Nosotros.', 'Casa');
    } finally {
      setCargando(false);
    }
  }, [aviso]);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  const guardar = useCallback(
    async (parcial: Partial<NosotrosMedia>) => {
      const jwt = conToken();
      if (!jwt) return;
      const actualizado = await guardarNosotrosMedia(jwt, parcial);
      setMedia(actualizado);
      aviso.ok('Nosotros', 'Foto de la casa actualizada.');
    },
    [aviso, conToken],
  );

  const subirSlot = useCallback(
    async (clave: SlotNosotros) => {
      setSubiendo(clave);
      try {
        const elegido = await elegirDesdeGaleria();
        if (!elegido) return;
        const { url } = await subirImagenACloudinary(elegido);
        if (clave === 'heroUrl') {
          await guardar({ heroUrl: url });
          return;
        }
        if (clave === 'historiaUrl') {
          await guardar({ historiaUrl: url });
          return;
        }
        const indice = clave === 'fundador-0' ? 0 : 1;
        const fundadores = media.fundadores.map((f, i) =>
          i === indice ? { fotoUrl: url } : f,
        );
        await guardar({ fundadores });
      } catch (err) {
        aviso.errorDe(err, 'No se pudo subir la imagen a Cloudinary.', 'Casa');
      } finally {
        setSubiendo(null);
      }
    },
    [aviso, guardar, media.fundadores],
  );

  return { media, cargando, subiendo, subirSlot, recargar };
}
