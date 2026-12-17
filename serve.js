// Local preview: node serve.js, then open http://localhost:4178 (admin page: /admin/)
// Status changes made here are kept in .local-status.json on this computer, never on the live website.
const h=require("http"),f=require("fs"),p=require("path"),r=__dirname,t={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp"};
process.env.LOCAL_STATUS=p.join(r,".local-status.json");process.env.ADMIN_PASSWORD=process.env.ADMIN_PASSWORD||"local-demo";
h.createServer(async(q,s)=>{const path=decodeURIComponent(q.url.split("?")[0]),api=path.match(/^\/api\/(login|status)$/);
 if(api){try{const m=await import("./api/"+api[1]+".mjs"),c=[];for await(const x of q)c.push(x);const o=m[q.method]?await m[q.method](new Request("http://localhost:4178"+q.url,{method:q.method,headers:q.headers,body:c.length?Buffer.concat(c):undefined})):new Response("",{status:405});s.writeHead(o.status,Object.fromEntries(o.headers));return s.end(await o.text())}catch(e){console.error(e);s.writeHead(500);return s.end("{}")}}
 let u=p.join(r,path);if(!u.startsWith(r)||/[\\/]\./.test(u.slice(r.length))){s.writeHead(403);return s.end()}if(path=="/admin")u+=p.sep;if(u.endsWith(p.sep))u+="index.html";
 f.readFile(u,(e,d)=>{s.writeHead(e?404:200,{"Content-Type":t[p.extname(u)]||"text/plain","Cache-Control":"no-store"});s.end(d)})}).listen(4178,"127.0.0.1");
