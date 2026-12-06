import type {Locale} from '@/i18n/routing';

export type CustomerPaymentState={paymentStatus:string;paymentMethod?:string;transferReviewStatus?:string;transferReviewReason?:string|null};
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
