import React, { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Smartphone, CheckCircle, ArrowLeft, Printer, FileCheck } from 'lucide-react';
import { usePrintSession } from '@/context/PrintSessionContext';
import FileUploader from '@/components/upload/FileUploader';
import PaymentPanel from '@/components/upload/PaymentPanel';
import PrintConfiguration from '@/components/kiosk/PrintConfiguration';
import PDFStyleViewer from '@/components/shared/PDFStyleViewer';
import { Button } from '@/components/ui/button';

const UploadScreen: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionCode = searchParams.get('session');

  const {
    session,
    loadSessionByCode,
    uploadDocument,
    updateConfiguration,
    confirmPayment,
  } = usePrintSession();

  useEffect(() => {
    if (sessionCode) {
      loadSessionByCode(sessionCode);
    }
  }, [sessionCode]);

  if (!sessionCode) {
    return <InvalidSession navigate={navigate} />;
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading session…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-accent py-4 px-4 shadow-lg sticky top-0 z-10">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Printer className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-white">Upload & Pay</h1>
              <p className="text-xs opacity-80 text-white">Session: {session.sessionId}</p>
            </div>
          </div>

          {session.paymentStatus === 'SUCCESS' && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-success/20 rounded-full">
              <CheckCircle className="w-4 h-4 text-success" />
              <span className="text-xs font-medium text-success">Paid</span>
            </div>
          )}
        </div>
      </header>

      {/* Content */}
      <main className="max-w-lg mx-auto p-4 space-y-6 pb-8">
        {/* Upload */}
        <section>
          <h2 className="text-sm font-semibold mb-3">1. Upload Document</h2>
          <FileUploader onUpload={uploadDocument} currentDocument={session.document} />

          {session.document && (
            <div className="mt-4">
              <FileCheck className="inline mr-2 text-success" />
              <PDFStyleViewer document={session.document} compact />
            </div>
          )}
        </section>

        {/* Config */}
        {session.document && (
          <section className="animate-slideUp">
            <h2 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">2</span>
              Adjust Settings (Optional)
            </h2>
            <div className="kiosk-panel p-4">
              <PrintConfiguration
                configuration={session.configuration}
                onUpdate={updateConfiguration}
                disabled={session.paymentStatus === 'SUCCESS'}
              />
            </div>
          </section>
        )}

        {/* Payment */}
        {session.document && (
          <PaymentPanel
            amount={session.paymentAmount}
            paymentStatus={session.paymentStatus}
            document={session.document}
            configuration={session.configuration}
            onConfirmPayment={confirmPayment}
          />
        )}

        {session.paymentStatus === 'SUCCESS' && (
          <div className="kiosk-panel p-6 text-center">
            <CheckCircle className="mx-auto mb-2 text-success" />
            <p>Return to kiosk and press <strong>Print</strong>.</p>
          </div>
        )}
      </main>
    </div>
  );
};

const InvalidSession = ({ navigate }: any) => (
  <div className="min-h-screen flex items-center justify-center p-4">
    <div className="kiosk-panel p-8 text-center">
      <Smartphone className="mx-auto mb-4 text-destructive" />
      <h1 className="font-bold">Invalid Session</h1>
      <Button onClick={() => navigate('/')} variant="outline">
        <ArrowLeft className="mr-2" /> Go to Kiosk
      </Button>
    </div>
  </div>
);

export default UploadScreen;
