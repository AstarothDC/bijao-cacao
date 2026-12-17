// Arma p3_dashboard/index.html (autónomo) con la plantilla, el núcleo, los módulos y los JSON de data/.
// Uso: node scripts/construir.js
const fs = require('fs'), path = require('path'), P3 = path.join(__dirname, '../p3_dashboard');
const leer = f => fs.readFileSync(path.join(P3, f), 'utf8');
function construir(identidad) {
  const datos = { identidad: identidad || JSON.parse(leer('data/identidad.json')) };
  for (const n of ['metricas', 'trl', 'literatura']) datos[n] = JSON.parse(leer(`data/${n}.json`));
  const seguro = s => s.replace(/<\/script/gi, '<\\/script');
  const js = ['bijao_core.js', ...fs.readdirSync(path.join(P3, 'modules')).sort().map(f => 'modules/' + f)].map(f => `<script>\n/* ${f} */\n${seguro(leer(f))}\n</script>`);
  const scripts = `<script>window.BIJAO_DATA = ${seguro(JSON.stringify(datos))};</script>\n${js.join('\n')}`;
  return leer('src/plantilla.html')
    .replace('{{TITULO}}', () => `${datos.identidad.dashboard} · Dashboard ${datos.identidad.tablero_version}`)
    .replace('{{SCRIPTS}}', () => scripts);
}
module.exports = { construir };
if (require.main === module) { fs.writeFileSync(path.join(P3, 'index.html'), construir()); console.log('Listo: p3_dashboard/index.html'); }
