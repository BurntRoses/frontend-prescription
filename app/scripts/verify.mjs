import {build} from 'vite';
import {pathToFileURL} from 'node:url';
import {websiteArchives} from './website-archives.ts';
await build({configFile:false,plugins:[websiteArchives(true)],logLevel:'error',build:{ssr:'scripts/verify-entry.ts',outDir:'.verify',emptyOutDir:true,rolldownOptions:{output:{entryFileNames:'verify.mjs'}}}});
await import(pathToFileURL(process.cwd()+'/.verify/verify.mjs').href);
