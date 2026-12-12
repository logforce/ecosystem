// SPDX-License-Identifier: Apache-2.0
// Bounded transport framing reference. A digest is not identity authentication.
import {createHash,randomBytes} from 'node:crypto';
const HEADER=60,MAGIC=Buffer.from('ECF1');
const digest=bytes=>createHash('sha256').update(bytes).digest();
function limits(frame,message){
 if(!Number.isInteger(frame)||frame<=HEADER||frame>180||!Number.isInteger(message)||message<1||message>8192)throw Error('Invalid frame limits');
}
export function fragment(input,{maxFrameBytes=180,maxMessageBytes=2048}={}){
 limits(maxFrameBytes,maxMessageBytes);
 if(typeof input!=='string'&&!Buffer.isBuffer(input)&&!(input instanceof Uint8Array))throw Error('Expected message bytes');
 const bytes=Buffer.from(input);if(!bytes.length||bytes.length>maxMessageBytes)throw Error('Message exceeds radio profile');
 const id=randomBytes(16),hash=digest(bytes),size=maxFrameBytes-HEADER,count=Math.ceil(bytes.length/size),frames=[];
 for(let index=0;index<count;index++){
  const body=bytes.subarray(index*size,(index+1)*size),frame=Buffer.alloc(HEADER+body.length);
  MAGIC.copy(frame);id.copy(frame,4);frame.writeUInt16BE(index,20);frame.writeUInt16BE(count,22);frame.writeUInt32BE(bytes.length,24);hash.copy(frame,28);body.copy(frame,HEADER);frames.push(frame);
 }
 return frames;
}
export class Reassembler{
 constructor({maxFrameBytes=180,maxMessageBytes=2048,maxTransfers=4,ttlMs=600000}={}){
  limits(maxFrameBytes,maxMessageBytes);
  if(!Number.isInteger(maxTransfers)||maxTransfers<1||maxTransfers>32||!Number.isSafeInteger(ttlMs)||ttlMs<1||ttlMs>3600000)throw Error('Invalid receive limits');
  Object.assign(this,{maxFrameBytes,maxMessageBytes,maxTransfers,ttlMs});this.pending=new Map();this.lastTime=0;
 }
 expire(now=performance.now()){
  if(!Number.isFinite(now)||now<0||now<this.lastTime)throw Error('Invalid monotonic clock');this.lastTime=now;
  for(const [key,item]of this.pending)if(now-item.created>=this.ttlMs)this.pending.delete(key);
 }
 cancel(source,id){return this.pending.delete(source+':'+id);}
 accept(source,input,now=performance.now()){
  this.expire(now);
  if(typeof source!=='string'||!/^[A-Za-z0-9_!:.-]{1,64}$/.test(source))throw Error('Invalid transport source');
  if(!Buffer.isBuffer(input)&&!(input instanceof Uint8Array))throw Error('Expected frame bytes');
  const frame=Buffer.from(input);
  if(frame.length<=HEADER||frame.length>this.maxFrameBytes||!frame.subarray(0,4).equals(MAGIC))throw Error('Invalid frame');
  const id=frame.subarray(4,20).toString('hex'),index=frame.readUInt16BE(20),count=frame.readUInt16BE(22),length=frame.readUInt32BE(24),hash=frame.subarray(28,60),size=this.maxFrameBytes-HEADER;
  if(length<1||length>this.maxMessageBytes||count!==Math.ceil(length/size)||index>=count||frame.length-HEADER!==Math.min(size,length-index*size))throw Error('Invalid frame extent');
  const key=source+':'+id;let item=this.pending.get(key);
  if(!item){if(this.pending.size>=this.maxTransfers)throw Error('Receive capacity');item={created:now,length,count,hash:Buffer.from(hash),parts:new Array(count),received:0};this.pending.set(key,item);}
  if(item.length!==length||item.count!==count||!item.hash.equals(hash)){this.pending.delete(key);throw Error('Conflicting transfer metadata');}
  const body=frame.subarray(HEADER),prior=item.parts[index];
  if(prior){if(!prior.equals(body)){this.pending.delete(key);throw Error('Conflicting duplicate frame');}return null;}
  item.parts[index]=Buffer.from(body);item.received++;
  if(item.received<count)return null;
  this.pending.delete(key);const bytes=Buffer.concat(item.parts);
  if(!digest(bytes).equals(item.hash))throw Error('Transfer digest mismatch');
  return {id,bytes};
 }
}
