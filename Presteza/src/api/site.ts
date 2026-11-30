import { request } from './client';
import { entidad, texto } from './helpers';

export type NosotrosMedia = {
  heroUrl: string;
  historiaUrl: string;
  fundadores: { fotoUrl: string }[];
};

function normalizar(crudo: Record<string, unknown> | null | undefined): NosotrosMedia {
  const base = crudo || {};
  const lista = Array.isArray(base.fundadores) ? base.fundadores : [];
  return {
    heroUrl: texto(base.heroUrl),
    historiaUrl: texto(base.historiaUrl),
    fundadores: [0, 1].map((i) => {
      const item = lista[i];
      const foto =
        item && typeof item === 'object'
          ? texto((item as { fotoUrl?: unknown }).fotoUrl)
          : '';
      return { fotoUrl: foto };
    }),
  };
}

export async function obtenerNosotrosMedia(): Promise<NosotrosMedia> {
  try {
    const data = await request<Record<string, unknown>>('/site/nosotros');
    const bloque = entidad(data, 'nosotros') as Record<string, unknown>;
    return normalizar(bloque);
  } catch {
    return { heroUrl: '', historiaUrl: '', fundadores: [{ fotoUrl: '' }, { fotoUrl: '' }] };
  }
}

export async function guardarNosotrosMedia(
  jwt: string,
  datos: Partial<NosotrosMedia>,
): Promise<NosotrosMedia> {
  const data = await request<Record<string, unknown>>('/site/nosotros', {
    method: 'PATCH',
    token: jwt,
    body: datos,
  });
  const bloque = entidad(data, 'nosotros') as Record<string, unknown>;
  return normalizar(bloque);
}
