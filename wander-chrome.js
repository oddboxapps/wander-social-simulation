'use strict';
// A single public document per temporary Chrome profile. The client supplies only a topic ID.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process');
const topics=['Astronomy','Geography','Cooking','Volleyball','Gardening','Photography','Music','Architecture','Psychology','Baking','Tennis','Computer_science'];
let running=0;
async function readDesktopPage(topic){
  if(!topics.includes(topic))throw Object.assign(Error('Unknown topic'),{status:400});
  if(running>=2)throw Object.assign(Error('Both browsers are busy'),{status:429});
  const exe=[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA].filter(Boolean)
    .map(root=>path.join(root,'Google','Chrome','Application','chrome.exe')).find(f=>fs.existsSync(f));
  if(!exe)throw Error('Google Chrome is not installed');
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'wander-reading-'));
  const url='https://en.wikipedia.org/wiki/'+topic;
  running++;
  let child;
  try{
    child=spawn(exe,['--headless=new','--remote-debugging-pipe','--user-data-dir='+profile,
      '--disable-extensions','--disable-sync','--disable-background-networking','--no-first-run',
      '--no-default-browser-check','--disable-component-update','--disable-default-apps','about:blank'],
      {windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
    const result=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Reading timed out')),30000);
      child.once('error',reject);child.once('exit',()=>{clearTimeout(timer);reject(Error('Browser closed'));});
      const callbacks=new Map();let seq=0,buf='',sessionId;
      function send(method,params={},session=sessionId){
        return new Promise((ok,fail)=>{
          const id=++seq;callbacks.set(id,{ok,fail});
          child.stdio[3].write(JSON.stringify({id,method,params,sessionId:session})+'\0');
        });
      }
      child.stdio[3].on('error',reject);
      child.stdio[4].setEncoding('utf8').on('error',reject).on('data',data=>{
        buf+=data;
        let end;
        while((end=buf.indexOf('\0'))>=0){
          const msg=JSON.parse(buf.slice(0,end));buf=buf.slice(end+1);
          const cb=callbacks.get(msg.id);
          if(cb){callbacks.delete(msg.id);if(msg.error)cb.fail(Error(msg.error.message));else cb.ok(msg.result);}
          if(msg.method==='Fetch.requestPaused'){
            const {requestId,request,resourceType}=msg.params;
            const allow=resourceType==='Document'&&request.method==='GET'&&request.url===url;
            send(allow?'Fetch.continueRequest':'Fetch.failRequest',allow?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(reject);
          }
        }
      });
      (async()=>{
        const {targetId}=await send('Target.createTarget',{url:'about:blank'});
        ({sessionId}=await send('Target.attachToTarget',{targetId,flatten:true}));
        await send('Emulation.setScriptExecutionDisabled',{value:true});
        await send('Fetch.enable',{patterns:[{urlPattern:'*'}]});
        const nav=await send('Page.navigate',{url});
        if(nav.errorText)throw Error(nav.errorText);
        for(let i=0;i<80;i++){
          await new Promise(r=>setTimeout(r,150));
          const {result}=await send('Runtime.evaluate',{returnByValue:true,expression:
            "({url:location.href,ready:document.readyState,text:Array.from(document.querySelectorAll('main p, .mw-parser-output p'),p=>p.textContent.trim()).find(s=>s.length>75)?.slice(0,600)})"});
          const page=result.value;
          if(page?.url!==url||page.ready==='loading')continue;
          if(!page.text)throw Error('No readable article');
          const text=page.text.replace(/\[\d+\]/g,'').replace(/\s+/g,' ').split(/(?<=[.!?])\s/)[0].slice(0,320);
          resolve({topic,url,text});return;
        }
        throw Error('Article unavailable');
      })().catch(reject);
    });
    return result;
  }finally{
    running--;
    if(child?.pid&&child.exitCode===null){
      const ended=new Promise(r=>child.once('exit',r));
      if(child.stdio[3].writable)child.stdio[3].write('{"id":99999,"method":"Browser.close"}\0');
      const kill=setTimeout(()=>child.kill(),2000);
      await ended;clearTimeout(kill);
    }
    await fs.promises.rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});
  }
}
module.exports={readDesktopPage,topics};

