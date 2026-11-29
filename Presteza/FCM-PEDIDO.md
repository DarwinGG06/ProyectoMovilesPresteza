# Push de pedido (FCM) · Presteza

El backend **ya envía** Expo Push al cambiar el estado del pedido
(`avisarCambioPedido` → `enviarPushExpo`). Para que llegue **con la app cerrada**
en Android hace falta FCM + APK.

## 1. Firebase (una vez)

1. [console.firebase.google.com](https://console.firebase.google.com) → crear proyecto.
2. Add app **Android** con package: `com.rafamontosteam.presteza`
3. Descargar `google-services.json` y ponerlo en esta carpeta:
   `Presteza/google-services.json`
   (ya referenciado en `app.json` como `android.googleServicesFile`).
4. Project settings → Service accounts → **Generate new private key**.
5. Subir ese JSON a Expo (secreto, no al git):
   ```bash
   cd Presteza
   eas credentials
   ```
   Android → preview → Google Service Account → FCM V1 → Upload.

## 2. Redeploy del backend

Tras el cambio de texto «Tu pedido está en camino», desplegar Nest a Vercel
para que el APK use esa versión.

## 3. Build APK

```bash
cd Presteza
eas build -p android --profile preview --clear-cache
```

El perfil `preview` fija `EXPO_PUBLIC_API_URL=https://presteza-seven.vercel.app`.
Si tu URL de Vercel es otra, cámbiala en `eas.json` antes del build.

## 4. Prueba del flujo (rúbrica)

1. Instalar el APK en un Android real.
2. Login **cliente** (`isa@gmail.com`) → aceptar permiso de notificaciones.
3. Hacer un pedido **domicilio** (con GPS).
4. **Cerrar la app** del todo (quitar de recientes).
5. En otro celular / misma app con **admin**: Preparar → Listo → asignar repartidor.
6. Con **repartidor**: salir a entregar (`en_camino`).
7. Debe llegar push: **«Tu pedido está en camino»**.
8. Al tocarlo → abre `/seguimiento?id=...`.

Si no llega: el cliente no tiene `expo_push_token` en Supabase, falta FCM V1 en
EAS, o el APK es anterior a este cableado.
