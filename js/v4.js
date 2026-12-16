// =============================================================================
// [NOTA 1]: CONFIGURACIÓN DE PRIORIDAD EN LA LISTA DEL MAPA
// =============================================================================
// • true  -> Coloca las tiendas con "pagado: true" al principio de la lista.
// • false -> Mantiene el orden original del SVG/objeto y solo agrega la estrella (★).
const ORDENAR_PAGADOS_PRIMERO = false; 

// =============================================================================
// [NOTA 2]: CLAVE DE ALMACENAMIENTO PARA LOS SELLOS VISTOS
// =============================================================================
const STORAGE_KEY_SELLOS = "pasaporte_sellos_vistos";

function obtenerSellosVistos() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY_SELLOS)) || [];
    } catch (e) {
        return [];
    }
}

function marcarTiendaComoVista(id) {
    const sellos = obtenerSellosVistos();
    if (!sellos.includes(id)) {
        sellos.push(id);
        localStorage.setItem(STORAGE_KEY_SELLOS, JSON.stringify(sellos));
    }
}


// =============================================================================
// MODAL EXCLUSIVO PARA PASAPORTE (NO SE DISPARA EN EL MAPA)
// =============================================================================
const modal = document.getElementById("modal");
const contenidoModal = document.getElementById("contenido");

function abrirModalPasaporte(id) {
    const local = locales[id];
    if (!local || !contenidoModal) return;

    // Registra el sello visto en el almacenamiento del navegador
    marcarTiendaComoVista(id);
    actualizarSelloEnTarjeta(id);
    actualizarContadorSellos();

    // Carrusel de imágenes
    let slider = '<div class="owl-carousel owl-locales">';
    if (local.imagenes && local.imagenes.length) {
        local.imagenes.forEach(img => {
            slider += `<div class="item"><img src="${img}" alt="${local.titulo}"></div>`;
        });
    }
    slider += '</div>';

    // Estructura visual de tienda.jpg
    contenidoModal.innerHTML = `
        <div class="tienda-detalle">
            
        </div>
    `;

    if (modal) modal.style.display = "flex";

    // Inicialización del carrusel Owl
    if (window.$ && $('.owl-locales').length) {
        if ($('.owl-locales').hasClass('owl-loaded')) {
            $('.owl-locales').trigger('destroy.owl.carousel');
        }
        $('.owl-locales').owlCarousel({
            items: 1,
            loop: local.imagenes && local.imagenes.length > 1,
            nav: true,
            dots: true,
            autoplayTimeout: 3000
        });
    }
}

// Cierre del modal
const btnCerrarModal = document.querySelector(".cerrar");
if (btnCerrarModal) {
    btnCerrarModal.onclick = () => {
        if (modal) modal.style.display = "none";
        if (contenidoModal) contenidoModal.innerHTML = "";
    };
}

if (modal) {
    modal.onclick = function (e) {
        if (e.target === this) {
            this.style.display = "none";
            if (contenidoModal) contenidoModal.innerHTML = "";
        }
    };
}


// =============================================================================
// SECCIÓN A: PÁGINA "PASAPORTE" (pasaporte.html)
// =============================================================================
const gridPasaporte = document.getElementById("gridPasaporte");
const inputBuscador = document.getElementById("buscarLocal");

// [NOTA 3]: FILTRADO ESTRICTO - Solo mostramos tiendas con 'pagado: true'
function renderizarTarjetasPasaporte(filtro = "") {
    if (!gridPasaporte) return; // Si no estamos en pasaporte.html, se detiene

    gridPasaporte.innerHTML = "";
    const sellosVistos = obtenerSellosVistos();

    // Filtro: ÚNICAMENTE las tiendas que tengan la propiedad 'pagado' como true
    const idsPagados = Object.keys(locales).filter(id => {
        const local = locales[id];
        const tienePago = local && local.pagado === true;
        const coincideFiltro = local.titulo?.toLowerCase().includes(filtro.toLowerCase()) || 
                               local.categoria?.toLowerCase().includes(filtro.toLowerCase());
        return tienePago && coincideFiltro;
    });

    idsPagados.forEach(id => {
        const local = locales[id];
        const yaVisto = sellosVistos.includes(id);

        const esPagado = Boolean(local.pagado);

        const card = document.createElement("div");
        //card.className = `pasaporte-card ${yaVisto ? 'sellado' : ''}`;
        card.className = `pasaporte-card ${esPagado ? 'clickable' : 'bloqueado'} ${yaVisto ? 'sellado' : ''}`;
        card.id = `card-${id}`;

        // Estructura visual con sello y logo
        card.innerHTML = `
            ${yaVisto ? `
                <div class="medalla-sello animate__animated animate__bounceIn">
                    <span class="badge-pagado">
                        <img src="assets/icons/fv.svg">
                    </span>
                </div>` : ''}
            <div class="logo-box">
                <img src="${local.logo}" alt="${local.titulo}" loading="lazy">
            </div>
            <div class="card-footer-action">
                <span class="flecha">&rarr;</span>
            </div>
        `;

        // Al hacer clic abre el modal únicamente en pasaporte
        card.onclick = () => abrirModalPasaporte(id);

        gridPasaporte.appendChild(card);
    });

    actualizarContadorSellos();
}

//<svg viewBox="0 0 24 24" width="28" height="28" fill="#e59819">
  //              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    //        </svg>
function actualizarSelloEnTarjeta(id) {
    const card = document.getElementById(`card-${id}`);
    if (card && !card.classList.contains("sellado")) {
        card.classList.add("sellado");
        const sello = document.createElement("div");
        sello.className = "medalla-sello animate__animated animate__bounceIn";
        sello.innerHTML = `
            <span class="badge-pagado">
                <img src="assets/icons/fv.svg">
            </span>
        `;
        card.prepend(sello);
    }
}

// Barra sellos PASAPORTE
function actualizarContadorSellos() {
    const contadoresElem = document.querySelectorAll(".conteo-sellos");
    const barrasElem = document.querySelectorAll(".progress-bar-fill");
    const cardNormal = document.getElementById("cardProgresoNormal");
    const cardCompleto = document.getElementById("cardPasaporteCompleto");

    // Si no existen contadores en esta pantalla, salimos
    if (!contadoresElem.length) return;

    // 1. Calculamos totales respecto a tiendas con 'pagado: true'
    const totalPagados = Object.values(locales).filter(l => l.pagado === true).length;
    const sellos = obtenerSellosVistos().filter(id => locales[id] && locales[id].pagado === true).length;
    const porcentaje = totalPagados > 0 ? (sellos / totalPagados) * 100 : 0;
    
    // 2. Recorremos TODOS los contadores (.conteo-sellos) usando innerHTML
    contadoresElem.forEach(el => {
        el.innerHTML = `${sellos}<span class="numero-sellos"> / ${totalPagados}</span>`;
    });

    // 3. Recorremos TODAS las barras (.progress-bar-fill) para actualizar su ancho
    barrasElem.forEach(barra => {
        barra.style.width = `${porcentaje}%`;
    });

    // 4. Alternar entre la tarjeta normal y la tarjeta de "Felicidades" al llegar al 100%
    if (cardNormal && cardCompleto) {
        if (totalPagados > 0 && sellos >= totalPagados) {
            cardNormal.style.display = "none";
            cardCompleto.style.display = "block";
        } else {
            cardNormal.style.display = "block";
            cardCompleto.style.display = "none";
        }
    }
}


// Búsqueda en vivo en el pasaporte
if (inputBuscador) {
    inputBuscador.addEventListener("input", (e) => {
        renderizarTarjetasPasaporte(e.target.value);
    });
}

// Inicialización de Pasaporte si el grid existe en la página actual
if (gridPasaporte) {
    renderizarTarjetasPasaporte();
}


// =============================================================================
// SECCIÓN B: PÁGINA "MAPA" (mapa.html)
// =============================================================================
const svgElement = document.getElementById("Capa_1");

if (svgElement) {
    const zonas = document.querySelectorAll(".zona");
    const mapContainer = document.getElementById("svg-container");
    const desc = document.getElementById("desc");
    const lista1 = document.getElementById("listaLocales");
    const lista2 = document.getElementById("listaLocales2");

    let zonaSeleccionada = null;

    function esMovilOTablet() {
        return window.innerWidth <= 992 || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    }

    // Inicialización de svgPanZoom con resguardo para que el SVG no se pierda de pantalla
    const panZoom = svgPanZoom('#Capa_1', {
        zoomEnabled: true,
        controlIconsEnabled: true,
        fit: true,
        center: true,
        minZoom: 1,
        maxZoom: 10,
        zoomScaleSensitivity: 0.25,
        mouseWheelZoomEnabled: true,
        dblClickZoomEnabled: false,
        preventMouseEventsDefault: false,
        
        // Evita que el mapa se salga de la vista visible
        beforePan: function(oldPan, newPan) {
            const sizes = this.getSizes();
            const gutter = 100;

            const leftLimit = -((sizes.viewBox.x + sizes.viewBox.width) * sizes.realZoom) + gutter;
            const rightLimit = sizes.width - gutter - (sizes.viewBox.x * sizes.realZoom);
            const topLimit = -((sizes.viewBox.y + sizes.viewBox.height) * sizes.realZoom) + gutter;
            const bottomLimit = sizes.height - gutter - (sizes.viewBox.y * sizes.realZoom);

            return {
                x: Math.max(leftLimit, Math.min(rightLimit, newPan.x)),
                y: Math.max(topLimit, Math.min(bottomLimit, newPan.y))
            };
        },
        onPan: function() {
            actualizarPosicionTooltip();
        },
        onZoom: function() {
            actualizarPosicionTooltip();
        }
    });

    // [NOTA 4]: TOOLTIP EXACTO SIN DESFASE
    function mostrarTooltip(zona) {
        const local = locales[zona.id];
        if (!local || !desc) return;

        zonaSeleccionada = zona.id;

        // <div class="tooltip-nombre">${local.categoria || ''}</div>
        desc.innerHTML = `
            <div class="tooltip-nombre">
				<div class="col-6">
					<p><span>${local.categoria || ''}</span></p>
                	<p>${local.titulo}</p>
				</div>
				<div class="col-6">
					<img src="${local.logo}" alt="${local.titulo}" loading="lazy">
				</div>
            </div>
            <div class="tool-flecha"></div>
        `;
        
        desc.style.display = "block";

        // Forzar cálculo de dimensiones en el navegador (evita desfases de lectura)
        void desc.offsetWidth; 

        actualizarPosicionTooltip();
    }

    function ocultarTooltip() {
        if (desc) desc.style.display = "none";
    }

    function actualizarPosicionTooltip() {
        if (!zonaSeleccionada || !desc || desc.style.display === "none") return;

        const zona = document.getElementById(zonaSeleccionada);
        if (!zona || !mapContainer) return;

        const box = zona.getBBox();
        const pt = svgElement.createSVGPoint();

        // Centro exacto de la zona en el SVG
        pt.x = box.x + box.width / 2;
        pt.y = box.y + box.height / 2;

        // Transformación precisa a coordenadas de pantalla relativas
        const screenPoint = pt.matrixTransform(zona.getScreenCTM());
        const contenedor = mapContainer.getBoundingClientRect();

        const descRect = desc.getBoundingClientRect();
        const descWidth = descRect.width;
        const descHeight = descRect.height;

        let leftPos = screenPoint.x - contenedor.left;
        let topPos = screenPoint.y - contenedor.top;

        // Ajuste vertical para la punta de la flecha
        const margenY = 15; 
        
        desc.style.left = (leftPos - (descWidth / 2)) + "px";
        desc.style.top  = (topPos - descHeight - margenY) + "px";
    }

    function zoomAlLocalCentrado(zona, targetZoom = 3.5) {
        if (!zona) return;

        const box = zona.getBBox();
        const viewport = svgElement.querySelector('.svg-pan-zoom_viewport');

        const pt = svgElement.createSVGPoint();
        pt.x = box.x + box.width / 2;
        pt.y = box.y + box.height / 2;

        const matrix = viewport.getCTM().inverse().multiply(zona.getCTM());
        const centerVp = pt.matrixTransform(matrix);

        panZoom.zoom(targetZoom);

        const sizes = panZoom.getSizes();
        const realZoom = sizes.realZoom;

        const newX = (sizes.width / 2) - (centerVp.x * realZoom);
        const newY = (sizes.height / 2) - (centerVp.y * realZoom);

        panZoom.pan({ x: newX, y: newY });
        actualizarPosicionTooltip();
    }

    // [NOTA 5]: SELECCIÓN EN EL MAPA SIN ABRIR MODAL
    function procesarSeleccion(id) {
        const zona = document.getElementById(id);
        if (!zona) return;

        seleccionarZona(id);
        mostrarTooltip(zona);
        zoomAlLocalCentrado(zona);

        // Reajustes de milisegundos para sincronizar tras la animación CSS de escala
        setTimeout(() => actualizarPosicionTooltip(), 50);
        setTimeout(() => actualizarPosicionTooltip(), 350);

        // AVISO: El modal NO se abre aquí bajo ninguna circunstancia.
    }

    function seleccionarZona(id) {
        zonaSeleccionada = id;

        // Quitar estado activo previo en SVG y en las listas
        zonas.forEach(z => z.classList.remove("activa"));
        document.querySelectorAll(".item-local").forEach(i => i.classList.remove("activo"));

        // Activar zona en el SVG
        const zona = document.getElementById(id);
        if (zona) {
            zona.classList.add("activa");
            zona.parentNode.appendChild(zona); // Traer al frente
        }

        // Resaltar y desplazar el elemento en la lista lateral
        const itemLista = document.querySelector(`.item-local[data-id="${id}"]`);
        if (itemLista) {
            itemLista.classList.add("activo");
            itemLista.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    // [NOTA 6]: GENERACIÓN Y ORDEN DE LA LISTA LATERAL
    function generarLista(contenedorLista, usarLogo = false) {
        if (!contenedorLista) return;
        contenedorLista.innerHTML = "";

        // Obtenemos las zonas vinculadas a 'locales'
        let localesArray = Array.from(zonas)
            .filter(zona => locales[zona.id])
            .map(zona => ({
                id: zona.id,
                zona: zona,
                data: locales[zona.id]
            }));

        // Aplicar ordenamiento si la bandera está en true
        if (ORDENAR_PAGADOS_PRIMERO) {
            localesArray.sort((a, b) => {
                const pagadoA = (a.data.pagado || a.data.destacado) ? 1 : 0;
                const pagadoB = (b.data.pagado || b.data.destacado) ? 1 : 0;
                return pagadoB - pagadoA;
            });
        }

        localesArray.forEach(({ id, data }) => {
            const item = document.createElement("div");
            const esPrioritario = Boolean(data.pagado || data.destacado);

            item.className = "item-local" + (esPrioritario ? " item-destacado" : "");
            item.dataset.id = id;

            // Inserta la estrella (★) si es prioritario/pagado
            const estrella = esPrioritario ? `
                <span class="badge-pagado">
                    <img src="assets/icons/fv.svg">
                </span>
            ` : "";
            const contenido = usarLogo ? (data.logo || data.titulo) : data.titulo;

            item.innerHTML = estrella + contenido;

            // Sincronización al hacer clic en un elemento de la lista
            item.addEventListener("click", function () {
                procesarSeleccion(id);
            });

            // Efecto Hover sobre el SVG
            item.addEventListener("mouseenter", function () {
                zonas.forEach(z => z.classList.remove("activa"));
                const zonaDestino = document.getElementById(id);
                if (zonaDestino) zonaDestino.classList.add("activa");
            });

            item.addEventListener("mouseleave", function () {
                zonas.forEach(z => z.classList.remove("activa"));
                if (zonaSeleccionada) {
                    const activa = document.getElementById(zonaSeleccionada);
                    if (activa) activa.classList.add("activa");
                }
            });

            contenedorLista.appendChild(item);
        });
    }

    // Inicializar listas en el mapa si existen en el HTML
    if (lista1) generarLista(lista1, false);
    if (lista2) generarLista(lista2, true);

    // Eventos de clic y hover en las formas del SVG
    zonas.forEach(zona => {
        zona.addEventListener("mouseenter", function () {
            if (!esMovilOTablet()) mostrarTooltip(zona);
        });

        zona.addEventListener("mouseleave", function () {
            if (!esMovilOTablet() && zonaSeleccionada !== zona.id) {
                ocultarTooltip();
            }
        });

        zona.addEventListener("click", function (e) {
            e.stopPropagation();
            procesarSeleccion(zona.id);
        });

        zona.addEventListener("mousedown", e => e.stopPropagation());
    });
}