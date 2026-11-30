import { useCallback, useEffect, useState } from 'react';

import { obtenerNosotrosMedia, type NosotrosMedia } from '@/api/site';

const VACIO: NosotrosMedia = {
  heroUrl: '',
  historiaUrl: '',
  fundadores: [{ fotoUrl: '' }, { fotoUrl: '' }],
};

export function useNosotrosMedia() {
  const [media, setMedia] = useState<NosotrosMedia>(VACIO);
  const [cargando, setCargando] = useState(true);

  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      setMedia(await obtenerNosotrosMedia());
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  return { media, cargando, recargar };
}
