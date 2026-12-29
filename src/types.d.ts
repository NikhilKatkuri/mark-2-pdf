declare module 'markdown-it-footnote';
declare module 'markdown-it-task-lists';
declare module 'virtual:pwa-register' { export function registerSW(options?: { immediate?: boolean }): void; }
declare module '*.css';
 declare module '*.css?raw' { const css: string; export default css; }
declare module '*.css?inline' { const css: string; export default css; }
