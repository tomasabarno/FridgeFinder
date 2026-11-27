import express from "express"
import { registrar } from "../controllers/usuarios.controller.js"

const router = express.Router()

router.post("/", registrar)   // POST /usuarios

export default router
