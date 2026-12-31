import fs from "node:fs/promises";
const file=process.argv[2]||"examples/portfolio.json";
let data;
try{data=JSON.parse(await fs.readFile(file,"utf8"));}catch(e){console.error(`Cannot read JSON: ${e.message}`);process.exit(1);}
const errors=[],warnings=[],m=data.meta||{},scenes=data.scenes||[];
for(const k of ["width","height","fps","duration"])if(!Number.isFinite(m[k])||m[k]<=0)errors.push(`meta.${k} must be a positive number`);
if(!Number.isInteger(m.width)||!Number.isInteger(m.height)||!Number.isInteger(m.fps))errors.push("width, height and fps must be integers");
if(!Array.isArray(scenes)||!scenes.length)errors.push("scenes must be a non-empty array");
const valid=new Set(["intro","role","about","skills","projects","stats","contact"]);
let end=0;
scenes.forEach((s,i)=>{
  if(!valid.has(s.type))errors.push(`scene[${i}] has unknown type "${s.type}"`);
  if(!Number.isFinite(s.start)||!Number.isFinite(s.end)||s.start<0||s.end<=s.start)errors.push(`scene[${i}] has invalid start/end`);
  if(i&&Number.isFinite(s.start)&&s.start<end)errors.push(`scene[${i}] overlaps the previous scene`);
  if(i&&Number.isFinite(s.start)&&s.start>end)warnings.push(`Gap from ${end}s to ${s.start}s`);
  end=s.end;
  const arrKey={role:"roles",skills:"items",projects:"items",stats:"items",contact:"socials"}[s.type];
  if(arrKey&&(!Array.isArray(s[arrKey])||!s[arrKey].length))errors.push(`scene[${i}].${arrKey} must be a non-empty array`);
});
if(scenes.length&&Math.abs(end-m.duration)>.001)errors.push(`Last scene ends at ${end}s, but meta.duration is ${m.duration}s`);
if(errors.length){console.error("VALIDATION FAILED\n"+errors.map(x=>" • "+x).join("\n"));process.exit(1);}
console.log(`✓ ${file}: ${scenes.length} scenes, ${m.duration}s, ${m.width}×${m.height} @ ${m.fps}fps`);
warnings.forEach(x=>console.warn("! "+x));