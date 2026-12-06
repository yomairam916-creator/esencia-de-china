/* Esencia de China — elementos dinámicos */

/* 1. MENÚ DESPLEGABLE (mouseover y mouseout, con teclado) */
function iniciarMenu() {
  const contenedor = document.querySelector('.menu-desplegable');
  if (!contenedor) return;

  const boton = contenedor.querySelector('.menu-boton');
  const submenu = contenedor.querySelector('.submenu');

  function abrir() {
    submenu.classList.add('abierto');
    boton.setAttribute('aria-expanded', 'true');
  }

  function cerrar() {
    submenu.classList.remove('abierto');
    boton.setAttribute('aria-expanded', 'false');
  }

  contenedor.addEventListener('mouseover', abrir);
  contenedor.addEventListener('mouseout', function (e) {
    if (!contenedor.contains(e.relatedTarget)) cerrar();
  });

  boton.addEventListener('click', function (e) {
    if (e.detail === 0) {
      if (submenu.classList.contains('abierto')) {
        cerrar();
      } else {
        abrir();
      }
    }
  });

  contenedor.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      cerrar();
      boton.focus();
    }
  });

  contenedor.addEventListener('focusout', function (e) {
    if (!contenedor.contains(e.relatedTarget)) cerrar();
  });

  document.addEventListener('click', function (e) {
    if (!contenedor.contains(e.target)) cerrar();
  });
}


/* 2. SLIDER DE IMÁGENES (setInterval + navegación manual + pausa) */
function iniciarSlider() {
  const slider = document.querySelector('.slider');
  if (!slider) return;

  const slides = slider.querySelectorAll('.slide');
  const contenedorPuntos = slider.querySelector('.slider-puntos');
  const botonAnterior = slider.querySelector('.slider-anterior');
  const botonSiguiente = slider.querySelector('.slider-siguiente');
  const botonPausa = slider.querySelector('.slider-pausa');
  const INTERVALO = 4000;

  let indice = 0;
  let temporizador = null;
  const puntos = [];

  slides.forEach(function (slide, i) {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'diapositiva');
    slide.setAttribute('aria-label', (i + 1) + ' de ' + slides.length);

    const punto = document.createElement('button');
    punto.type = 'button';
    punto.className = 'slider-punto';
    punto.setAttribute('aria-label', 'Ir a la imagen ' + (i + 1));
    punto.addEventListener('click', function () {
      mostrar(i);
    });
    contenedorPuntos.appendChild(punto);
    puntos.push(punto);
  });

  function mostrar(n) {
    indice = (n + slides.length) % slides.length;
    slides.forEach(function (slide, i) {
      slide.classList.toggle('activa', i === indice);
    });
    puntos.forEach(function (punto, i) {
      punto.classList.toggle('activo', i === indice);
      punto.setAttribute('aria-current', i === indice ? 'true' : 'false');
    });
  }

  function reproducir() {
    clearInterval(temporizador);
    temporizador = setInterval(function () {
      mostrar(indice + 1);
    }, INTERVALO);
    botonPausa.textContent = 'Pausar';
    botonPausa.setAttribute('aria-label', 'Pausar la presentación automática');
  }

  function pausar() {
    clearInterval(temporizador);
    temporizador = null;
    botonPausa.textContent = 'Reproducir';
    botonPausa.setAttribute('aria-label', 'Reanudar la presentación automática');
  }

  botonAnterior.addEventListener('click', function () {
    mostrar(indice - 1);
  });
  botonSiguiente.addEventListener('click', function () {
    mostrar(indice + 1);
  });
  botonPausa.addEventListener('click', function () {
    if (temporizador) {
      pausar();
    } else {
      reproducir();
    }
  });

  slider.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') mostrar(indice - 1);
    if (e.key === 'ArrowRight') mostrar(indice + 1);
  });

  mostrar(0);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    pausar();
  } else {
    reproducir();
  }
}


/* 3. MENSAJE DE BIENVENIDA (hora del día + idioma, manipulando el DOM) */
const MENSAJES = {
  es: {
    saludos: ['Buenos días', 'Buenas tardes', 'Buenas noches'],
    bienvenida: 'Bienvenido a Esencia de China'
  },
  en: {
    saludos: ['Good morning', 'Good afternoon', 'Good evening'],
    bienvenida: 'Welcome to Esencia de China'
  },
  zh: {
    saludos: ['早上好', '下午好', '晚上好'],
    bienvenida: '欢迎来到 Esencia de China'
  }
};

function obtenerFranja(hora) {
  if (hora >= 5 && hora < 12) return 0;
  if (hora >= 12 && hora < 19) return 1;
  return 2;
}

function iniciarSaludo() {
  const saludo = document.getElementById('saludo');
  if (!saludo) return;

  const botones = document.querySelectorAll('.idioma-btn');

  function mostrarSaludo(idioma) {
    const datos = MENSAJES[idioma] || MENSAJES.es;
    const franja = obtenerFranja(new Date().getHours());

    saludo.textContent = datos.saludos[franja] + ' · ' + datos.bienvenida;
    saludo.setAttribute('lang', idioma);

    botones.forEach(function (boton) {
      boton.setAttribute('aria-pressed', boton.dataset.idioma === idioma ? 'true' : 'false');
    });

    try {
      localStorage.setItem('idioma-esencia', idioma);
    } catch (error) {}
  }

  botones.forEach(function (boton) {
    boton.addEventListener('click', function () {
      mostrarSaludo(boton.dataset.idioma);
    });
  });

  let idiomaGuardado = 'es';
  try {
    idiomaGuardado = localStorage.getItem('idioma-esencia') || 'es';
  } catch (error) {
    idiomaGuardado = 'es';
  }
  mostrarSaludo(idiomaGuardado);
}

/* 4. FILTROS DE TARJETAS (C-Drama y Gastronomía) */
function iniciarFiltros() {
  const chips = document.querySelectorAll('.filtros .chip');
  const tarjetas = document.querySelectorAll('.destacadas-grid .card-destacada');
  const vacio = document.getElementById('sin-resultados');
  if (!chips.length || !tarjetas.length) return;

  function filtrar(filtro) {
    let visibles = 0;

    tarjetas.forEach(function (tarjeta) {
      const categorias = (tarjeta.dataset.categorias || '').split(' ');
      const mostrar = filtro === 'todos' || categorias.includes(filtro);
      tarjeta.hidden = !mostrar;
      if (mostrar) visibles++;
    });

    chips.forEach(function (chip) {
      const activo = chip.dataset.filtro === filtro;
      chip.classList.toggle('chip-activo', activo);
      chip.setAttribute('aria-pressed', activo ? 'true' : 'false');
    });

    if (vacio) vacio.hidden = visibles !== 0;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      filtrar(chip.dataset.filtro);
    });
  });
}

/* 5. FICHAS DE C-DRAMA (ventana con la información de cada serie) */
function iniciarFichas() {
  const botones = document.querySelectorAll('.ficha-btn');
  if (!botones.length) return;

  botones.forEach(function (boton) {
    const dialogo = document.getElementById(boton.dataset.ficha);
    if (!dialogo) return;
    const tarjeta = boton.closest('.card-destacada');
    const cerrar = dialogo.querySelector('.ficha-cerrar');

    function abrir() {
      dialogo.showModal();
    }

    boton.addEventListener('click', abrir);

    if (tarjeta) {
      tarjeta.classList.add('tarjeta-clic');
      tarjeta.addEventListener('click', function (e) {
        if (!e.target.closest('button')) abrir();
      });
    }

    cerrar.addEventListener('click', function () {
      dialogo.close();
    });

    // Un clic en el fondo oscuro también cierra la ficha
    dialogo.addEventListener('click', function (e) {
      if (e.target === dialogo) dialogo.close();
    });
  });
}

/* INICIO */
document.addEventListener('DOMContentLoaded', function () {
  iniciarMenu();
  iniciarSlider();
  iniciarSaludo();
  iniciarFiltros();
  iniciarFichas();
});