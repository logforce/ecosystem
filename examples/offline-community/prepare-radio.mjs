// SPDX-License-Identifier: Apache-2.0
// Writes local profiles only. Does not connect, flash or transmit.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
const options={};
for(let i=2;i<process.argv.length;i+=2){
 const name=process.argv[i];if(!['--directory','--channel-file'].includes(name)||!process.argv[i+1]||options[name])throw Error('Use --directory NEW_DIRECTORY [--channel-file LOCAL_PRIVATE_QR_OUTPUT]');
 options[name]=process.argv[i+1];
}
if(!options['--directory'])throw Error('Choose a new local output directory');
const directory=resolve(options['--directory']);
let channel;
if(options['--channel-file']){
 const data=await readFile(options['--channel-file']);if(data.length>16384)throw Error('Channel input exceeds the inspection limit');
 const matches=[...new Set(data.toString('utf8').match(/https:\/\/meshtastic\.org\/e\/#[-_A-Za-z0-9]+={0,2}/g)??[])];
 if(matches.length!==1)throw Error('Expected exactly one primary-channel URL in the local input; no input contents are displayed');
 channel=matches[0];
}
await mkdir(dirname(directory),{recursive:true});await mkdir(directory,{mode:0o700});
if(channel){
 await writeFile(join(directory,'channel-b.private.yaml'),'channel_url: '+JSON.stringify(channel)+'\nconfig:\n  lora:\n    tx_enabled: false\n',{mode:0o600,flag:'wx'});
}else{
 for(const [role,name]of [['a','ECOS-A'],['b','ECOS-B']]){
  const yaml=`owner: ${name}\nowner_short: ${role.toUpperCase()}\nconfig:\n  device:\n    role: CLIENT\n  lora:\n    region: EU_868\n    use_preset: true\n    modem_preset: LONG_FAST\n    hop_limit: 1\n    tx_enabled: false\n  network:\n    wifi_enabled: false\n  bluetooth:\n    enabled: false\nmodule_config:\n  mqtt:\n    enabled: false\n`;
  await writeFile(join(directory,'node-'+role+'.yaml'),yaml,{mode:0o600,flag:'wx'});
 }
}
console.log(JSON.stringify({directory,mode:channel?'private_channel_import':'initial_profiles',transmission_enabled:false,hardware_modified:false}));
