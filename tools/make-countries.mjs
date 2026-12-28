import {geoNaturalEarth1,geoPath} from 'd3-geo';import {feature} from 'topojson-client';import fs from 'fs';
import {presimplify,simplify} from 'topojson-simplify';
const R=p=>JSON.parse(fs.readFileSync('node_modules/'+p));
const C=R('world-countries/countries.json'),T=simplify(presimplify(R('world-atlas/countries-50m.json')),0.006);
const by=Object.fromEntries(C.map(c=>[c.ccn3,c])),b3=Object.fromEntries(C.map(c=>[c.cca3,c]));
const alias={Kosovo:'UNK',Somaliland:'SOM','N. Cyprus':'CYP','Indian Ocean Ter.':null,'Siachen Glacier':null};
if(!b3.UNK)alias.Kosovo=C.find(c=>c.name.common=='Kosovo').cca3;
const extra=new Set(['VAT','PSE','TWN',alias.Kosovo]);
const proj=geoNaturalEarth1().fitWidth(1000,{type:'Sphere'}),path=geoPath(proj).digits(2);
const out={},none=[];
for(const f of feature(T,T.objects.countries).features){
 const n=f.properties.name;let c=n in alias?b3[alias[n]]:by[f.id];const d=path(f);if(!d)continue;
 if(!c){none.push(d);continue}
 const o=out[c.cca3]??={d:'',b:[1e9,1e9,-1e9,-1e9],a:0};o.d+=d;const b=path.bounds(f);
 o.b=[Math.min(o.b[0],b[0][0]),Math.min(o.b[1],b[0][1]),Math.max(o.b[2],b[1][0]),Math.max(o.b[3],b[1][1])]; if(path.area(f)>o.a){o.a=path.area(f);o.c=path.centroid(f)}}
const rows=[];
for(const c of C){const o=out[c.cca3],country=c.cca3!='ATA'&&((c.unMember&&true)||extra.has(c.cca3));
 if(!o&&!country){console.log('no shape, skipped:',c.name.common);continue}
 let r=c.region;if(r=='Americas')r=c.subregion=='South America'?'South America':'North America';if(r=='Antarctic')r='Antarctica';
 const xy=o?.c??proj([c.latlng[1],c.latlng[0]]);const small=!o||o.a<3;
 rows.push({id:c.cca3,name:c.name.common,country,region:r,area:c.area,alt:[c.name.official,...c.altSpellings.filter(x=>x.length>1)].join(' | '),...(small?{x:+xy[0].toFixed(1),y:+xy[1].toFixed(1)}:{}),d:o?.d??''})}
rows.sort((a,b)=>a.name.localeCompare(b.name));
fs.writeFileSync('app/src/main/assets/countries.json','[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
const cs=rows.filter(r=>r.country);console.log(cs.length,rows.length,'unMember non-193:',C.filter(c=>c.unMember).length,C.filter(c=>c.unMember&&['VAT','PSE','TWN','UNK','ESH'].includes(c.cca3)).map(c=>c.cca3));
const g={};cs.forEach(r=>g[r.region]=(g[r.region]||0)+1);console.log(g);console.log('dots',rows.filter(r=>r.x).map(r=>r.name).join());
console.log('area<0',rows.filter(r=>!(r.area>0)).map(r=>r.name),'land',rows.reduce((s,r)=>s+r.area,0),'noid',none.length);
console.log('H',path.bounds({type:'Sphere'}));
for(const [k,a,b]of[['Africa',[-20,38],[53,-36]],['Asia',[28,56],[146,-11]],['Europe',[-25,71],[45,34]],['North America',[-150,72],[-52,7]],['South America',[-83,13],[-34,-56]],['Oceania',[110,20],[179,-48]]])console.log(k,proj(a).map(Math.round),proj(b).map(Math.round));
