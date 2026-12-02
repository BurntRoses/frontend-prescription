import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname } from "node:path";
import {websiteArchives} from './scripts/website-archives.ts';
import type { IncomingMessage, ServerResponse } from 'node:http';

function websitePreviewMiddleware(directory:string){
 const root=resolve(directory);
 const mime:Record<string,string>={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.wasm':'application/wasm','.xml':'application/xml'};
 return async(request:IncomingMessage,response:ServerResponse)=>{
  try{
   const path=decodeURIComponent(new URL(request.url??'/', 'http://localhost').pathname);
   let file=resolve(root,'.'+path);
   if(!file.startsWith(root+'/'))throw new Error('Unknown preview');
   let info;try{info=await stat(file);}catch{file+='.html';info=await stat(file);}
   if(info.isDirectory())file=resolve(file,'index.html');
   const body=await readFile(file);response.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream'});response.end(body);
  }catch{response.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});response.end('找不到预览页面');}
 };
}

export default defineConfig(({ mode, command }) => ({
  plugins: [react(), websiteArchives(mode==='portable'||command==='serve'), {
    name: "portable-html",
    configureServer(server) {
      server.middlewares.use('/site-previews',websitePreviewMiddleware('public/site-previews'));
      server.middlewares.use('/portable.html', async (_request, response) => {
        try {
          const html = await readFile(new URL('./前端处方.html', import.meta.url));
          response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          response.end(html);
        } catch {
          response.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
          response.end('请先运行 pnpm build');
        }
      });
    },
    configurePreviewServer(server){server.middlewares.use('/site-previews',websitePreviewMiddleware('dist/site-previews'));},
  }],
  resolve: { dedupe: ['react', 'react-dom', 'motion'] },
  clearScreen: false,
  base: "./",
  build: {
    assetsInlineLimit: mode === 'portable' ? Number.MAX_SAFE_INTEGER : 0,
    modulePreload: mode === 'portable' ? false : { polyfill: false },
    ...(mode === "portable" ? { rolldownOptions: { output: { codeSplitting: false as const } } } : {}),
  },
  server: { host: "127.0.0.1", port: 4173, strictPort: true,
    fs: { allow: [resolve('..')] },
    watch: { ignored: ['**/.verify/**', '**/.portable/**', '**/work/**', '**/dist/**'] },
  },
  preview: { host: "127.0.0.1", port: 4173, strictPort: true },
}));
