import { SEDE } from '@/features/sede/data';

export const WHATSAPP = {
  nombre: 'WhatsApp Presteza',
  telefono: SEDE.telefono,
  url: `https://wa.me/57${SEDE.telefono}`,
};

export const CONTACTO = {
  telefono: SEDE.telefono,
  email: SEDE.email,
  direccion: SEDE.direccionCompleta,
  semana: SEDE.semana,
  finDeSemana: SEDE.finDeSemana,
  mapa: SEDE.mapaLink,
};
