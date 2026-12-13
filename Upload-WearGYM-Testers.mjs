import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {inflateRawSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const runId=49045752868,commit='e5bc0d6687cc53f8357942c14308c5437cd5a724';
const tag='zepp-v0.1.26-test1',repo='Apgeo77/WearGYM-downloads',privateRepo='Apgeo77/WearGYM-phone';
const prepare=process.argv.includes('--prepare-only');
const arg=k=>{const i=process.argv.indexOf(k);return i>=0?process.argv[i+1]:null};
const folder=arg('--out')||path.join(process.env.LOCALAPPDATA||os.tmpdir(),'WearGYM','TesterUpload','0.1.26');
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
 const input=arg('--input')||fs.mkdtempSync(path.join(folder,'verified-'));fs.mkdirSync(input,{recursive:true});
 if(!prepare){
  console.log('Recupero pacchetti verificati 0.1.26 dal repository privato.');
  const run=JSON.parse(gh(['api','repos/'+privateRepo+'/actions/runs/'+runId]));
  if(run.id!==runId||run.conclusion!=='success'||run.head_sha!==commit||run.head_branch!=='main'||run.path!=='.github/workflows/android-checks.yml')throw Error('Provenienza build inattesa');
  gh(['run','download',String(runId),'--repo',privateRepo,'--name','balance-prototype-'+runId,'--dir',input]);
  fs.writeFileSync(path.join(input,'source-build.json'),JSON.stringify({id:run.id,head_sha:run.head_sha,conclusion:run.conclusion,html_url:run.html_url})+'\n');
 }
 const provenance=JSON.parse(fs.readFileSync(path.join(input,'source-build.json'),'utf8'));
 if(provenance.id!==runId||provenance.conclusion!=='success'||provenance.head_sha!==commit)throw Error('Provenienza build inattesa');
 function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.isFile()?[path.join(dir,e.name)]:[])}
 const archivePaths=walk(input).map(file=>({file,name:path.relative(input,file).split(path.sep).join('/')})),files=[];
 const sourcePackages=[];
 for(const [model,source]of [['balance',8519937],['active3premium',10944769]])for(const [part,id]of [['app',1009911],['monitor',1009912]]){
  const names=archivePaths.filter(p=>p.name.startsWith('output/'+model+'/'+part+'/')&&p.name.endsWith('.zab'));if(names.length!==1)throw Error('Pacchetto ambiguo');
  const bytes=fs.readFileSync(names[0].file),zab=zip(bytes),manifest=JSON.parse(zab.read('manifest.json'));
  sourcePackages.push({file:names[0].name,sha256:hash(bytes)});
  const candidates=manifest.zpks.filter(p=>p.platforms.some(s=>s.deviceSource===source));if(candidates.length!==1)throw Error('Target ambiguo');const pkg=candidates[0];
  if(pkg.version.name!=='0.1.26'||pkg.version.code!==27)throw Error('Versione errata');const raw=zab.read(pkg.name);if(hash(raw,'md5')!==pkg.md5)throw Error('Hash ZPK');
  const device=zip(zip(raw).read('device.zip')),app=JSON.parse(device.read('app.json'));if(app.packageInfo?.mode!=='preview')throw Error('Pacchetto non preview: attendere la consegna corretta 0.1.26');if(app.app.appId!==id)throw Error('App ID errato');if(app.app.version?.name!=='0.1.26'||app.app.version?.code!==27)throw Error('Versione device errata');
  const info=app.packageInfo,expires=(Number(info.timeStamp)+Number(info.expiredTime))*1000;if(!Number.isFinite(expires)||expires<=Date.now())throw Error('Preview scaduta: serve una nuova compilazione verificata');
  const side=JSON.parse(zip(zip(raw).read('app-side.zip')).read('app.json'));if(side.packageInfo?.mode!=='preview')throw Error('App-side non preview');
  const name='WearGYM-'+model+'-'+part+'-0.1.26.zip';fs.writeFileSync(path.join(folder,name),raw);files.push(name);
  if(!prepare){const png='QR-'+model+'-'+part+'-0.1.26.png',response=await fetch('https://raw.githubusercontent.com/'+repo+'/main/qr/'+png);if(!response.ok)throw Error('Download QR '+response.status);fs.writeFileSync(path.join(folder,png),Buffer.from(await response.arrayBuffer()));files.push(png)}
 }
 if(prepare){console.log('Preparazione verificata: '+files.join(', '));process.exit(0)}
 fs.writeFileSync(path.join(folder,'source-build.json'),JSON.stringify({...provenance,packages:sourcePackages},null,2)+'\n');files.push('source-build.json');
 fs.writeFileSync(path.join(folder,'SHA256SUMS.txt'),files.map(f=>hash(fs.readFileSync(path.join(folder,f)))+'  '+f).join('\n')+'\n');files.push('SHA256SUMS.txt');
 const releases=JSON.parse(gh(['api','repos/'+repo+'/releases?per_page=100']));
 if(!releases.some(r=>r.tag_name===tag)){const notes=path.join(folder,'release-notes.md');fs.writeFileSync(notes,'WearGYM 0.1.26 — quattro QR per Balance e Active 3 Premium.\n\nGuida: https://github.com/'+repo+'/blob/main/INSTALLAZIONE-0.1.26.md\n\nPacchetti preview di test: validità 48 ore dalla compilazione, nessuna promozione stabile.\n');gh(['release','create',tag,'--repo',repo,'--draft','--prerelease','--latest=false','--title','WearGYM 0.1.26 — Amazfit tester','--notes-file',notes])}
 const release=JSON.parse(gh(['release','view',tag,'--repo',repo,'--json','isDraft']));if(!release.isDraft)throw Error('Release gia pubblicata: nessuna sovrascrittura automatica');
 console.log('Carico i file nell’area pubblica (circa 3 MB).');gh(['release','upload',tag,'--repo',repo,'--clobber',...files.map(f=>path.join(folder,f))]);
 gh(['release','edit',tag,'--repo',repo,'--draft=false','--prerelease','--latest=false']);
 console.log('Pronto: https://github.com/'+repo+'/blob/main/INSTALLAZIONE-0.1.26.md');
 console.log('Preview: installare entro 48 ore dalla compilazione. Nessuna installazione automatica.');
}catch(e){console.error('Operazione non completata: '+e.message);process.exitCode=1}
