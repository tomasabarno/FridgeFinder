import { buscarPorId as buscarUsuarioPorId } from "../repositories/usuarios.repository.js"
import { buscarTodas, buscarPorId, buscarPorUsuarioYNombre, guardar, actualizar, eliminar } from "../repositories/recetas.repository.js"
import { buscarDeReceta as buscarReviewsDeReceta, eliminar as eliminarReview } from "../repositories/reviews.repository.js"
import { buscarPorReceta as buscarGuardadasDeReceta, actualizar as actualizarGuardada, eliminar as eliminarGuardada } from "../repositories/guardadas.repository.js"
import { CATEGORIAS } from "../models/recetaPropia.js"
import { errorCon } from "../utils/errores.js"

function texto(valor) {
    return valor ? String(valor).trim() : ""
}

// Reglas que se MIRAN
function validar(datos) {
    const recibidos = datos || {}
    const nombre = texto(recibidos.nombre)
    const categoria = texto(recibidos.categoria) || "Otro"
    const pais = texto(recibidos.pais)
    const ingredientes = texto(recibidos.ingredientes)
    const instrucciones = texto(recibidos.instrucciones)
    const imagen = texto(recibidos.imagen)

    if (nombre === "" || ingredientes === "" || instrucciones === "") {
        throw errorCon(400, "Faltan datos: nombre, ingredientes e instrucciones")
    }

    if (nombre.length > 60) {
        throw errorCon(400, "El nombre puede tener hasta 60 caracteres")
    }

    if (!CATEGORIAS.includes(categoria)) {
        throw errorCon(400, "La categoría tiene que ser una de: " + CATEGORIAS.join(", "))
    }

    if (imagen !== "" && !imagen.includes("http")) {
        throw errorCon(400, "La imagen tiene que ser un link (http...)")
    }

    return {
        nombre: nombre,
        categoria: categoria,
        pais: pais,
        ingredientes: ingredientes,
        instrucciones: instrucciones,
        imagen: imagen
    }
}

async function traerUsuario(idUsuario) {
    const usuario = await buscarUsuarioPorId(idUsuario)
    if (!usuario) {
        throw errorCon(404, "No existe un usuario con id " + idUsuario)
    }
    return usuario
}

export function listarCategorias() {
    return CATEGORIAS
}

export async function listarRecetas() {
    return await buscarTodas()
}

export async function obtenerReceta(id) {
    const receta = await buscarPorId(id)
    if (!receta) {
        throw errorCon(404, "No existe una receta con id " + id)
    }
    return receta
}

export async function crearReceta(idUsuario, datos) {
    const limpios = validar(datos)                          // 1) mirar
    const usuario = await traerUsuario(idUsuario)           // 2) preguntar

    const repetida = await buscarPorUsuarioYNombre(idUsuario, limpios.nombre)
    if (repetida) {
        throw errorCon(409, "Ya publicaste una receta que se llama " + limpios.nombre)
    }

    return await guardar({                                  // 3) guardar
        idUsuario: idUsuario,
        autor: usuario.usuario,
        nombre: limpios.nombre,
        categoria: limpios.categoria,
        pais: limpios.pais,
        ingredientes: limpios.ingredientes,
        instrucciones: limpios.instrucciones,
        imagen: limpios.imagen
    })
}

export async function eliminarReceta(idUsuario, idReceta) {
    await traerUsuario(idUsuario)

    const receta = await buscarPorId(idReceta)
    if (!receta) {
        throw errorCon(404, "No existe una receta con id " + idReceta)
    }

    // 403: sé quién sos, pero esta receta no es tuya (clase 5)
    if (receta.idUsuario !== idUsuario) {
        throw errorCon(403, "Solo podés borrar tus propias recetas")
    }

    await eliminar(receta._id)

    // Al borrar la receta también se van sus reviews y las copias guardadas
    const reviews = await buscarReviewsDeReceta(idReceta)
    for (let i = 0; i < reviews.length; i++) {
        await eliminarReview(reviews[i]._id)
    }

    const guardadas = await buscarGuardadasDeReceta(idReceta)
    for (let i = 0; i < guardadas.length; i++) {
        await eliminarGuardada(guardadas[i]._id)
    }

    return receta
}

export async function editarReceta(idUsuario, idReceta, datos) {
    const limpios = validar(datos)                          // 1) mirar
    await traerUsuario(idUsuario)                           // 2) preguntar

    const receta = await buscarPorId(idReceta)
    if (!receta) {
        throw errorCon(404, "No existe una receta con id " + idReceta)
    }

    if (receta.idUsuario !== idUsuario) {
        throw errorCon(403, "Solo podés editar tus propias recetas")
    }

    // si le cambia el nombre, no puede quedar igual a otra receta suya
    const repetida = await buscarPorUsuarioYNombre(idUsuario, limpios.nombre)
    if (repetida && String(repetida._id) !== String(receta._id)) {
        throw errorCon(409, "Ya publicaste una receta que se llama " + limpios.nombre)
    }

    const editada = await actualizar(receta, limpios)       // 3) guardar

    // Las copias guardadas por otros usuarios tienen nombre y foto: se actualizan también
    const guardadas = await buscarGuardadasDeReceta(idReceta)
    for (let i = 0; i < guardadas.length; i++) {
        await actualizarGuardada(guardadas[i], editada.nombre, editada.imagen)
    }

    return editada
}
