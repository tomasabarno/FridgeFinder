
let sesion = null

export function iniciarSesion(datos) {
    sesion = { id: datos.id, usuario: datos.usuario }
}

export function cerrarSesion() {
    sesion = null
}

export function haySesion() {
    return sesion !== null
}

export function obtenerSesion() {
    return sesion
}
