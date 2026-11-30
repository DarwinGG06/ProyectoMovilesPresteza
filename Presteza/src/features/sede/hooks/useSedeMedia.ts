import { useCallback, useEffect, useState } from 'react';

import { obtenerSedeMedia, type SedeMedia } from '@/api/site';

const VACIO: SedeMedia = { heroUrl: '', calleUrl: '', mesaUrl: '' };

export function useSedeMedia() {
  const [media, setMedia] = useState<SedeMedia>(VACIO);
  const [cargando, setCargando] = useState(true);

  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      setMedia(await obtenerSedeMedia());
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  return { media, cargando, recargar };
}
