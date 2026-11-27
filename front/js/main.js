import {
    buscarRecetasPorIngredientes, obtenerRecetaCompleta, obtenerRecetasPorPais,
    registrarUsuario, loginUsuario,
    obtenerGuardadas, guardarRecetaEnServidor, quitarGuardadaDelServidor,
    obtenerCategorias, obtenerRecetasComunidad, obtenerRecetaComunidad, crearRecetaComunidad, editarRecetaComunidad, eliminarRecetaComunidad,
    obtenerReviews, crearReview, editarReview, eliminarReview
} from "./api.js"
import { iniciarSesion, cerrarSesion, haySesion, obtenerSesion } from "./auth.js"
import {
    mostrar, ocultar, mensaje, vaciar,
    renderChips, renderCategorias, renderListado, renderMisRecetas, renderPaginacion,
    renderDetalle, renderDetalleComunidad, renderReviews, renderPerfil
} from "./ui.js"

// ===================== Elementos de la página =====================

const btnMenu = document.querySelector("#btnMenu")
const btnLogo = document.querySelector("#btnLogo")
const menuHamburguesa = document.querySelector("#menuHamburguesa")
const pAviso = document.querySelector("#aviso")

const divLogin = document.querySelector("#login")
const inpLoginUsuario = document.querySelector("#loginUsuario")
const inpLoginPassword = document.querySelector("#loginPassword")
const pMensajeLogin = document.querySelector("#mensajeLogin")
const btnLogin = document.querySelector("#btnLogin")
const btnIrRegistro = document.querySelector("#btnIrRegistro")

const divRegistro = document.querySelector("#registro")
const inpRegistroUsuario = document.querySelector("#registroUsuario")
const inpRegistroPassword = document.querySelector("#registroPassword")
const inpRegistroPassword2 = document.querySelector("#registroPassword2")
const pMensajeRegistro = document.querySelector("#mensajeRegistro")
const btnRegistrar = document.querySelector("#btnRegistrar")
const btnIrLogin = document.querySelector("#btnIrLogin")

const divBusqueda = document.querySelector("#busqueda")
const inpIngrediente = document.querySelector("#ingrediente")
const btnAgregarIngrediente = document.querySelector("#btnAgregarIngrediente")
const divChips = document.querySelector("#chips")
const btnBuscar = document.querySelector("#btnBuscar")
const btnVaciar = document.querySelector("#btnVaciar")
const pMensaje = document.querySelector("#mensaje")
const divResultados = document.querySelector("#resultados")
const divPaginacion = document.querySelector("#paginacion")
const inputPais = document.querySelector("#inputPais")
const btnFiltrarPais = document.querySelector("#btnFiltrarPais")
const selectTamanioPagina = document.querySelector("#selectTamanioPagina")

const divDetalle = document.querySelector("#detalle")
const btnVolverDetalle = document.querySelector("#btnVolverDetalle")
const divDetalleContenido = document.querySelector("#detalleContenido")
const divReviews = document.querySelector("#reviews")

const divGuardadas = document.querySelector("#guardadas")
const divListaGuardadas = document.querySelector("#listaGuardadas")

const divComunidad = document.querySelector("#comunidad")
const selectFiltroCategoria = document.querySelector("#selectFiltroCategoria")
const divListaComunidad = document.querySelector("#listaComunidad")

const divPublicar = document.querySelector("#publicar")
const inpPublicarNombre = document.querySelector("#publicarNombre")
const selectPublicarCategoria = document.querySelector("#publicarCategoria")
const inpPublicarPais = document.querySelector("#publicarPais")
const inpPublicarImagen = document.querySelector("#publicarImagen")
const txtPublicarIngredientes = document.querySelector("#publicarIngredientes")
const txtPublicarInstrucciones = document.querySelector("#publicarInstrucciones")
const pMensajePublicar = document.querySelector("#mensajePublicar")
const btnPublicar = document.querySelector("#btnPublicar")
const btnCancelarEdicion = document.querySelector("#btnCancelarEdicion")
const h1TituloPublicar = document.querySelector("#tituloPublicar")
const divListaMisRecetas = document.querySelector("#listaMisRecetas")

const divPerfil = document.querySelector("#perfil")
const divPerfilContenido = document.querySelector("#perfilContenido")

// ===================== Pantallas =====================

const pantallas = [
    { nombre: "login", elemento: divLogin },
    { nombre: "registro", elemento: divRegistro },
    { nombre: "busqueda", elemento: divBusqueda },
    { nombre: "detalle", elemento: divDetalle },
    { nombre: "guardadas", elemento: divGuardadas },
    { nombre: "comunidad", elemento: divComunidad },
    { nombre: "publicar", elemento: divPublicar },
    { nombre: "perfil", elemento: divPerfil }
]

let pantallaActual = "login"
let pantallaAnterior = "busqueda"

function mostrarPantalla(nombre) {
    pantallas.forEach(pantalla => {
        if (pantalla.nombre === nombre) {
            mostrar(pantalla.elemento)
        } else {
            ocultar(pantalla.elemento)
        }
    })

    pantallaActual = nombre
    avisar("")
}

// El aviso general se ve en cualquier pantalla (para errores que no son de un formulario)
function avisar(texto) {
    mensaje(pAviso, texto)

    if (texto === "") {
        ocultar(pAviso)
    } else {
        mostrar(pAviso)
        window.scrollTo(0, 0)
    }
}

// ===================== Datos de la app =====================

let ingredientesIngresados = []

let resultadosBusqueda = []
let resultadosFiltrados = []
let haBuscado = false
let filtroPaisActivo = false

let paginaActual = 1
let tamanioPagina = 10

let recetasGuardadas = []
let recetasComunidad = []
let categoriasPropias = []

let recetaActualDetalle = null

// Edición: id de la receta que estoy editando (null = estoy publicando una nueva)
let idRecetaEditando = null
// Edición de reviews: true mientras estoy editando mi review
let editandoReview = false

// ===================== Funciones de ayuda =====================

function buscarAncestroConClase(elemento, clase) {
    while (elemento !== null && !elemento.classList.contains(clase)) {
        elemento = elemento.parentElement
    }
    return elemento
}

function calcularTotalPaginas(cantidadItems, tamanio) {
    if (cantidadItems === 0) {
        return 1
    }

    let totalPaginas = 0
    for (let i = 0; i < cantidadItems; i += tamanio) {
        totalPaginas = totalPaginas + 1
    }
    return totalPaginas
}

function obtenerPagina(lista, pagina, tamanio) {
    const inicio = (pagina - 1) * tamanio
    const fin = inicio + tamanio
    return lista.filter((item, indice) => indice >= inicio && indice < fin)
}

function idsDeGuardadas() {
    return recetasGuardadas.map(receta => receta.id)
}

// ===================== Dibujar cada pantalla con los datos actuales =====================

function actualizarListado() {
    const idsGuardados = idsDeGuardadas()

    // Antes de buscar, no hay resultados que mostrar: se explica qué hacer
    if (!haBuscado) {
        renderListado(divResultados, [], idsGuardados, "Agregá tus ingredientes y tocá Buscar recetas para ver resultados.")
        vaciar(divPaginacion)
        return
    }

    if (resultadosFiltrados.length === 0) {
        const texto = filtroPaisActivo
            ? "No encontramos recetas con esos ingredientes de ese país."
            : "No encontramos recetas con esos ingredientes."
        renderListado(divResultados, [], idsGuardados, texto)
        vaciar(divPaginacion)
        return
    }

    const totalPaginas = calcularTotalPaginas(resultadosFiltrados.length, tamanioPagina)

    if (paginaActual > totalPaginas) {
        paginaActual = totalPaginas
    }
    if (paginaActual < 1) {
        paginaActual = 1
    }

    const paginaDeRecetas = obtenerPagina(resultadosFiltrados, paginaActual, tamanioPagina)

    renderListado(divResultados, paginaDeRecetas, idsGuardados)
    renderPaginacion(divPaginacion, paginaActual, totalPaginas)
}

function actualizarVistaGuardadas() {
    renderListado(divListaGuardadas, recetasGuardadas, idsDeGuardadas(), "Todavía no guardaste ninguna receta.")
}

function actualizarVistaComunidad() {
    const categoria = selectFiltroCategoria.value
    const filtradas = categoria === ""
        ? recetasComunidad
        : recetasComunidad.filter(receta => receta.categoria === categoria)

    const textoVacio = categoria === ""
        ? "Todavía no hay recetas publicadas. ¡Publicá la primera!"
        : "No hay recetas en esa categoría."

    renderListado(divListaComunidad, filtradas, idsDeGuardadas(), textoVacio)
}

function actualizarMisRecetas() {
    const idUsuario = obtenerSesion().id
    const mias = recetasComunidad.filter(receta => receta.idUsuario === idUsuario)
    renderMisRecetas(divListaMisRecetas, mias)
}

function dibujarDetalle() {
    if (recetaActualDetalle === null) {
        return
    }

    const estaGuardada = recetasGuardadas.find(receta => receta.id === recetaActualDetalle.id) !== undefined

    if (recetaActualDetalle.origen === "comunidad") {
        const esMia = recetaActualDetalle.idUsuario === obtenerSesion().id
        renderDetalleComunidad(divDetalleContenido, recetaActualDetalle, estaGuardada, esMia)
    } else {
        renderDetalle(divDetalleContenido, recetaActualDetalle, estaGuardada)
    }
}

// Cuando algo cambia (guardar, quitar, eliminar), se redibuja todo lo que lo muestra
function actualizarTodo() {
    actualizarListado()
    actualizarVistaGuardadas()
    actualizarVistaComunidad()
    actualizarMisRecetas()
    dibujarDetalle()
}

// ===================== Carga de datos desde nuestro servidor =====================

async function cargarCategorias() {
    if (categoriasPropias.length === 0) {
        categoriasPropias = await obtenerCategorias()
        renderCategorias(selectFiltroCategoria, categoriasPropias, "Todas")
        renderCategorias(selectPublicarCategoria, categoriasPropias)
    }
}

async function cargarComunidad() {
    recetasComunidad = await obtenerRecetasComunidad()
    await cargarCategorias()
}

async function abrirPantalla(destino) {
    try {
        if (destino === "guardadas") {
            actualizarVistaGuardadas()
        } else if (destino === "comunidad") {
            await cargarComunidad()
            actualizarVistaComunidad()
        } else if (destino === "publicar") {
            await cargarComunidad()
            actualizarMisRecetas()
        } else if (destino === "perfil") {
            await cargarComunidad()
            const idUsuario = obtenerSesion().id
            const publicadas = recetasComunidad.filter(receta => receta.idUsuario === idUsuario)
            renderPerfil(divPerfilContenido, obtenerSesion(), recetasGuardadas.length, publicadas.length)
        }

        mostrarPantalla(destino)
    } catch (error) {
        avisar(error.message)
    }
}

async function abrirDetalle(id, origen) {
    try {
        let receta
        if (origen === "comunidad") {
            receta = await obtenerRecetaComunidad(id)
        } else {
            receta = await obtenerRecetaCompleta(id)
        }

        const reviews = await obtenerReviews(id)

        recetaActualDetalle = receta
        editandoReview = false
        dibujarDetalle()
        renderReviews(divReviews, reviews, obtenerSesion().id, editandoReview)

        if (pantallaActual !== "detalle") {
            pantallaAnterior = pantallaActual
        }
        mostrarPantalla("detalle")
    } catch (error) {
        avisar(error.message)
    }
}

async function recargarReviews() {
    const reviews = await obtenerReviews(recetaActualDetalle.id)
    renderReviews(divReviews, reviews, obtenerSesion().id, editandoReview)
}

// ===================== Sesión =====================

async function entrar(datosUsuario) {
    // Primero se traen sus guardadas; si eso falla, no se inicia la sesión
    recetasGuardadas = await obtenerGuardadas(datosUsuario.id)

    iniciarSesion(datosUsuario)

    inpLoginUsuario.value = ""
    inpLoginPassword.value = ""
    inpRegistroUsuario.value = ""
    inpRegistroPassword.value = ""
    inpRegistroPassword2.value = ""
    mensaje(pMensajeLogin, "")
    mensaje(pMensajeRegistro, "")

    mostrar(btnMenu)
    actualizarListado()
    mostrarPantalla("busqueda")
}

function reiniciarEstado() {
    ingredientesIngresados = []
    resultadosBusqueda = []
    resultadosFiltrados = []
    haBuscado = false
    filtroPaisActivo = false
    paginaActual = 1
    recetasGuardadas = []
    recetasComunidad = []
    recetaActualDetalle = null

    inpIngrediente.value = ""
    inputPais.value = ""
    mensaje(pMensaje, "")
    renderChips(divChips, ingredientesIngresados)
    actualizarListado()
}

function salir() {
    cerrarSesion()
    reiniciarEstado()
    ocultar(btnMenu)
    ocultar(menuHamburguesa)
    mostrarPantalla("login")
}

// ===================== Búsqueda: filtro por país =====================

async function aplicarFiltroPais() {
    if (!haBuscado) {
        mensaje(pMensaje, "Primero buscá recetas por ingredientes")
        return
    }

    const paisTexto = inputPais.value.trim()

    if (paisTexto === "") {
        resultadosFiltrados = resultadosBusqueda
        filtroPaisActivo = false
        paginaActual = 1
        actualizarListado()
        return
    }

    try {
        mensaje(pMensaje, "Filtrando por país...", false)
        const recetasDelPais = await obtenerRecetasPorPais(paisTexto)

        resultadosFiltrados = resultadosBusqueda.filter(receta => {
            return recetasDelPais.find(r => r.id === receta.id)
        })

        filtroPaisActivo = true
        mensaje(pMensaje, "")
        paginaActual = 1
        actualizarListado()
    } catch (error) {
        mensaje(pMensaje, error.message)
    }
}

// ===================== Guardar / quitar / eliminar =====================

async function alternarGuardado(id, origen) {
    const idUsuario = obtenerSesion().id

    try {
        const yaGuardada = recetasGuardadas.find(receta => receta.id === id)

        if (yaGuardada) {
            await quitarGuardadaDelServidor(idUsuario, id)
            recetasGuardadas = recetasGuardadas.filter(receta => receta.id !== id)
        } else {
            let receta = resultadosBusqueda.find(r => r.id === id)
            if (receta === undefined) {
                receta = recetasComunidad.find(r => r.id === id)
            }
            if (receta === undefined && recetaActualDetalle !== null && recetaActualDetalle.id === id) {
                receta = recetaActualDetalle
            }
            if (receta === undefined) {
                return
            }

            const nueva = await guardarRecetaEnServidor(idUsuario, {
                id: receta.id,
                nombre: receta.nombre,
                imagen: receta.imagen,
                origen: origen
            })
            recetasGuardadas.push(nueva)
        }

        actualizarTodo()
    } catch (error) {
        avisar(error.message)
    }
}

async function eliminarMiReceta(id) {
    try {
        await eliminarRecetaComunidad(obtenerSesion().id, id)

        // El servidor también borra sus reviews y las copias guardadas
        recetasComunidad = recetasComunidad.filter(receta => receta.id !== id)
        recetasGuardadas = recetasGuardadas.filter(receta => receta.id !== id)

        if (recetaActualDetalle !== null && recetaActualDetalle.id === id) {
            recetaActualDetalle = null
            mostrarPantalla(pantallaAnterior)
        }

        actualizarTodo()
    } catch (error) {
        avisar(error.message)
    }
}

// Vuelve el formulario de publicar a su estado normal (publicar una receta nueva)
function limpiarFormularioPublicar() {
    idRecetaEditando = null
    inpPublicarNombre.value = ""
    inpPublicarPais.value = ""
    inpPublicarImagen.value = ""
    txtPublicarIngredientes.value = ""
    txtPublicarInstrucciones.value = ""
    h1TituloPublicar.textContent = "Publicar receta"
    btnPublicar.textContent = "Publicar"
    ocultar(btnCancelarEdicion)
}

// Abre el formulario de publicar con los datos de mi receta para cambiarlos
function empezarEdicionReceta(id) {
    const receta = recetasComunidad.find(r => r.id === id)
    if (receta === undefined) {
        return
    }

    idRecetaEditando = id
    inpPublicarNombre.value = receta.nombre
    selectPublicarCategoria.value = receta.categoria
    inpPublicarPais.value = receta.pais
    inpPublicarImagen.value = receta.imagen
    txtPublicarIngredientes.value = receta.ingredientes
    txtPublicarInstrucciones.value = receta.instrucciones

    h1TituloPublicar.textContent = "Editar receta"
    btnPublicar.textContent = "Guardar cambios"
    mostrar(btnCancelarEdicion)
    mensaje(pMensajePublicar, "")

    if (pantallaActual !== "publicar") {
        pantallaAnterior = pantallaActual
    }
    mostrarPantalla("publicar")
}

// Los listados (resultados, guardadas, comunidad) se comportan igual
async function manejarClickEnListado(evento) {
    const botonGuardar = buscarAncestroConClase(evento.target, "btnGuardar")
    if (botonGuardar !== null) {
        await alternarGuardado(botonGuardar.dataset.id, botonGuardar.dataset.origen)
        return
    }

    const card = buscarAncestroConClase(evento.target, "card")
    if (card === null) {
        return
    }

    await abrirDetalle(card.dataset.id, card.dataset.origen)
}

// ===================== Eventos: encabezado y menú =====================

btnMenu.addEventListener("click", () => {
    if (menuHamburguesa.style.display === "block") {
        ocultar(menuHamburguesa)
    } else {
        mostrar(menuHamburguesa)
    }
})

btnLogo.addEventListener("click", () => {
    ocultar(menuHamburguesa)

    if (haySesion()) {
        mostrarPantalla("busqueda")
    } else {
        mostrarPantalla("login")
    }
})

menuHamburguesa.addEventListener("click", async (evento) => {
    const itemMenu = buscarAncestroConClase(evento.target, "itemMenu")
    if (itemMenu === null) {
        return
    }

    ocultar(menuHamburguesa)

    const destino = itemMenu.dataset.destino
    if (destino === "salir") {
        salir()
        return
    }

    await abrirPantalla(destino)
})

document.querySelectorAll(".btnVolverMenu[data-destino]").forEach(boton => {
    boton.addEventListener("click", () => mostrarPantalla(boton.dataset.destino))
})

btnVolverDetalle.addEventListener("click", () => {
    mostrarPantalla(pantallaAnterior)
})

divPerfilContenido.addEventListener("click", (evento) => {
    if (buscarAncestroConClase(evento.target, "btnSecundario") !== null) {
        salir()
    }
})

// ===================== Eventos: login y registro =====================

btnIrRegistro.addEventListener("click", () => mostrarPantalla("registro"))
btnIrLogin.addEventListener("click", () => mostrarPantalla("login"))

btnLogin.addEventListener("click", async () => {
    const usuario = inpLoginUsuario.value.trim()
    const password = inpLoginPassword.value

    if (usuario === "" || password === "") {
        mensaje(pMensajeLogin, "Completá usuario y contraseña")
        return
    }

    try {
        mensaje(pMensajeLogin, "Entrando...", false)
        const datosUsuario = await loginUsuario(usuario, password)
        await entrar(datosUsuario)
    } catch (error) {
        mensaje(pMensajeLogin, error.message)
    }
})

btnRegistrar.addEventListener("click", async () => {
    const usuario = inpRegistroUsuario.value.trim()
    const password = inpRegistroPassword.value
    const repetida = inpRegistroPassword2.value

    if (usuario === "" || password === "") {
        mensaje(pMensajeRegistro, "Completá usuario y contraseña")
        return
    }

    if (password.length < 4) {
        mensaje(pMensajeRegistro, "La contraseña tiene que tener al menos 4 caracteres")
        return
    }

    if (password !== repetida) {
        mensaje(pMensajeRegistro, "Las contraseñas no coinciden")
        return
    }

    try {
        mensaje(pMensajeRegistro, "Creando tu cuenta...", false)
        const datosUsuario = await registrarUsuario(usuario, password)
        await entrar(datosUsuario)
    } catch (error) {
        mensaje(pMensajeRegistro, error.message)
    }
})

// Con Enter también se envía el formulario
inpLoginPassword.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        btnLogin.click()
    }
})

inpRegistroPassword2.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        btnRegistrar.click()
    }
})

// ===================== Eventos: búsqueda =====================

btnAgregarIngrediente.addEventListener("click", () => {
    const ingrediente = inpIngrediente.value.trim()

    if (ingrediente === "") {
        return
    }

    ingredientesIngresados.push(ingrediente)
    renderChips(divChips, ingredientesIngresados)
    inpIngrediente.value = ""
})

inpIngrediente.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        btnAgregarIngrediente.click()
    }
})

divChips.addEventListener("click", (evento) => {
    if (!evento.target.classList.contains("btnSacarChip")) {
        return
    }

    const indice = Number(evento.target.dataset.indice)
    ingredientesIngresados = ingredientesIngresados.filter((ingrediente, i) => i !== indice)
    renderChips(divChips, ingredientesIngresados)
})

btnVaciar.addEventListener("click", () => {
    ingredientesIngresados = []
    resultadosBusqueda = []
    resultadosFiltrados = []
    haBuscado = false
    filtroPaisActivo = false
    paginaActual = 1
    inputPais.value = ""

    renderChips(divChips, ingredientesIngresados)
    actualizarListado()
    mensaje(pMensaje, "")
})

btnBuscar.addEventListener("click", async () => {
    if (ingredientesIngresados.length === 0) {
        mensaje(pMensaje, "Agregá al menos un ingrediente")
        return
    }

    try {
        mensaje(pMensaje, "Buscando recetas...", false)
        resultadosBusqueda = await buscarRecetasPorIngredientes(ingredientesIngresados)
        haBuscado = true
        mensaje(pMensaje, "")
        await aplicarFiltroPais()
    } catch (error) {
        mensaje(pMensaje, error.message)
    }
})

btnFiltrarPais.addEventListener("click", async () => {
    await aplicarFiltroPais()
})

inputPais.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        btnFiltrarPais.click()
    }
})

selectTamanioPagina.addEventListener("change", () => {
    tamanioPagina = Number(selectTamanioPagina.value)
    paginaActual = 1
    actualizarListado()
})

// Se busca el botón con ancestro porque el clic puede caer en la flechita (la <img>)
divPaginacion.addEventListener("click", (evento) => {
    const boton = buscarAncestroConClase(evento.target, "btnPagina")
    if (boton === null) {
        return
    }

    if (boton.dataset.accion === "anterior") {
        paginaActual = paginaActual - 1
    } else {
        paginaActual = paginaActual + 1
    }
    actualizarListado()
})

// ===================== Eventos: listados y detalle =====================

divResultados.addEventListener("click", manejarClickEnListado)
divListaGuardadas.addEventListener("click", manejarClickEnListado)
divListaComunidad.addEventListener("click", manejarClickEnListado)

selectFiltroCategoria.addEventListener("change", () => {
    actualizarVistaComunidad()
})

divListaMisRecetas.addEventListener("click", async (evento) => {
    const botonEditar = buscarAncestroConClase(evento.target, "btnEditarReceta")
    if (botonEditar !== null) {
        empezarEdicionReceta(botonEditar.dataset.id)
        return
    }

    const botonEliminar = buscarAncestroConClase(evento.target, "btnEliminarReceta")
    if (botonEliminar !== null) {
        await eliminarMiReceta(botonEliminar.dataset.id)
        return
    }

    const card = buscarAncestroConClase(evento.target, "card")
    if (card !== null) {
        await abrirDetalle(card.dataset.id, "comunidad")
    }
})

divDetalleContenido.addEventListener("click", async (evento) => {
    const botonGuardar = buscarAncestroConClase(evento.target, "btnGuardar")
    if (botonGuardar !== null) {
        await alternarGuardado(botonGuardar.dataset.id, botonGuardar.dataset.origen)
        return
    }

    const botonEditar = buscarAncestroConClase(evento.target, "btnEditarReceta")
    if (botonEditar !== null) {
        empezarEdicionReceta(botonEditar.dataset.id)
        return
    }

    const botonEliminar = buscarAncestroConClase(evento.target, "btnEliminarReceta")
    if (botonEliminar !== null) {
        await eliminarMiReceta(botonEliminar.dataset.id)
    }
})

// ===================== Eventos: reviews =====================

divReviews.addEventListener("click", async (evento) => {
    const idUsuario = obtenerSesion().id

    if (buscarAncestroConClase(evento.target, "btnEnviarReview") !== null) {
        const puntaje = divReviews.querySelector("#reviewPuntaje").value
        const comentario = divReviews.querySelector("#reviewComentario").value.trim()
        const pMensajeReview = divReviews.querySelector("#mensajeReview")

        if (comentario === "") {
            mensaje(pMensajeReview, "Escribí un comentario")
            return
        }

        try {
            await crearReview(recetaActualDetalle.id, idUsuario, puntaje, comentario)
            await recargarReviews()
        } catch (error) {
            mensaje(pMensajeReview, error.message)
        }
        return
    }

    if (buscarAncestroConClase(evento.target, "btnEditarReview") !== null) {
        editandoReview = true
        await recargarReviews()
        return
    }

    if (buscarAncestroConClase(evento.target, "btnCancelarEdicionReview") !== null) {
        editandoReview = false
        await recargarReviews()
        return
    }

    if (buscarAncestroConClase(evento.target, "btnGuardarEdicionReview") !== null) {
        const puntaje = divReviews.querySelector("#reviewPuntaje").value
        const comentario = divReviews.querySelector("#reviewComentario").value.trim()
        const pMensajeReview = divReviews.querySelector("#mensajeReview")

        if (comentario === "") {
            mensaje(pMensajeReview, "Escribí un comentario")
            return
        }

        try {
            await editarReview(recetaActualDetalle.id, idUsuario, puntaje, comentario)
            editandoReview = false
            await recargarReviews()
        } catch (error) {
            mensaje(pMensajeReview, error.message)
        }
        return
    }

    if (buscarAncestroConClase(evento.target, "btnBorrarReview") !== null) {
        try {
            await eliminarReview(recetaActualDetalle.id, idUsuario)
            await recargarReviews()
        } catch (error) {
            avisar(error.message)
        }
    }
})

// ===================== Eventos: publicar receta =====================

btnPublicar.addEventListener("click", async () => {
    const datos = {
        nombre: inpPublicarNombre.value.trim(),
        categoria: selectPublicarCategoria.value,
        pais: inpPublicarPais.value.trim(),
        imagen: inpPublicarImagen.value.trim(),
        ingredientes: txtPublicarIngredientes.value.trim(),
        instrucciones: txtPublicarInstrucciones.value.trim()
    }

    if (datos.nombre === "" || datos.ingredientes === "" || datos.instrucciones === "") {
        mensaje(pMensajePublicar, "Completá el nombre, los ingredientes y la preparación")
        return
    }

    try {
        if (idRecetaEditando !== null) {
            // Estoy editando: se manda PUT y se reemplaza la receta en las listas
            const editada = await editarRecetaComunidad(obtenerSesion().id, idRecetaEditando, datos)
            const posicion = recetasComunidad.findIndex(receta => receta.id === idRecetaEditando)
            recetasComunidad[posicion] = editada

            // Las copias guardadas guardan nombre y foto: se actualizan también
            const guardada = recetasGuardadas.findIndex(receta => receta.id === idRecetaEditando)
            if (guardada !== -1) {
                recetasGuardadas[guardada] = editada
            }

            if (recetaActualDetalle !== null && recetaActualDetalle.id === idRecetaEditando) {
                recetaActualDetalle = editada
            }

            limpiarFormularioPublicar()
            mensaje(pMensajePublicar, "¡Receta editada!", false)
            actualizarTodo()
            return
        }

        mensaje(pMensajePublicar, "Publicando...", false)
        const nueva = await crearRecetaComunidad(obtenerSesion().id, datos)
        recetasComunidad.push(nueva)

        limpiarFormularioPublicar()

        mensaje(pMensajePublicar, "¡Receta publicada! Ya la pueden ver todos en Recetas de la comunidad.", false)
        actualizarTodo()
    } catch (error) {
        mensaje(pMensajePublicar, error.message)
    }
})

btnCancelarEdicion.addEventListener("click", () => {
    limpiarFormularioPublicar()
    mensaje(pMensajePublicar, "")
})

// ===================== Arranque =====================

actualizarListado()
mostrarPantalla("login")
