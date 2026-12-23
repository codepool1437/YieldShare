import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({mode})=>({
 plugins:[react()],base:mode==='demo'?'./':'/',
 build:mode==='demo'?{outDir:'../Try YieldShare',emptyOutDir:true,assetsInlineLimit:150000,rollupOptions:{output:{inlineDynamicImports:true,format:'iife'}}}:{}
}))
