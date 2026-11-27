import bcrypt from "bcryptjs"
import { buscarPorNombre, guardar } from "../repositories/usuarios.repository.js"
import { errorCon } from "../utils/errores.js"

// Deja usuario y password como texto, sin espacios de más en el usuario
function limpiar(datos) {
    const recibidos = datos || {}
    const usuario = recibidos.usuario ? String(recibidos.usuario).trim() : ""
    const password = recibidos.password ? String(recibidos.password) : ""
    return { usuario: usuario, password: password }
}

// Regla que se MIRA: alcanza con los datos que llegaron
function validarRegistro(datos) {
    const limpios = limpiar(datos)

    if (limpios.usuario === "" || limpios.password.length < 4) {
        throw errorCon(400, "Faltan datos: usuario y una contraseña de al menos 4 caracteres")
    }

    return limpios
}

// Devuelve el usuario sin la contraseña (el hash nunca sale del servidor)
function sinPassword(usuario) {
    return { id: usuario._id, usuario: usuario.usuario }
}

export async function registrarUsuario(datos) {
    const limpios = validarRegistro(datos)             // 1) mirar

    // 2) preguntar: hay que ir a la base (clase 10)
    const existente = await buscarPorNombre(limpios.usuario)
    if (existente) {
        throw errorCon(409, "Ya existe un usuario que se llama " + limpios.usuario)
    }

    // 3) guardar: la contraseña NO se guarda, se guarda su hash (clase 11)
    const hash = await bcrypt.hash(limpios.password, 10)

    const creado = await guardar({
        usuario: limpios.usuario,
        password: hash
    })

    return sinPassword(creado)
}

export async function loginUsuario(datos) {
    const limpios = limpiar(datos)

    if (limpios.usuario === "" || limpios.password === "") {
        throw errorCon(400, "Faltan datos: usuario y contraseña")
    }

    const encontrado = await buscarPorNombre(limpios.usuario)

    // El mismo mensaje si falla el usuario o la contraseña
    if (!encontrado) {
        throw errorCon(401, "Usuario o contraseña incorrectos")
    }

    // compare: ¿esta contraseña da este hash? (true o false)
    const coincide = await bcrypt.compare(limpios.password, encontrado.password)

    if (!coincide) {
        throw errorCon(401, "Usuario o contraseña incorrectos")
    }

    return sinPassword(encontrado)
}
