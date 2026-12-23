import {demo} from "../services/demo";
import {useState} from "react";
import type {EquipmentCategory} from "../types/equipment";

const tiles:Record<EquipmentCategory,number>={Tractor:0,Harvester:1,Tillage:2,Irrigation:3,Sprayer:5,Other:9};
export default function EquipmentImage({sampleId,sampleTile,src,alt,className="",category="Other"}:{
  sampleId?:string; sampleTile?:number; src?:string; alt:string; className?:string; category?:EquipmentCategory;
}){
  const [failed,setFailed]=useState<string>();
  let safe=false;
  try{
    const url=new URL(src||"");
    safe=["https:","http:"].includes(url.protocol)&&!url.username&&!url.password;
  }catch{ /* Show a category illustration instead. */ }
  if(!demo&&src&&safe&&failed!==src){
    return <img className={className} src={src} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(src)}/>;
  }
  const offline=/^seed[0-7]$/.test(sampleId||"");
  const i=sampleTile??(offline?Number(sampleId!.slice(-1)):tiles[category]);
  const sheet=Math.floor(i/4)+1;
  return <div className={className+" fleet"} role="img" aria-label={alt+" — illustrative image"}>
    <div style={{backgroundImage:"url("+import.meta.env.BASE_URL+"fleet"+sheet+".png)",backgroundPosition:(i%2?"100%":"0")+" "+(i%4>=2?"100%":"0")}}/>
    {!offline&&<span style={{position:"absolute",right:10,bottom:12,fontSize:10,fontWeight:600,color:"white",background:"#112a1cdb",borderRadius:9,padding:"3px 7px"}}>Illustration</span>}
  </div>
}
