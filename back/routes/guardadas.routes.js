import express from "express"
import { listar, agregar, quitar } from "../controllers/guardadas.controller.js"

const router = express.Router()

router.get("/:idUsuario", listar)                  // GET /guardadas/:idUsuario
router.post("/:idUsuario", agregar)                // POST /guardadas/:idUsuario
router.delete("/:idUsuario/:idReceta", quitar)     // DELETE /guardadas/:idUsuario/:idReceta

export default router
