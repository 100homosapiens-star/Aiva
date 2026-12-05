const json=(statusCode,body)=>new Response(JSON.stringify(body),{status:statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export default async (req)=>{
 if(req.method!=='POST')return json(405,{ok:false,error:'Method not allowed'});
 const origin=req.headers.get('origin')||'';if(origin&&!/^https?:\/\/(localhost(:\d+)?|127\.0\.0\.1(:\d+)?|[a-z0-9-]+--[a-z0-9-]+\.netlify\.app|aivastudios\.netlify\.app)$/i.test(origin))return json(403,{ok:false,error:'Origin not allowed'});
 const token=process.env.TELEGRAM_BOT_TOKEN,chat=process.env.TELEGRAM_CHAT_ID;
 if(!token||!chat)return json(503,{ok:false,error:'Enquiry service is not configured yet.'});
 let d;try{d=await req.json()}catch{return json(400,{ok:false,error:'Invalid request'});}
 if(!d||typeof d!=='object')return json(400,{ok:false,error:'Invalid request'});
 const clean={};for(const [k,v] of Object.entries(d)){if(typeof v==='string')clean[k]=v.trim().slice(0,4000);else if(typeof v==='number'||typeof v==='boolean')clean[k]=String(v)}
 const name=clean.name||clean.clientName||'';const phone=clean.phone||clean.mobile||'';const email=clean.email||'';
 if(!name||(!phone&&!email))return json(400,{ok:false,error:'Please provide your name and at least one contact method.'});
 const labels={formType:'FORM',page:'PAGE',name:'NAME',clientName:'NAME',org:'ORGANISATION',organization:'ORGANISATION',service:'SERVICE',project:'PROJECT',brief:'PROJECT NOTE',notes:'NOTES',budget:'BUDGET',timeline:'TIMELINE',phone:'PHONE',email:'EMAIL',pkg:'PACKAGE',kind:'WEBSITE TYPE',pages:'PAGES',style:'STYLE',about:'ABOUT THE BUSINESS',domainMode:'DOMAIN',domainName:'DOMAIN NAME',tld:'DOMAIN EXTENSION',hosting:'HOSTING',supabase:'SUPABASE',api:'AI API',bot:'CHATBOT',addons:'ADD-ONS',care:'MAINTENANCE',content:'CONTENT',collab:'COLLABORATION',total:'ESTIMATED TOTAL',estimate:'ESTIMATED TOTAL'};
 const order=['formType','page','name','clientName','org','organization','service','project','phone','email','brief','notes','budget','timeline','pkg','kind','pages','style','about','domainMode','domainName','tld','hosting','supabase','api','bot','addons','care','content','collab','total','estimate'];
 const lines=['<b>✳ AIVA STUDIOS — NEW ENQUIRY</b>','<i>'+esc(new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}))+'</i>',''];
 const used=new Set();for(const k of order){if(clean[k]&&!used.has(k)){lines.push('<b>'+esc(labels[k]||k.toUpperCase())+':</b> '+esc(clean[k]));used.add(k)}}
 for(const [k,v] of Object.entries(clean)){if(!used.has(k)&&v)lines.push('<b>'+esc(k.replace(/([A-Z])/g,' $1').toUpperCase())+':</b> '+esc(v))}
 lines.push('','<i>Submitted through aivastudios.netlify.app</i>');
 const message=lines.join('\n').slice(0,3900);
 const resp=await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chat,text:message,parse_mode:'HTML',disable_web_page_preview:true})});
 const result=await resp.json().catch(()=>({}));if(!resp.ok||!result.ok)return json(502,{ok:false,error:'Telegram could not accept the enquiry. Please contact us on WhatsApp.'});
 return json(200,{ok:true});
};
