import {createServer} from 'node:http';
import {networkInterfaces} from 'node:os';
import {readFileSync} from 'node:fs';

const game=readFileSync(new URL('./index.html',import.meta.url));
const privateIP=ip=>/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);
const addresses=Object.values(networkInterfaces()).flat().filter(v=>v.family==='IPv4'&&!v.internal&&privateIP(v.address));
function serve(req,res){
  if(!['GET','HEAD'].includes(req.method)||!['/','/index.html'].includes(req.url)){
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  res.end(game);
}
console.log('猪圈大暴走 · 手机游玩');
if(!addresses.length)console.log('没有找到局域网地址，请连接家庭 Wi-Fi 后再试。');
for(const {address} of addresses){
  const server=createServer(serve);
  server.on('error',err=>console.error(address,err.message));
  server.listen(0,address,()=>console.log('手机连上同一 Wi-Fi，用浏览器打开   http://'+address+':'+server.address().port+'/'));
}
console.log('只分享游戏页面。关闭此窗口即可停止分享。');
