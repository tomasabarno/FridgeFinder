import { listarGuardadas, guardarReceta, quitarReceta } from "../services/guardadas.service.js"

export async function listar(req, res) {
    try {
        const lista = await listarGuardadas(req.params.idUsuario)
        res.json(lista)
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}

export async function agregar(req, res) {
    try {
        const nueva = await guardarReceta(req.params.idUsuario, req.body)
        res.status(201).json(nueva)
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}

// DELETE /guardadas/:idUsuario/:idReceta
export async function quitar(req, res) {
    try {
        const idReceta = req.params.idReceta
        await quitarReceta(req.params.idUsuario, idReceta)
        res.json({ mensaje: "Receta " + idReceta + " quitada de guardadas" })
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}
