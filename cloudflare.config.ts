// Heliara vivirá en ninidev20.dev/heliara, con el mismo esquema que Pumzaka, Noctara, Aevora y Myria.
// NADA DE ESTO ESTÁ PUBLICADO. Encender las carreras en línea espera el visto bueno de NiniDev20.
//
// Para encenderlas: poner la dirección del servidor en el meta `heliara:linea` de index.html
// (wss://ninidev20.dev/heliara/linea) y desplegar con Workers Builds. Con el meta vacío el juego no se conecta a nada.
import { bindings, defineConfig, exports } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'heliara',
		compatibilityDate: '2026-12-01',
		entrypoint: 'servidor/obrero.ts',
		env: {
			SALAS: bindings.durableObject({ worker: 'heliara', exportName: 'SalaHeliara' }),
			VESTIBULO: bindings.durableObject({ worker: 'heliara', exportName: 'VestibuloHeliara' }),
			ORIGENES: bindings.text('https://ninidev20.dev')
		},
		exports: {
			SalaHeliara: exports.durableObject({ storage: 'sqlite' }),
			VestibuloHeliara: exports.durableObject({ storage: 'sqlite' })
		},
		triggers: [
			{ type: 'fetch', pattern: 'ninidev20.dev/heliara', zone: 'ninidev20.dev' },
			{ type: 'fetch', pattern: 'ninidev20.dev/heliara/*', zone: 'ninidev20.dev' }
		]
	}
});
