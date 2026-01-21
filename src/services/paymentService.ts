import { supabase } from '@/lib/supabaseClient';

export async function createPayment(
  sessionDbId: string,
  amount: number
) {
  const { data, error } = await supabase
    .from('payments')
    .insert({
      session_id: sessionDbId,
      amount,
      status: 'CREATED',
      currency: 'INR',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function markPaymentSuccess(
  paymentId: string,
  razorpayData: any
) {
  await supabase
    .from('payments')
    .update({
      status: 'SUCCESS',
      razorpay_payment_id: razorpayData.payment_id,
      razorpay_signature: razorpayData.signature,
      gateway_response: razorpayData,
    })
    .eq('id', paymentId);
}
