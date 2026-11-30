import { guardarContactoMedia, obtenerContactoMedia } from '@/api/site';

import { useHeroPaginaAdmin } from './useHeroPaginaAdmin';

export function useContactoAdmin() {
  return useHeroPaginaAdmin({
    obtener: obtenerContactoMedia,
    guardar: guardarContactoMedia,
    sello: 'Contacto',
  });
}
