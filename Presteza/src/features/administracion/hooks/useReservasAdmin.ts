import { guardarReservasMedia, obtenerReservasMedia } from '@/api/site';

import { useHeroPaginaAdmin } from './useHeroPaginaAdmin';

export function useReservasAdmin() {
  return useHeroPaginaAdmin({
    obtener: obtenerReservasMedia,
    guardar: guardarReservasMedia,
    sello: 'Reservas',
  });
}
