import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import { backendPalette } from './tools/backend-palette.js';

export default { plugins: [tailwindcss(), backendPalette(), autoprefixer()] };
