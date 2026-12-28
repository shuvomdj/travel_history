// Writes globe.json: one record per country, {id, ll:[lon,lat], g: simplified GeoJSON geometry or null}
import {geoArea,geoCentroid} from 'd3-geo';import {feature} from 'topojson-client';import {presimplify,simplify,filter,filterWeight} from 'topojson-simplify';import fs from 'fs';
const [atlas,meta,rowsFile,outFile]=process.argv.slice(2),J=f=>JSON.parse(fs.readFileSync(f));
const C=J(meta),rows=J(rowsFile),by=Object.fromEntries(C.map(c=>[c.ccn3,c.cca3])),alias={Kosovo:C.find(c=>c.name.common=='Kosovo').cca3,Somaliland:'SOM','N. Cyprus':'CYP','Indian Ocean Ter.':null,'Siachen Glacier':null};
let T=presimplify(J(atlas));T=simplify(T,.04);T=filter(T,filterWeight(T,.12));
const polys={};let pts=0;
for(const f of feature(T,T.objects.countries).features){const n=f.properties.name,id=n in alias?alias[n]:by[f.id];if(!id||!f.geometry)continue;
 for(const p of f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates){
  const q=p.map(r=>r.map(([x,y])=>[+x.toFixed(2),+y.toFixed(2)])).filter(r=>r.length>3);if(!q.length||geoArea({type:'Polygon',coordinates:q})>3){console.log('dropped ring in',id);continue}
  (polys[id]??=[]).push(q);pts+=q.flat().length}}
const out=rows.map(r=>{const c=C.find(c=>c.cca3==r.id),g=polys[r.id]?{type:'MultiPolygon',coordinates:polys[r.id]}:null;
 let ll=[c.latlng[1],c.latlng[0]];if(g&&r.x==null)ll=geoCentroid({type:'Polygon',coordinates:g.coordinates.reduce((a,b)=>geoArea({type:'Polygon',coordinates:a})>geoArea({type:'Polygon',coordinates:b})?a:b)});
 return{id:r.id,ll:ll.map(v=>+v.toFixed(2)),dot:r.x!=null||!g||undefined,g}});
fs.writeFileSync(outFile,'[\n'+out.map(o=>JSON.stringify(o)).join(',\n')+'\n]\n');
console.log(out.length,'records',pts,'points',out.filter(o=>o.dot).length,'dots; no shape:',out.filter(o=>!o.g).length,'max area',Math.max(...out.filter(o=>o.g).map(o=>geoArea(o.g))).toFixed(2));
