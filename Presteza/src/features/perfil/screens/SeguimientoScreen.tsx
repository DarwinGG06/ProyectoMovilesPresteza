import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { BarraEstadosPedido } from '@/components/BarraEstadosPedido';
import Button from '@/components/Button';
import { idPedido } from '@/api/perfil';
import { formatCOP } from '@/services/cart/CartContext';
import { EvitarTeclado } from '@/shared/components/evitar-teclado/EvitarTeclado';
import { geocodeDestino } from '@/shared/components/mapa/geocodeDestino';
import { MapaRuta } from '@/shared/components/mapa/MapaRuta';
import type { PuntoMapa } from '@/shared/components/mapa/htmlMapaRuta';
import { Pergamino } from '@/shared/components/materiales/Pergamino';
import { SelloP } from '@/shared/components/nav-bar/SelloP';

import { formatFecha, textoEntrega, textoEstadoPedido } from '../utils';
import { useSeguimiento } from '../hooks/useSeguimiento';

export function SeguimientoScreen() {
  const seguimiento = useSeguimiento();
  const [destino, setDestino] = useState<PuntoMapa | null>(null);

  useEffect(() => {
    const pedido = seguimiento.pedido;
    const lat = pedido?.deliveryLat;
    const lng = pedido?.deliveryLng;
    if (lat != null && lng != null && Number.isFinite(lat) && Number.isFinite(lng)) {
      setDestino({ lat, lng });
      return;
    }

    const dir = pedido?.deliveryAddress;
    if (!dir) {
      setDestino(null);
      return;
    }
    let vivo = true;
    void geocodeDestino(dir).then((p) => {
      if (vivo) setDestino(p);
    });
    return () => {
      vivo = false;
    };
  }, [
    seguimiento.pedido?.deliveryAddress,
    seguimiento.pedido?.deliveryLat,
    seguimiento.pedido?.deliveryLng,
  ]);

  if (!seguimiento.isAuthenticated) {
    return (
      <View className="flex-1 items-center justify-center bg-pergamino px-6">
        <Text className="text-center font-serif-light text-2xl text-tinta">
          Entra a tu cuenta para ver el pedido.
        </Text>
        <Pressable onPress={seguimiento.irAlPerfil} className="mt-6">
          <Text className="font-roboto text-[13px] tracking-[2px] text-marca">IR AL PERFIL</Text>
        </Pressable>
      </View>
    );
  }

  if (seguimiento.cargando) {
    return (
      <View className="flex-1 items-center justify-center bg-pergamino">
        <SelloP size="md" />
        <Text className="mt-4 font-roboto text-sm text-tinta/70">Buscando tu pedido...</Text>
      </View>
    );
  }

  const pedido = seguimiento.pedido;

  return (
    <EvitarTeclado>
      <Pergamino fill>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="px-6 pb-16 pt-10">
            <Text className="font-roboto text-[12px] tracking-[4px] text-marca">EN COCINA</Text>
            <Text className="mt-2 font-serif-light text-[36px] leading-[40px] text-tinta">
              Seguimiento
            </Text>
            <View className="mt-4 h-px w-10 bg-marca/35" />

            {seguimiento.error ? (
              <Text className="mt-6 font-roboto text-sm text-red-700">{seguimiento.error}</Text>
            ) : null}

            {!pedido ? (
              <View className="mt-8">
                <Text className="font-roboto text-base leading-6 text-tinta/70">
                  Todavía no hay un pedido para seguir.
                </Text>
                <Button className="mt-6" variant="gold" text="VER LA CARTA" onPress={seguimiento.irAlMenu} />
              </View>
            ) : (
              <View className="mt-8">
                <Text className="font-roboto text-[12px] tracking-[2px] text-marca">
                  #{idPedido(pedido).slice(-8).toUpperCase()}
                </Text>
                <Text className="mt-2 font-serif-light text-2xl text-tinta">
                  {textoEstadoPedido(pedido.status)}
                </Text>
                <Text className="mt-1 font-roboto text-sm text-tinta/70">
                  {formatFecha(pedido.createdAt)}
                </Text>
                {textoEntrega(pedido) ? (
                  <Text className="mt-2 font-roboto text-sm text-tinta/70">
                    {textoEntrega(pedido)}
                  </Text>
                ) : null}

                {pedido.tipo === 'domicilio' || pedido.deliveryAddress ? (
                  <View className="mt-6 overflow-hidden border border-linea bg-white">
                    <MapaRuta
                      alto={280}
                      destino={destino}
                      repartidor={
                        pedido.courierLat != null && pedido.courierLng != null
                          ? { lat: pedido.courierLat, lng: pedido.courierLng }
                          : null
                      }
                    />
                    <Text className="px-4 py-3 text-center font-roboto text-sm text-tinta">
                      {!destino
                        ? 'Buscando tu dirección en el mapa…'
                        : pedido.courierLat != null
                          ? 'La moto es el repartidor, la casita tu dirección y la P la sede.'
                          : 'La casita es tu dirección y la P es Presteza. La moto aparece en camino.'}
                    </Text>
                  </View>
                ) : null}

                <View className="mt-8">
                  <BarraEstadosPedido
                    status={pedido.status}
                    amplia
                    domicilio={pedido.tipo === 'domicilio' || Boolean(pedido.deliveryAddress)}
                  />
                </View>

                <View className="mt-8 border-t border-madera/20 pt-5">
                  {(pedido.products ?? []).map((item, index) => (
                    <View key={`${item.dishId}-${index}`} className="py-2">
                      <View className="flex-row items-baseline">
                        <Text className="flex-1 font-roboto text-base text-tinta">
                          {item.quantity} × {item.name}
                        </Text>
                        <Text className="font-roboto text-marca">
                          {formatCOP(item.unit_price * item.quantity)}
                        </Text>
                      </View>
                      {(item.adds ?? []).length > 0 ? (
                        <View className="mt-1.5 gap-1 border-l border-oro/40 pl-3">
                          {(item.adds ?? []).map((extra, i) => (
                            <View
                              key={`${extra.name}-${i}`}
                              className="flex-row items-baseline justify-between gap-2">
                              <Text className="flex-1 font-roboto text-sm text-tinta/70">
                                + {extra.name}
                              </Text>
                              {extra.price != null ? (
                                <Text className="font-roboto text-[12px] text-tinta/55">
                                  {formatCOP(extra.price)}
                                </Text>
                              ) : null}
                            </View>
                          ))}
                        </View>
                      ) : null}
                    </View>
                  ))}
                  <View className="mt-4 flex-row items-end justify-between">
                    <Text className="font-roboto text-[12px] tracking-[2px] text-marca">TOTAL</Text>
                    <Text className="font-serif-light text-3xl text-tinta">
                      {formatCOP(pedido.total || 0)}
                    </Text>
                  </View>
                </View>

                {String(pedido.status || '').toLowerCase() === 'pendiente' ? (
                  <Button
                    className="mt-8"
                    text="CANCELAR PEDIDO"
                    onPress={seguimiento.cancelar}
                  />
                ) : null}
                <Button className="mt-4" variant="gold" text="MI CUENTA" onPress={seguimiento.irAlPerfil} />
              </View>
            )}
          </View>
        </ScrollView>
      </Pergamino>
    </EvitarTeclado>
  );
}
