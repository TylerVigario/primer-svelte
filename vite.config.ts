import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://svelte.dev/docs/kit/adapters for more information about adapters.
			adapter: adapter()
		})
	],
	test: {
		expect: { requireAssertions: true },
		setupFiles: ['./vitest-setup.ts'],
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					setupFiles: ['./vitest-setup-browser.ts'],
					browser: {
						enabled: true,
						commands: {
							moveMouseOff: ({ page }) => page.mouse.move(-1, -1)
						},
						provider: playwright(),
						// Playwright's default page, inside Primer's regular range (48rem to 87.5rem).
						// Vitest's own default, 414 by 896, is a phone, in Primer's narrow range. A test
						// of narrow or wide behaviour sets its own size with page.viewport().
						viewport: { width: 1280, height: 720 },
						// Chromium, and WebKit for Safari's engine.
						instances: [
							{ browser: 'chromium', headless: true },
							{ browser: 'webkit', headless: true }
						],
						// In CI, a failed test also leaves a Playwright trace, which Vitest copies into .vitest.
						// No tracesDir: Playwright keeps every browser's working trace files there, named by
						// test alone, so Chromium and WebKit running one test at once write one file. Two
						// files with a test of one name still do in one browser, and one of the tests then
						// fails (vitest issue 11941), so a test's name is its own.
						trace: process.env.CI ? 'retain-on-failure' : 'off'
					},
					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**']
				}
			},

			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}', 'scripts/**/*.{test,spec}.ts'],
					// Type tests, as Primer names them, are checked by svelte-check, not run.
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}', 'src/**/*.types.test.ts']
				}
			}
		]
	}
});
