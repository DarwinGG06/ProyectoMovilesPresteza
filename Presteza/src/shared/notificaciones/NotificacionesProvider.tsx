import * as SecureStore from 'expo-secure-store';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { DeviceEventEmitter } from 'react-native';

import {
  borrarPushToken,
  listarNotificaciones,
  marcarNotificacionLeida,
  marcarTodasNotificacionesLeidas,
  registrarPushToken,
  type Notificacion,
} from '@/api/notificaciones';
import {
  PermisoAvisos,
  type VariantePermisoAvisos,
} from '@/shared/components/notificaciones/PermisoAvisos';
import { useSession } from '@/session/context';
import { esAdmin, esRepartidor } from '@/session/roles';
import { EVENTO_AVISO, EVENTO_PEDIDO, EVENTO_RESERVA } from '@/shared/realtime/eventos';

import { avisarCambioCumpleanios } from './cumpleanios';
import {
  estadoPermisoAvisos,
  escucharPushRecibido,
  escucharToquePush,
  obtenerExpoPushToken,
  pedirPermisoAvisos,
  type PayloadPush,
} from './push';
import { useAvisoCumpleanios } from './useAvisoCumpleanios';
import { useNavegacionAvisos } from './useNavegacionAvisos';

// Las rutas /notifications ya existen en el backend (necesita supabase-notifications.sql).
const API_NOTIFICACIONES_HABILITADA = true;

function clavePermisoAvisos(userId: string) {
  return `presteza.avisos.permiso.${userId}`;
}

function variantePermiso(user?: { role?: string } | null): VariantePermisoAvisos {
  if (esAdmin(user)) return 'admin';
  if (esRepartidor(user)) return 'repartidor';
  return 'client';
}

type Api = {
  items: Notificacion[];
  unread: number;
  abierta: boolean;
  abrir: () => void;
  cerrar: () => void;
  refrescar: () => Promise<void>;
  leer: (id: string) => Promise<void>;
  leerTodas: () => Promise<void>;
};

const Ctx = createContext<Api | null>(null);

export function NotificacionesProvider({ children }: { children: ReactNode }) {
  useAvisoCumpleanios();
  useNavegacionAvisos();
  const { token, isAuthenticated, user } = useSession();
  const [items, setItems] = useState<Notificacion[]>([]);
  const [unread, setUnread] = useState(0);
  const [abierta, setAbierta] = useState(false);
  const [pedirPermiso, setPedirPermiso] = useState(false);
  const vistos = useRef<Set<string>>(new Set());
  const listo = useRef(false);
  const pushEnviado = useRef<string | null>(null);
  // Con qué sesión quedó registrado el push token, para soltarlo al cerrar sesión.
  const pushRegistrado = useRef<{ jwt: string; pushToken: string } | null>(null);
  const sesion = useRef({ token, userId: user?.id ?? null });
  sesion.current = { token, userId: user?.id ?? null };

  const registrarTokenSiHay = useCallback(async (jwt: string) => {
    if (!API_NOTIFICACIONES_HABILITADA) return;
    const pushToken = await obtenerExpoPushToken();
    if (!pushToken) return;
    // Misma APK / mismo token: al cambiar de cuenta hay que volver a guardar
    // para que admin o repartidor hereden el dispositivo.
    if (
      pushEnviado.current === pushToken &&
      pushRegistrado.current?.jwt === jwt
    ) {
      return;
    }
    try {
      await registrarPushToken(jwt, pushToken);
      pushEnviado.current = pushToken;
      pushRegistrado.current = { jwt, pushToken };
    } catch (err) {
      // Sin token en BD no hay push con la app cerrada.
      console.warn(
        '[Presteza] [push] no se pudo guardar token en el backend',
        err instanceof Error ? err.message : err,
      );
    }
  }, []);

  const refrescar = useCallback(async () => {
    if (!API_NOTIFICACIONES_HABILITADA || !token || !isAuthenticated) {
      setItems([]);
      setUnread(0);
      return;
    }
    try {
      const data = await listarNotificaciones(token);
      setItems(data.items);
      setUnread(data.unread);

      if (!listo.current) {
        data.items.forEach((item) => vistos.current.add(item.id));
        listo.current = true;
        return;
      }

      data.items.forEach((item) => vistos.current.add(item.id));
    } catch {
      // El endpoint puede no estar desplegado todavía.
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    listo.current = false;
    vistos.current = new Set();
    pushEnviado.current = null;
    void refrescar();
  }, [refrescar]);

  useEffect(() => {
    if (!API_NOTIFICACIONES_HABILITADA || !isAuthenticated || !token) return;

    const timer = setInterval(() => void refrescar(), 3000);
    const subs = [EVENTO_AVISO, EVENTO_PEDIDO, EVENTO_RESERVA].map((nombre) =>
      DeviceEventEmitter.addListener(nombre, () => void refrescar()),
    );

    return () => {
      clearInterval(timer);
      subs.forEach((sub) => sub.remove());
    };
  }, [isAuthenticated, refrescar, token]);

  useEffect(() => {
    if (!isAuthenticated || !token || !user?.id) {
      setPedirPermiso(false);
      return;
    }
    let vivo = true;
    const userId = user.id;
    (async () => {
      const estado = await estadoPermisoAvisos();
      if (!vivo) return;
      // Expo Go / web: sin módulo nativo; campanita in-app sigue.
      if (estado === 'unavailable') {
        avisarCambioCumpleanios();
        return;
      }
      if (estado === 'granted') {
        await registrarTokenSiHay(token);
        if (vivo) avisarCambioCumpleanios();
        return;
      }
      // Una pregunta por cuenta (admin / repartidor / cliente), no por celular.
      const yaPreguntado = await SecureStore.getItemAsync(clavePermisoAvisos(userId));
      if (!vivo) return;
      if (yaPreguntado === 'si' || yaPreguntado === 'omitido') {
        avisarCambioCumpleanios();
        return;
      }
      setPedirPermiso(true);
    })();
    return () => {
      vivo = false;
    };
  }, [isAuthenticated, registrarTokenSiHay, token, user?.id]);

  const activarPermiso = useCallback(async () => {
    const jwt = sesion.current.token;
    const userId = sesion.current.userId;
    setPedirPermiso(false);
    if (userId) await SecureStore.setItemAsync(clavePermisoAvisos(userId), 'si');
    const ok = await pedirPermisoAvisos();
    if (ok && jwt) await registrarTokenSiHay(jwt);
    avisarCambioCumpleanios();
  }, [registrarTokenSiHay]);

  const omitirPermiso = useCallback(async () => {
    const userId = sesion.current.userId;
    setPedirPermiso(false);
    if (userId) await SecureStore.setItemAsync(clavePermisoAvisos(userId), 'omitido');
    avisarCambioCumpleanios();
  }, []);

  // Al cerrar sesión, el celular deja de recibir los push de esa cuenta.
  // Si no, quien entre después en el mismo celular vería los pedidos del anterior.
  useEffect(() => {
    if (token) return;
    const registrado = pushRegistrado.current;
    if (!registrado) return;
    pushRegistrado.current = null;
    void borrarPushToken(registrado.jwt).catch(() => {
      // Si falla, el backend igual mueve el token cuando otra cuenta lo registre.
    });
  }, [token]);

  /**
   * Toque en un push: aquí solo se marca el aviso como leído.
   * La navegación (deep link a `/seguimiento?id=...`, incluso con la app
   * cerrada o sin sesión) la hace `useNavegacionAvisos`, en un solo lugar.
   */
  const marcarTocado = useCallback(
    (payload: PayloadPush) => {
      const jwt = sesion.current.token;
      if (!API_NOTIFICACIONES_HABILITADA || !payload.id || !jwt) return;
      vistos.current.add(payload.id);
      void marcarNotificacionLeida(jwt, payload.id)
        .then(() => refrescar())
        .catch(() => undefined);
    },
    [refrescar],
  );

  useEffect(() => {
    const recibido = escucharPushRecibido((payload) => {
      if (payload.id) vistos.current.add(payload.id);
      void refrescar();
    });
    const toque = escucharToquePush(marcarTocado);
    return () => {
      recibido.remove();
      toque.remove();
    };
  }, [marcarTocado, refrescar]);

  const leer = useCallback(
    async (id: string) => {
      if (!API_NOTIFICACIONES_HABILITADA || !token) return;
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, readAt: item.readAt || new Date().toISOString() } : item
        )
      );
      setUnread((prev) => Math.max(0, prev - 1));
      try {
        await marcarNotificacionLeida(token, id);
      } catch {
        void refrescar();
      }
    },
    [refrescar, token]
  );

  const leerTodas = useCallback(async () => {
    if (!API_NOTIFICACIONES_HABILITADA || !token) return;
    setItems((prev) =>
      prev.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() }))
    );
    setUnread(0);
    try {
      await marcarTodasNotificacionesLeidas(token);
    } catch {
      void refrescar();
    }
  }, [refrescar, token]);

  const api = useMemo<Api>(
    () => ({
      items,
      unread,
      abierta,
      abrir: () => {
        setAbierta(true);
        void refrescar();
      },
      cerrar: () => setAbierta(false),
      refrescar,
      leer,
      leerTodas,
    }),
    [abierta, items, leer, leerTodas, refrescar, unread]
  );

  return (
    <Ctx.Provider value={api}>
      {children}
      <PermisoAvisos
        visible={pedirPermiso}
        variante={variantePermiso(user)}
        onActivar={activarPermiso}
        onOmitir={omitirPermiso}
      />
    </Ctx.Provider>
  );
}

export function useNotificaciones() {
  const api = useContext(Ctx);
  if (!api) {
    throw new Error('useNotificaciones necesita NotificacionesProvider');
  }
  return api; 
}
