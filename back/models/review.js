import mongoose from "mongoose"

// idReceta sirve para las dos clases de receta: el id de TheMealDB
// (número) o el _id de una receta publicada por un usuario.
const reviewSchema = new mongoose.Schema({
    idReceta: { type: String, required: true },
    idUsuario: { type: String, required: true },
    autor: { type: String, required: true },
    puntaje: { type: Number, required: true, min: 1 },
    comentario: { type: String, required: true },
    fechaDeCreacion: { type: Date, default: Date.now }
})

export const Review = mongoose.model("Review", reviewSchema)
