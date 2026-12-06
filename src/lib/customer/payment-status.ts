import type {Locale} from '@/i18n/routing';

export type CustomerPaymentState={paymentStatus:string;paymentMethod?:string;transferReviewStatus?:string;transferReviewReason?:string|null};
export function customerOrderLabel(order:CustomerPaymentState&{status:string},locale:Locale){
 const fa=locale==='fa';
 if(order.status==='PENDING'){
  if(order.paymentStatus==='PAID')return fa?'پرداخت تأیید شده؛ در انتظار شروع تولید':'Payment confirmed; awaiting production';
  if(order.paymentMethod==='BANK_TRANSFER'&&order.transferReviewStatus==='REJECTED')return fa?'تولید متوقف تا اصلاح و تأیید پرداخت':'Production on hold until payment is corrected and approved';
  return fa?'در انتظار تأیید پرداخت؛ تولید آغاز نشده':'Awaiting payment approval; production has not started';
 }
 return ({PREPARING:fa?'در حال آماده‌سازی':'Preparing',SHIPPED:fa?'ارسال‌شده':'Shipped',DELIVERED:fa?'تحویل‌شده':'Delivered',CANCELLED:fa?'لغوشده':'Cancelled'} as Record<string,string>)[order.status]??order.status;
}
export function customerPaymentLabel(payment:CustomerPaymentState,locale:Locale){
 const fa=locale==='fa';
 if(payment.paymentStatus==='PAID')return fa?'پرداخت تأیید شده':'Payment confirmed';
 if(payment.paymentStatus==='REFUNDED')return fa?'بازپرداخت شده':'Refunded';
 if(payment.paymentMethod==='BANK_TRANSFER'){
  if(payment.transferReviewStatus==='REJECTED')return fa?'عدم دریافت وجه؛ واریز تأیید نشد':'Funds not received; transfer rejected';
  if(payment.transferReviewStatus==='PENDING')return fa?'واریز اعلام شده؛ در انتظار بررسی مدیر':'Transfer reported; awaiting store review';
  return fa?'در انتظار واریز و ثبت اطلاعات پرداخت':'Awaiting transfer and payment details';
 }
 return ({PENDING:fa?'در انتظار تأیید پرداخت':'Awaiting payment confirmation',UNPAID:fa?'پرداخت نشده':'Unpaid',FAILED:fa?'پرداخت ناموفق':'Payment failed'} as Record<string,string>)[payment.paymentStatus]??payment.paymentStatus;
}
