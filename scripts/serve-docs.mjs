#!/usr/bin/env node
/**
 * Serve o build (docs/) como o GitHub Pages, para os testes e2e.
 * Uso: node scripts/serve-docs.mjs [porta] [--http-local]
 * --http-local: sem upgrade-insecure-requests na CSP (WebKit em http://127.0.0.1; ver lib/static-server.mjs)
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveStatic } from './lib/static-server.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const port = Number(process.argv.slice(2).find((a) => /^\d+$/.test(a)) ?? process.env.PORT ?? 4400);
const { url } = await serveStatic(root, port, { localHttp: process.argv.includes('--http-local') });
console.log(`Servindo docs/ em ${url}`);
