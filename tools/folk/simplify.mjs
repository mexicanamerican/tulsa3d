import fs from 'fs';import{MeshoptSimplifier as S}from'meshoptimizer';await S.ready;S.useExperimentalFeatures=true;
const D=JSON.parse(fs.readFileSync(process.argv[2]));const P=new Float32Array(D.p),A=new Float32Array(D.a),na=D.a.length/(D.p.length/3);const run=(I,n,e,lock)=>S.simplifyWithAttributes(new Uint32Array(I),P,3,A,na,D.w,lock,n*3,e,[])[0];
const near=run(D.i,D.near,.02,null),far=run(near,D.far,.08,null);fs.writeFileSync(process.argv[3],JSON.stringify({near:[...near],far:[...far]}));console.log(D.i.length/3,'->',near.length/3,'->',far.length/3);
