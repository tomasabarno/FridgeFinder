import { listarReviews, crearReview, editarReview, quitarReview } from "../services/reviews.service.js"

// GET /reviews/:idReceta
export async function listar(req, res) {
    try {
        res.json(await listarReviews(req.params.idReceta))
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}

// POST /reviews/:idReceta   (el body trae idUsuario, puntaje y comentario)
export async function crear(req, res) {
    try {
        const nueva = await crearReview(req.params.idReceta, req.body)
        res.status(201).json(nueva)
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}

// PUT /reviews/:idReceta/:idUsuario   (el body trae puntaje y comentario nuevos)
export async function editar(req, res) {
    try {
        const editada = await editarReview(req.params.idReceta, req.params.idUsuario, req.body)
        res.json(editada)
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}

// DELETE /reviews/:idReceta/:idUsuario
export async function quitar(req, res) {
    try {
        await quitarReview(req.params.idReceta, req.params.idUsuario)
        res.json({ mensaje: "Review eliminada" })
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}
