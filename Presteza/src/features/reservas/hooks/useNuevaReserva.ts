import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { useSession } from '@/session/context';
import { esAdmin } from '@/session/roles';
import { useAviso } from '@/shared/components/aviso';

import {
  horaEnHorario,
  horarioDelDia,
  mensajeSinHoras,
  mesasDelSalon,
  mostrarSelector,
  numeroMesa,
  textoSeleccion,
} from '../data';
import type { MesaVisual, ReservaForm, SeleccionReserva } from '../types';
import { fechaHoy } from '../utils';
import { useReservas } from './useReservas';

function textoParam(valor?: string | string[]) {
  if (Array.isArray(valor)) return valor[0]?.trim() || '';
  return String(valor || '').trim();
}

export function useNuevaReserva() {
  const { user } = useSession();
  const params = useLocalSearchParams<{ desde?: string; nombre?: string; personas?: string }>();
  const vinoDelPerfil = params.desde === 'perfil';
  const casa = useReservas({ alcance: 'mias' });
  const aviso = useAviso();

  const volver = useCallback(() => {
    if (vinoDelPerfil) {
      router.replace('/perfil?pestana=reservas' as Href);
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/home' as Href);
  }, [vinoDelPerfil]);
  const [seleccion, setSeleccion] = useState<SeleccionReserva>(null);
  const [loginAbierto, setLoginAbierto] = useState(false);
  const [exito, setExito] = useState(false);

  const nombreRapido = textoParam(params.nombre);
  const cupoRapido = (() => {
    const n = Number(textoParam(params.personas));
    if (!Number.isFinite(n)) return null;
    if (n < 1 || n > 20) return null;
    return String(n);
  })();

  const { control, handleSubmit, setValue, watch, reset } = useForm<ReservaForm>({
    defaultValues: {
      tableNumber: '',
      date: fechaHoy(),
      time: '',
      numberOfPeople: cupoRapido || '2',
      specialRequests: nombreRapido ? `A nombre de ${nombreRapido}` : '',
    },
  });

  useEffect(() => {
    if (cupoRapido) setValue('numberOfPeople', cupoRapido);
    if (nombreRapido) setValue('specialRequests', `A nombre de ${nombreRapido}`);
  }, [cupoRapido, nombreRapido, setValue]);

  const date = watch('date');
  const time = watch('time');
  const personas = Number(watch('numberOfPeople')) || 1;
  const mesas = useMemo(
    () => mesasDelSalon(casa.mesas, casa.reservas, date, time),
    [casa.mesas, casa.reservas, date, time],
  );

  useEffect(() => {
    if (!exito) return;
    const timer = setTimeout(() => setExito(false), 5000);
    return () => clearTimeout(timer);
  }, [exito]);

  const elegirMesa = (mesa: MesaVisual) => {
    setSeleccion({ tipo: 'mesa', mesa });
    setValue('tableNumber', mesa.id);
    // Si el cupo del CTA cabe en la mesa, se conserva; si no, baja a la capacidad real.
    const cupo = personas >= 1 && personas <= mesa.capacity ? personas : mesa.capacity;
    setValue('numberOfPeople', String(cupo));
  };

  const elegirBarra = () => {
    setSeleccion({ tipo: 'barra' });
    setValue('tableNumber', 'BARRA');
    setValue('numberOfPeople', '1');
  };

  const elegirPersonalizada = () => {
    setSeleccion({ tipo: 'custom' });
    setValue('tableNumber', 'CUSTOM');
    setValue('numberOfPeople', String(Math.max(personas, 7)));
  };

  const cambiarPersonas = (valor: number) => {
    setValue('numberOfPeople', String(valor));
  };

  const enviar = () => {
    if (esAdmin(user)) {
      aviso.error('Reserva', 'La casa no reserva mesa para sí.');
      return;
    }
    // Sin sesión: abre login ya, sin exigir el formulario completo.
    if (!casa.isAuthenticated) {
      setLoginAbierto(true);
      return;
    }
    void confirmarReserva();
  };

  const confirmarReserva = handleSubmit(async (datos) => {
    const sinHoras = mensajeSinHoras(datos.date);
    if (sinHoras) {
      aviso.error('Reserva', sinHoras);
      return;
    }
    if (!horaEnHorario(datos.date, datos.time)) {
      const horario = horarioDelDia(datos.date);
      aviso.error(
        'Reserva',
        `No se puede. Reserva con al menos 1 hora de anticipación; hoy el horario es ${horario.etiqueta}.`,
      );
      return;
    }

    if (!seleccion) {
      aviso.error('Reserva', 'Selecciona una mesa, la barra o personaliza la capacidad.');
      return;
    }

    const invitados = Number(datos.numberOfPeople);
    if (seleccion.tipo === 'mesa' && invitados > seleccion.mesa.capacity) {
      aviso.error(
        'Reserva',
        `La mesa ${seleccion.mesa.id} tiene capacidad para ${seleccion.mesa.capacity} personas.`,
      );
      return;
    }

    const ok = await casa.crear({
      ...datos,
      tableNumber: numeroMesa(seleccion),
    });

    if (!ok) return;

    if (vinoDelPerfil) {
      router.replace('/perfil?pestana=reservas' as Href);
      return;
    }

    setExito(true);
    setSeleccion(null);
    reset({
      tableNumber: '',
      date: fechaHoy(),
      time: '',
      numberOfPeople: '2',
      specialRequests: '',
    });
  });

  return {
    control,
    mesas,
    seleccion,
    personas,
    date,
    time,
    mostrarCapacidad: mostrarSelector(seleccion, personas),
    subtitulo: textoSeleccion(seleccion, personas),
    mesaId: seleccion?.tipo === 'mesa' ? seleccion.mesa.id : undefined,
    barra: seleccion?.tipo === 'barra',
    personalizada: seleccion?.tipo === 'custom',
    detalleCapacidad:
      seleccion?.tipo === 'mesa'
        ? `Mesa seleccionada: ${seleccion.mesa.id}`
        : seleccion?.tipo === 'barra'
          ? 'Barra comunal seleccionada'
          : undefined,
    elegirMesa,
    elegirBarra,
    elegirPersonalizada,
    cambiarPersonas,
    elegirHora: (hora: string) => setValue('time', hora),
    enviar,
    guardando: casa.guardando,
    // Sin sesión el botón siempre se puede tocar (abre login).
    deshabilitado: casa.isAuthenticated && !seleccion,
    etiqueta: casa.isAuthenticated ? 'CONFIRMAR RESERVA' : 'INICIA SESIÓN PARA RESERVAR',
    exito,
    loginAbierto,
    cerrarLogin: () => setLoginAbierto(false),
    vinoDelPerfil,
    volver,
  };
}
