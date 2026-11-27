import { registrarUsuario, loginUsuario } from "../services/usuarios.service.js"

// POST /usuarios
export async function registrar(req, res) {
    try {
        const creado = await registrarUsuario(req.body)
        res.status(201).json(creado)
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}

// POST /login
export async function login(req, res) {
    try {
        const usuario = await loginUsuario(req.body)
        res.json(usuario)
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}
