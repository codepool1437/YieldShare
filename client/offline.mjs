import fs from 'node:fs'
const path='../Try YieldShare/index.html'
fs.writeFileSync(path,fs.readFileSync(path,'utf8').replace('type="module"','defer').replaceAll(' crossorigin',''))
