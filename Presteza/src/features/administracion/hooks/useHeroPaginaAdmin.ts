import { useCallback, useEffect, useState } from 'react';

import type { HeroMedia } from '@/api/site';
import { elegirDesdeGaleria } from '@/services/imagen/elegir';
import { subirImagenACloudinary } from '@/services/imagen/subirACloudinary';

import { useSesionAdmin } from './adminComun';

const VACIO: HeroMedia = { heroUrl: '' };

type ApiHero = {
  obtener: () => Promise<HeroMedia>;
  guardar: (jwt: string, datos: Partial<HeroMedia>) => Promise<HeroMedia>;
  sello: string;
};

export function useHeroPaginaAdmin({ obtener, guardar, sello }: ApiHero) {
  const { conToken, aviso } = useSesionAdmin();
  const [media, setMedia] = useState<HeroMedia>(VACIO);
  const [cargando, setCargando] = useState(true);
  const [subiendo, setSubiendo] = useState(false);

  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      setMedia(await obtener());
    } catch (err) {
      aviso.errorDe(err, `No se pudieron cargar las fotos de ${sello}.`, sello);
    } finally {
      setCargando(false);
    }
  }, [aviso, obtener, sello]);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  const subirHero = useCallback(async () => {
    setSubiendo(true);
    try {
      const elegido = await elegirDesdeGaleria();
      if (!elegido) return;
      const { url } = await subirImagenACloudinary(elegido);
      const jwt = conToken();
      if (!jwt) return;
      const actualizado = await guardar(jwt, { heroUrl: url });
      setMedia(actualizado);
      aviso.ok(sello, 'Foto actualizada.');
    } catch (err) {
      aviso.errorDe(err, 'No se pudo subir la imagen a Cloudinary.', sello);
    } finally {
      setSubiendo(false);
    }
  }, [aviso, conToken, guardar, sello]);

  return { media, cargando, subiendo, subirHero, recargar };
}
