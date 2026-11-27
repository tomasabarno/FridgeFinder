import mongoose from "mongoose"
import { Review } from "../models/review.js"

function idValido(id) {
    return mongoose.isValidObjectId(id)
}

export async function buscarDeReceta(idReceta) {
    return await Review.find({ idReceta: idReceta })
}

export async function buscarUna(idUsuario, idReceta) {
    return await Review.findOne({ idUsuario: idUsuario, idReceta: idReceta })
}

export async function guardar(datos) {
    const nueva = new Review(datos)
    return await nueva.save()
}

// Editar: se trae el documento, se le cambian los campos y se vuelve a guardar
export async function actualizar(review, datos) {
    review.puntaje = datos.puntaje
    review.comentario = datos.comentario
    return await review.save()
}

export async function eliminar(id) {
    if (!idValido(id)) {
        return null
    }
    return await Review.findByIdAndDelete(id)
}
