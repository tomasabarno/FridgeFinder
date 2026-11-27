import mongoose from "mongoose"
import { RecetaPropia } from "../models/recetaPropia.js"

function idValido(id) {
    return mongoose.isValidObjectId(id)
}

export async function buscarTodas() {
    return await RecetaPropia.find({})
}

export async function buscarPorId(id) {
    if (!idValido(id)) {
        return null
    }
    return await RecetaPropia.findById(id)
}

// para no dejar que un mismo usuario publique dos recetas con el mismo nombre
export async function buscarPorUsuarioYNombre(idUsuario, nombre) {
    return await RecetaPropia.findOne({ idUsuario: idUsuario, nombre: nombre })
}

export async function guardar(datos) {
    const nueva = new RecetaPropia(datos)
    return await nueva.save()
}

// Editar: se trae el documento, se le cambian los campos y se vuelve a guardar
export async function actualizar(receta, datos) {
    receta.nombre = datos.nombre
    receta.categoria = datos.categoria
    receta.pais = datos.pais
    receta.ingredientes = datos.ingredientes
    receta.instrucciones = datos.instrucciones
    receta.imagen = datos.imagen
    return await receta.save()
}

export async function eliminar(id) {
    if (!idValido(id)) {
        return null
    }
    return await RecetaPropia.findByIdAndDelete(id)
}
