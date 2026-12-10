import fs from 'node:fs';
const table = [
 ['/', 'index.html','text/html; charset=utf-8'],
 ['/app.js','app.js','text/javascript; charset=utf-8'],
 ['/style.css','style.css','text/css; charset=utf-8'],
];
for (const file of fs.readdirSync('web').filter(file => /\.(webp|woff)$/.test(file))) {
 table.push(['/'+file,file,file.endsWith('.woff') ? 'font/woff' : 'image/webp']);
}
const assets = Object.fromEntries(table.map(([url,file,mime])=>
 [url,[mime,fs.readFileSync('web/'+file,/^(image|font)\//.test(mime)?'base64':'utf8')]]
));
fs.mkdirSync('dist/server',{recursive:true});
for(const file of ['index.js','api.mjs']) fs.copyFileSync('worker/'+file,'dist/server/'+file);
fs.writeFileSync('dist/server/assets.mjs','export const assets='+JSON.stringify(assets)+';\n');
