import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { fontFamily: { sans: ['var(--font-jakarta)', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'] } } }, darkMode: 'class' };
export default config;
