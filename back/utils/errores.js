// Un error normal, pero con un número adentro.
// El controller lo lee para elegir el código (clase 8).
export function errorCon(status, mensaje) {
    const error = new Error(mensaje)
    error.status = status
    return error
}
