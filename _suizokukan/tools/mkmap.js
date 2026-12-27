const t=require("jpn-atlas/japan/japan.json"),c=require("topojson-client"),s=require("topojson-simplify"),fs=require("fs");
let p=s.presimplify({...t,objects:{municipalities:t.objects.municipalities,prefectures:t.objects.prefectures}});
const cent={};
for(const g of t.objects.municipalities.geometries){const f=c.feature(t,g);let b=null,ba=0;
 const polys=f.geometry.type==="Polygon"?[f.geometry.coordinates]:f.geometry.coordinates;
 for(const q of polys){const r=q[0];let a=0,x=0,y=0;for(let i=0;i<r.length-1;i++){const k=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];a+=k;x+=(r[i][0]+r[i+1][0])*k;y+=(r[i][1]+r[i+1][1])*k}
  if(Math.abs(a)>ba){ba=Math.abs(a);b=[+(x/(3*a)).toFixed(2),+(y/(3*a)).toFixed(2)]}}
 if(b&&(!cent[g.id]||cent[g.id][2]<ba))cent[g.id]=[b[0],b[1],ba]}
for(const k in cent)cent[k]=cent[k].slice(0,2);
const min=+process.argv[2]||0.05;
const q=s.simplify(p,min);
const out={};
for(const g of q.objects.prefectures.geometries){const f=c.feature(q,g);const polys=f.geometry.type==="Polygon"?[f.geometry.coordinates]:f.geometry.coordinates;
 let d="";for(const po of polys)for(const r of po){let a=0;for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];if(Math.abs(a)<0.35)continue;
  d+="M"+r.slice(0,-1).map(v=>v.map(z=>+z.toFixed(1)).join(" ")).join("L")+"Z"}
 out[g.id]=d}
fs.writeFileSync(process.argv[3],JSON.stringify({pref:out,muni:cent}));
console.log(Object.values(out).join("").length, Object.keys(out).slice(0,3));
const d3=require("d3-geo");const pr=d3.geoAzimuthalEqualArea().center([138.5,36-18/60]).rotate([-138.5,-36+18/60]).scale(1700).translate([2500,-1930]);
console.log(pr([141.35,43.06]),pr([127.68,26.21]),cent["01100"],cent["47201"]);
