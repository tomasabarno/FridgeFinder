// api.js — todos los pedidos viven acá: a TheMealDB y a nuestro servidor.
const BASE_URL = "https://www.themealdb.com/api/json/v1/1"

// Dirección de NUESTRO servidor. Cuando se publique online, se cambia solo esta línea.
const API_PROPIA = "https://fridgefinder-spj7.onrender.com"

// ===================== TheMealDB =====================

export async function obtenerRecetasPorIngrediente(ingrediente) {
    const respuesta = await fetch(`${BASE_URL}/filter.php?i=${ingrediente}`)
    if (!respuesta.ok) {
        throw new Error("No pudimos buscar recetas")
    }

    const datos = await respuesta.json()

    if (datos.meals === null) {
        return []
    }

    return datos.meals.map(meal => {
        return {
            id: meal.idMeal,
            nombre: meal.strMeal,
            imagen: meal.strMealThumb,
            origen: "api"
        }
    })
}

export async function buscarRecetasPorIngredientes(ingredientes) {
    const encontradas = []

    for (let i = 0; i < ingredientes.length; i++) {
        const recetas = await obtenerRecetasPorIngrediente(ingredientes[i])

        recetas.forEach(receta => {
            const yaEsta = encontradas.find(item => item.receta.id === receta.id)

            if (yaEsta) {
                yaEsta.veces = yaEsta.veces + 1
            } else {
                encontradas.push({ receta: receta, veces: 1 })
            }
        })
    }

    // Primero las que coinciden con TODOS los ingredientes, después las que coinciden con algunos
    const coincidenTodos = encontradas.filter(item => item.veces === ingredientes.length)
    const coincidenAlgunos = encontradas.filter(item => item.veces < ingredientes.length)

    const ordenadas = []
    coincidenTodos.forEach(item => ordenadas.push(item))
    coincidenAlgunos.forEach(item => ordenadas.push(item))

    return ordenadas.map(item => item.receta)
}

export async function obtenerRecetasPorPais(pais) {
    const paisNormalizado = capitalizarPrimeraLetra(pais)
    const respuesta = await fetch(`${BASE_URL}/filter.php?a=${paisNormalizado}`)
    if (!respuesta.ok) {
        throw new Error("No pudimos buscar recetas por país")
    }

    const datos = await respuesta.json()

    if (datos.meals === null) {
        return []
    }

    return datos.meals.map(meal => {
        return {
            id: meal.idMeal,
            nombre: meal.strMeal,
            imagen: meal.strMealThumb,
            origen: "api"
        }
    })
}

function capitalizarPrimeraLetra(texto) {
    const primeraLetra = texto.charAt(0).toUpperCase()
    const restoLetras = texto.slice(1).toLowerCase()
    return primeraLetra + restoLetras
}

export async function obtenerRecetaCompleta(id) {
    const respuesta = await fetch(`${BASE_URL}/lookup.php?i=${id}`)
    if (!respuesta.ok) {
        throw new Error("No pudimos cargar la receta")
    }

    const datos = await respuesta.json()

    if (datos.meals === null) {
        throw new Error("Esa receta ya no está disponible")
    }

    const meal = datos.meals[0]

    return {
        id: meal.idMeal,
        origen: "api",
        nombre: meal.strMeal,
        imagen: meal.strMealThumb,
        categoria: meal.strCategory,
        pais: meal.strArea,
        instrucciones: meal.strInstructions,
        video: meal.strYoutube,
        ingredientes: armarListaIngredientes(meal)
    }
}

function armarListaIngredientes(meal) {
    const ingredientes = []

    for (let i = 1; i <= 20; i++) {
        const ingrediente = meal["strIngredient" + i]
        const medida = meal["strMeasure" + i]

        if (ingrediente !== null && ingrediente !== "" && ingrediente !== undefined) {
            // Si la medida viene vacía o null, queda solo el ingrediente
            if (medida) {
                ingredientes.push((medida + " " + ingrediente).trim())
            } else {
                ingredientes.push(ingrediente)
            }
        }
    }

    return ingredientes
}

// ===================== Nuestro servidor =====================

// Un solo lugar para hacer los pedidos: arma el fetch, lee el JSON y
// convierte los errores del servidor ({ mensaje }) en un Error normal.
async function pedirAlServidor(ruta, metodo, body) {
    const opciones = { method: metodo, headers: { "Content-Type": "application/json" } }
    if (body !== undefined) {
        opciones.body = JSON.stringify(body)
    }

    let respuesta
    try {
        respuesta = await fetch(`${API_PROPIA}${ruta}`, opciones)
    } catch (error) {
        throw new Error("No pudimos conectar con el servidor. Probá de nuevo en un rato.")
    }

    const datos = await respuesta.json()

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "Algo salió mal")
    }

    return datos
}

// ---- usuarios ----

export async function registrarUsuario(usuario, password) {
    return await pedirAlServidor("/usuarios", "POST", { usuario: usuario, password: password })
}

export async function loginUsuario(usuario, password) {
    return await pedirAlServidor("/login", "POST", { usuario: usuario, password: password })
}

// ---- recetas guardadas ----

function limpiarGuardada(guardada) {
    return {
        id: guardada.idReceta,
        nombre: guardada.nombre,
        imagen: guardada.imagen,
        origen: guardada.origen
    }
}

export async function obtenerGuardadas(idUsuario) {
    const lista = await pedirAlServidor(`/guardadas/${idUsuario}`, "GET")
    return lista.map(limpiarGuardada)
}

export async function guardarRecetaEnServidor(idUsuario, receta) {
    const guardada = await pedirAlServidor(`/guardadas/${idUsuario}`, "POST", {
        idReceta: receta.id,
        nombre: receta.nombre,
        imagen: receta.imagen,
        origen: receta.origen
    })
    return limpiarGuardada(guardada)
}

export async function quitarGuardadaDelServidor(idUsuario, idReceta) {
    await pedirAlServidor(`/guardadas/${idUsuario}/${idReceta}`, "DELETE")
}

// ---- recetas de la comunidad ----

function limpiarRecetaComunidad(receta) {
    return {
        id: receta._id,
        origen: "comunidad",
        idUsuario: receta.idUsuario,
        autor: receta.autor,
        nombre: receta.nombre,
        categoria: receta.categoria,
        pais: receta.pais,
        ingredientes: receta.ingredientes,
        instrucciones: receta.instrucciones,
        imagen: receta.imagen
    }
}

export async function obtenerCategorias() {
    return await pedirAlServidor("/recetas/categorias", "GET")
}

export async function obtenerRecetasComunidad() {
    const lista = await pedirAlServidor("/recetas", "GET")
    return lista.map(limpiarRecetaComunidad)
}

export async function obtenerRecetaComunidad(id) {
    const receta = await pedirAlServidor(`/recetas/${id}`, "GET")
    return limpiarRecetaComunidad(receta)
}

export async function crearRecetaComunidad(idUsuario, datos) {
    const receta = await pedirAlServidor("/recetas", "POST", {
        idUsuario: idUsuario,
        nombre: datos.nombre,
        categoria: datos.categoria,
        pais: datos.pais,
        imagen: datos.imagen,
        ingredientes: datos.ingredientes,
        instrucciones: datos.instrucciones
    })
    return limpiarRecetaComunidad(receta)
}

export async function editarRecetaComunidad(idUsuario, idReceta, datos) {
    const receta = await pedirAlServidor(`/recetas/${idUsuario}/${idReceta}`, "PUT", {
        nombre: datos.nombre,
        categoria: datos.categoria,
        pais: datos.pais,
        imagen: datos.imagen,
        ingredientes: datos.ingredientes,
        instrucciones: datos.instrucciones
    })
    return limpiarRecetaComunidad(receta)
}

export async function eliminarRecetaComunidad(idUsuario, idReceta) {
    await pedirAlServidor(`/recetas/${idUsuario}/${idReceta}`, "DELETE")
}

// ---- reviews ----

function limpiarReview(review) {
    return {
        id: review._id,
        idUsuario: review.idUsuario,
        autor: review.autor,
        puntaje: review.puntaje,
        comentario: review.comentario
    }
}

export async function obtenerReviews(idReceta) {
    const lista = await pedirAlServidor(`/reviews/${idReceta}`, "GET")
    return lista.map(limpiarReview)
}

export async function crearReview(idReceta, idUsuario, puntaje, comentario) {
    const review = await pedirAlServidor(`/reviews/${idReceta}`, "POST", {
        idUsuario: idUsuario,
        puntaje: puntaje,
        comentario: comentario
    })
    return limpiarReview(review)
}

export async function editarReview(idReceta, idUsuario, puntaje, comentario) {
    const review = await pedirAlServidor(`/reviews/${idReceta}/${idUsuario}`, "PUT", {
        puntaje: puntaje,
        comentario: comentario
    })
    return limpiarReview(review)
}

export async function eliminarReview(idReceta, idUsuario) {
    await pedirAlServidor(`/reviews/${idReceta}/${idUsuario}`, "DELETE")
}
