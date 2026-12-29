// Heliara vive en ninidev20.dev/heliara, con el mismo esquema que los otros juegos: un Worker por juego, con Workers Builds.
// NADA DE ESTO ESTÁ PUBLICADO. Publicar y encender las salas esperan el visto bueno de NiniDev20.
//
//   bun run nube            la demo, con las salas apagadas
//   bun run nube:linea      la demo, con las salas encendidas
//   bun run nube:completa   todo el juego, con salas
//
// Los tres arman la versión y ensayan el despliegue sin subir nada. Para publicar se quita `--dry-run`;
// en Workers Builds va ese mismo comando: `bun cf deploy --mode nube-linea`.
import { bindings, defineConfig, exports } from 'cf/config';
import * as entrypoint from './servidor/obrero.ts' with { type: 'cf-worker' };

export default defineConfig(({ mode }) => ({
	worker: {
		name: 'heliara',
		compatibilityDate: '2026-12-01',
		entrypoint,
		// La página sale de la compilación de Vite. Las salas pasan siempre por el Worker.
		assets: { basePath: '/heliara', runWorkerFirst: ['/heliara/linea/*'] },
		env: {
			SALAS: bindings.durableObject({ worker: 'heliara', exportName: 'SalaHeliara' }),
			VESTIBULO: bindings.durableObject({ worker: 'heliara', exportName: 'VestibuloHeliara' }),
			ORIGENES: bindings.text('https://ninidev20.dev'),
			// Pistas en las que se corre con gente. Vacío: todas.
			PISTAS: bindings.text(mode === 'nube-completa' ? '' : 'costa'),
			// La cuenta y las compras viven en el Worker de ninidev20.dev (en Cloudflare se llama ninidev20-dev): las salas le preguntan a él.
			CUENTA: bindings.worker({ worker: 'ninidev20-dev' })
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
}));
