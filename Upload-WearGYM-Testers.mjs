import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {inflateRawSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const tag='zepp-v0.1.24-test1',repo='Apgeo77/WearGYM-downloads',privateRepo='Apgeo77/WearGYM-phone';
const prepare=process.argv.includes('--prepare-only');
const arg=k=>{const i=process.argv.indexOf(k);return i>=0?process.argv[i+1]:null};
const folder=arg('--out')||path.join(process.env.LOCALAPPDATA||os.tmpdir(),'WearGYM','TesterUpload','0.1.24');
fs.mkdirSync(folder,{recursive:true});
function gh(args){const r=spawnSync('gh',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']});if(r.error||r.status!==0)throw Error(r.error?.message||r.stderr||'GitHub operation failed');return r.stdout}
const hash=(bytes,type='sha256')=>createHash(type).update(bytes).digest('hex');
// Read only known entries; never extract archive-supplied filesystem paths.
function zip(bytes){
 let end=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(bytes.readUInt32LE(i)===0x06054b50){end=i;break}
 if(end<0)throw Error('ZIP non valido');const count=bytes.readUInt16LE(end+10);let at=bytes.readUInt32LE(end+16);const entries=new Map();
 for(let i=0;i<count;i++){
  if(bytes.readUInt32LE(at)!==0x02014b50)throw Error('ZIP directory');const method=bytes.readUInt16LE(at+10),size=bytes.readUInt32LE(at+20),length=bytes.readUInt32LE(at+24),n=bytes.readUInt16LE(at+28),extra=bytes.readUInt16LE(at+30),comment=bytes.readUInt16LE(at+32),offset=bytes.readUInt32LE(at+42),name=bytes.subarray(at+46,at+46+n).toString('utf8');
  if(length>100000000||size>100000000||entries.has(name))throw Error('ZIP bounds/duplicate');
  entries.set(name,()=>{if(bytes.readUInt32LE(offset)!==0x04034b50)throw Error('ZIP local header');const start=offset+30+bytes.readUInt16LE(offset+26)+bytes.readUInt16LE(offset+28),data=bytes.subarray(start,start+size);if(data.length!==size)throw Error('ZIP truncated');const out=method===0?data:method===8?inflateRawSync(data,{maxOutputLength:100000000}):null;if(!out||out.length!==length)throw Error('ZIP content');return out});
  at+=46+n+extra+comment;
 }
 return {names:[...entries.keys()],read(name){const f=entries.get(name);if(!f)throw Error('Missing '+name);return f()}};
}
try{
 const input=arg('--input')||path.join(folder,'verified');fs.mkdirSync(input,{recursive:true});
 if(!prepare){
  console.log('Recupero pacchetti verificati 0.1.24 dal repository privato.');
  gh(['release','download','zepp-export-49032944657','--repo',privateRepo,'--dir',input,'--clobber']);
 }
 const provenance=JSON.parse(fs.readFileSync(path.join(input,'source-build.json'),'utf8'));
 if(provenance.id!==49032944657||provenance.conclusion!=='success'||provenance.head_sha!=='df94de12bb01aad3390e3e17b063a91f4d66b205')throw Error('Provenienza build inattesa');
 const archive=zip(fs.readFileSync(path.join(input,'WearGYM-Zepp-verified.zip'))),checks=new Map(archive.read('SHA256SUMS.txt').toString().trim().split('\n').map(line=>{const i=line.indexOf('  ');return [line.slice(i+2),line.slice(0,i)]})),files=[];
 for(const [model,source]of [['balance',8519937],['active3premium',10944769]])for(const [part,id]of [['app',1009911],['monitor',1009912]]){
  const names=archive.names.filter(n=>n.startsWith('output/'+model+'/'+part+'/')&&n.endsWith('.zab'));if(names.length!==1)throw Error('Pacchetto ambiguo');
  const bytes=archive.read(names[0]);if(hash(bytes)!==checks.get(names[0]))throw Error('Hash ZAB');const zab=zip(bytes),manifest=JSON.parse(zab.read('manifest.json'));
  const candidates=manifest.zpks.filter(p=>p.platforms.some(s=>s.deviceSource===source));if(candidates.length!==1)throw Error('Target ambiguo');const pkg=candidates[0];
  if(pkg.version.name!=='0.1.24'||pkg.version.code!==25)throw Error('Versione errata');const raw=zab.read(pkg.name);if(hash(raw,'md5')!==pkg.md5)throw Error('Hash ZPK');
  const device=zip(zip(raw).read('device.zip')),app=JSON.parse(device.read('app.json'));if(app.packageInfo?.mode!=='preview')throw Error('Pacchetto non preview: attendere la consegna corretta 0.1.25');if(app.app.appId!==id)throw Error('App ID errato');
  const name='WearGYM-'+model+'-'+part+'-0.1.24.zip';fs.writeFileSync(path.join(folder,name),raw);files.push(name);
  if(!prepare){const png='QR-'+model+'-'+part+'-0.1.24.png',response=await fetch('https://raw.githubusercontent.com/'+repo+'/main/qr/'+png);if(!response.ok)throw Error('Download QR '+response.status);fs.writeFileSync(path.join(folder,png),Buffer.from(await response.arrayBuffer()));files.push(png)}
 }
 if(prepare){console.log('Preparazione verificata: '+files.join(', '));process.exit(0)}
 const phone=path.join(folder,'phone');fs.mkdirSync(phone,{recursive:true});gh(['release','download','phone-v8.02.72-code100085','--repo',privateRepo,'--dir',phone,'--pattern','*.apk','--pattern','SHA256SUMS.txt','--clobber']);
 const apk='WearGYM-Phone-8.02.72-100085.apk',apkBytes=fs.readFileSync(path.join(phone,apk));if(!fs.readFileSync(path.join(phone,'SHA256SUMS.txt'),'utf8').includes(hash(apkBytes)))throw Error('Hash APK');fs.writeFileSync(path.join(folder,apk),apkBytes);files.push(apk);
 fs.writeFileSync(path.join(folder,'source-build.json'),JSON.stringify(provenance,null,2)+'\n');files.push('source-build.json');
 fs.writeFileSync(path.join(folder,'SHA256SUMS.txt'),files.map(f=>hash(fs.readFileSync(path.join(folder,f)))+'  '+f).join('\n')+'\n');files.push('SHA256SUMS.txt');
 const release=JSON.parse(gh(['release','view',tag,'--repo',repo,'--json','isDraft']));if(!release.isDraft)throw Error('Release gia pubblicata: nessuna sovrascrittura automatica');
 console.log('Carico i file nell’area pubblica (circa 53 MB).');gh(['release','upload',tag,'--repo',repo,'--clobber',...files.map(f=>path.join(folder,f))]);
 gh(['release','edit',tag,'--repo',repo,'--draft=false','--prerelease','--latest=false']);
 console.log('Pronto: https://github.com/'+repo+'/releases/tag/'+tag);
}catch(e){console.error('Operazione non completata: '+e.message);process.exitCode=1}
