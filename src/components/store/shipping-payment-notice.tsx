export function ShippingPaymentNotice({locale}: {locale: string}) {
  return <p className="my-4 rounded-xl bg-roya-leaf p-4 text-sm leading-7">
    {locale === 'fa'
      ? 'هزینهٔ ارسال به عهدهٔ خریدار است و هنگام تحویل، جداگانه به پیک پرداخت می‌شود. مبلغ پرداختی سایت شامل محصولات پس از تخفیف است؛ کرایه بر اساس مسیر و تعرفهٔ پیک هنگام ارسال مشخص می‌شود.'
      : 'The buyer covers delivery. The recipient pays the courier separately on arrival. Your website payment covers products after discounts; the delivery fare is determined by the route and courier tariff at dispatch.'}
  </p>;
}
