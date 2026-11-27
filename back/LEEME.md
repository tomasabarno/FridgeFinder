# FridgeFinder · back (Obligatorio 2)

Servidor con **Node + Express + Mongoose + MongoDB Atlas**, armado con las capas de las clases 8 a 10
(`routes → controllers → services → repositories → models`).

## Qué hace cada archivo

| Carpeta / archivo | Para qué sirve | Clase |
|---|---|---|
| `index.js` | Arranca todo: lee el `.env`, conecta la base, middlewares, monta las rutas, 404 y errores | 6, 7, 9 |
| `config/db.js` | Se conecta a Atlas | 9 |
| `models/` | Los moldes: `usuario`, `recetaGuardada`, `recetaPropia` (con la lista `CATEGORIAS`), `review` | 9, 10 |
| `repositories/` | El depósito: buscar y guardar en la base. No opina | 8, 9 |
| `services/` | El cocinero: todas las reglas (datos válidos, repetidos 409, no existe 404, no es tuyo 403) | 8, 10 |
| `controllers/` | El mozo: saca datos de `req`, elige el código y responde | 8 |
| `routes/` | Una línea por ruta | 6, 8 |
| `utils/errores.js` | `errorCon`: un error con código, para no repetirlo en cada service | 8 |

## Rutas

| Método | Ruta | Qué hace | Códigos |
|---|---|---|---|
| POST | `/usuarios` | Registrarse `{ usuario, password }` | 201, 400, 409 |
| POST | `/login` | Entrar `{ usuario, password }` → `{ id, usuario }` | 200, 400, 401 |
| GET | `/guardadas/:idUsuario` | Guardadas de ese usuario | 200, 404 |
| POST | `/guardadas/:idUsuario` | Guardar `{ idReceta, nombre, imagen, origen }` (`origen`: `api` o `comunidad`) | 201, 400, 404, 409 |
| DELETE | `/guardadas/:idUsuario/:idReceta` | Quitar una guardada | 200, 404 |
| GET | `/recetas/categorias` | La lista de categorías (la usa el front para sus `<select>`) | 200 |
| GET | `/recetas` | Todas las recetas publicadas | 200 |
| GET | `/recetas/:id` | Una receta publicada | 200, 404 |
| POST | `/recetas` | Publicar `{ idUsuario, nombre, categoria, pais, imagen, ingredientes, instrucciones }` | 201, 400, 404, 409 |
| PUT | `/recetas/:idUsuario/:idReceta` | Editar una receta propia `{ nombre, categoria, pais, imagen, ingredientes, instrucciones }` (también actualiza las copias guardadas) | 200, 400, 403, 404, 409 |
| DELETE | `/recetas/:idUsuario/:idReceta` | Borrar una receta propia (también borra sus reviews y copias guardadas) | 200, 403, 404 |
| GET | `/reviews/:idReceta` | Reviews de una receta (de TheMealDB o de la comunidad) | 200 |
| POST | `/reviews/:idReceta` | Dejar review `{ idUsuario, puntaje (1-5), comentario }` | 201, 400, 404, 409 |
| PUT | `/reviews/:idReceta/:idUsuario` | Editar mi review `{ puntaje (1-5), comentario }` | 200, 400, 404 |
| DELETE | `/reviews/:idReceta/:idUsuario` | Borrar mi review | 200, 404 |

## Cómo se prende

1. **Atlas**: cluster, usuario de base de datos y `0.0.0.0/0` en la lista de IP (clase 9).
2. Copiar `.env.example` a `.env` y completar `MONGO_URI` (usuario **de base de datos**, nombre de la base después de `.net/`,
   contraseña solo con letras y números). **El `.env` no se sube a ningún repositorio** (ya está en `.gitignore`).
3. `npm install` y `npm run dev`. Tiene que decir **"Conectado a MongoDB Atlas"**.
4. Probar en **Postman** importando `FridgeFinder.postman_collection.json` (las peticiones están numeradas, cada una dice el código esperado).
   Después de registrarte, pegá el `id` en la variable `idUsuario`; después de publicar una receta, el `_id` en `idReceta`.

## Lo que es provisorio (hay que consultarlo con el profe)

- **Login:** la contraseña se guarda tal cual en la base y no hay token; el front guarda el `id` del usuario en una variable
  (`auth.js`) y lo manda en la URL. Con lo visto hasta la clase 10 no se puede hacer el login "de verdad" en el servidor.
  Cuando lo expliquen, se cambia `services/usuarios.service.js` y se protegen las rutas con un middleware; el resto casi no se toca.
- **Un usuario con el `id` de otro podría ver sus guardadas.** Mismo motivo.
