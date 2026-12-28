// Draws the globe launcher icon from Natural Earth land shapes. Args: land topojson, res/drawable folder, preview svg
import {geoOrthographic,geoPath} from 'd3-geo';import {feature} from 'topojson-client';import {presimplify,simplify,filter,filterWeight} from 'topojson-simplify';import fs from 'fs';
const [src,dir,prev]=process.argv.slice(2);
let t=simplify(presimplify(JSON.parse(fs.readFileSync(src))),2.5);t=filter(t,filterWeight(t,40));
const R=31,p=geoPath(geoOrthographic().rotate([-22,-18]).scale(R).translate([54,54]).clipAngle(90)).digits(2);
const land=p(feature(t,t.objects.land)),ball=`M54,54 m-${R},0 a${R},${R} 0 1,0 ${2*R},0 a${R},${R} 0 1,0 -${2*R},0 Z`;
const vec=b=>`<vector xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n${b}</vector>\n`;
const grad=(stops)=>`<aapt:attr name="android:fillColor"><gradient android:type="radial" android:centerX="43" android:centerY="41" android:gradientRadius="52">${stops.map(([o,c])=>`<item android:offset="${o}" android:color="${c}"/>`).join('')}</gradient></aapt:attr>`;
fs.writeFileSync(dir+'/icon_fg.xml',vec(`    <path android:pathData="${ball}">${grad([[0,'#FF4DB4DC'],[1,'#FF115578']])}</path>
    <path android:pathData="${land}" android:fillColor="#3ccc6a"/>
    <path android:pathData="${ball}">${grad([[0,'#00001018'],[0.5,'#00001018'],[1,'#80001018']])}</path>
`));
fs.writeFileSync(dir+'/icon_mono.xml',vec(`    <path android:pathData="${ball}" android:strokeColor="#000000" android:strokeWidth="3"/>
    <path android:pathData="${land}" android:fillColor="#000000"/>
`));
const svg=(id,shape,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="18 18 72 72"><defs><clipPath id="c${id}">${shape}</clipPath><radialGradient id="a${id}" gradientUnits="userSpaceOnUse" cx="43" cy="41" r="52"><stop stop-color="#4DB4DC"/><stop offset="1" stop-color="#115578"/></radialGradient><radialGradient id="b${id}" gradientUnits="userSpaceOnUse" cx="43" cy="41" r="52"><stop offset=".5" stop-color="#001018" stop-opacity="0"/><stop offset="1" stop-color="#001018" stop-opacity=".5"/></radialGradient></defs><g clip-path="url(#c${id})"><path fill="#071e2c" d="M0 0h108v108H0z"/><path fill="url(#a${id})" d="${ball}"/><path fill="#3ccc6a" d="${land}"/><path fill="url(#b${id})" d="${ball}"/></g></svg>`;
const ci='<circle cx="54" cy="54" r="36"/>',sq='<rect x="18" y="18" width="72" height="72" rx="20"/>';
fs.writeFileSync(prev,`<body style="margin:0;padding:24px;background:#e8ecee;display:flex;gap:28px;align-items:center">${svg(1,ci,240)}${svg(2,sq,240)}${svg(3,ci,56)}</body>`);
