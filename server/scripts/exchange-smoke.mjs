import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { todayInIndia } from "../src/utils/bookingDate.js";

// Use a disposable Atlas database. This script only calls localhost and creates synthetic records.
const suffix = randomUUID();
let passed = 0;
async function api(path, { method = "GET", token, body } = {}) {
    const response = await fetch("http://localhost:5000/api" + path, {
        method, redirect:"manual", signal:AbortSignal.timeout(30000),
        headers: {...(body ? {"Content-Type":"application/json"} : {}), ...(token ? {Authorization:"Bearer "+token} : {})},
        ...(body ? {body:JSON.stringify(body)} : {})
    });
    const result = await response.json();
    assert(!/"password(?:Hash)?"/i.test(JSON.stringify(result)), "Password field exposed");
    return {status:response.status,data:result.data};
}
function check(label, condition) {
    assert(condition, label);
    passed++;
    console.log("PASS "+label);
}
async function account(role) {
    const response = await api("/auth/register",{method:"POST",body:{name:"Smoke "+role,email:role+"-"+suffix+"@example.com",password:"Synthetic-"+suffix,location:"Test region"}});
    check("Register "+role,response.status===201);
    return response.data.token;
}
async function run() {
    const owner = await account("owner"), first = await account("requester1"), second = await account("requester2");
    const listing = await api("/equipment",{method:"POST",token:owner,body:{name:"Smoke Tractor "+suffix,description:"Synthetic equipment for exchange verification.",category:"Tractor",location:"Test region"}});
    check("Create listing",listing.status===201);
    const equipmentId = listing.data.id;
    const offer = {equipmentId,requestedDate:todayInIndia(),produceType:"Rice",quantity:20,unit:"kg"};
    const send = (token, body=offer) => api("/exchanges",{method:"POST",token,body});
    check("Unauthenticated request denied",(await send(null)).status===401);
    check("Self booking denied",(await send(owner)).status===400);
    check("Invalid quantity denied",(await send(first,{...offer,quantity:0})).status===400);
    const a=await send(first), b=await send(second);
    check("Two competing pending offers",a.status===201 && b.status===201);
    const decide=(token,id,status)=>api("/exchanges/"+id+"/status",{method:"PATCH",token,body:{status}});
    check("Requester cannot accept",(await decide(first,a.data.id,"accepted")).status===403);
    const outcomes=await Promise.all([decide(owner,a.data.id,"accepted"),decide(owner,b.data.id,"accepted")]);
    check("Concurrent acceptance yields exactly one winner",outcomes.map(r=>r.status).sort().join(",")==="200,409");
    const winning=outcomes[0].status===200?a:b;
    const losing=winning===a?b:a;
    check("Accepted request cannot be rejected",(await decide(owner,winning.data.id,"rejected")).status===409);
    const availability=await api("/exchanges/availability/"+equipmentId);
    check("Accepted date appears in availability",availability.status===200 && availability.data.bookedDates.includes(offer.requestedDate));
    check("New requests on reserved date denied",(await send(first)).status===409);
    const sent=await api("/exchanges?direction=sent",{token:first});
    check("Requester sees only own history",sent.status===200 && sent.data.items.length===1 && sent.data.items[0].id===a.data.id);
    const received=await api("/exchanges?direction=received",{token:owner});
    check("Owner sees both offers",received.status===200 && received.data.items.length===2);
    const summary=await api("/exchanges/summary",{token:owner});
    check("Owner dashboard reflects booking",summary.status===200 && summary.data.upcomingBookings===1 && summary.data.receivedPending===1);
    check("Archive equipment",(await api("/equipment/"+equipmentId,{method:"DELETE",token:owner})).status===200);
    check("Unavailable listing cannot be accepted",(await decide(owner,losing.data.id,"accepted")).status===409);
    check("Pending request can still be rejected after archive",(await decide(owner,losing.data.id,"rejected")).status===200);
    check("Archived equipment cannot receive offers",(await send(second)).status===409);
    console.log(passed+" checks passed. Synthetic records remain in the database.");
}
try { await run(); } catch (error) {
    console.error("FAIL:",error instanceof assert.AssertionError ? error.message : "Unable to complete live verification. Check backend and replica-set database.");
    process.exitCode=1;
}
