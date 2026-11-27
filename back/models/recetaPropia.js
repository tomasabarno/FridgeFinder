import mongoose from "mongoose"

// La lista se escribe UNA sola vez y se exporta: la usa el molde (enum),
// la validación del service y la ruta que se la entrega al front (clase 10).
export const CATEGORIAS = ["Entrada", "Plato principal", "Postre", "Desayuno", "Vegetariano", "Otro"]

const recetaPropiaSchema = new mongoose.Schema({
    idUsuario: { type: String, required: true },
    autor: { type: String, required: true },
    nombre: { type: String, required: true },
    categoria: { type: String, enum: CATEGORIAS, default: "Otro" },
    pais: { type: String, default: "" },
    ingredientes: { type: String, required: true },
    instrucciones: { type: String, required: true },
    imagen: { type: String, default: "" },
    fechaDeCreacion: { type: Date, default: Date.now }
})

export const RecetaPropia = mongoose.model("RecetaPropia", recetaPropiaSchema)
