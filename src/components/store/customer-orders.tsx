'use client';
import {useState} from 'react';
import Link from 'next/link';
import {Button} from '@/components/ui/button';
import {formatToman,formatDate,formatNumber} from '@/lib/format';
import {customerPaymentLabel} from '@/lib/customer/payment-status';
import type {CustomerAccount} from '@/lib/customer/types';
import type {Locale} from '@/i18n/routing';
const statuses:Record<string,[string,string]>={PENDING:['در انتظار تأیید پرداخت؛ تولید آغاز نشده','Awaiting payment approval; production has not started'],PREPARING:['در حال آماده‌سازی','Preparing'],SHIPPED:['ارسال‌شده','Shipped'],DELIVERED:['تحویل‌شده','Delivered'],CANCELLED:['لغوشده','Cancelled']};
export function CustomerOrders({locale,initial,totalPages:initialTotal=1}:{locale:Locale;initial:CustomerAccount['orders'];totalPages?:number}){
 const fa=locale==='fa';
 const [snapshot,setSnapshot]=useState({initial,orders:initial,totalPages:initialTotal,page:1});
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 // A server refresh updates page one without replacing a paginated response with stale props.
 if(snapshot.initial!==initial)setSnapshot({...snapshot,initial,...(snapshot.page===1?{orders:initial,totalPages:initialTotal}:{})});
 const {orders,page,totalPages}=snapshot;
 async function load(next:number){
  if(busy)return;setBusy(true);setError('');
  try{const r=await fetch(`/api/customer/orders/?page=${next}`,{cache:'no-store'});if(!r.ok)throw new Error();const d=await r.json();setSnapshot({initial,orders:d.orders,page:d.page,totalPages:d.totalPages});}
  catch{setError(fa?'دریافت سفارش‌ها انجام نشد؛ دوباره تلاش کنید.':'Could not load orders. Please retry.');}finally{setBusy(false);}
 }
 return <section className="rounded-3xl border border-roya-line bg-white p-6 md:p-8">
  <h2 className="text-xl font-bold">{fa?'تاریخچه سفارش‌های من':'My order history'}</h2>
  <p className="mt-3 text-xs leading-6 text-roya-muted">{fa?'سفارش‌های این حساب، شامل خرید برای گیرنده‌های مختلف.':'Orders from this account, including purchases for other recipients.'}</p>
  {orders.map(o=><article key={o.trackingCode} className="mt-5 border-t border-roya-line pt-4">
   <p dir="ltr" className="select-all text-xs">{o.trackingCode}</p>
   <p className="mt-3 text-sm">{formatToman(o.totalToman,locale)} · {formatDate(o.createdAt,locale)}</p>
   <p className="mt-2 text-sm">{o.status==='PENDING'?(o.paymentStatus==='PAID'?(fa?'پرداخت تأیید شده؛ در انتظار شروع تولید':'Payment confirmed; awaiting production'):o.transferReviewStatus==='REJECTED'?(fa?'تولید متوقف تا اصلاح و تأیید پرداخت':'Production on hold until payment is corrected and approved'):statuses.PENDING[fa?0:1]):statuses[o.status]?.[fa?0:1]??o.status}</p>
   <p className="mt-2 text-sm font-semibold text-roya-brown">{customerPaymentLabel(o,locale)}</p>
   {o.paymentStatus!=='PAID'&&o.paymentMethod==='BANK_TRANSFER'&&o.transferReviewStatus==='REJECTED'&&<p role="status" className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-roya-leaf p-4 text-sm leading-7">{fa?'دلیل عدم تأیید: ':'Rejection reason: '}{o.transferReviewReason|| (fa?'برای بررسی با فروشگاه تماس بگیرید.':'Contact the store for details.')}<br/>{fa?'اطلاعات رسید را بررسی و از بخش جزئیات سفارش اصلاح کنید.':'Check your receipt and update it in the order details.'}</p>}
   <Link href={`/${locale}/tracking/?account=${encodeURIComponent(o.trackingCode)}`} className="mt-3 inline-block text-sm text-roya-green underline">{fa?'جزئیات، اعلام واریز و پیگیری سفارش':'Order details, report payment and tracking'}</Link>
  </article>)}
  {!orders.length&&<p className="mt-5 text-sm text-roya-muted">{fa?'هنوز سفارشی ثبت نکرده‌اید.':'You have no orders yet.'}</p>}
  {totalPages>1&&<div className="mt-6 flex flex-wrap items-center gap-3"><Button type="button" variant="secondary" disabled={busy||page<=1} onClick={()=>load(page-1)}>{fa?'قبلی':'Previous'}</Button><span className="text-sm">{formatNumber(page,locale)} / {formatNumber(totalPages,locale)}</span><Button type="button" variant="secondary" disabled={busy||page>=totalPages} onClick={()=>load(page+1)}>{fa?'بعدی':'Next'}</Button></div>}
  {error&&<p role="alert" className="mt-4 text-sm text-roya-brown">{error}</p>}
 </section>;
}
