import { APP } from '../../models/constants.js';
import { alerta, campoError, escapeHtml } from '../components/ui.js';
import { icon } from '../components/icons.js';

export function loginHTML({ tema, red, errores = {}, general = '' }) {
  return `<section class="pantalla pantalla--login">
    <div class="login-hero">
      <div class="login-hero-top">
        <span class="marca marca--clara">
          <span class="marca-icono">${icon('leaf', 24)}</span>
          <span>${escapeHtml(APP.nombre)}</span>
        </span>
        <button class="icon-btn icon-btn--claro" type="button" data-action="tema" aria-label="Cambiar a tema ${tema === 'oscuro' ? 'claro' : 'oscuro'}">
          ${icon(tema === 'oscuro' ? 'sun' : 'moon', 20)}
        </button>
      </div>
      <div class="login-hero-texto">
        <p class="eyebrow">Centro de acopio agrícola</p>
        <h1>Tu cosecha,<br /><span>clara y ordenada.</span></h1>
        <p>Anuncia tus entregas, sigue el control de calidad y revisa tus pagos desde un solo lugar.</p>
      </div>
      <div class="login-hero-datos">
        <span>${icon('lock', 15)} Datos guardados en tu dispositivo</span>
        <span>${icon('wifi', 15)} Funciona sin conexión</span>
      </div>
    </div>

    <div class="login-panel">
      <div class="login-card">
        <div class="login-card-cabecera">
          <span class="marca-icono marca-icono--grande">${icon('leaf', 28)}</span>
          <div>
            <p class="eyebrow">Bienvenido de nuevo</p>
            <h2>Entra a tu cuenta</h2>
          </div>
        </div>
        <p class="login-intro">Usa el código que te entregó el centro y tu PIN de 4 dígitos.</p>

        ${alerta(general, 'error')}

        <form id="form-login" class="formulario" novalidate autocomplete="on">
          <div class="campo">
            <label for="codigo">Código de productor</label>
            <div class="input-con-icono">
              ${icon('user', 18)}
              <input id="codigo" name="codigo" type="text" inputmode="text" autocomplete="username" placeholder="Ej. AC-P001" maxlength="20" value="${escapeHtml(errores._codigo || '')}" />
            </div>
            ${campoError('codigo', errores)}
          </div>

          <div class="campo">
            <label for="pin">PIN de 4 dígitos</label>
            <div class="input-con-icono">
              ${icon('lock', 18)}
              <input id="pin" name="pin" type="password" inputmode="numeric" pattern="[0-9]*" autocomplete="current-password" placeholder="••••" maxlength="4" />
              <button class="input-boton" type="button" data-action="ver-pin" aria-label="Mostrar PIN">${icon('eye', 18)}</button>
            </div>
            ${campoError('pin', errores)}
          </div>

          <button class="btn btn--primary btn--block btn--lg" type="submit">
            Entrar ${icon('arrowRight', 18)}
          </button>
        </form>

        <p class="login-ayuda">${icon('info', 15)} Si olvidaste tu PIN, contacta al centro de acopio.</p>

        <details class="login-demo">
          <summary>Datos de prueba</summary>
          <div>
            <p><strong>AC-P001</strong> · PIN <strong>1234</strong> <span>María Rodríguez</span></p>
            <p><strong>AC-P002</strong> · PIN <strong>2345</strong> <span>José Martínez</span></p>
          </div>
        </details>
      </div>
      <p class="login-pie">${escapeHtml(APP.descripcion)}</p>
    </div>
  </section>`;
}
