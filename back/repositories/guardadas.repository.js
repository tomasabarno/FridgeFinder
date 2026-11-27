import mongoose from "mongoose"
import { RecetaGuardada } from "../models/recetaGuardada.js"

function idValido(id) {
    return mongoose.isValidObjectId(id)
}

// find devuelve un ARRAY con todas las guardadas de ese usuario
export async function buscarDelUsuario(idUsuario) {
    return await RecetaGuardada.find({ idUsuario: idUsuario })
}

// findOne devuelve UNA, o null si ese usuario no la guardó
export async function buscarUna(idUsuario, idReceta) {
    return await RecetaGuardada.findOne({ idUsuario: idUsuario, idReceta: idReceta })
}

// todas las copias guardadas de una receta (de cualquier usuario)
export async function buscarPorReceta(idReceta) {
    return await RecetaGuardada.find({ idReceta: idReceta })
}

export async function guardar(datos) {
    const nueva = new RecetaGuardada(datos)
    return await nueva.save()
}

// Editar: se trae el documento, se le cambian nombre y foto y se vuelve a guardar
export async function actualizar(guardada, nombre, imagen) {
    guardada.nombre = nombre
    guardada.imagen = imagen
    return await guardada.save()
}

// recibe el _id de Mongo del documento guardado
export async function eliminar(id) {
    if (!idValido(id)) {
        return null
    }
    return await RecetaGuardada.findByIdAndDelete(id)
}
