// "as" para no confundir el buscarPorId de usuarios (clase 3: alias)
import { buscarPorId as buscarUsuarioPorId } from "../repositories/usuarios.repository.js"
import { buscarDelUsuario, buscarUna, guardar, eliminar } from "../repositories/guardadas.repository.js"
import { errorCon } from "../utils/errores.js"
import { ORIGENES } from "../models/recetaGuardada.js"

// Regla que hay que PREGUNTAR a la base: ¿existe ese usuario?
async function chequearUsuarioExiste(idUsuario) {
    const usuario = await buscarUsuarioPorId(idUsuario)
    if (!usuario) {
        throw errorCon(404, "No existe un usuario con id " + idUsuario)
    }
}

// Regla que se MIRA
function validar(datos) {
    const recibidos = datos || {}
    const idReceta = recibidos.idReceta ? String(recibidos.idReceta).trim() : ""
    const nombre = recibidos.nombre ? String(recibidos.nombre).trim() : ""
    const imagen = recibidos.imagen ? String(recibidos.imagen) : ""
    const origen = recibidos.origen ? String(recibidos.origen) : "api"

    if (idReceta === "" || nombre === "") {
        throw errorCon(400, "Faltan datos: idReceta y nombre")
    }

    if (!ORIGENES.includes(origen)) {
        throw errorCon(400, "El origen tiene que ser uno de: " + ORIGENES.join(", "))
    }

    return { idReceta: idReceta, nombre: nombre, imagen: imagen, origen: origen }
}

export async function listarGuardadas(idUsuario) {
    await chequearUsuarioExiste(idUsuario)
    return await buscarDelUsuario(idUsuario)
}

export async function guardarReceta(idUsuario, datos) {
    const limpios = validar(datos)                     // 1) mirar
    await chequearUsuarioExiste(idUsuario)             // 2) preguntar

    const yaGuardada = await buscarUna(idUsuario, limpios.idReceta)
    if (yaGuardada) {
        throw errorCon(409, "Esa receta ya está guardada")
    }

    return await guardar({                             // 3) guardar
        idUsuario: idUsuario,
        idReceta: limpios.idReceta,
        nombre: limpios.nombre,
        imagen: limpios.imagen,
        origen: limpios.origen
    })
}

export async function quitarReceta(idUsuario, idReceta) {
    await chequearUsuarioExiste(idUsuario)

    const guardada = await buscarUna(idUsuario, idReceta)
    if (!guardada) {
        throw errorCon(404, "Esa receta no está en tus guardadas")
    }

    await eliminar(guardada._id)
    return guardada
}
