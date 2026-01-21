import React from 'react';
import { Printer, Lock, Loader2 } from 'lucide-react';
import { PaymentStatus, SessionStatus } from '@/context/PrintSessionContext';

interface PrintButtonProps {
  paymentStatus: PaymentStatus;
  sessionStatus: SessionStatus;
  hasDocument: boolean;
  amount: number;
  onPrint: () => void;
}

const PrintButton: React.FC<PrintButtonProps> = ({
  paymentStatus,
  sessionStatus,
  hasDocument,
  amount,
  onPrint,
}) => {
  const isPrinting = sessionStatus === 'PRINTED';
  const canPrint = paymentStatus === 'SUCCESS' && hasDocument && !isPrinting;
  const needsPayment = hasDocument && paymentStatus === 'PENDING';

  if (isPrinting) {
    return (
      <button 
        className="kiosk-button-primary w-full flex items-center justify-center gap-3 cursor-wait"
        disabled
      >
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="text-lg">Printing in Progress...</span>
      </button>
    );
  }

  if (!hasDocument) {
    return (
      <button 
        className="kiosk-button-primary w-full flex items-center justify-center gap-3"
        disabled
      >
        <Lock className="w-6 h-6" />
        <span className="text-lg">Upload Document First</span>
      </button>
    );
  }

  if (needsPayment) {
    return (
      <button 
        className="kiosk-button-primary w-full flex items-center justify-center gap-3"
        disabled
      >
        <Lock className="w-6 h-6" />
        <div className="flex flex-col items-center">
          <span className="text-lg">Payment Required</span>
          <span className="text-sm opacity-80">${amount.toFixed(2)}</span>
        </div>
      </button>
    );
  }

  return (
    <button 
      className="kiosk-button-success w-full flex items-center justify-center gap-3"
      onClick={onPrint}
      disabled={!canPrint}
    >
      <Printer className="w-6 h-6" />
      <span className="text-lg">Print Now</span>
    </button>
  );
};

export default PrintButton;
