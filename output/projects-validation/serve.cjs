const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.argv[2]);
const port = Number(process.argv[3]);
const types = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpeg':'image/jpeg','.json':'application/json','.ico':'image/x-icon','.pdf':'application/pdf'};
http.createServer((req,res)=>{
  const filename = path.resolve(root, '.' + decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(filename !== root && !filename.startsWith(root + path.sep)) {res.writeHead(403);return res.end();}
  const target=fs.existsSync(filename)&&fs.statSync(filename).isFile()?filename:path.join(root,'index.html');
  res.writeHead(200, {'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(target).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log(`Preview http://127.0.0.1:${port}`));
