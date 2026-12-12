// SPDX-License-Identifier: Apache-2.0
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {mkdtempSync,rmSync,readFileSync,statSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fragment,Reassembler} from '../examples/offline-community/frames.mjs';
import {Bridge,message,seal} from '../examples/offline-community/bridge.mjs';

test('out-of-order and repeated fragments retain the exact signed message',t=>{
 const directory=mkdtempSync(join(tmpdir(),'ecos-radio-'));t.after(()=>rmSync(directory,{recursive:true,force:true}));
 const keys=generateKeyPairSync('ed25519'),registry=new Map([['operator',{identity:'operator',publicKey:keys.publicKey,kinds:['knowledge.request']}]]);
 const wire=seal(message('operator','core','knowledge.request',{text:'Find the local shelter record'},1800000000),'operator',keys.privateKey);
 const frames=fragment(wire),receiver=new Reassembler(),bridge=new Bridge({directory,recipient:'core',registry});let output;
 assert.ok(frames.length>1);assert.ok(frames.every(f=>f.length<=180));
 for(const [i,frame]of frames.toReversed().entries()){const result=receiver.accept('radio-a',frame,i);if(result)output=result;else assert.equal(receiver.accept('radio-a',frame,i),null);}
 assert.equal(output.bytes.toString(),wire);bridge.accept(output.bytes.toString(),1800000000);assert.throws(()=>bridge.accept(wire,1800000000),/Replay/);assert.equal(bridge.state.messages.length,1);
});
test('incomplete transfer expires and explicit cancellation releases memory',()=>{
 const frames=fragment('x'.repeat(500)),r=new Reassembler({ttlMs:1000});r.accept('a',frames[0],0);assert.equal(r.pending.size,1);r.expire(1000);assert.equal(r.pending.size,0);r.accept('a',frames[0],1001);const id=frames[0].subarray(4,20).toString('hex');assert.equal(r.cancel('a',id),true);assert.equal(r.pending.size,0);
});
test('conflicting duplicate and altered completed transfer are rejected',()=>{
 const frames=fragment('x'.repeat(300)),r=new Reassembler();r.accept('a',frames[0],0);const bad=Buffer.from(frames[0]);bad[60]^=1;assert.throws(()=>r.accept('a',bad,1),/Conflicting duplicate/);assert.equal(r.pending.size,0);
 const next=new Reassembler(),changed=frames.map(f=>Buffer.from(f));changed[changed.length-1][60]^=1;for(let i=0;i<changed.length-1;i++)next.accept('a',changed[i],i);assert.throws(()=>next.accept('a',changed.at(-1),changed.length),/digest/);
});
test('malformed extent, oversized messages and receive floods are bounded',()=>{
 assert.throws(()=>fragment('x'.repeat(2049)),/radio profile/);const frames=fragment('x'.repeat(200)),r=new Reassembler({maxTransfers:1});r.accept('a',frames[0],0);assert.throws(()=>r.accept('b',frames[0],1),/capacity/);assert.equal(r.pending.size,1);const bad=Buffer.from(frames[0]);bad.writeUInt16BE(60000,22);assert.throws(()=>r.accept('a',bad,2),/extent/);assert.throws(()=>r.accept('a',Buffer.alloc(181),3),/Invalid frame/);
});
test('private channel profile copies no identity and never prints the channel secret',t=>{
 const parent=mkdtempSync(join(tmpdir(),'ecos-radio-profile-'));t.after(()=>rmSync(parent,{recursive:true,force:true}));
 const input=join(parent,'channel.txt'),secret='https://meshtastic.org/e/#'+Buffer.alloc(64,7).toString('base64url');writeFileSync(input,'Primary channel URL: '+secret+'\n',{mode:0o600});
 const cli=resolve('examples/offline-community/prepare-radio.mjs'),directory=join(parent,'pair'),r=spawnSync(process.execPath,[cli,'--directory',directory,'--channel-file',input],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);assert.ok(!r.stdout.includes(secret));const yaml=readFileSync(join(directory,'channel-b.private.yaml'),'utf8');assert.ok(yaml.includes(secret));assert.ok(yaml.includes('tx_enabled: false'));assert.ok(!yaml.includes('private_key'));assert.equal(statSync(join(directory,'channel-b.private.yaml')).mode&0o777,0o600);assert.equal(statSync(directory).mode&0o777,0o700);
});
test('initial hardware profiles keep transmission and internet bridges off',t=>{
 const parent=mkdtempSync(join(tmpdir(),'ecos-radio-defaults-'));t.after(()=>rmSync(parent,{recursive:true,force:true}));const directory=join(parent,'profiles');
 const r=spawnSync(process.execPath,[resolve('examples/offline-community/prepare-radio.mjs'),'--directory',directory],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);
 for(const n of ['node-a.yaml','node-b.yaml']){const text=readFileSync(join(directory,n),'utf8');assert.match(text,/tx_enabled: false/);assert.match(text,/wifi_enabled: false/);assert.match(text,/mqtt:\n    enabled: false/);assert.ok(!text.includes('psk'));}
});
