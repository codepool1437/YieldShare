// Run manually from server/. The HTTP server never imports this module.
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import User from '../src/models/User.js';
import Equipment from '../src/models/Equipment.js';
import Exchange from '../src/models/ExchangeRequest.js';
import { todayInIndia } from '../src/utils/bookingDate.js';

const marker = 'yieldshare.showcase.v1';
const command = process.argv[2] ?? '--apply';
if(!Equipment.schema.path("sampleTile") && command==="--apply")throw new Error("Install the updated Equipment model before seeding.");
const catalog = [
 ['Tractor',0,'Orchard 42 HP','Compact turning radius for orchard rows. Includes a rear linkage and sun canopy.'],
 ['Harvester',1,'GrainPro Combine','Wide grain header for wheat and rice. Allow room for a support trailer at the field edge.'],
 ['Tillage',2,'Three-disc Plough','Tractor and disc set for working heavy soils before monsoon planting.'],
 ['Irrigation',3,'Rainfall Sprinkler Kit','Six portable risers and a supply line for vegetable beds. Pump required.'],
 ['Tractor',4,'Fieldmaster 50 HP','Four-wheel drive for larger fields and heavy implements. Bring a compatible hitch.'],
 ['Sprayer',5,'Meadow Boom Sprayer','Tractor-drawn unit with folding arms for broad rows. Supplied with a clean tank.'],
 ['Tillage',6,'Shakti Rotary Tiller','Six-foot PTO implement for preparing seedbeds. Tractor supplied separately.'],
 ['Harvester',7,'Rice Combine 68','Compact grain tank and adjustable cutting height for small paddy plots.'],
 ['Irrigation',8,'Riverlift Water Pump','Portable pump with suction pipe and delivery hose for short-distance transfers.'],
 ['Other',9,'Twin-wheel Produce Trailer','High-sided trailer with a rear gate for moving filled produce crates around the farm.'],
 ['Harvester',10,'Compact Paddy Reaper','Tracked machine for harvesting small rice plots with narrow entrances.'],
 ['Sprayer',11,'Orchard Power Sprayer','Wheeled pump with a long hose reel for fruit trees. Includes two adjustable lances.'],
 ['Tractor',0,'Sahyadri 35 HP','Light tractor for inter-row cultivation and transport between small plots.'],
 ['Irrigation',3,'Field Mist 12','Twelve low-pressure heads for closely spaced beds. Connect to an existing water line.'],
 ['Tillage',6,'Mini Rotavator','Narrow rotary cultivator for raised beds. Suitable for loosening topsoil before sowing.'],
 ['Sprayer',5,'RowCare 400','Four-hundred-litre field sprayer with sectional boom control and replaceable tips.'],
 ['Other',9,'Harvest Cart','Drop-side cart for moving fodder and vegetable crates from the field to storage.'],
 ['Tractor',4,'Deccan 55 HP','Heavy-duty tractor with adjustable wheel spacing for tillage and transport.'],
 ['Harvester',1,'Wheat Combine 90','Grain combine with a straw spreader and adjustable reel for dry wheat fields.'],
 ['Irrigation',8,'Diesel Pump Set','Mobile diesel irrigation set for farms without mains electricity. Includes hose couplings.'],
 ['Sprayer',11,'Hose Reel Sprayer','Portable wheeled sprayer with a hand lance for small orchards and nursery rows.'],
 ['Tillage',2,'Deep Disc Set','Disc assembly with a tractor for opening compact soil after harvest.'],
 ['Tractor',0,'Farm Utility 47 HP','General-purpose tractor with a drawbar for trailers and a rear PTO for implements.'],
 ['Other',9,'Flatbed Farm Trailer','Removable side panels for hauling tools, empty bins and planting supplies.']
];
const farmers = [['Meera Patil','Nashik'],['Anil More','Satara'],['Kavita Jadhav','Baramati'],['Rohan Shinde','Pune'],['Sonal Kale','Sangli'],['Asha Pawar','Kolhapur'],['Vijay Desai','Solapur'],['Ravi Joshi','Ahmednagar']];
const id = (group,n) => new mongoose.Types.ObjectId('79534841524501000000'+group+String(n).padStart(3,'0'));
const now = new Date();
const people = farmers.map(([name,location],i)=>({
 _id:id(1,i), name:name+' (Demo)',location,email:'ys-showcase-v1-'+i+'@example.invalid'
}));
const listings = catalog.map(([category,sampleTile,name,description],i)=>{
 const owner=people[i%people.length];
 return {_id:id(2,i),ownerId:owner._id,category,sampleTile,name,location:owner.location,
 description:description+' Sample listing only. No real equipment is offered.',isActive:true,
 createdAt:new Date(now.getTime()-1000*i)};
});
const bookings=listings.slice(0,8).map((e,i)=>{
 const owner=people[i],requester=people[(i+1)%8];
 const day=new Date(todayInIndia());day.setUTCDate(day.getUTCDate()+2+i);
 return {_id:id(3,i),ownerId:owner._id,requesterId:requester._id,equipmentId:e._id,
 equipmentName:e.name,equipmentLocation:e.location,ownerName:owner.name,requesterName:requester.name,
 requestedDate:day.toISOString().slice(0,10),produceType:['Rice','Onions','Wheat','Millet'][i%4],
 quantity:15+i*5,unit:'kg',status:'accepted',decidedAt:now,message:'Demonstration reservation only.'};
});
const groups=[[User,people],[Equipment,listings],[Exchange,bookings]];
const safeError = message => Object.assign(new Error(message),{safe:true});
async function main(){
 if(!['--apply','--preview','--remove'].includes(command)||process.argv.length>3) throw safeError('Use --preview, --apply or --remove.');
 if(!process.env.MONGODB_URI)throw safeError('Missing MONGODB_URI. Run from server with the existing .env file.');
 await mongoose.connect(process.env.MONGODB_URI,{autoIndex:false,autoCreate:false,serverSelectionTimeoutMS:15000});
 const db=mongoose.connection;
 console.log('Target database:',db.name,'| host:',db.host);

 for(const [Model,rows] of groups){
  const existing=await Model.collection.countDocuments({_id:{$in:rows.map(r=>r._id)},seedTag:marker});

  console.log(Model.modelName, 'sample rows present:',existing,'of',rows.length);
 }
 console.log('Active marketplace listings:',await Equipment.countDocuments({isActive:true}));
 if(command==='--preview')return;
 const remove=command==='--remove';
 if(!process.stdin.isTTY)throw safeError('Run interactively to confirm the database.');
 const prompt=createInterface({input:process.stdin,output:process.stdout});
 const word=remove?'REMOVE':'SEED';
 let answer;
 try{answer=await prompt.question('Type '+word+' to '+(remove?'remove only marked samples':'add missing samples')+' here: ')}finally{prompt.close()}
 if(answer.trim()!==word){console.log('No changes.');return}
 await db.transaction(async session=>{
  const changes=[];
  if(remove){
   const users=people.map(p=>p._id);
   const other=await Exchange.collection.findOne({$or:[{equipmentId:{$in:listings.map(e=>e._id)}},{ownerId:{$in:users}},{requesterId:{$in:users}}],$nor:[{seedTag:marker,_id:{$in:bookings.map(b=>b._id)}}]},{session});
   const owned=await Equipment.collection.findOne({ownerId:{$in:users},$nor:[{seedTag:marker,_id:{$in:listings.map(e=>e._id)}}]},{session});
   if(other||owned)throw safeError('Non-sample records depend on demo IDs. Removal stopped.');
  }
  for(const [Model,rows] of remove?[...groups].reverse():groups){
   const ids=rows.map(r=>r._id);
   if(remove){
    const result=await Model.collection.deleteMany({_id:{$in:ids},seedTag:marker},{session});
    changes.push([Model.modelName,result.deletedCount]);continue;
   }
   const found=await Model.collection.find({_id:{$in:ids}},{session,projection:{seedTag:1}}).toArray();
   if(found.some(x=>x.seedTag!==marker))throw safeError('ID conflict with existing data. Stopped.');
   const missing=rows.filter(r=>!found.some(x=>x._id.equals(r._id)));
   const docs=[];
   for(const r of missing){
    const doc=new Model(Model===User?{...r,passwordHash:await bcrypt.hash(randomBytes(32).toString('hex'),10)}:r);
    await doc.validate();
    docs.push({...doc.toObject(),createdAt:r.createdAt||now,updatedAt:now,seedTag:marker});
   }
   if(docs.length)await Model.collection.insertMany(docs,{session});
   changes.push([Model.modelName,docs.length]);
  }
  return changes;
 },{writeConcern:{w:'majority'}}).then(rows=>console.log(remove?'Deleted':'Inserted',Object.fromEntries(rows)));
 console.log('Active marketplace listings:',await Equipment.countDocuments({isActive:true}));
}
try{await main()}catch(err){
 console.error(err.safe?err.message:err.code===11000?'Duplicate key. No sample changes committed.':'Database operation failed. Check connectivity, permissions and replica set support. Run --preview to check the current state. Error '+(err.code||err.name));
 process.exitCode=1;
}finally{await mongoose.disconnect()}
