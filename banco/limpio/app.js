// Taller Brisa: menú en celular, borrador y envío del formulario de contacto.
const menuBoton = document.getElementById('menu-boton');
const menu = document.getElementById('menu');
menuBoton.addEventListener('click', () => {
  const abierto = menu.classList.toggle('abierto');
  menuBoton.setAttribute('aria-expanded', String(abierto));
});

// Visitas por página, para el taller. Si el navegador no deja contar, no pasa nada.
try {
  navigator.sendBeacon('/api/visita', location.pathname);
} catch {}

// Admite cualquier alfabeto, con tildes, espacios, guion, punto y apóstrofo recto o curvo.
const NOMBRE_VALIDO = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;
// El RUT se escribe con o sin puntos y guion: se limpia antes de revisarlo.
const RUT_VALIDO = /^[0-9]{7,8}[0-9K]$/;
const ESPERA_MAXIMA = 20000;

function leerBorrador() {
  try {
    return JSON.parse(localStorage.getItem('borrador') || '{}');
  } catch {
    return {};
  }
}

function guardarBorrador(datos) {
  try {
    localStorage.setItem('borrador', JSON.stringify(datos));
  } catch {
    // Sin almacenamiento el borrador se pierde, pero el formulario funciona.
  }
}

const formulario = document.getElementById('formulario');
if (formulario) {
  const plan = document.getElementById('plan');
  const campoRut = document.getElementById('campo-rut');
  const aviso = document.getElementById('aviso');
  const boton = document.getElementById('enviar');
  const borrador = leerBorrador();

  if (borrador.nombre) formulario.nombre.value = borrador.nombre;
  if (borrador.correo) formulario.correo.value = borrador.correo;
  formulario.addEventListener('input', () => {
    guardarBorrador({ nombre: formulario.nombre.value, correo: formulario.correo.value });
  });

  const pedido = new URLSearchParams(location.search).get('plan');
  if (pedido) plan.value = pedido;
  const alCambiarPlan = () => {
    campoRut.hidden = plan.value !== 'empresa';
    document.getElementById('plan-elegido').textContent = plan.selectedOptions[0].textContent;
  };
  plan.addEventListener('change', alCambiarPlan);
  alCambiarPlan();

  const enviar = async (datos) => {
    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), ESPERA_MAXIMA);
    try {
      return await fetch(formulario.action, { method: 'POST', body: datos, signal: control.signal });
    } finally {
      clearTimeout(reloj);
    }
  };

  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    aviso.textContent = '';
    if (!NOMBRE_VALIDO.test(formulario.nombre.value.trim())) {
      aviso.textContent = 'Escribe tu nombre con letras. Puede llevar guion, punto o apóstrofo.';
      return;
    }
    const rut = formulario.rut.value.replace(/[.\-\s]/g, '').toUpperCase();
    if (plan.value === 'empresa' && !RUT_VALIDO.test(rut)) {
      aviso.textContent = 'Revisa el RUT de la empresa: son 8 o 9 caracteres, como 76.123.456-7.';
      return;
    }
    const datos = new FormData(formulario);
    // Sin el antibot la solicitud igual se envía: el servidor la marca para revisarla a mano.
    datos.set('token', window.antibot ? window.antibot.token() : 'sin-verificar');
    boton.disabled = true;
    boton.textContent = 'Enviando…';
    try {
      const respuesta = await enviar(datos);
      if (respuesta.status === 409) {
        aviso.textContent = 'Ya recibimos una solicitud tuya hoy. Si quieres cambiarla, escríbenos por WhatsApp.';
        return;
      }
      if (!respuesta.ok) throw new Error(`respuesta ${respuesta.status}`);
      location.assign('gracias.html');
    } catch {
      aviso.textContent = 'No pudimos enviar tu solicitud. Inténtalo de nuevo o escríbenos por WhatsApp.';
    } finally {
      boton.disabled = false;
      boton.textContent = 'Enviar solicitud';
    }
  });
}
