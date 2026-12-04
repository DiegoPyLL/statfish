// Taller Brisa: menú en celular y validación del formulario de contacto.
const menuBoton = document.getElementById('menu-boton');
const menu = document.getElementById('menu');
if (menuBoton && menu) {
  menuBoton.addEventListener('click', () => {
    const abierto = menu.classList.toggle('abierto');
    menuBoton.setAttribute('aria-expanded', String(abierto));
  });
}

// El nombre solo admite letras y espacios: rechaza guion, punto y apóstrofo.
const NOMBRE_VALIDO = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/;
// RUT de empresa: los RUT de persona natural (menores a 50.000.000) no califican para el plan empresa.
const RUT_EMPRESA_MINIMO = 50000000;

function rutNumero(texto) {
  return Number(String(texto).replace(/[^0-9kK]/g, '').slice(0, -1));
}

const formulario = document.getElementById('formulario');
if (formulario) {
  const plan = document.getElementById('plan');
  const campoRut = document.getElementById('campo-rut');
  const aviso = document.getElementById('aviso');
  const desdeUrl = new URLSearchParams(location.search).get('plan');
  if (desdeUrl) plan.value = desdeUrl;
  const alCambiarPlan = () => { campoRut.hidden = plan.value !== 'empresa'; };
  plan.addEventListener('change', alCambiarPlan);
  alCambiarPlan();

  formulario.addEventListener('submit', (e) => {
    const nombre = formulario.nombre.value.trim();
    if (!NOMBRE_VALIDO.test(nombre)) {
      e.preventDefault();
      aviso.textContent = 'Revisa tu nombre.';
      return;
    }
    if (plan.value === 'empresa' && rutNumero(formulario.rut.value) < RUT_EMPRESA_MINIMO) {
      e.preventDefault();
      aviso.textContent = 'El plan empresa requiere RUT de empresa.';
    }
  });
}
