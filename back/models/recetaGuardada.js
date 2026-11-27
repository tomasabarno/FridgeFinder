import mongoose from "mongoose"

// De dónde viene la receta: "api" (TheMealDB) o "comunidad" (publicada por un usuario)
export const ORIGENES = ["api", "comunidad"]

// Una receta guardada por un usuario.
// idUsuario e idReceta son campos simples (texto): idReceta es el id que
// usa TheMealDB y idUsuario es el _id que Mongo le puso al usuario.
const recetaGuardadaSchema = new mongoose.Schema({
    idUsuario: { type: String, required: true },
    idReceta: { type: String, required: true },
    nombre: { type: String, required: true },
    imagen: { type: String, default: "" },
    origen: { type: String, enum: ORIGENES, default: "api" },
    fechaDeCreacion: { type: Date, default: Date.now }
})

export const RecetaGuardada = mongoose.model("RecetaGuardada", recetaGuardadaSchema)
