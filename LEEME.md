# FridgeFinder · Obligatorio 2

```
Obligatorio2/
├── back/    servidor (Node + Express + Mongoose + MongoDB Atlas)
└── front/   la página (HTML + CSS + JavaScript con módulos)
```

## Qué tiene la app
- Registro e inicio de sesión de usuarios.
- Búsqueda de recetas por ingredientes en TheMealDB (como el obligatorio 1), con filtro por país y paginación.
- **Recetas guardadas por usuario**, guardadas en MongoDB (agregar y quitar). Se pueden guardar tanto recetas de TheMealDB como de la comunidad.
- **Publicar recetas propias** y verlas en "Recetas de la comunidad" (con filtro por categoría). Cada usuario puede eliminar las suyas.
- **Reviews** (puntaje de 1 a 5 y comentario) en cualquier receta; una por usuario por receta, se puede borrar la propia.
- Perfil con el usuario y sus números.

## Para probarlo en tu compu
1. **Back:** seguir los pasos de `back/LEEME.md`. Tiene que quedar corriendo en `http://localhost:3000`.
2. **Front:** abrir la carpeta `front/` con un servidor local (por ejemplo la extensión Live Server de VS Code, como en el obligatorio 1).
   Los módulos de JavaScript no funcionan abriendo el `index.html` con doble clic.
3. Crear una cuenta y probar.

## Para publicarlo online (lo pide la letra)
En `front/js/api.js` está la línea `const API_PROPIA = "http://localhost:3000"`: cuando el back esté publicado, se cambia por su dirección.
Qué servicio usar para publicar no se vio en clase: hay que consultarlo con el profe.

## Arreglos respecto al obligatorio 1
- El mensaje "No encontramos recetas..." ya no aparece antes de buscar.
- Los botones Anterior / Siguiente responden también si se toca la flechita.
- Los errores al abrir una receta se ven en cualquier pantalla (antes quedaban ocultos).
- El texto que escriben los usuarios se escapa antes de mostrarse (si no, alguien podría meter código en una receta).
- Medidas vacías y videos faltantes ya no muestran "null" ni links rotos.
- Se sacaron Ayuda y Ajustes (eran pantallas de mentira) y Perfil ahora es real.

## Limitaciones conocidas
- La sesión se guarda en una variable: **al recargar la página hay que volver a entrar** (guardar la sesión en el navegador no se vio en clase).
- Ingredientes y países se escriben en inglés (es lo que entiende TheMealDB).
- Login provisorio: ver `back/LEEME.md`.

## Créditos
Recetas e imágenes de la búsqueda: TheMealDB (https://www.themealdb.com).
