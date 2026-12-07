# Evento gamer 2026: cómo ponerlo en marcha

## 1. GitHub
1. Creá una cuenta u organización de GitHub llamada `eventogamer2026`. 
2. Creá un repositorio público llamado exactamente `eventogamer2026.github.io`.
3. Subí todos estos archivos, incluida la carpeta `img` (Add file → Upload files).
4. En Settings → Pages, elegí la rama `main` y la carpeta `/ (root)`.
   El sitio queda en `https://eventogamer2026.github.io` y la votación en `.../disfraz.html`.

## 2. Firebase (gratis)
1. En https://console.firebase.google.com creá un proyecto nuevo, por ejemplo `eventogamer2026`.
2. Agregá una app **Web** (icono `</>`), copiá el bloque `firebaseConfig` y pegalo en `config.js`.
3. **Firestore Database** → Crear base de datos (modo producción, ubicación `southamerica-east1`).
4. Firestore → **Reglas**: copiá todo `firestore.rules`, pegalo y tocá Publicar.
   Si el organizador no es `nalvarez102@gmail.com`, cambiá el email en `firestore.rules` y en `config.js`.
5. **Authentication** → Comenzar → Método de acceso: activá **Anónimo** (para votar sin cuenta)
   y **Google** (para que vos abras, cierres y reinicies la votación).
6. Authentication → Configuración → Dominios autorizados: agregá `eventogamer2026.github.io`.

## 3. Fotos y nombres
- Las 7 fotos ya están en `img/` (`1.jpg` … `7.jpg`) y los nombres en `config.js` → `DISFRACES`.
- Para cambiar una, reemplazá el archivo con el mismo nombre o editá el nombre en `config.js`.

## 4. El día de la fiesta
- En la pantalla grande abrí `https://eventogamer2026.github.io/disfraz.html#pantalla`.
- Tocá **Entrar como organizador** con tu Google. Ahí aparecen Cerrar votación y Reiniciar votos.
- Hacé una prueba antes de la fiesta y después tocá **Reiniciar votos**.
- Cada celular vota un podio (1° = 3 puntos, 2° = 2, 3° = 1) y lo puede cambiar mientras la votación esté abierta.
  Ojo: si alguien abre la página en modo incógnito o en otro navegador, cuenta como otro celular.
