# EventMap

Planos de estructura de truss para eventos: perspectiva, frente y planta acotados, sonido, propuesta de decoración y PDF final con la ficha del evento.

- **Web app instalable** (PWA): desde el celular o la compu, "Agregar a pantalla de inicio" / "Instalar app".
- **Sin conexión**: abre aunque no haya internet.
- **Nube (opcional)**: con Firebase, cada usuario ingresa con Google y sus proyectos se guardan en su cuenta (`users/{uid}/projects/{id}`). Sin Firebase guarda en el navegador.

## Publicar gratis (GitHub Pages)

1. Crear el repositorio vacío `eventmap` en GitHub y subir esta carpeta a la rama `main`.
2. En el repo: **Settings → Pages → Source: GitHub Actions**.
3. Cada push a `main` publica en `https://<usuario>.github.io/eventmap/`.

## Activar la base de datos (Firebase, plan gratis Spark)

1. https://console.firebase.google.com → **Agregar proyecto** → nombre `eventmap` (Analytics no hace falta).
2. **Compilación → Authentication → Comenzar → Google → Habilitar**.
3. **Authentication → Configuración → Dominios autorizados → Agregar** `<usuario>.github.io`.
4. **Compilación → Firestore Database → Crear base de datos** (modo producción, ubicación `southamerica-east1`).
5. **Firestore → Reglas**: pegar el contenido de `firestore.rules` y **Publicar**.
6. **Configuración del proyecto (⚙) → Tus apps → Web (</>)** → registrar "EventMap" → copiar el `firebaseConfig` en `firebase-config.js`.

La `apiKey` de Firebase para web no es secreta: la seguridad la dan las reglas de Firestore.

## Alternativa: Firebase Hosting

`npm i -g firebase-tools && firebase login && firebase deploy --project <id>` publica en `https://<id>.web.app` (y sube las reglas).
