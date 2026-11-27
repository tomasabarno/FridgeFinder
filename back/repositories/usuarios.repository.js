import mongoose from "mongoose"
import { Usuario } from "../models/usuario.js"

function idValido(id) {
    return mongoose.isValidObjectId(id)
}


export async function buscarPorNombre(nombre) {
    return await Usuario.findOne({ usuario: nombre })
}

export async function buscarPorId(id) {
    if (!idValido(id)) {
        return null
    }
    return await Usuario.findById(id)
}

export async function guardar(datos) {
    const nuevo = new Usuario(datos)
    return await nuevo.save()
}
