import { removeBackground } from '@imgly/background-removal-node';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const publicDir = path.join(process.cwd(), 'public');

// 👇 AQUÍ CAMBIAS EL NOMBRE DE LA FOTO DE ENTRADA Y SALIDA
const inputPath = path.join(publicDir, 'modelo-everlast.jpg');
const outputPath = path.join(publicDir, 'modelo-everlast-clean.png');

console.log('⏳ Eliminando el fondo de modelo-everlast.jpg...');
const blob = await removeBackground(pathToFileURL(inputPath).href);
const buffer = Buffer.from(await blob.arrayBuffer());

fs.writeFileSync(outputPath, buffer);
console.log('✅ ¡Listo! Guardado como public/modelo-everlast-clean.png');