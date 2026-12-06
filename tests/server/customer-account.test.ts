import {test} from 'node:test';
import assert from 'node:assert/strict';
import {customerOrderHistory,customerOrderTracking,changeCustomerPassword} from '../../src/lib/server/customer-account';
import {registrationProgress} from '../../src/lib/server/customer-otp';
import {hashPassword,verifyPassword} from '../../src/lib/admin/password';
import {customerOrderSelect} from '../../src/lib/server/customer-account';

test('customer history includes bank review decisions and reasons without payment reports or bank account details',()=>{
 assert.equal(customerOrderSelect.transferReviewStatus,true);
 assert.equal(customerOrderSelect.transferReviewReason,true);
 assert.equal(customerOrderSelect.paymentMethod,true);
 assert(!('transferReport' in customerOrderSelect));
 assert(!('bankTransferSnapshot' in customerOrderSelect));
});
test('order history and tracking always constrain by the signed-in owner, including other recipients',async()=>{let seen:any=null;const orders=[{trackingCode:'ROYA-'+'A'.repeat(24),status:'PENDING',paymentStatus:'PENDING',totalToman:100,createdAt:new Date()}];Object.assign(globalThis,{royaDb:{order:{findMany:async(query:any)=>{seen=query;return orders;},count:async({where}:any)=>{assert.equal(where.userId,'buyer');return 41;},findFirst:async({where}:any)=>where.userId==='buyer'?{trackingCode:orders[0].trackingCode,mobile:'09999999999'}:null}}});const history=await customerOrderHistory('buyer',2);assert.equal(seen.where.userId,'buyer');assert.equal(seen.skip,20);assert.equal(history.totalPages,3);assert.equal((await customerOrderTracking('buyer',orders[0].trackingCode)).mobile,'09999999999');await assert.rejects(()=>customerOrderTracking('another',orders[0].trackingCode),/NOT_FOUND/);});
test('password change needs the current password and revokes sessions while retaining verified contacts',async()=>{const user:any={id:'buyer',role:'CUSTOMER',active:true,sessionVersion:1,passwordHash:await hashPassword('Original password 123'),mobileVerifiedAt:new Date(),emailVerifiedAt:null};const db:any={$queryRaw:async()=>[{count:1}],user:{findUnique:async()=>({...user}),update:async({data}:any)=>{Object.assign(user,{passwordHash:data.passwordHash,sessionVersion:user.sessionVersion+data.sessionVersion.increment});}}};db.$transaction=async(fn:any)=>fn(db);Object.assign(globalThis,{royaDb:db});await assert.rejects(()=>changeCustomerPassword(user.id,1,'Wrong password','Changed password 456'),/CURRENT_PASSWORD/);await changeCustomerPassword(user.id,1,'Original password 123','Changed password 456');assert.equal(user.sessionVersion,2);assert(await verifyPassword('Changed password 456',user.passwordHash));assert(user.mobileVerifiedAt);assert.equal(user.emailVerifiedAt,null);await assert.rejects(()=>changeCustomerPassword(user.id,1,'Changed password 456','New password 789'),/CURRENT_PASSWORD/);});
test('email-only and mobile-only unverified accounts can change password without OTP',async()=>{
 for(const contact of [{id:'email-buyer',email:'buyer@example.com',mobile:null},{id:'mobile-buyer',email:null,mobile:'09123456789'}]){
  const user:any={...contact,role:'CUSTOMER',active:true,sessionVersion:1,passwordHash:await hashPassword('Original password 123'),mobileVerifiedAt:null,emailVerifiedAt:null};
  const db:any={$queryRaw:async()=>[{count:1}],user:{findUnique:async()=>({...user}),update:async({data}:any)=>{Object.assign(user,{passwordHash:data.passwordHash,sessionVersion:user.sessionVersion+data.sessionVersion.increment});}}};
  db.$transaction=async(fn:any)=>fn(db);Object.assign(globalThis,{royaDb:db});
  await assert.rejects(()=>changeCustomerPassword(user.id,1,'Wrong password','Changed password 456'),/CURRENT_PASSWORD/);
  await changeCustomerPassword(user.id,1,'Original password 123','Changed password 456');
  assert.equal(user.sessionVersion,2);assert(await verifyPassword('Changed password 456',user.passwordHash));
  assert.equal(user.mobileVerifiedAt,null);assert.equal(user.emailVerifiedAt,null);
 }
});
test('registration resume reveals only progress, never password hashes or code verifiers, and rejects expired steps',async()=>{Object.assign(process.env,{DATABASE_URL:'postgresql://test',CUSTOMER_ACCOUNTS_ENABLED:'1',NEXTAUTH_SECRET:'x'.repeat(40),ROYA_DEMO_CATALOG:'0'});delete process.env.SITES_STATIC_PREVIEW;const c:any={mobile:'09123456789',email:'buyer@example.com',passwordHash:'never-exposed',mobileVerifier:'never-exposed',emailVerifier:'never-exposed',createdAt:new Date(),expiresAt:new Date(Date.now()+900000),mobileVerifiedAt:null,consumedAt:null};Object.assign(globalThis,{royaDb:{customerRegistration:{findUnique:async()=>c}}});const sms=await registrationProgress('id');assert.equal(sms.step,'mobile');assert(!JSON.stringify(sms).includes('never-exposed'));c.mobileVerifiedAt=new Date();c.emailReady=true;c.emailExpiresAt=new Date(Date.now()+300000);assert.equal((await registrationProgress('id')).step,'mobile');c.consumedAt=new Date();await assert.rejects(()=>registrationProgress('id'),/CODE_INVALID/);c.consumedAt=null;c.mobileVerifiedAt=null;c.createdAt=new Date(0);await assert.rejects(()=>registrationProgress('id'),/CODE_INVALID/);});
