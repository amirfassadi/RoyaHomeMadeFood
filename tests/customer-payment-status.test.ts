import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CustomerOrders} from '../src/components/store/customer-orders';
import {customerPaymentLabel,customerOrderLabel} from '../src/lib/customer/payment-status';
const order={trackingCode:'14050915-0001',status:'PENDING',paymentStatus:'PENDING',paymentMethod:'BANK_TRANSFER',transferReviewStatus:'REJECTED',transferReviewReason:'مبلغ در حساب مقصد دریافت نشده است',totalToman:900000,createdAt:'2026-12-06T12:00:00.000Z'};
test('rejected bank transfers show the decision and reason in customer history in both languages',()=>{
 for(const locale of ['fa','en'] as const){
  const html=renderToStaticMarkup(React.createElement(CustomerOrders,{locale,initial:[order]}));
  assert(html.includes(customerPaymentLabel(order,locale)));
  assert(html.includes(order.transferReviewReason));
  assert(html.includes('account=14050915-0001'),html);
 }
});
test('unreported, reported, rejected and settled bank payments have distinct customer labels',()=>{
 const awaiting=customerPaymentLabel({...order,transferReviewStatus:'NONE'},'fa');
 const reported=customerPaymentLabel({...order,transferReviewStatus:'PENDING'},'fa');
 const rejected=customerPaymentLabel(order,'fa');
 assert.equal(new Set([awaiting,reported,rejected]).size,3);
 const paid={...order,paymentStatus:'PAID'};
 assert.equal(customerPaymentLabel(paid,'fa'),'پرداخت تأیید شده');
 const html=renderToStaticMarkup(React.createElement(CustomerOrders,{locale:'fa',initial:[paid]}));
 assert(!html.includes(order.transferReviewReason));
 assert(html.includes('در انتظار شروع تولید'));
});

test('order heading prioritizes the bank rejection while preserving fulfilment and paid states',()=>{
 assert(customerOrderLabel(order,'fa').includes('تولید متوقف'));
 assert(customerOrderLabel(order,'en').includes('Production on hold'));
 assert(customerOrderLabel({...order,paymentStatus:'PAID'},'fa').includes('در انتظار شروع تولید'));
 assert.equal(customerOrderLabel({...order,status:'CANCELLED'},'fa'),'لغوشده');
});
