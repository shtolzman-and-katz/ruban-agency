import { parseHTML } from 'linkedom'; import fs from 'fs';
const files=[...fs.readdirSync('static/src/pages').map(f=>'static/src/pages/'+f), 'static/src/partials/header.html','static/src/partials/footer.html'];
const seen=new Map();
for (const f of files){ const src=fs.readFileSync(f,'utf8'); const {document}=parseHTML('<!doctype html><html><body>'+src+'</body></html>');
  const w=document.createTreeWalker(document.body,4); let n;
  while((n=w.nextNode())){ const t=n.textContent.replace(/\s+/g,' ').trim(); if(!t||!/[A-Za-z]/.test(t)) continue; if(n.parentNode&&['SCRIPT','STYLE'].includes(n.parentNode.nodeName)) continue; seen.set(t,(seen.get(t)||0)+1);}
  for (const el of document.querySelectorAll('[alt],[aria-label],[placeholder],[title],[data-label]')) for (const a of ['alt','aria-label','placeholder','title','data-label']){ const v=el.getAttribute(a); if(v&&/[A-Za-z]/.test(v)) seen.set(v.trim(),(seen.get(v.trim())||0)+1);} 
}
const keys=[...seen.keys()]; fs.writeFileSync('/private/tmp/claude-501/s/421663434386/scratchpad/strings.json',JSON.stringify(keys,null,0));
console.log(keys.length, keys.reduce((a,k)=>a+k.length,0));
