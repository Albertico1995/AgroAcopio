import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const dist = path.join(root, 'dist');
const outDir = path.join(root, 'capturas');
const fixture = path.join(root, 'fixtures', 'muestra-producto.svg');
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = Number(process.env.PORT || 4180);
const base = `http://127.0.0.1:${port}`;
const claveEstado = 'CapacitorStorage.agroacopio.estado.v1';

fs.mkdirSync(outDir, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, base);
    const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const file = path.join(dist, rel);
    if (!file.startsWith(dist)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    const data = fs.readFileSync(file);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});

await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));

const results = [];
const errors = [];
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--font-render-hinting=none'],
});

const page = await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
await page.setViewport({ width: 393, height: 852, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
page.on('console', (msg) => {
  if (msg.type() === 'error' && !msg.text().includes('favicon')) errors.push(`CONSOLE: ${msg.text()}`);
});
page.on('pageerror', (error) => errors.push(`PAGE: ${error.message}`));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function check(nombre, ok, detalle = '') {
  results.push({ nombre, ok: Boolean(ok), detalle });
  if (!ok) errors.push(`CHECK: ${nombre} ${detalle}`);
}

async function wait(selector) {
  await page.waitForSelector(selector, { visible: true, timeout: 15000 });
}

async function clic(selector) {
  await page.$eval(selector, (el) => el.click());
  await sleep(180);
}

async function hash(ruta) {
  await page.evaluate((r) => {
    window.location.hash = r;
  }, ruta);
  await sleep(400);
}

async function texto(selector) {
  return page.$eval(selector, (el) => el.textContent.replace(/\s+/g, ' ').trim());
}

async function contar(selector) {
  return page.$$eval(selector, (items) => items.length);
}

async function llenar(selector, value) {
  await page.$eval(
    selector,
    (el, v) => {
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    },
    value,
  );
}

async function estadoLote(codigo) {
  return page.evaluate(
    (key, code) => {
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;
      const datos = JSON.parse(raw);
      return datos.lotes?.find((lote) => lote.codigo === code) || null;
    },
    claveEstado,
    codigo,
  );
}

async function esperarEstado(codigo, estado) {
  await page.waitForFunction(
    (key, code, state) => {
      const raw = window.localStorage.getItem(key);
      if (!raw) return false;
      const datos = JSON.parse(raw);
      return datos.lotes?.find((lote) => lote.codigo === code)?.estado === state;
    },
    { timeout: 10000 },
    claveEstado,
    codigo,
    estado,
  );
}

async function shot(nombre) {
  await page.evaluate(() => {
    const root = document.getElementById('toast-root');
    if (root) root.innerHTML = '';
  });
  await page.screenshot({ path: path.join(outDir, `${nombre}.png`), fullPage: false });
  const overflow = await page.evaluate(() => ({ inner: window.innerWidth, scroll: document.documentElement.scrollWidth }));
  check(`sin-desborde-${nombre}`, overflow.scroll <= overflow.inner + 1, `${overflow.scroll}/${overflow.inner}`);
}

try {
  await page.goto(base, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.evaluate(() => window.localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await wait('#form-login');
  await page.waitForFunction(() => document.body.dataset.pantalla === 'login');

  check('login-visible', Boolean(await page.$('#form-login')));
  check('login-tema-claro', (await page.evaluate(() => document.documentElement.dataset.tema)) === 'claro');
  check('login-pie-seguro', (await texto('.login-hero-datos')).includes('Funciona sin conexión'));
  await shot('01-login-claro');

  await clic('.login-hero [data-action="tema"]');
  await sleep(350);
  check('tema-oscuro-login', (await page.evaluate(() => document.documentElement.dataset.tema)) === 'oscuro');
  await shot('02-login-oscuro');
  await clic('.login-panel [data-action="tema"], .login-hero [data-action="tema"]');
  await sleep(300);

  await page.type('#codigo', 'AC-P001');
  await page.type('#pin', '9999');
  await clic('#form-login button[type="submit"]');
  await sleep(500);
  check('login-pin-incorrecto', (await texto('#form-login [data-error-for="pin"]')).includes('PIN no coincide'));
  await shot('03-login-error');

  await llenar('#pin', '1234');
  await clic('#form-login button[type="submit"]');
  await wait('.pantalla--lotes');
  await clic('.tab[data-nav="cuenta"]');
  await wait('.pantalla--cuenta');
  check('cuenta-saludo', (await texto('.pantalla--cuenta h1')).includes('María'));
  check('cuenta-saldo', (await texto('.saldo-monto')).includes('RD$'));
  check('cuenta-pagos-iniciales', (await contar('.pago-item')) === 2, `${await contar('.pago-item')}`);
  check('cuenta-stats', (await contar('.stat')) === 3);
  await shot('04-cuenta');

  await clic('.pantalla--cuenta .cabecera-acciones [data-action="tema"]');
  await sleep(350);
  check('tema-oscuro-cuenta', (await page.evaluate(() => document.documentElement.dataset.tema)) === 'oscuro');
  await shot('05-cuenta-oscuro');
  await clic('.pantalla--cuenta .cabecera-acciones [data-action="tema"]');
  await sleep(300);

  await clic('.tab[data-nav="lotes"]');
  await wait('.pantalla--lotes');
  const totalLotes = await contar('.lote-card');
  check('lotes-cards', totalLotes >= 6, `${totalLotes}`);
  check('lotes-filtros', (await contar('.filtro')) === 7, `${await contar('.filtro')}`);
  await shot('06-lotes');

  await clic('.filtro[data-filtro="aceptado"]');
  await sleep(350);
  check('filtro-aceptados', (await contar('.lote-card')) === 2, `${await contar('.lote-card')}`);
  await clic('.filtro[data-filtro="todos"]');
  await sleep(300);

  await page.$eval('[data-action="abrir-lote"][data-codigo="AC-0001"]', (el) => el.click());
  await wait('.pantalla--detalle');
  check('detalle-anunciado', (await texto('.detalle-estado h2')) === 'Anunciado');
  check('detalle-timeline', (await contar('.timeline-item')) >= 1);
  await shot('07-detalle-anunciado');

  await clic('[data-action="abrir-centro"]');
  await wait('.panel-centro');
  check('simulador-abierto', (await texto('.panel-cabecera h2')) === 'Simulador del centro');
  await llenar('#form-centro-recibir [name="pesoBruto"]', '125');
  await llenar('#form-centro-recibir [name="pesoRecipiente"]', '5');
  await clic('#form-centro-recibir button[type="submit"]');
  await esperarEstado('AC-0001', 'recibido');
  await wait('#form-centro-control');
  const recibido = await estadoLote('AC-0001');
  check('recepcion-peso-neto', recibido?.pesoNeto === 120, `peso=${recibido?.pesoNeto}`);
  await shot('08-simulador-recibido');

  await clic('#form-centro-control button[type="submit"]');
  await esperarEstado('AC-0001', 'en_control');
  await wait('#form-centro-aceptar');
  await page.$eval('input[name="calidad"][value="B"]', (el) => el.click());
  await clic('#form-centro-aceptar button[type="submit"]');
  await esperarEstado('AC-0001', 'aceptado');
  const aceptado = await estadoLote('AC-0001');
  check('aceptado-calidad', aceptado?.calidad === 'B');
  check('aceptado-valor', aceptado?.valor === 4032, `valor=${aceptado?.valor}`);
  check('precio-fijado', aceptado?.precioKiloAplicado === 48, `precio=${aceptado?.precioKiloAplicado}`);
  await shot('09-simulador-aceptado');

  await clic('.panel-cabecera [data-action="cerrar-centro"]');
  await sleep(350);
  check('detalle-aceptado', (await texto('.detalle-estado h2')) === 'Aceptado');
  check('detalle-liquidacion', (await texto('.liquidacion-total')).includes('4,032.00'));
  await shot('10-detalle-aceptado');

  await hash('#/anuncio');
  await wait('#form-anuncio');
  await page.select('#productoId', 'prod-mango');
  await llenar('#cantidad', '75');
  const inputFoto = await page.$('#foto-input');
  await inputFoto.uploadFile(fixture);
  await wait('.foto-edit');
  check('anuncio-foto', (await contar('.foto-edit')) === 1);
  await shot('11-anuncio');
  await clic('#form-anuncio button[type="submit"]');
  await wait('.pantalla--detalle');
  const codigoNuevo = (await texto('.pantalla-cabecera .eyebrow')).replace(/^Lote\s+/, '').trim();
  check('anuncio-creado', /^AC-\d{4}$/.test(codigoNuevo), codigoNuevo);
  check('anuncio-estado', (await texto('.detalle-estado h2')) === 'Anunciado');
  check('anuncio-foto-guardada', (await estadoLote(codigoNuevo))?.fotos?.length === 1);

  await clic('[data-action="cancelar-lote"]');
  await wait('.modal');
  check('modal-cancelar', (await texto('.modal h2')).includes('Cancelar'));
  await clic('[data-action="confirmar"]');
  await esperarEstado(codigoNuevo, 'cancelado');
  await sleep(350);
  check('cancelado-visible', (await texto('.detalle-estado h2')) === 'Cancelado');
  await shot('12-detalle-cancelado');

  await hash('#/precios');
  await wait('.pantalla--precios');
  check('precios-productos', (await contar('.precio-card')) === 8, `${await contar('.precio-card')}`);
  check('precios-calidades', (await contar('.calidad-fila')) === 3);
  await shot('13-precios');

  await hash('#/cuenta');
  await wait('.pantalla--cuenta');
  const pagosAntes = await contar('.pago-item');
  await clic('.accion-card[data-action="abrir-centro"]');
  await wait('#form-centro-pago');
  await page.select('#pago-productor', 'AC-P001');
  await llenar('#pago-monto', '500');
  await clic('#form-centro-pago button[type="submit"]');
  await sleep(650);
  const pagosDespues = await page.evaluate(
    (key) => {
      const datos = JSON.parse(window.localStorage.getItem(key));
      return datos.pagos.filter((pago) => pago.productorCodigo === 'AC-P001').length;
    },
    claveEstado,
  );
  check('pago-registrado', pagosDespues === pagosAntes + 1, `${pagosAntes}->${pagosDespues}`);
  await clic('.panel-cabecera [data-action="cerrar-centro"]');
  await sleep(400);
  check('cuenta-pago-visible', (await contar('.pago-item')) === pagosDespues, `${await contar('.pago-item')}`);
  await page.$eval('.lista-pagos', (el) => el.scrollIntoView({ block: 'center' }));
  await sleep(200);
  await shot('14-cuenta-pago');

  await page.reload({ waitUntil: 'networkidle0' });
  await wait('.pantalla--cuenta');
  check('sesion-persistente', (await texto('.pantalla--cuenta h1')).includes('María'));
  await hash('#/lotes');
  await wait('.pantalla--lotes');
  check('lote-persistente', (await page.$eval('[data-action="abrir-lote"][data-codigo="AC-0001"]', (el) => el.textContent)).includes('Aceptado'));

  await hash('#/cuenta');
  await wait('.pantalla--cuenta');
  await clic('[data-action="reset-datos"]');
  await wait('.modal');
  await clic('[data-action="confirmar"]');
  await wait('#form-login');
  check('reset-login', Boolean(await page.$('#form-login')));
  await shot('15-login-restablecido');

  check('errores-consola', errors.length === 0, errors.join(' | '));
} catch (error) {
  errors.push(`FATAL: ${error.stack || error.message}`);
} finally {
  await browser.close();
  server.close();
}

const fallos = results.filter((item) => !item.ok);
console.log(JSON.stringify({ resultados: results, errores: errors }, null, 2));
if (fallos.length || errors.length) {
  console.error(`\n${fallos.length} comprobaciones fallidas, ${errors.length} errores.`);
  process.exitCode = 1;
} else {
  console.log(`\n${results.length} comprobaciones correctas. Capturas en ${outDir}`);
}
