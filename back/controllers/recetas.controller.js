import { listarCategorias, listarRecetas, obtenerReceta, crearReceta, editarReceta, eliminarReceta } from "../services/recetas.service.js"

// GET /recetas/categorias
export function categorias(req, res) {
    res.json(listarCategorias())
}

// GET /recetas
export async function listar(req, res) {
    try {
        res.json(await listarRecetas())
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}

// GET /recetas/:id
export async function obtener(req, res) {
    try {
        res.json(await obtenerReceta(req.params.id))
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}

// POST /recetas   (el body trae idUsuario y los datos de la receta)
export async function crear(req, res) {
    try {
        const datos = req.body || {}
        const nueva = await crearReceta(String(datos.idUsuario || ""), datos)
        res.status(201).json(nueva)
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}

// PUT /recetas/:idUsuario/:idReceta   (el body trae los datos nuevos de la receta)
export async function editar(req, res) {
    try {
        const editada = await editarReceta(req.params.idUsuario, req.params.idReceta, req.body)
        res.json(editada)
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}

// DELETE /recetas/:idUsuario/:idReceta
export async function eliminar(req, res) {
    try {
        const idReceta = req.params.idReceta
        await eliminarReceta(req.params.idUsuario, idReceta)
        res.json({ mensaje: "Receta " + idReceta + " eliminada" })
    } catch (error) {
        res.status(error.status || 500).json({ mensaje: error.message })
    }
}
