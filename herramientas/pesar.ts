/** La regla de la casa: cargar al instante. Si la página pasa del tope, la construcción falla. */
const TOPE = 200, h = await Bun.file('dist/index.html').text(), kb = Bun.gzipSync(new TextEncoder().encode(h), { level: 9 }).length / 1024;
console.log(`dist/index.html: ${(h.length / 1024).toFixed(0)} KB, ${kb.toFixed(1)} KB con gzip (tope ${TOPE})`); if (kb > TOPE) process.exit(1);
