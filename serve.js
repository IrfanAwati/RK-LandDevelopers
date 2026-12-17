// Local preview: node serve.js, then open http://localhost:4178
const h=require("http"),f=require("fs"),p=require("path"),r=__dirname,t={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".png":"image/png",".jpg":"image/jpeg"};
h.createServer((q,s)=>{let u=p.join(r,decodeURIComponent(q.url.split("?")[0]));if(!u.startsWith(r)){s.writeHead(403);return s.end()}if(u.endsWith(p.sep))u+="index.html";f.readFile(u,(e,d)=>{s.writeHead(e?404:200,{"Content-Type":t[p.extname(u)]||"text/plain","Cache-Control":"no-store"});s.end(d)})}).listen(4178,"127.0.0.1");
