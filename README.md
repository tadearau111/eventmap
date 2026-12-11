# EventMap

Planos de estructura de truss para eventos: perspectiva, frente y planta acotados, sonido, propuesta de decoración y PDF final con la ficha del evento.

- **Web app instalable** (PWA): desde el celular o la compu, "Agregar a pantalla de inicio" / "Instalar app".
- **Sin conexión**: abre aunque no haya internet.
- **Nube (opcional)**: con Firebase, cada usuario ingresa con Google y sus proyectos se guardan en su cuenta (`users/{uid}/projects/{id}`). Sin Firebase guarda en el navegador.

## Publicar gratis (GitHub Pages)

1. Repo: https://github.com/tadearau111/eventmap
2. https://github.com/tadearau111/eventmap/settings/pages → **Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
3. A los 1-2 minutos queda en `https://tadearau111.github.io/eventmap/` y cada cambio que se sube a `main` se publica solo.

## Usuarios

- El **usuario madre** es `tadee.01@hotmail.com` (definido en `cloud.js` y `firestore.rules`). Se crea una sola vez en Firebase:
  Authentication → Usuarios → Agregar usuario. Con email, "Olvidé mi clave" manda un correo para recuperarla.
- Adentro de la app, el admin ve **👥 Usuarios**: crea usuarios (nombre, usuario, clave) y los desactiva o reactiva.
- No hay registro público: Firestore solo deja leer y escribir a los usuarios activos de la colección `members`.
- Cada usuario cambia su clave en **👤 Mi cuenta**.

## Activar la base de datos (Firebase, plan gratis Spark)

1. https://console.firebase.google.com → **Agregar proyecto** → nombre `eventmap` (Analytics no hace falta).
2. **Authentication → Método de acceso → Correo electrónico/contraseña → Habilitar**.
3. **Authentication → Configuración → Dominios autorizados → Agregar** `<usuario>.github.io`.
4. **Compilación → Firestore Database → Crear base de datos** (modo producción, ubicación `southamerica-east1`).
5. **Firestore → Reglas**: pegar el contenido de `firestore.rules` y **Publicar**.
6. **Configuración del proyecto (⚙) → Tus apps → Web (</>)** → registrar "EventMap" → copiar el `firebaseConfig` en `firebase-config.js`.

La `apiKey` de Firebase para web no es secreta: la seguridad la dan las reglas de Firestore.

## Alternativa: Firebase Hosting

`npm i -g firebase-tools && firebase login && firebase deploy --project <id>` publica en `https://<id>.web.app` (y sube las reglas).
