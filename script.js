 
// =================================
// CAMBIAR ENTRE SECCIONES
// =================================

function showPage(pageId) {
    document.querySelectorAll(".pagina").forEach(pagina => {
        pagina.classList.remove("activa");
    });

    const paginaSeleccionada = document.getElementById(pageId);

    if (paginaSeleccionada) {
        paginaSeleccionada.classList.add("activa");
    }

    cerrarMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
}


// =================================
// MENÚ PARA MÓVILES
// =================================

const menuBtn = document.getElementById("menuBtn");
const navbar = document.querySelector(".navbar");

if (menuBtn && navbar) {
    menuBtn.addEventListener("click", () => {
        navbar.classList.toggle("abierto");
        menuBtn.textContent =
            navbar.classList.contains("abierto") ? "✕" : "☰";
    });
}

function cerrarMenu() {
    if (navbar) navbar.classList.remove("abierto");
    if (menuBtn) menuBtn.textContent = "☰";
}


// =================================
// AMPLIAR IMÁGENES
// =================================

function ampliarImagen(imagen) {
    const visor = document.getElementById("visorImagen");
    const imagenAmpliada = document.getElementById("imagenAmpliada");

    if (!visor || !imagenAmpliada) return;

    imagenAmpliada.src = imagen.src;
    imagenAmpliada.alt = imagen.alt || "Imagen ampliada";
    visor.classList.add("visible");
}

function cerrarImagen() {
    const visor = document.getElementById("visorImagen");

    if (visor) {
        visor.classList.remove("visible");
    }
}

document.addEventListener("keydown", evento => {
    if (evento.key === "Escape") cerrarImagen();
});


// =================================
// ABRIR TUTORIALES
// =================================

function openVideo(url) {
    const enlace = obtenerURLValida(url);

    if (!enlace) {
        alert("El enlace no es válido o todavía no se ha añadido.");
        return;
    }

    window.open(enlace, "_blank", "noopener,noreferrer");
}


// =================================
// FUNCIONES DE SEGURIDAD
// =================================

function escapeHTMLVexareg(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, letra => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[letra]);
}

function obtenerURLValida(valor) {
    try {
        const url = new URL(String(valor || "").trim());

        if (url.protocol === "https:" || url.protocol === "http:") {
            return url.href;
        }

        return "";
    } catch {
        return "";
    }
}

function crearBotonVideo(url, plataforma) {
    const enlace = obtenerURLValida(url);

    if (!enlace) return "";

    return `
        <a class="boton-video"
           href="${escapeHTMLVexareg(enlace)}"
           target="_blank"
           rel="noopener noreferrer">
            VER EN ${plataforma}
        </a>
    `;
}


// =================================
// BUSCADOR AVANZADO VEXAREG
// =================================

const buscador = document.getElementById("buscarJugador");
const filtroPosicion = document.getElementById("filtroPosicion");
const filtroEstilo = document.getElementById("filtroEstilo");

function filtrarJugadores() {

    const texto = buscador?.value.toLowerCase().trim() || "";
    const posicion = filtroPosicion?.value.toLowerCase() || "";
    const estilo = filtroEstilo?.value.toLowerCase() || "";

    document.querySelectorAll(".tarjeta-jugador").forEach(tarjeta => {

        const nombre = (
            tarjeta.dataset.nombre || tarjeta.textContent
        ).toLowerCase();

        const posicionCarta = (
            tarjeta.dataset.posicion || ""
        ).toLowerCase();

        const estiloCarta = (
            tarjeta.dataset.estilo || ""
        ).toLowerCase();

        const coincideNombre = nombre.includes(texto);
        const coincidePosicion =
            !posicion || posicionCarta === posicion;
        const coincideEstilo =
            !estilo || estiloCarta === estilo;

        tarjeta.style.display =
            coincideNombre && coincidePosicion && coincideEstilo
                ? ""
                : "none";
    });
}

buscador?.addEventListener("input", filtrarJugadores);
filtroPosicion?.addEventListener("change", filtrarJugadores);
filtroEstilo?.addEventListener("change", filtrarJugadores);


// =================================
// FAVORITOS VEXAREG
// =================================

const FAVORITOS_KEY = "vexareg_favoritos";

function obtenerFavoritos() {
    return JSON.parse(
        localStorage.getItem(FAVORITOS_KEY) || "[]"
    );
}

function guardarFavoritos(favoritos) {
    localStorage.setItem(
        FAVORITOS_KEY,
        JSON.stringify(favoritos)
    );
}

function activarFavorito(tarjeta) {

    const nombre = (
        tarjeta.dataset.nombre ||
        tarjeta.querySelector("h2")?.textContent ||
        "jugador"
    ).trim().toLowerCase();

    const informacion =
        tarjeta.querySelector(".informacion-jugador");

    if (!informacion ||
        informacion.querySelector(".boton-favorito")) return;

    const boton = document.createElement("button");
    boton.className = "boton-favorito";
    boton.type = "button";

    function actualizarBoton() {
        const guardado = obtenerFavoritos().includes(nombre);

        boton.textContent = guardado
            ? "♥ En favoritos"
            : "♡ Añadir a favoritos";

        boton.classList.toggle("guardado", guardado);
    }

    boton.addEventListener("click", () => {

        let favoritos = obtenerFavoritos();

        if (favoritos.includes(nombre)) {
            favoritos = favoritos.filter(item => item !== nombre);
        } else {
            favoritos.push(nombre);
        }

        guardarFavoritos(favoritos);
        actualizarBoton();
    });

    informacion.appendChild(boton);
    actualizarBoton();
}


// =================================
// SECCIÓN MIS FAVORITOS
// =================================

function mostrarFavoritos() {

    const catalogo = document.getElementById("catalogo-favoritos");
    const mensaje = document.getElementById("sin-favoritos");

    if (!catalogo || !mensaje) return;

    catalogo.innerHTML = "";

    const favoritos = obtenerFavoritos();

    document.querySelectorAll(
        "#entrenamientos .tarjeta-jugador"
    ).forEach(tarjeta => {

        const nombre = (
            tarjeta.dataset.nombre ||
            tarjeta.querySelector("h2")?.textContent ||
            ""
        ).trim().toLowerCase();

        if (favoritos.includes(nombre)) {
            catalogo.appendChild(tarjeta.cloneNode(true));
        }
    });

    mensaje.style.display =
        catalogo.children.length ? "none" : "block";

    catalogo.querySelectorAll(".boton-favorito").forEach(boton => {

        boton.addEventListener("click", () => {

            const tarjeta = boton.closest(".tarjeta-jugador");

            const nombre = (
                tarjeta.dataset.nombre ||
                tarjeta.querySelector("h2")?.textContent ||
                ""
            ).trim().toLowerCase();

            guardarFavoritos(
                obtenerFavoritos().filter(item => item !== nombre)
            );

            tarjeta.remove();

            if (!catalogo.children.length) {
                mensaje.style.display = "block";
            }
        });
    });
}


// =================================
// ACTUALIZAR FAVORITOS AL ENTRAR
// =================================

const showPageOriginal = showPage;

showPage = function(pageId) {
    showPageOriginal(pageId);

    if (pageId === "favoritos") {
        mostrarFavoritos();
    }
};


// =================================
// COMPROBAR CONEXIÓN SUPABASE
// =================================

async function comprobarConexion() {

    const { error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Error:", error.message);
    } else {
        console.log("VEXAREG conectado a Supabase");
    }
}

comprobarConexion();


// =================================
// CARGAR ENTRENAMIENTOS
// =================================

async function cargarEntrenamientos() {

    const catalogo = document.getElementById("catalogoJugadores");

    if (!catalogo) return;

    const { data, error } = await supabaseClient
        .from("contenidos")
        .select("*")
        .eq("tipo", "entrenamiento")
        .eq("publicado", true)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error cargando entrenamientos:", error);
        return;
    }

    const atributos = [
        ["Tiro", "tiro", "icon-tiro"],
        ["Pase", "pase", "icon-pase"],
        ["Regate", "regate", "icon-regate"],
        ["Destreza", "destreza", "icon-destreza"],
        ["Fuerza de las piernas", "fuerzaPiernas", "icon-piernas"],
        ["Fuerza aérea", "fuerzaAerea", "icon-aerea"],
        ["Defensa", "defensa", "icon-defensa"]
    ];

    catalogo.innerHTML = "";

    data.forEach(carta => {

        const datos = carta.datos || {};
        const puntos = datos.progresion || {};

        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-jugador";

        tarjeta.dataset.nombre = carta.titulo.toLowerCase();
        tarjeta.dataset.posicion = datos.posicion || "";
        tarjeta.dataset.estilo = datos.estilo || "";

        tarjeta.innerHTML = `
            <img src="${escapeHTMLVexareg(carta.imagen_url)}"
                 alt="${escapeHTMLVexareg(carta.titulo)}"
                 class="foto-carta">

            <div class="informacion-jugador">

                <h2>${escapeHTMLVexareg(carta.titulo)}</h2>

                <p><strong>Posición:</strong>
                    ${escapeHTMLVexareg(datos.posicion || "")}
                </p>

                <p><strong>Estilo:</strong>
                    ${escapeHTMLVexareg(datos.estilo || "")}
                </p>

                <p><strong>Entrenamiento:</strong>
                    ${escapeHTMLVexareg(carta.descripcion || "")}
                </p>

                <h3>Distribución de progresión</h3>

                <div class="progresion">

                    ${atributos.map(([nombre, clave, icono]) => `
                        <div class="fila-progresion">

                            <span class="etiqueta-progresion">
                                <span class="icono-progresion">
                                    <svg>
                                        <use href="#${icono}"></use>
                                    </svg>
                                </span>
                                ${nombre}
                            </span>

                            <strong>
                                ${escapeHTMLVexareg(puntos[clave] || 0)} pts
                            </strong>

                        </div>
                    `).join("")}

                </div>

                ${crearBotonVideo(carta.youtube_url, "YOUTUBE")}
                ${crearBotonVideo(carta.tiktok_url, "TIKTOK")}

            </div>
        `;

        catalogo.appendChild(tarjeta);
        activarFavorito(tarjeta);
    });

    filtrarJugadores();
}

cargarEntrenamientos();


// ========================================
// CARGAR FORMACIONES
// ========================================

async function cargarFormaciones() {

    const contenedor = document.getElementById("listaFormaciones");

    if (!contenedor) return;

    const { data, error } = await supabaseClient
        .from("contenidos")
        .select("*")
        .eq("tipo", "formacion")
        .eq("publicado", true)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error al cargar formaciones:", error);
        contenedor.textContent =
            "No se pudieron cargar las formaciones.";
        return;
    }

    if (!data.length) {
        contenedor.textContent =
            "Todavía no hay formaciones publicadas.";
        return;
    }

    contenedor.innerHTML = data.map(item => {

        const datos = item.datos || {};

        return `
            <article class="tarjeta-formacion">

                ${item.imagen_url ? `
                    <img
                        src="${escapeHTMLVexareg(item.imagen_url)}"
                        alt="${escapeHTMLVexareg(item.titulo)}"
                        class="foto-formacion"
                        loading="lazy"
                        onclick="ampliarImagen(this)"
                    >
                ` : ""}

                <div class="datos-formacion">

                    <h2>${escapeHTMLVexareg(item.titulo)}</h2>

                    <p>
                        <strong>Director técnico:</strong>
                        ${escapeHTMLVexareg(datos.entrenador || "No especificado")}
                    </p>

                    <p>
                        <strong>Estilo de juego 1:</strong>
                        ${escapeHTMLVexareg(datos.estilo || "No especificado")}
                    </p>

                    <p>
                        <strong>Estilo de juego 2:</strong>
                        ${escapeHTMLVexareg(datos.estilo2 || "No especificado")}
                    </p>

                    <p>
                        <strong>Descripción:</strong>
                        ${escapeHTMLVexareg(item.descripcion || "Sin descripción")}
                    </p>

                    <div class="botones-tutorial">
                        ${crearBotonVideo(item.youtube_url, "YOUTUBE")}
                    </div>

                </div>

            </article>
        `;

    }).join("");
}


// ========================================
// CARGAR REGATES
// ========================================

async function cargarRegates() {

    const contenedor = document.getElementById("listaRegates");

    if (!contenedor) return;

    const { data, error } = await supabaseClient
        .from("contenidos")
        .select("*")
        .eq("tipo", "regate")
        .eq("publicado", true)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error al cargar regates:", error);
        contenedor.textContent =
            "No se pudieron cargar los regates.";
        return;
    }

    if (!data.length) {
        contenedor.textContent =
            "Todavía no hay regates publicados.";
        return;
    }

    contenedor.innerHTML = data.map(item => {

        const datos = item.datos || {};

        return `
            <article class="tarjeta-tutorial">

                ${item.imagen_url ? `
                    <img
                        src="${escapeHTMLVexareg(item.imagen_url)}"
                        alt="${escapeHTMLVexareg(item.titulo)}"
                        class="foto-regate"
                        loading="lazy"
                        onclick="ampliarImagen(this)"
                    >
                ` : ""}

                <div class="datos-tutorial">

                    <h2>${escapeHTMLVexareg(item.titulo)}</h2>

                    <p>
                        <strong>Dificultad:</strong>
                        ${escapeHTMLVexareg(datos.dificultad || "No especificada")}
                    </p>

                    <p>
                        <strong>Habilidad necesaria:</strong>
                        ${escapeHTMLVexareg(datos.habilidad || "No especificada")}
                    </p>

                    <div class="botones-tutorial">
                        ${crearBotonVideo(item.tiktok_url, "TIKTOK")}
                        ${crearBotonVideo(item.youtube_url, "YOUTUBE")}
                    </div>

                </div>

            </article>
        `;

    }).join("");
}


// ========================================
// CARGAR CONSEJOS
// ========================================

async function cargarConsejos() {

    const contenedor = document.getElementById("listaConsejos");

    if (!contenedor) return;

    const { data, error } = await supabaseClient
        .from("contenidos")
        .select("*")
        .eq("tipo", "consejo")
        .eq("publicado", true)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error al cargar consejos:", error);
        contenedor.textContent =
            "No se pudieron cargar los consejos.";
        return;
    }

    if (!data.length) {
        contenedor.textContent =
            "Todavía no hay consejos publicados.";
        return;
    }

    contenedor.innerHTML = data.map(item => {

        const datos = item.datos || {};

        return `
            <article class="tarjeta-consejo">

                ${item.imagen_url ? `
                    <img
                        src="${escapeHTMLVexareg(item.imagen_url)}"
                        alt="${escapeHTMLVexareg(item.titulo)}"
                        class="foto-consejo"
                        loading="lazy"
                        onclick="ampliarImagen(this)"
                    >
                ` : ""}

                <div class="informacion-consejo">

                    <h2>${escapeHTMLVexareg(item.titulo)}</h2>

                    <p>
                        <strong>Modo:</strong>
                        ${escapeHTMLVexareg(datos.modo || "No especificado")}
                    </p>

                    <div class="botones-tutorial">
                        ${crearBotonVideo(item.tiktok_url, "TIKTOK")}
                        ${crearBotonVideo(item.youtube_url, "YOUTUBE")}
                    </div>

                </div>

            </article>
        `;

    }).join("");
}


// ========================================
// INICIAR CARGA DE LAS SECCIONES
// ========================================

cargarFormaciones();
cargarRegates();
cargarConsejos();
