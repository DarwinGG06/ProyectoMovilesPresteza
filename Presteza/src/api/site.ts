import { request } from './client';
import { entidad, texto } from './helpers';

export type NosotrosMedia = {
  heroUrl: string;
  historiaUrl: string;
  fundadores: { fotoUrl: string }[];
};

export type SedeMedia = {
  heroUrl: string;
  calleUrl: string;
  mesaUrl: string;
};

export type HeroMedia = {
  heroUrl: string;
};

const VACIO_NOSOTROS: NosotrosMedia = {
  heroUrl: '',
  historiaUrl: '',
  fundadores: [{ fotoUrl: '' }, { fotoUrl: '' }],
};

const VACIO_SEDE: SedeMedia = { heroUrl: '', calleUrl: '', mesaUrl: '' };
const VACIO_HERO: HeroMedia = { heroUrl: '' };

function normalizarNosotros(crudo: Record<string, unknown> | null | undefined): NosotrosMedia {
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

function normalizarSede(crudo: Record<string, unknown> | null | undefined): SedeMedia {
  const base = crudo || {};
  return {
    heroUrl: texto(base.heroUrl),
    calleUrl: texto(base.calleUrl),
    mesaUrl: texto(base.mesaUrl),
  };
}

function normalizarHero(crudo: Record<string, unknown> | null | undefined): HeroMedia {
  return { heroUrl: texto((crudo || {}).heroUrl) };
}

export async function obtenerNosotrosMedia(): Promise<NosotrosMedia> {
  try {
    const data = await request<Record<string, unknown>>('/site/nosotros');
    return normalizarNosotros(entidad(data, 'nosotros') as Record<string, unknown>);
  } catch {
    return VACIO_NOSOTROS;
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
  return normalizarNosotros(entidad(data, 'nosotros') as Record<string, unknown>);
}

export async function obtenerSedeMedia(): Promise<SedeMedia> {
  try {
    const data = await request<Record<string, unknown>>('/site/sede');
    return normalizarSede(entidad(data, 'sede') as Record<string, unknown>);
  } catch {
    return VACIO_SEDE;
  }
}

export async function guardarSedeMedia(
  jwt: string,
  datos: Partial<SedeMedia>,
): Promise<SedeMedia> {
  const data = await request<Record<string, unknown>>('/site/sede', {
    method: 'PATCH',
    token: jwt,
    body: datos,
  });
  return normalizarSede(entidad(data, 'sede') as Record<string, unknown>);
}

export async function obtenerContactoMedia(): Promise<HeroMedia> {
  try {
    const data = await request<Record<string, unknown>>('/site/contacto');
    return normalizarHero(entidad(data, 'contacto') as Record<string, unknown>);
  } catch {
    return VACIO_HERO;
  }
}

export async function guardarContactoMedia(
  jwt: string,
  datos: Partial<HeroMedia>,
): Promise<HeroMedia> {
  const data = await request<Record<string, unknown>>('/site/contacto', {
    method: 'PATCH',
    token: jwt,
    body: datos,
  });
  return normalizarHero(entidad(data, 'contacto') as Record<string, unknown>);
}

export async function obtenerReservasMedia(): Promise<HeroMedia> {
  try {
    const data = await request<Record<string, unknown>>('/site/reservas');
    return normalizarHero(entidad(data, 'reservas') as Record<string, unknown>);
  } catch {
    return VACIO_HERO;
  }
}

export async function guardarReservasMedia(
  jwt: string,
  datos: Partial<HeroMedia>,
): Promise<HeroMedia> {
  const data = await request<Record<string, unknown>>('/site/reservas', {
    method: 'PATCH',
    token: jwt,
    body: datos,
  });
  return normalizarHero(entidad(data, 'reservas') as Record<string, unknown>);
}
