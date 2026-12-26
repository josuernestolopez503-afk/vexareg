 
const ADMIN_UID = "6f699e77-e329-4d6a-b3b4-fc51d1dfaf94";
const BUCKET_IMAGENES = "imagenes-vexareg";

const formularioLogin = document.getElementById("formularioLogin");
const mensajeAdmin = document.getElementById("mensajeAdmin");

let listaPublicacionesAdmin = null;
let botonGestionAdmin = null;

let publicacionesAdminPorId = new Map();


// =====================================
// SUBIR IMAGEN A SUPABASE STORAGE
// =====================================

async function subirImagenSupabase(archivo, tipo) {

    if (!archivo) return null;

    if (!archivo.type.startsWith("image/")) {
        throw new Error("Selecciona un archivo de imagen válido.");
    }

    if (archivo.size > 10 * 1024 * 1024) {
        throw new Error("La imagen no puede superar los 10 MB.");
    }

    const extension = archivo.name.split(".").pop().toLowerCase();

    const nombreSeguro = archivo.name
        .replace(/\.[^/.]+$/, "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9_-]/g, "-")
        .substring(0, 50);

    const identificador = crypto.randomUUID();

    const ruta = `${tipo}/${identificador}-${nombreSeguro}.${extension}`;

    const { error } = await supabaseClient.storage
        .from(BUCKET_IMAGENES)
        .upload(ruta, archivo, {
            cacheControl: "3600",
            upsert: false
        });

    if (error) {
        throw error;
    }

    const { data } = supabaseClient.storage
        .from(BUCKET_IMAGENES)
        .getPublicUrl(ruta);

    return data.publicUrl;
}


// =====================================
// INICIO DE SESIÓN
// =====================================

formularioLogin.addEventListener("submit", async function(event) {

    event.preventDefault();

    const correo = document.getElementById("correoAdmin").value;
    const clave = document.getElementById("claveAdmin").value;

    mensajeAdmin.textContent = "Comprobando acceso...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: correo,
        password: clave
    });

    if (error) {
        mensajeAdmin.textContent = "No se pudo iniciar sesión.";
        return;
    }

    if (data.user.id !== ADMIN_UID) {

        await supabaseClient.auth.signOut();

        mensajeAdmin.textContent = "Esta cuenta no está autorizada.";

        return;
    }

    mensajeAdmin.textContent = "Administrador verificado correctamente.";

    formularioLogin.style.display = "none";
    document.getElementById("panelAdmin").style.display = "block";

    prepararGestionPublicaciones();
});


// =====================================
// FORMULARIOS DE CONTENIDO
// =====================================

function mostrarFormulario(tipo, contenidoEditar = null) {

    const contenedor = document.getElementById("formularioContenido");

    let campos = "";

    // FORMACIONES
    if (tipo === "formacion") {

        campos = `
            <input type="text" id="tituloContenido"
                placeholder="Nombre de la formación" required>

            <input type="text" id="entrenadorContenido"
                placeholder="Director técnico">

            <input type="text" id="estiloContenido"
                placeholder="Estilo de juego 1">

            <input type="text" id="estilo2Contenido"
                placeholder="Estilo de juego 2">

            <textarea id="descripcionContenido"
                placeholder="Descripción de la formación"></textarea>

            <input type="url" id="youtubeContenido"
                placeholder="Enlace de YouTube">
        `;
    }

    // REGATES
    else if (tipo === "regate") {

        campos = `
            <input type="text" id="tituloContenido"
                placeholder="Nombre del regate" required>

            <select id="dificultadContenido">
                <option value="">Selecciona la dificultad</option>
                <option value="Fácil">Fácil</option>
                <option value="Media">Media</option>
                <option value="Difícil">Difícil</option>
            </select>

            <input type="text" id="habilidadContenido"
                placeholder="Habilidad necesaria">

            <input type="url" id="tiktokContenido"
                placeholder="Enlace de TikTok">

            <input type="url" id="youtubeContenido"
                placeholder="Enlace de YouTube">
        `;
    }

    // CONSEJOS
    else if (tipo === "consejo") {

        campos = `
            <input type="text" id="tituloContenido"
                placeholder="Nombre del consejo" required>

            <input type="text" id="modoContenido"
                placeholder="Modo">

            <input type="url" id="tiktokContenido"
                placeholder="Enlace de TikTok">

            <input type="url" id="youtubeContenido"
                placeholder="Enlace de YouTube">
        `;
    }

    // ENTRENAMIENTOS
    else if (tipo === "entrenamiento") {

        campos = `
            <input type="text" id="tituloContenido"
                placeholder="Nombre del jugador" required>

            <input type="text" id="posicionContenido"
                placeholder="Posición">

            <input type="text" id="estiloContenido"
                placeholder="Estilo de juego">

            <h3>PROGRESIÓN</h3>

            <input type="number" id="tiro" placeholder="Tiro">
            <input type="number" id="pase" placeholder="Pase">
            <input type="number" id="regate" placeholder="Regate">
            <input type="number" id="destreza" placeholder="Destreza">
            <input type="number" id="fuerzaPiernas" placeholder="Fuerza de piernas">
            <input type="number" id="fuerzaAerea" placeholder="Fuerza aérea">
            <input type="number" id="defensa" placeholder="Defensa">

            <textarea id="descripcionContenido"
                placeholder="Descripción"></textarea>

            <input type="url" id="youtubeContenido"
                placeholder="Enlace de YouTube">

            <input type="url" id="tiktokContenido"
                placeholder="Enlace de TikTok">
        `;
    }

    else {
        contenedor.innerHTML = "<p>Tipo de contenido no válido.</p>";
        return;
    }

    // CREAR FORMULARIO
    contenedor.innerHTML = `
        <h2>${contenidoEditar ? "EDITAR" : "AÑADIR"} ${tipo.toUpperCase()}</h2>

        <form id="nuevoContenido">

            <input type="hidden" id="tipoContenido" value="${tipo}">

            <input type="hidden" id="idContenidoEditar"
                value="${contenidoEditar ? contenidoEditar.id : ""}">

            <input type="hidden" id="imagenActualContenido"
                value="${escaparTextoAdmin(contenidoEditar?.imagen_url || "")}">

            ${campos}

            <label for="imagenContenido">
                IMAGEN DEL CONTENIDO
            </label>

            <input type="file" id="imagenContenido"
                accept="image/*">

            ${contenidoEditar?.imagen_url ? `
                <p>Imagen actual:</p>
                <img
                    src="${escaparTextoAdmin(contenidoEditar.imagen_url)}"
                    alt="Imagen actual"
                    style="max-width:180px;max-height:140px;object-fit:contain;">
                <p>Si no seleccionas otra imagen, se conservará la actual.</p>
            ` : ""}

            <button type="submit">
                ${contenidoEditar ? "GUARDAR CAMBIOS" : "GUARDAR CONTENIDO"}
            </button>

            ${contenidoEditar ? `
                <button type="button" onclick="cancelarEdicion()">
                    CANCELAR EDICIÓN
                </button>
            ` : ""}

        </form>
    `;

    // RELLENAR DATOS PARA EDITAR
    if (contenidoEditar) {

        const datos = contenidoEditar.datos || {};
        const progresion = datos.progresion || {};

        const valores = {

            tituloContenido: contenidoEditar.titulo,
            youtubeContenido: contenidoEditar.youtube_url,
            tiktokContenido: contenidoEditar.tiktok_url,
            descripcionContenido: contenidoEditar.descripcion,

            entrenadorContenido: datos.entrenador,
            estiloContenido: datos.estilo,
            estilo2Contenido: datos.estilo2,

            dificultadContenido: datos.dificultad,
            habilidadContenido: datos.habilidad,

            modoContenido: datos.modo,

            posicionContenido: datos.posicion,

            tiro: progresion.tiro,
            pase: progresion.pase,
            regate: progresion.regate,
            destreza: progresion.destreza,
            fuerzaPiernas: progresion.fuerzaPiernas,
            fuerzaAerea: progresion.fuerzaAerea,
            defensa: progresion.defensa
        };

        Object.entries(valores).forEach(([id, valor]) => {

            const campo = document.getElementById(id);

            if (campo) {
                campo.value = valor ?? "";
            }
        });
    }

    contenedor.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// =====================================
// CANCELAR EDICIÓN
// =====================================

function cancelarEdicion() {

    document.getElementById("formularioContenido").innerHTML = "";
}


// =====================================
// GESTIÓN DE PUBLICACIONES
// =====================================

function prepararGestionPublicaciones() {

    const panel = document.getElementById("panelAdmin");

    if (document.getElementById("gestionPublicacionesAdmin")) {
        cargarPublicacionesAdmin();
        return;
    }

    const seccion = document.createElement("section");

    seccion.id = "gestionPublicacionesAdmin";

    seccion.innerHTML = `
        <hr>

        <h2>GESTIONAR PUBLICACIONES</h2>

        <p>Administra, edita y elimina tus publicaciones.</p>

        <button type="button" id="botonGestionPublicaciones">
            VER PUBLICACIONES
        </button>

        <div id="listaPublicacionesAdmin" style="display:none;">
            <p>Cargando publicaciones...</p>
        </div>
    `;

    panel.appendChild(seccion);

    listaPublicacionesAdmin = document.getElementById(
        "listaPublicacionesAdmin"
    );

    botonGestionAdmin = document.getElementById(
        "botonGestionPublicaciones"
    );

    botonGestionAdmin.addEventListener("click", async function() {

        const estaVisible =
            listaPublicacionesAdmin.style.display !== "none";

        if (estaVisible) {

            listaPublicacionesAdmin.style.display = "none";
            botonGestionAdmin.textContent = "VER PUBLICACIONES";

        } else {

            listaPublicacionesAdmin.style.display = "block";
            botonGestionAdmin.textContent = "OCULTAR PUBLICACIONES";

            await cargarPublicacionesAdmin();
        }
    });
}


// =====================================
// ESCAPAR TEXTO
// =====================================

function escaparTextoAdmin(texto) {

    return String(texto ?? "").replace(/[&<>"']/g, function(caracter) {

        const equivalencias = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return equivalencias[caracter];
    });
}


// =====================================
// CARGAR PUBLICACIONES
// =====================================

async function cargarPublicacionesAdmin() {

    if (!listaPublicacionesAdmin) return;

    listaPublicacionesAdmin.innerHTML =
        "<p>Cargando publicaciones...</p>";

    const { data, error } = await supabaseClient
        .from("contenidos")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {

        listaPublicacionesAdmin.innerHTML =
            "<p>No se pudieron cargar las publicaciones.</p>";

        console.error(error);

        return;
    }

    if (!data || data.length === 0) {

        publicacionesAdminPorId.clear();

        listaPublicacionesAdmin.innerHTML =
            "<p>No hay publicaciones registradas.</p>";

        return;
    }

    publicacionesAdminPorId.clear();

    data.forEach(function(item) {
        publicacionesAdminPorId.set(String(item.id), item);
    });

    listaPublicacionesAdmin.innerHTML = data.map(function(item) {

        const id = escaparTextoAdmin(item.id);
        const titulo = escaparTextoAdmin(item.titulo);
        const tipo = escaparTextoAdmin(item.tipo);

        return `
            <div class="publicacion-admin"
                style="
                    background:#171126;
                    padding:12px;
                    margin:10px 0;
                    border-radius:10px;
                    border:1px solid #9147ff;
                ">

                <h3 style="color:white;margin:0 0 8px;">
                    ${titulo}
                </h3>

                <p style="color:#bda8e8;">
                    Sección: ${tipo.toUpperCase()}
                </p>

                <p style="color:#aaa;">
                    ID: ${id}
                </p>

                <div style="
                    display:flex;
                    flex-wrap:wrap;
                    gap:10px;
                ">

                    <button
                        type="button"
                        class="editar-publicacion"
                        data-id="${id}">
                        EDITAR
                    </button>

                    <button
                        type="button"
                        class="eliminar-publicacion"
                        data-id="${id}"
                        data-tipo="${tipo}">
                        ELIMINAR
                    </button>

                </div>

            </div>
        `;

    }).join("");
}


// =====================================
// ACTUALIZAR SECCIÓN PÚBLICA
// =====================================

async function actualizarSeccionPublica(tipo) {

    const funciones = {
        entrenamiento: "cargarEntrenamientos",
        formacion: "cargarFormaciones",
        regate: "cargarRegates",
        consejo: "cargarConsejos"
    };

    const funcion = funciones[tipo];

    if (funcion && typeof window[funcion] === "function") {
        await window[funcion]();
    }
}


// =====================================
// BOTONES EDITAR Y ELIMINAR
// =====================================

document.addEventListener("click", async function(event) {

    const botonEditar = event.target.closest(".editar-publicacion");

    if (botonEditar) {

        const id = botonEditar.dataset.id;

        const publicacion = publicacionesAdminPorId.get(String(id));

        if (!publicacion) {
            alert("No se encontraron los datos de esta publicación.");
            return;
        }

        mostrarFormulario(publicacion.tipo, publicacion);

        return;
    }

    const botonEliminar = event.target.closest(".eliminar-publicacion");

    if (!botonEliminar) return;

    const id = botonEliminar.dataset.id;
    const tipo = botonEliminar.dataset.tipo;

    const confirmar = confirm(
        "¿Estás seguro de que quieres eliminar esta publicación?\n\n" +
        "Esta acción no se puede deshacer."
    );

    if (!confirmar) return;

    botonEliminar.disabled = true;
    botonEliminar.textContent = "ELIMINANDO...";

    const { data, error } = await supabaseClient
        .from("contenidos")
        .delete()
        .eq("id", id)
        .select("id");

    if (error) {

        alert("No se pudo eliminar la publicación: " + error.message);

        botonEliminar.disabled = false;
        botonEliminar.textContent = "ELIMINAR";

        return;
    }

    if (!data || data.length === 0) {

        alert("No se eliminó ninguna publicación. Comprueba los permisos.");

        botonEliminar.disabled = false;
        botonEliminar.textContent = "ELIMINAR";

        return;
    }

    alert("Publicación eliminada correctamente.");

    await cargarPublicacionesAdmin();

    await actualizarSeccionPublica(tipo);
});


// =====================================
// CERRAR SESIÓN
// =====================================

async function cerrarSesion() {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("No se pudo cerrar la sesión.");
        return;
    }

    document.getElementById("panelAdmin").style.display = "none";
    formularioLogin.style.display = "block";

    mensajeAdmin.textContent = "Sesión cerrada correctamente.";
}


// =====================================
// GUARDAR O ACTUALIZAR CONTENIDO
// =====================================

document.addEventListener("submit", async function(event) {

    if (event.target.id !== "nuevoContenido") return;

    event.preventDefault();

    const formulario = event.target;

    const obtenerValor = (id) =>
        document.getElementById(id)?.value?.trim() || "";

    const tipo = obtenerValor("tipoContenido");
    const idEditar = obtenerValor("idContenidoEditar");

    const archivoImagen = document.getElementById("imagenContenido").files[0];

    const botonGuardar = formulario.querySelector('button[type="submit"]');

    botonGuardar.disabled = true;
    botonGuardar.textContent = "GUARDANDO...";

    try {

        const datos = {};

        // ENTRENAMIENTOS
        if (tipo === "entrenamiento") {

            datos.posicion = obtenerValor("posicionContenido");
            datos.estilo = obtenerValor("estiloContenido");

            datos.progresion = {
                tiro: obtenerValor("tiro"),
                pase: obtenerValor("pase"),
                regate: obtenerValor("regate"),
                destreza: obtenerValor("destreza"),
                fuerzaPiernas: obtenerValor("fuerzaPiernas"),
                fuerzaAerea: obtenerValor("fuerzaAerea"),
                defensa: obtenerValor("defensa")
            };
        }

        // FORMACIONES
        if (tipo === "formacion") {

            datos.entrenador = obtenerValor("entrenadorContenido");
            datos.estilo = obtenerValor("estiloContenido");
            datos.estilo2 = obtenerValor("estilo2Contenido");
        }

        // REGATES
        if (tipo === "regate") {

            datos.dificultad = obtenerValor("dificultadContenido");
            datos.habilidad = obtenerValor("habilidadContenido");
        }

        // CONSEJOS
        if (tipo === "consejo") {

            datos.modo = obtenerValor("modoContenido");
        }

        // CONSERVAR IMAGEN ANTERIOR
        let imagenURL = obtenerValor("imagenActualContenido");

        // SUBIR IMAGEN NUEVA SI SE HA SELECCIONADO
        if (archivoImagen) {

            botonGuardar.textContent = "SUBIENDO IMAGEN...";

            imagenURL = await subirImagenSupabase(
                archivoImagen,
                tipo
            );
        }

        // CONTENIDO
        const contenido = {

            tipo: tipo,

            titulo: obtenerValor("tituloContenido"),

            descripcion: obtenerValor("descripcionContenido"),

            imagen_url: imagenURL,

            youtube_url: obtenerValor("youtubeContenido"),

            tiktok_url: obtenerValor("tiktokContenido"),

            datos: datos
        };

        botonGuardar.textContent = "GUARDANDO CONTENIDO...";

        // ACTUALIZAR PUBLICACIÓN
        if (idEditar) {

            const { data, error } = await supabaseClient
                .from("contenidos")
                .update(contenido)
                .eq("id", idEditar)
                .select("id");

            if (error) throw error;

            if (!data || data.length === 0) {
                throw new Error("No se actualizaron los datos. Comprueba los permisos.");
            }

            alert("¡Publicación actualizada correctamente!");

            await cargarPublicacionesAdmin();

            await actualizarSeccionPublica(tipo);

            document.getElementById("formularioContenido").innerHTML = "";

            return;
        }

        // CREAR NUEVA PUBLICACIÓN
        contenido.publicado = true;

        const { error } = await supabaseClient
            .from("contenidos")
            .insert([contenido]);

        if (error) throw error;

        alert("¡Contenido guardado correctamente!");

        formulario.reset();

        await actualizarSeccionPublica(tipo);

        if (listaPublicacionesAdmin &&
            listaPublicacionesAdmin.style.display !== "none") {

            await cargarPublicacionesAdmin();
        }

    } catch (error) {

        console.error("Error al guardar contenido:", error);

        alert("No se pudo guardar el contenido: " + error.message);

    } finally {

        if (document.body.contains(botonGuardar)) {
            botonGuardar.disabled = false;
            botonGuardar.textContent = idEditar
                ? "GUARDAR CAMBIOS"
                : "GUARDAR CONTENIDO";
        }
    }
});
