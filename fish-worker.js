// Deploy as a Cloudflare Worker. Secrets: FISH_API_KEY, ACCESS_TOKEN.
const voices={sonic:"1e901cc6563d4931b3b28fede35f67d1",goku:"6c8645b95abb44e0b9095ae3b241e4cc"};
export default {async fetch(req,env){
 const origin="https://urenaromeo31-ops.github.io";
 const cors={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, Authorization","Cache-Control":"no-store"};
 const fail=(msg,code)=>new Response(msg,{status:code,headers:cors});
 if(req.method==="OPTIONS")return new Response(null,{headers:cors});
 if(req.method!=="POST")return fail("POST required",405);
 if(!env.FISH_API_KEY||!env.ACCESS_TOKEN)return fail("Server not configured",503);
 if(req.headers.get("Authorization")!=="Bearer "+env.ACCESS_TOKEN)return fail("Unauthorized",401);
 try{
 const body=await req.json(), text=body.text, id=voices[body.voice];
 if(!id||typeof text!=="string"||!text.trim()||text.length>300)return fail("Invalid voice or text",400);
 const response=await fetch("https://api.fish.audio/v1/tts",{method:"POST",headers:{"Authorization":"Bearer "+env.FISH_API_KEY,"Content-Type":"application/json","model":"s2-pro"},body:JSON.stringify({text,reference_id:id,format:"mp3"})});
 if(!response.ok)return fail("Fish Audio returned "+response.status,response.status);
 return new Response(response.body,{headers:{...cors,"Content-Type":"audio/mpeg"}});
 }catch(e){return fail("Conversion request failed",502);}
}};