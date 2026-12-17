const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
let p=await b.newPage({viewport:{width:1400,height:1000},deviceScaleFactor:2});
await p.goto('file://'+__dirname+'/stickers.html');await p.waitForSelector('body[data-ready]');await p.waitForTimeout(300);
for(const el of await p.$$('.st')){const id=await el.getAttribute('id');await el.screenshot({path:'hi/'+id+'.png',omitBackground:true});}
p=await b.newPage({viewport:{width:1200,height:800},deviceScaleFactor:3});
await p.goto('file://'+__dirname+'/skins.html');await p.waitForSelector('body[data-ready]');await p.waitForTimeout(300);
for(const el of await p.$$('.sk')){const id=await el.getAttribute('id');await el.screenshot({path:'hi/'+id+'.jpg',type:'jpeg',quality:92});}
await b.close()})();
