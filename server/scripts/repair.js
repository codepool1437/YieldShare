import 'dotenv/config';
import mongoose from 'mongoose';
import { createInterface } from 'node:readline/promises';
import Equipment from '../src/models/Equipment.js';
import Exchange from '../src/models/ExchangeRequest.js';

const mode=process.argv[2]||'--preview';
const seedTag='yieldshare.showcase.v1';
const tiles=[0,1,2,3,4,5,6,7,8,9,10,11,0,3,6,5,9,4,1,8,11,2,0,9];
const ids=tiles.map((_,i)=>new mongoose.Types.ObjectId('795348415245010000002'+String(i).padStart(3,'0')));
const target={seedTag,_id:{$in:ids}};
const c=Equipment.collection;

async function inspect(session){
 const rows=await c.find(target,{session}).toArray();
 const byId=new Map(rows.map(r=>[String(r._id),r]));
 const records=ids.map((id,i)=>({id,row:byId.get(String(id)),tile:tiles[i]}));
 const wrong=records.filter(e=>e.row&&e.row.sampleTile!==e.tile).length;
 const paused=rows.filter(r=>r.ysPaused===seedTag).length;
 const active=rows.filter(r=>r.isActive).length;
 const outside=await Exchange.collection.countDocuments({equipmentId:{$in:ids},seedTag:{$ne:seedTag}},{session});
 console.log({matched:rows.length,active,paused,missingOrWrongTile:wrong,nonSampleExchanges:outside});
 return {records,total:rows.length,wrong,outside};
}
async function main(){
 if(!['--preview','--pause','--resume'].includes(mode)||!process.env.MONGODB_URI){
  console.log('Run from server with MONGODB_URI configured. Options: --preview, --pause, --resume');return;
 }
 await mongoose.connect(process.env.MONGODB_URI,{autoCreate:false,autoIndex:false,serverSelectionTimeoutMS:15000});
 const db=mongoose.connection;
 console.log('Database',db.name,'on',db.host);
 const report=await inspect();
 if(mode==='--preview')return;
 if(report.total!==24)throw Error('unexpected count');
 const pause=mode==='--pause';
 if(!pause&&!Equipment.schema.path('sampleTile'))throw Error('missing schema');
 const word=pause?'PAUSE':'RESUME';
 const prompt=createInterface({input:process.stdin,output:process.stdout});
 let answer;
 try{
  answer=await prompt.question(pause?'Type PAUSE to hide active samples and repair tile numbers: ':'Only after deploying the updated client and server, type RESUME to restore paused samples: ');
 }finally{prompt.close()}
 if(answer.trim()!==word){console.log('No changes');return}
 await db.transaction(async session=>{
  const {records,total,wrong,outside}=await inspect(session);
  if(total!==24||(!pause&&(wrong||outside)))throw Error('unexpected state');
  for(const {id,row,tile} of records){
   const filter={_id:id,seedTag};
   if(pause){
    const updated={sampleTile:tile};
    if(row.isActive){updated.isActive=false;updated.ysPaused=seedTag}
    await c.updateOne(filter,{$set:updated},{session});
   }else if(row.ysPaused===seedTag){
    await c.updateOne({...filter,ysPaused:seedTag},{$set:{isActive:true},$unset:{ysPaused:''}},{session});
   }
  }
 },{writeConcern:{w:'majority'}});
 console.log('Committed. Final sample counts');
 await inspect();
 console.log('All active listings:',await c.countDocuments({isActive:true}));
}
try{await main()}catch{
 console.error('Stopped. Check --preview, database access, the 24 expected records and updated schema. Resolve any non-sample exchanges before restoring listings.');process.exitCode=1;
}finally{await mongoose.disconnect()}
