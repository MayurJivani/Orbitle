import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

// Anything the page loads from another origin can change under it and sees every visitor.
test('the layout loads nothing from another origin', async () => {
	const layout = await readFile(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8')
	assert.doesNotMatch(layout, /<(link|script)[^>]+(href|src)="https?:\/\//)
})

// No headers of ours reach the page beyond Caddy's cache rules, so the policy
// rides in the page. Each directive is checked, since dropping one opens it up.
test('the layout carries a strict content security policy', async () => {
	const layout = await readFile(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8')
	const csp = layout.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/)?.[1]
	assert.ok(csp, 'no CSP meta tag')
	for (const d of ["default-src 'self'", "script-src 'self'", "style-src 'self'", "object-src 'none'", "base-uri 'none'"]) {
		assert.ok(csp.includes(d), `CSP is missing ${d}`)
	}
	assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|https?:|\*/)
})
