// SPDX-License-Identifier: Apache-2.0
// Single-writer, signature-only reference. No confidentiality or RF qualification.
import {sign,verify,randomUUID} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync,renameSync,openSync,fsyncSync,closeSync} from 'node:fs';
import {join} from 'node:path';
const enc=b=>Buffer.from(b).toString('base64url');
const kinds=new Set(['knowledge.request','knowledge.answer','human.request','human.response','sensor.observation']);
const keys=['version','id','sender','recipient','kind','issued_at','expires_at','body'].sort().join(',');
const identity=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(s);
export function message(sender,recipient,kind,body,now=Math.floor(Date.now()/1000)){
 return {version:1,id:randomUUID(),sender,recipient,kind,issued_at:now,expires_at:now+600,body};
}
export function seal(payload,kid,privateKey){
 const input=enc(JSON.stringify({alg:'EdDSA',typ:'ecos-message+jws',kid}))+'.'+enc(JSON.stringify(payload));
 return input+'.'+sign(null,Buffer.from(input),privateKey).toString('base64url');
}
export class Bridge{
 constructor({directory,recipient,registry,capacity=1000,maxBytes=8192}){
  if(!identity(recipient))throw Error('Invalid recipient');
  this.directory=directory;this.recipient=recipient;this.registry=registry;this.capacity=capacity;this.maxBytes=maxBytes;
  mkdirSync(directory,{recursive:true,mode:0o700});this.path=join(directory,'journal.json');
  try{this.state=JSON.parse(readFileSync(this.path,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;this.state={version:1,messages:[],requests:{}};}
  if(this.state.version!==1||!Array.isArray(this.state.messages)||!this.state.requests)throw Error('Invalid journal');
 }
 accept(wire,now=Math.floor(Date.now()/1000)){
  if(typeof wire!=='string'||Buffer.byteLength(wire)>this.maxBytes)throw Error('Message size');
  const parts=wire.split('.');if(parts.length!==3||parts.some(p=>!p||!/^[A-Za-z0-9_-]+$/.test(p)))throw Error('Malformed JWS');
  const decode=p=>{const b=Buffer.from(p,'base64url');if(b.toString('base64url')!==p)throw Error('Non-canonical base64url');return b;};
  const h=JSON.parse(decode(parts[0]).toString());
  if(h.alg!=='EdDSA'||h.typ!=='ecos-message+jws'||Object.keys(h).sort().join(',')!=='alg,kid,typ')throw Error('JWS header');
  const authority=this.registry.get(h.kid);
  if(!authority||authority.revoked)throw Error('Unknown or revoked key');
  if(!verify(null,Buffer.from(parts[0]+'.'+parts[1]),authority.publicKey,decode(parts[2])))throw Error('Invalid signature');
  const m=JSON.parse(decode(parts[1]).toString());
  if(!m||Object.keys(m).sort().join(',')!==keys||m.version!==1||!identity(m.sender)||!identity(m.recipient)||!kinds.has(m.kind)||!m.body||Array.isArray(m.body)||typeof m.body!=='object')throw Error('Invalid payload');
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(m.id))throw Error('Invalid message ID');
  if(m.sender!==authority.identity||!authority.kinds.includes(m.kind))throw Error('Unauthorized message');
  if(m.recipient!==this.recipient)throw Error('Wrong recipient');
  if(!Number.isSafeInteger(now)||!Number.isSafeInteger(m.issued_at)||!Number.isSafeInteger(m.expires_at)||m.issued_at<0||m.issued_at>now+30||m.expires_at<=now||m.expires_at<=m.issued_at||m.expires_at-m.issued_at>3600)throw Error('Expired or invalid time window');
  if(this.state.messages.some(e=>e.message.id===m.id))throw Error('Replay');
  if(this.state.messages.length>=this.capacity)throw Error('Journal capacity');
  const next=structuredClone(this.state),b=m.body;
  if(m.kind.startsWith('knowledge.')&&(typeof b.text!=='string'||!b.text.trim()||b.text.length>2000))throw Error('Invalid knowledge text');
  if(m.kind==='knowledge.answer'&&!Array.isArray(b.sources))throw Error('Missing sources');
  if(m.kind==='human.request'){
   if(typeof b.action!=='string'||!b.action.trim()||b.action.length>1000||!identity(b.assignee))throw Error('Invalid human request');
   next.requests[m.id]={assignee:b.assignee,status:'requested',expires_at:m.expires_at};
  }
  if(m.kind==='human.response'||m.kind==='sensor.observation'){
   const r=next.requests[b.request_id];if(!r||r.expires_at<=now)throw Error('Unknown or expired request');
   if(m.kind==='human.response'){
    if(m.sender!==r.assignee)throw Error('Not assigned to this person');
    const allowed=r.status==='requested'?['accept','decline','cannot_act']:r.status==='accepted'?['reported_complete','cannot_act']:[];
    if(!allowed.includes(b.response))throw Error('Invalid human transition');
    r.status=({accept:'accepted',decline:'declined'})[b.response]??b.response;
   }else{
    if(r.status!=='reported_complete'||!['verified','not_verified'].includes(b.outcome))throw Error('Sensor result requires a human report');
    r.status=b.outcome;
   }
  }
  const receipt={message_id:m.id,received_at:now,signature_checked:true,trust_basis:'local-registry',physical_outcome:m.kind==='sensor.observation'?b.outcome:null};
  next.messages.push({message:m,wire,receipt});
  const tmp=this.path+'.tmp';writeFileSync(tmp,JSON.stringify(next),{mode:0o600});const fd=openSync(tmp,'r');try{fsyncSync(fd);}finally{closeSync(fd);}renameSync(tmp,this.path);
  const dir=openSync(this.directory,'r');try{fsyncSync(dir);}finally{closeSync(dir);}this.state=next;return receipt;
 }
}
