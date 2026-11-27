import express from "express"
import { categorias, listar, obtener, crear, editar, eliminar } from "../controllers/recetas.controller.js"

const router = express.Router()

// /categorias va ANTES de /:id, si no Express lo toma como un id (clase 7)
router.get("/categorias", categorias)               // GET /recetas/categorias
router.get("/", listar)                             // GET /recetas
router.get("/:id", obtener)                         // GET /recetas/:id
router.post("/", crear)                             // POST /recetas
router.put("/:idUsuario/:idReceta", editar)       // PUT /recetas/:idUsuario/:idReceta
router.delete("/:idUsuario/:idReceta", eliminar)    // DELETE /recetas/:idUsuario/:idReceta

export default router
