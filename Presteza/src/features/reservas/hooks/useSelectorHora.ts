import { useEffect, useMemo, useState } from 'react';

import {
  esFinDeSemana,
  horaEnHorario,
  horarioDelDia,
  horasAbiertas,
  mensajeSinHoras,
} from '../data';

const HORA_SUGERIDA = '7:00 p. m.';

type UseSelectorHoraParams = {
  fecha: string;
  hora: string;
  onHora: (hora: string) => void;
};

export function useSelectorHora({ fecha, hora, onHora }: UseSelectorHoraParams) {
  const [aviso, setAviso] = useState<string | null>(null);
  const horario = horarioDelDia(fecha);
  const horas = useMemo(() => horasAbiertas(fecha), [fecha]);
  const indice = horas.indexOf(hora);
  const sinHoras = mensajeSinHoras(fecha);

  useEffect(() => {
    if (sinHoras) {
      setAviso(sinHoras);
      if (hora) onHora('');
      return;
    }
    if (hora && !horaEnHorario(fecha, hora)) {
      setAviso(
        `Esa hora ya no aplica. Reserva con al menos 1 hora de anticipación (${horario.etiqueta}).`,
      );
      onHora('');
      return;
    }
    setAviso(null);
    // onHora cambia en cada render del formulario; no va en deps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fecha, hora, horario.etiqueta, sinHoras]);

  const mover = (paso: number) => {
    if (horas.length === 0) {
      setAviso(sinHoras || 'Ya no se puede reservar este día.');
      return;
    }

    if (indice === -1) {
      onHora(horas.includes(HORA_SUGERIDA) ? HORA_SUGERIDA : horas[0]);
      setAviso(null);
      return;
    }

    const siguiente = indice + paso;
    if (siguiente < 0) {
      setAviso(`No se puede. La primera hora disponible es ${horas[0]}.`);
      return;
    }
    if (siguiente >= horas.length) {
      setAviso(`No se puede. La última hora disponible es ${horas[horas.length - 1]}.`);
      return;
    }

    onHora(horas[siguiente]);
    setAviso(null);
  };

  const elegir = (item: string) => {
    if (horas.length === 0) {
      setAviso(sinHoras || 'Ya no se puede reservar este día.');
      return;
    }
    onHora(item);
    setAviso(null);
  };

  return {
    aviso,
    sinHoras: Boolean(sinHoras),
    etiquetaHorario: horario.etiqueta,
    etiquetaDias: esFinDeSemana(fecha) ? 'Sábado y domingo' : 'Lunes a viernes',
    // El selector solo pinta una de cada dos horas para que quepan en pantalla.
    atajos: horas.filter((_, index) => index % 2 === 0),
    mover,
    elegir,
  };
}
