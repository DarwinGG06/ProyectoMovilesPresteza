import { useCallback, useEffect, useState } from 'react';

import { obtenerContactoMedia, type HeroMedia } from '@/api/site';

const VACIO: HeroMedia = { heroUrl: '' };

export function useContactoMedia() {
  const [media, setMedia] = useState<HeroMedia>(VACIO);
  const [cargando, setCargando] = useState(true);

  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      setMedia(await obtenerContactoMedia());
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  return { media, cargando, recargar };
}
