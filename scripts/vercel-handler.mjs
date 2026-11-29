import worker from './worker.mjs';

export default async function serve(req,res) {
  const url=new URL(req.url,'https://'+req.headers.host);
  const headers=new Headers();
  for(const [key,value] of Object.entries(req.headers)){
    if(value!==undefined)headers.set(key,String(value));
  }
  // Only the platform can supply the upstream address for throttling.
  headers.set('CF-Connecting-IP',String(req.headers['x-vercel-forwarded-for']||'unknown').split(',')[0].trim());
  const body=['GET','HEAD'].includes(req.method)?undefined:req;
  const request=new Request(url,{method:req.method,headers,body,duplex:'half'});
  const response=await worker.fetch(request,{...process.env,INTAKE_DISABLED:true},{});
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}

