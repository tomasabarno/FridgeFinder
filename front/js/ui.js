// ui.js — todo lo que dibuja. No sabe que existe ninguna API.

export function mostrar(elemento) {
    elemento.style.display = "block"
}

export function ocultar(elemento) {
    elemento.style.display = "none"
}

// esError = true: se ve como aviso de error. false: se ve como mensaje normal ("Buscando...", "¡Listo!").
export function mensaje(elemento, texto, esError = true) {
    elemento.textContent = texto

    if (esError) {
        elemento.classList.remove("ok")
    } else {
        elemento.classList.add("ok")
    }
}

export function vaciar(elemento) {
    elemento.innerHTML = ""
}

// Todo lo que escribe un usuario (nombres, comentarios...) pasa por acá antes
// de meterse en el HTML, así nadie puede colar código en la página de otro.
function esc(texto) {
    return String(texto === undefined || texto === null ? "" : texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
}

function estrellas(puntaje) {
    let texto = ""
    for (let i = 1; i <= 5; i++) {
        texto += i <= puntaje ? "★" : "☆"
    }
    return texto
}

function iconoDeGuardado(estaGuardada) {
    return estaGuardada ? "img/guardado.png" : "img/sin-guardar.png"
}

export function renderChips(contenedor, ingredientes) {
    contenedor.innerHTML = ""

    ingredientes.forEach((ingrediente, indice) => {
        contenedor.innerHTML += `
            <span class="chip">
                ${esc(ingrediente)}
                <button class="btnSacarChip" data-indice="${indice}">✕</button>
            </span>`
    })
}

// Llena un <select> con una lista. Si se pasa "primeraOpcion", queda arriba con value "".
export function renderCategorias(select, categorias, primeraOpcion) {
    select.innerHTML = ""

    if (primeraOpcion) {
        select.innerHTML += `<option value="">${esc(primeraOpcion)}</option>`
    }

    categorias.forEach(categoria => {
        select.innerHTML += `<option value="${esc(categoria)}">${esc(categoria)}</option>`
    })
}

// Sirve para los resultados, las guardadas y las recetas de la comunidad.
export function renderListado(contenedor, recetas, idsGuardados, textoVacio = "No encontramos recetas con esos ingredientes.") {
    contenedor.innerHTML = ""

    if (recetas.length === 0) {
        contenedor.innerHTML = `<p>${esc(textoVacio)}</p>`
        return
    }

    recetas.forEach(receta => {
        const origen = receta.origen ? receta.origen : "api"
        const estaGuardada = idsGuardados.find(id => id === receta.id)

        const foto = receta.imagen
            ? `<img src="${esc(receta.imagen)}" alt="${esc(receta.nombre)}">`
            : `<div class="sinFoto">🍲</div>`

        let subtitulo = ""
        if (receta.autor) {
            subtitulo = `<p class="subtitulo">${esc(receta.categoria)} · por ${esc(receta.autor)}</p>`
        } else if (origen === "comunidad") {
            subtitulo = `<p class="subtitulo">Receta de la comunidad</p>`
        }

        contenedor.innerHTML += `
            <div class="card" data-id="${esc(receta.id)}" data-origen="${origen}">
                ${foto}
                <div class="cardTexto">
                    <h3>${esc(receta.nombre)}</h3>
                    ${subtitulo}
                </div>
                <button class="btnGuardar" data-id="${esc(receta.id)}" data-origen="${origen}">
                    <img src="${iconoDeGuardado(estaGuardada)}" alt="Guardar receta" class="iconoGuardar">
                </button>
            </div>`
    })
}

// Las recetas que yo publiqué: en vez de guardar, tienen "Eliminar"
export function renderMisRecetas(contenedor, recetas) {
    contenedor.innerHTML = ""

    if (recetas.length === 0) {
        contenedor.innerHTML = `<p>Todavía no publicaste ninguna receta.</p>`
        return
    }

    recetas.forEach(receta => {
        const foto = receta.imagen
            ? `<img src="${esc(receta.imagen)}" alt="${esc(receta.nombre)}">`
            : `<div class="sinFoto">🍲</div>`

        contenedor.innerHTML += `
            <div class="card" data-id="${esc(receta.id)}" data-origen="comunidad">
                ${foto}
                <div class="cardTexto">
                    <h3>${esc(receta.nombre)}</h3>
                    <p class="subtitulo">${esc(receta.categoria)}</p>
                </div>
                <div class="accionesCard">
                    <button class="btnEditarReceta" data-id="${esc(receta.id)}">Editar</button>
                    <button class="btnEliminarReceta" data-id="${esc(receta.id)}">Eliminar</button>
                </div>
            </div>`
    })
}

export function renderPaginacion(contenedor, paginaActual, totalPaginas) {
    const deshabilitarAnterior = paginaActual <= 1 ? "disabled" : ""
    const deshabilitarSiguiente = paginaActual >= totalPaginas ? "disabled" : ""

    contenedor.innerHTML = `
        <button id="btnPaginaAnterior" class="btnPagina" data-accion="anterior" ${deshabilitarAnterior}><img src="img/flecha-izquierda.png" class="iconoFlecha" alt=""> Anterior</button>
        <span>Página ${paginaActual} de ${totalPaginas}</span>
        <button id="btnPaginaSiguiente" class="btnPagina" data-accion="siguiente" ${deshabilitarSiguiente}>Siguiente <img src="img/flecha-derecha.png" class="iconoFlecha" alt=""></button>`
}

// Detalle de una receta de TheMealDB
export function renderDetalle(contenedor, receta, estaGuardada) {
    let listaIngredientes = ""
    receta.ingredientes.forEach(ingrediente => {
        listaIngredientes += `<li>${esc(ingrediente)}</li>`
    })

    const video = receta.video ? `<a href="${esc(receta.video)}" target="_blank">Ver video</a>` : ""

    contenedor.innerHTML = `
        <img src="${esc(receta.imagen)}" alt="${esc(receta.nombre)}">
        <button class="btnGuardar" data-id="${esc(receta.id)}" data-origen="api">
            <img src="${iconoDeGuardado(estaGuardada)}" alt="Guardar receta" class="iconoGuardar">
        </button>
        <h1>${esc(receta.nombre)}</h1>
        <p>Categoría: ${esc(receta.categoria)} · Origen: ${esc(receta.pais)}</p>

        <h2>Ingredientes</h2>
        <ul>${listaIngredientes}</ul>

        <h2>Preparación</h2>
        <p>${esc(receta.instrucciones)}</p>

        ${video}`
}

// Detalle de una receta publicada por un usuario
export function renderDetalleComunidad(contenedor, receta, estaGuardada, esMia) {
    const foto = receta.imagen
        ? `<img src="${esc(receta.imagen)}" alt="${esc(receta.nombre)}">`
        : `<div class="sinFotoGrande">🍲</div>`

    const pais = receta.pais ? ` · Origen: ${esc(receta.pais)}` : ""

    const eliminar = esMia
        ? `<div class="accionesDetalle">
               <button class="btnEditarReceta" data-id="${esc(receta.id)}">Editar mi receta</button>
               <button class="btnEliminarReceta" data-id="${esc(receta.id)}">Eliminar mi receta</button>
           </div>`
        : ""

    contenedor.innerHTML = `
        ${foto}
        <button class="btnGuardar" data-id="${esc(receta.id)}" data-origen="comunidad">
            <img src="${iconoDeGuardado(estaGuardada)}" alt="Guardar receta" class="iconoGuardar">
        </button>
        <h1>${esc(receta.nombre)}</h1>
        <p>Categoría: ${esc(receta.categoria)}${pais} · Por ${esc(receta.autor)}</p>

        <h2>Ingredientes</h2>
        <p class="textoLibre">${esc(receta.ingredientes)}</p>

        <h2>Preparación</h2>
        <p>${esc(receta.instrucciones)}</p>

        ${eliminar}`
}

// Las 5 opciones del select de puntaje; deja marcada la que se pasa
function opcionesPuntaje(seleccionado) {
    const textos = { 5: "★★★★★ · Excelente", 4: "★★★★☆ · Muy buena", 3: "★★★☆☆ · Buena", 2: "★★☆☆☆ · Regular", 1: "★☆☆☆☆ · Mala" }
    let opciones = ""
    for (let puntaje = 5; puntaje >= 1; puntaje--) {
        const marcada = puntaje === Number(seleccionado) ? " selected" : ""
        opciones += `<option value="${puntaje}"${marcada}>${textos[puntaje]}</option>`
    }
    return opciones
}

// Reviews de una receta: promedio, lista y (si todavía no opinó) el formulario
export function renderReviews(contenedor, reviews, idUsuarioActual, editando = false) {
    const total = reviews.length
    const suma = reviews.reduce((acumulado, review) => acumulado + review.puntaje, 0)
    const promedio = total === 0 ? 0 : Math.round((suma / total) * 10) / 10

    const resumen = total === 0
        ? "Todavía no hay reviews"
        : `<span class="estrellas">${estrellas(Math.round(promedio))}</span> ${promedio} · ${total} ${total === 1 ? "review" : "reviews"}`

    let lista = ""
    reviews.forEach(review => {
        const esMia = review.idUsuario === idUsuarioActual
        const botones = esMia
            ? `<button class="btnEditarReview">Editar mi review</button>
               <button class="btnBorrarReview">Borrar mi review</button>`
            : ""

        // Si la estoy editando, en lugar de la review se muestra el formulario con sus datos
        if (esMia && editando) {
            lista += `
            <div class="formReview">
                <h3>Editá tu review</h3>
                <select id="reviewPuntaje">
                    ${opcionesPuntaje(review.puntaje)}
                </select>
                <textarea id="reviewComentario" rows="3" maxlength="300">${esc(review.comentario)}</textarea>
                <p id="mensajeReview" class="mensajeForm"></p>
                <button class="btnGuardarEdicionReview btnPrincipal">Guardar cambios</button>
                <button class="btnCancelarEdicionReview btnSecundario">Cancelar</button>
            </div>`
            return
        }

        lista += `
            <div class="review">
                <div class="reviewCabecera">
                    <strong>${esc(review.autor)}</strong>
                    <span class="estrellas">${estrellas(review.puntaje)}</span>
                </div>
                <p>${esc(review.comentario)}</p>
                ${botones}
            </div>`
    })

    const yaOpino = reviews.find(review => review.idUsuario === idUsuarioActual)

    const formulario = yaOpino ? "" : `
        <div class="formReview">
            <h3>Dejá tu review</h3>
            <select id="reviewPuntaje">
                <option value="5">★★★★★ · Excelente</option>
                <option value="4">★★★★☆ · Muy buena</option>
                <option value="3">★★★☆☆ · Buena</option>
                <option value="2">★★☆☆☆ · Regular</option>
                <option value="1">★☆☆☆☆ · Mala</option>
            </select>
            <textarea id="reviewComentario" rows="3" maxlength="300" placeholder="Contanos qué te pareció"></textarea>
            <p id="mensajeReview" class="mensajeForm"></p>
            <button class="btnEnviarReview btnPrincipal">Publicar review</button>
        </div>`

    contenedor.innerHTML = `
        <h2>Reviews</h2>
        <p class="resumenReviews">${resumen}</p>
        ${lista}
        ${formulario}`
}

export function renderPerfil(contenedor, sesion, cantidadGuardadas, cantidadPublicadas) {
    contenedor.innerHTML = `
        <p class="perfilNombre">${esc(sesion.usuario)}</p>
        <div class="perfilDatos">
            <div><strong>${cantidadGuardadas}</strong><span>recetas guardadas</span></div>
            <div><strong>${cantidadPublicadas}</strong><span>recetas publicadas</span></div>
        </div>
        <button id="btnCerrarSesion" class="btnSecundario">Cerrar sesión</button>`
}
