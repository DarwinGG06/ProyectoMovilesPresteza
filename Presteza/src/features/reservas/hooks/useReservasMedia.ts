import { useCallback, useEffect, useState } from 'react';

import { obtenerReservasMedia, type HeroMedia } from '@/api/site';

const VACIO: HeroMedia = { heroUrl: '' };

export function useReservasMedia() {
  const [media, setMedia] = useState<HeroMedia>(VACIO);
  const [cargando, setCargando] = useState(true);

  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      setMedia(await obtenerReservasMedia());
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  return { media, cargando, recargar };
}
