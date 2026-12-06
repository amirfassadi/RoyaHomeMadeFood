import {test} from 'node:test';
import assert from 'node:assert/strict';
import {shippingSnapshotSchema} from '../../src/lib/validation/shipping';
import {calculateQuote,publicQuote,placeOrder} from '../../src/lib/server/checkout';
test('checkout charges products only, persists recipient freight and location, and works without courier availability',async()=>{
 const original=globalThis.fetch;
 process.env.ALOPEYK_ACCESS_TOKEN='test-only';process.env.ALOPEYK_ENVIRONMENT='production';
 let percent=1,enabled=true,created=0,fetches=0;
 let sessionVersion=0,owner:any={id:'buyer',active:true,role:'CUSTOMER',mobile:'09999999999',email:null,mobileVerifiedAt:null,emailVerifiedAt:null,sessionVersion};const customer={id:'buyer',mobile:'09999999999',sessionVersion:0};
 const tx:any={orderDailySequence:{upsert:async()=>({last:1})},$queryRaw:async()=>[],user:{findUnique:async({where}:any)=>owner?.id===where.id?{...owner,sessionVersion}:null},product:{findMany:async()=>[{id:'p',nameFa:'غذا',nameEn:'Food',unit:'PIECE',minOrderQuantity:1,orderStepQuantity:1,stockQuantity:null,dailyCapacity:null,priceBasisQuantity:1,priceToman:200000,preparationMinutes:30}]},productDailyUsage:{findUnique:async()=>null,upsert:async()=>{}},deliveryZone:{findFirst:async()=>{throw new Error('Checkout must not query delivery zones');}},setting:{findUnique:async({where}:any)=>where.key==='sms-policy'?({value:{enabled:false}}):where.key==='bank-transfer'?({value:{enabled:true,accounts:[{id:'00000000-0000-4000-8000-000000000099',holder:'Test holder',card:'6037000000000000',iban:'',active:true}]}}):({value:{enabled,markupPercent:percent,originAddress:'Test shop address',senderName:'Test sender',senderPhone:'09121234567',origin:{lat:35.7,lng:51.4}}})},order:{findUnique:async()=>null,create:async({data}:any)=>{created++;return data;}}};
 Object.assign(globalThis,{royaDb:{$transaction:async(fn:any)=>fn(tx)}});
 const input={items:[{productId:'p',quantity:1}],discountCode:'',destination:{lat:35.8,lng:51.5}};
 try{
  globalThis.fetch=async()=>{fetches++;throw new Error('Courier unavailable');};
  assert.equal(publicQuote(await calculateQuote(tx,input)).totalToman,200000);
  const checkout={...input,name:'Test',mobile:'09123456789',address:'Test delivery address',notes:'',locale:'fa' as const,paymentMethod:'BANK_TRANSFER' as const,idempotencyKey:'00000000-0000-4000-8000-000000000000',expectedTotal:200000};
  percent=2;await assert.rejects(()=>placeOrder({...checkout,expectedTotal:301000}),/PRICE_CHANGED/);assert.equal(created,0);
  await assert.rejects(()=>placeOrder({...checkout,destination:undefined}),/DELIVERY_LOCATION_REQUIRED/);assert.equal(created,0);
  const saved=await placeOrder(checkout);assert.equal(shippingSnapshotSchema.parse(saved.shippingSnapshot).markupPercent,0);assert.equal(saved.deliveryFeeToman,0);assert.equal(saved.totalToman,200000);assert.equal(saved.deliveryZoneId,null);assert.equal(saved.zoneDeliveryMinutes,0);assert.equal(saved.paymentStatus,'PENDING');assert.equal(saved.paymentMethod,'BANK_TRANSFER');assert.equal(shippingSnapshotSchema.parse(saved.shippingSnapshot).paymentMode,'RECIPIENT_COD');assert.deepEqual(shippingSnapshotSchema.parse(saved.shippingSnapshot).destination,input.destination);assert.equal(shippingSnapshotSchema.parse(saved.shippingSnapshot).provider,'ALOPEYK');assert.equal(saved.address,checkout.address);
  process.env.ALOPEYK_ENVIRONMENT='sandbox';await placeOrder(checkout);assert.equal(created,2);assert.equal(fetches,0);delete process.env.ALOPEYK_ACCESS_TOKEN;delete process.env.ALOPEYK_ENVIRONMENT;
  enabled=false;assert.equal((await calculateQuote(tx,input)).totalToman,200000);
    const linked=await placeOrder({...checkout,expectedTotal:200000},customer);assert.equal(linked.userId,'buyer');assert.equal(shippingSnapshotSchema.parse(linked.shippingSnapshot).provider,'MANUAL');assert.deepEqual(shippingSnapshotSchema.parse(linked.shippingSnapshot).destination,input.destination);assert.equal(shippingSnapshotSchema.parse(linked.shippingSnapshot).paymentMode,'RECIPIENT_COD');assert.notEqual(checkout.mobile,customer.mobile);
    owner={id:'email-buyer',active:true,role:'CUSTOMER',mobile:null,email:'buyer@example.com',mobileVerifiedAt:null,emailVerifiedAt:null,sessionVersion};
    const emailLinked=await placeOrder({...checkout,idempotencyKey:'00000000-0000-4000-8000-000000000001',expectedTotal:200000},{id:'email-buyer',mobile:checkout.mobile,sessionVersion});assert.equal(emailLinked.userId,'email-buyer');assert.equal(owner.mobileVerifiedAt,null);
    sessionVersion=1;await assert.rejects(()=>placeOrder({...checkout,idempotencyKey:'00000000-0000-4000-8000-000000000002',expectedTotal:200000},{id:'email-buyer',mobile:checkout.mobile,sessionVersion:0}),/UNAUTHORIZED/);
 }finally{globalThis.fetch=original;delete process.env.ALOPEYK_ACCESS_TOKEN;delete process.env.ALOPEYK_ENVIRONMENT;delete (globalThis as any).royaDb;}
});
