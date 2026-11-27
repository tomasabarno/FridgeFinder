import express from "express"
import { listar, crear, editar, quitar } from "../controllers/reviews.controller.js"

const router = express.Router()

router.get("/:idReceta", listar)                    // GET /reviews/:idReceta
router.post("/:idReceta", crear)                    // POST /reviews/:idReceta
router.put("/:idReceta/:idUsuario", editar)        // PUT /reviews/:idReceta/:idUsuario
router.delete("/:idReceta/:idUsuario", quitar)      // DELETE /reviews/:idReceta/:idUsuario

export default router
