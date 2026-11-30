import { useEffect, useMemo, useState } from 'react';
import { Linking } from 'react-native';

import type { MensajeAdmin } from '../types';
import { idDe } from '../utils';

function asuntoRespuesta(subject: string) {
  const limpio = subject.trim();
  if (!limpio) return 'Respuesta de Presteza';
  return /^re:/i.test(limpio) ? limpio : `Re: ${limpio}`;
}

export function mailtoRespuesta(mensaje: MensajeAdmin) {
  const correo = encodeURIComponent(mensaje.email.trim());
  const asunto = encodeURIComponent(asuntoRespuesta(mensaje.subject));
  const cuerpo = encodeURIComponent(
    `\n\n---\nMensaje de ${mensaje.name}:\n${mensaje.message.trim()}`,
  );
  return `mailto:${correo}?subject=${asunto}&body=${cuerpo}`;
}

export function useTabMensajes(mensajes: MensajeAdmin[]) {
  const [vista, setVista] = useState<'lista' | 'cuadricula'>('lista');
  const [detalle, setDetalle] = useState<MensajeAdmin | null>(null);

  const lista = useMemo(
    () =>
      [...mensajes].sort(
        (a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime(),
      ),
    [mensajes],
  );

  useEffect(() => {
    if (detalle && !mensajes.some((item) => idDe(item) === idDe(detalle))) setDetalle(null);
  }, [detalle, mensajes]);

  const verDetalle = (mensaje: MensajeAdmin) => setDetalle(mensaje);
  const cerrarDetalle = () => setDetalle(null);

  const responder = (mensaje: MensajeAdmin) => {
    void Linking.openURL(mailtoRespuesta(mensaje));
  };

  return {
    vista,
    setVista,
    detalle,
    lista,
    verDetalle,
    cerrarDetalle,
    responder,
  };
}
