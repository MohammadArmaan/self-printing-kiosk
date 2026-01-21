import React, { useState } from 'react';
import { CreditCard, CheckCircle, IndianRupee } from 'lucide-react';
import { PaymentStatus, PrintConfiguration, UploadedDocument } from '@/context/PrintSessionContext';
import { Button } from '@/components/ui/button';

interface PaymentPanelProps {
  amount: number; // INR
  paymentStatus: PaymentStatus;
  document: UploadedDocument | null;
  configuration: PrintConfiguration;
  onConfirmPayment: () => Promise<void>;
}

const PaymentPanel: React.FC<PaymentPanelProps> = ({
  amount,
  paymentStatus,
  document,
  configuration,
  onConfirmPayment,
}) => {
  const [loading, setLoading] = useState(false);

  if (!document) return null;

  if (paymentStatus === 'SUCCESS') {
    return (
      <div className="kiosk-panel p-6 text-center border border-success/20 bg-success/5">
        <CheckCircle className="mx-auto text-success mb-2" />
        <p className="font-semibold text-success">Payment Successful</p>
        <p className="text-sm text-muted-foreground mt-1">
          You can now print at the kiosk
        </p>
      </div>
    );
  }

  const openRazorpay = async () => {
    if (!(window as any).Razorpay) {
      alert('Payment service not loaded. Please refresh.');
      return;
    }

    setLoading(true);

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: Math.round(amount * 100), // ✅ INR → paise
      currency: 'INR',
      name: 'Self-Service Printing',
      description: 'Print Job Payment',
      handler: async () => {
        await onConfirmPayment();
        setLoading(false);
      },
      theme: { color: '#2563eb' },
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
    setLoading(false);
  };

  return (
    <div className="kiosk-panel p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-2 font-semibold">
        <IndianRupee className="w-5 h-5" />
        Payment Summary
      </div>

      {/* Breakdown */}
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Pages</span>
          <span>{document.pageCount} × {configuration.copies}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-muted-foreground">Print Mode</span>
          <span>{configuration.printMode === 'Color' ? 'Color' : 'B&W'}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-muted-foreground">Paper Size</span>
          <span>{configuration.paperSize}</span>
        </div>
      </div>

      {/* Total */}
      <div className="flex justify-between items-center pt-4 border-t">
        <span className="font-semibold text-lg">Total</span>
        <span className="text-2xl font-bold text-primary">₹{amount.toFixed(2)}</span>
      </div>

      {/* Pay button */}
      <Button
        className="w-full h-14 text-lg kiosk-button-primary"
        onClick={openRazorpay}
        disabled={loading}
      >
        <CreditCard className="mr-2" />
        {loading ? 'Processing…' : `Pay ₹${amount.toFixed(2)}`}
      </Button>

      <p className="text-xs text-center text-muted-foreground">
        Secure payment powered by Razorpay
      </p>
    </div>
  );
};

export default PaymentPanel;
