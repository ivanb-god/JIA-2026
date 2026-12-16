// ======================================================
// 01. SLIDER PRINCIPAL DE IMÁGENES (HOME)
// NOTA: Controla la galería de fotos con efecto coverflow.
// Puedes mover "slidesPerView" para cambiar cuántas fotos se ven.
// ======================================================
var swiper = new Swiper(".swiper-img", {
    effect: "coverflow",
    grabCursor: true,
    centeredSlides: true,
    loop: true,

    // Soporte táctil optimizado para deslizar con el dedo en móvil
    allowTouchMove: true,
    simulateTouch: true,
    touchRatio: 1,
    touchAngle: 45,
    threshold: 5,

    coverflowEffect: {
        rotate: 0,
        stretch: 0,
        depth: 100,
        modifier: 4,
        slideShadows: true
    },

    // Flechas de navegación
    navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev"
    },

    keyboard: {
        enabled: true
    },

    mousewheel: {
        thresholdDelta: 70,
        releaseOnEdges: true
    },

    // Cantidad de tarjetas visibles según el tamaño de pantalla
    breakpoints: {
        0: {
            slidesPerView: 1.3   // Móvil
        },
        768: {
            slidesPerView: 2.5   // Tablet
        },
        1024: {
            slidesPerView: 3     // Escritorio
        }
    }
});


// ======================================================
// 02. CARRUSELES INFINITOS DE MARCAS (HOME)
// NOTA:
// - allowTouchMove: true permite arrastrarlos con el dedo en móvil.
// - disableOnInteraction: false evita que se detengan después de tocarlos.
// - speed: controla la velocidad (número más chico = más rápido).
// ======================================================
window.addEventListener('load', () => {

    // Configuración base para las filas normales de marcas
    const params = {
        allowTouchMove: true,
        simulateTouch: true,
        grabCursor: true,
        loop: true,
        speed: 10000, // Velocidad de desplazamiento (10 segundos)
        spaceBetween: 20,
        autoplay: {
            delay: 0,
            disableOnInteraction: false // Sigue moviéndose tras deslizar con el dedo
        },
        breakpoints: {
            0: {
                slidesPerView: 2.8   // Móvil
            },
            768: {
                slidesPerView: 3.8   // Tablet
            },
            1024: {
                slidesPerView: 4.8   // Escritorio
            }
        }
    };

    // Configuración base para las filas rápidas de logos extra
    const paramsAll = {
        allowTouchMove: true,
        simulateTouch: true,
        grabCursor: true,
        loop: true,
        speed: 3000, // Velocidad más rápida (3 segundos)
        spaceBetween: 20,
        autoplay: {
            delay: 0,
            disableOnInteraction: false
        },
        breakpoints: {
            0: {
                slidesPerView: 4     // Móvil
            },
            768: {
                slidesPerView: 5.5   // Tablet
            },
            1024: {
                slidesPerView: 7     // Escritorio
            }
        }
    };

    // Inicializa cada carrusel hacia la izquierda (.swiper-to-left)
    document.querySelectorAll('.swiper-to-left').forEach((el) => {
        new Swiper(el, {
            ...params,
            on: {
                touchEnd: function () {
                    this.autoplay.start();
                },
                resize: function () {
                    this.autoplay.start();
                }
            }
        });
    });

    // Inicializa cada carrusel hacia la derecha (.swiper-to-right)
    document.querySelectorAll('.swiper-to-right').forEach((el) => {
        new Swiper(el, {
            ...params,
            autoplay: {
                ...params.autoplay,
                reverseDirection: true // Sentido contrario
            },
            on: {
                touchEnd: function () {
                    this.autoplay.start();
                },
                resize: function () {
                    this.autoplay.start();
                }
            }
        });
    });

    // Inicializa carrusel rápido hacia la izquierda (.swiper-all)
    document.querySelectorAll('.swiper-all').forEach((el) => {
        new Swiper(el, {
            ...paramsAll,
            on: {
                touchEnd: function () {
                    this.autoplay.start();
                },
                resize: function () {
                    this.autoplay.start();
                }
            }
        });
    });

    // Inicializa carrusel rápido hacia la derecha (.swiper-to-all-right)
    document.querySelectorAll('.swiper-to-all-right').forEach((el) => {
        new Swiper(el, {
            ...paramsAll,
            autoplay: {
                ...paramsAll.autoplay,
                reverseDirection: true
            },
            on: {
                touchEnd: function () {
                    this.autoplay.start();
                },
                resize: function () {
                    this.autoplay.start();
                }
            }
        });
    });
});


// ======================================================
// 03. ANIMACIONES AL HACER SCROLL (AOS)
// ======================================================
$(document).ready(function () {
    AOS.init({
        easing: 'ease-in-out-sine',
        once: true
    });
});


// ======================================================
// 04. CARRUSEL DE PREMIOS (OWL CAROUSEL)
// NOTA: Se habilitaron touchDrag y mouseDrag para que funcione
// con el dedo en móvil. Se desactivaron animateOut/animateIn porque
// Owl Carousel bloquea el deslizamiento táctil cuando usa esos efectos.
// ======================================================
console.log("MAIN.JS: archivo ejecutado");

(function ($) {

    function iniciarPremios() {

        console.log("PREMIOS: intentando inicializar");

        const $premios = $('.premios-all');

        console.log("Contenedores encontrados:", $premios.length);
        console.log("Owl disponible:", typeof $.fn.owlCarousel);

        if (!$premios.length) {
            console.error("No se encontró .premios-all");
            return;
        }

        if (typeof $.fn.owlCarousel !== 'function') {
            console.error("Owl Carousel no está disponible");
            return;
        }

        $premios.each(function () {

            const $slider = $(this);

            if (!$slider.hasClass('owl-loaded')) {

                try {
                    $slider.owlCarousel({
                        items: 1,
                        loop: true,
                        margin: 30,
                        dots: true,
                        nav: false,
                        touchDrag: true,         // Permite deslizar con el dedo en móvil
                        mouseDrag: true,         // Permite arrastrar con el mouse
                        autoplay: true,
                        autoplayTimeout: 4000,   // Tiempo entre cada premio (4 segundos)
                        autoplayHoverPause: true,
                        smartSpeed: 450,

                        animateOut: 'slideOutDown', // Efecto al salir
                        animateIn: 'flipInX',       // Efecto al entrar
                        smartSpeed: 450,            // Más tiempo para que se aprecie el giro

                        // NOTA: Si reactivas estas 2 líneas, se desactiva el toque con el dedo en móvil:
                        // animateOut: 'slideOutDown',
                        // animateIn: 'flipInX',
                    });

                    console.log(
                        "Premios inicializado:",
                        $slider.hasClass('owl-loaded')
                    );

                } catch (error) {
                    console.error("Error en premios:", error);
                }

            } else {
                console.log("Premios ya estaba inicializado");
            }

        });
    }

    $(document).ready(iniciarPremios);

})(jQuery);