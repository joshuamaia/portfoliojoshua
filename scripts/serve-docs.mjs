#!/usr/bin/env node
/** Serve o build (docs/) como o GitHub Pages, para os testes e2e. Uso: node scripts/serve-docs.mjs [porta] */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveStatic } from './lib/static-server.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const port = Number(process.argv[2] ?? process.env.PORT ?? 4400);
const { url } = await serveStatic(root, port);
console.log(`Servindo docs/ em ${url}`);
