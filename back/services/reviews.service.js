import { buscarPorId as buscarUsuarioPorId } from "../repositories/usuarios.repository.js"
import { buscarDeReceta, buscarUna, guardar, actualizar, eliminar } from "../repositories/reviews.repository.js"
import { errorCon } from "../utils/errores.js"

async function traerUsuario(idUsuario) {
    const usuario = await buscarUsuarioPorId(idUsuario)
    if (!usuario) {
        throw errorCon(404, "No existe un usuario con id " + idUsuario)
    }
    return usuario
}

// Reglas que se MIRAN
function validar(datos) {
    const recibidos = datos || {}
    const puntaje = Number(recibidos.puntaje)
    const comentario = recibidos.comentario ? String(recibidos.comentario).trim() : ""

    if (isNaN(puntaje) || puntaje < 1 || puntaje > 5 || puntaje % 1 !== 0) {
        throw errorCon(400, "El puntaje tiene que ser un número entero del 1 al 5")
    }

    if (comentario === "") {
        throw errorCon(400, "Escribí un comentario")
    }

    if (comentario.length > 300) {
        throw errorCon(400, "El comentario puede tener hasta 300 caracteres")
    }

    return { puntaje: puntaje, comentario: comentario }
}

export async function listarReviews(idReceta) {
    return await buscarDeReceta(idReceta)
}

export async function crearReview(idReceta, datos) {
    const limpios = validar(datos)                                  // 1) mirar
    const idUsuario = datos && datos.idUsuario ? String(datos.idUsuario) : ""
    const usuario = await traerUsuario(idUsuario)                   // 2) preguntar

    const yaOpino = await buscarUna(idUsuario, idReceta)
    if (yaOpino) {
        throw errorCon(409, "Ya dejaste una review en esta receta")
    }

    return await guardar({                                          // 3) guardar
        idReceta: idReceta,
        idUsuario: idUsuario,
        autor: usuario.usuario,
        puntaje: limpios.puntaje,
        comentario: limpios.comentario
    })
}

export async function quitarReview(idReceta, idUsuario) {
    await traerUsuario(idUsuario)

    const review = await buscarUna(idUsuario, idReceta)
    if (!review) {
        throw errorCon(404, "No dejaste una review en esta receta")
    }

    await eliminar(review._id)
    return review
}

export async function editarReview(idReceta, idUsuario, datos) {
    const limpios = validar(datos)                                  // 1) mirar
    await traerUsuario(idUsuario)                                   // 2) preguntar

    const review = await buscarUna(idUsuario, idReceta)
    if (!review) {
        throw errorCon(404, "No dejaste una review en esta receta")
    }

    return await actualizar(review, limpios)                        // 3) guardar
}
