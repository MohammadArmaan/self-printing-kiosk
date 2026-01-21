import React, { useEffect, useRef, useState } from 'react';
import { Printer, RefreshCw } from 'lucide-react';
import { usePrintSession } from '@/context/PrintSessionContext';
import QRCodeDisplay from '@/components/kiosk/QRCodeDisplay';
import SessionTimer from '@/components/kiosk/SessionTimer';
import StatusBadge from '@/components/kiosk/StatusBadge';
import DocumentPreview from '@/components/kiosk/DocumentPreview';
import PrintConfiguration from '@/components/kiosk/PrintConfiguration';
import PrintButton from '@/components/kiosk/PrintButton';
import PrintingLoader from '@/components/kiosk/PrintingLoader';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabaseClient';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const KioskScreen: React.FC = () => {
  const {
    session,
    initializeSession,
    restoreSessionFromDB,
    updateConfiguration,
    startPrinting,
    terminateSession,
    setDocumentFromDB,
    getTimeRemaining,
  } = usePrintSession();

  const [showPrintingLoader, setShowPrintingLoader] = useState(false);
  const printFrameRef = useRef<HTMLIFrameElement | null>(null);
    const navigate = useNavigate();
  

  /* ----------------------------------------
     FETCH UPLOADED DOCUMENT (REALTIME)
  ---------------------------------------- */
  const fetchUploadedDocument = async () => {
    if (!session) return;

    const { data, error } = await supabase
      .from('uploaded_documents')
      .select('*')
      .eq('session_id', session.dbId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return;

    if (!session.document) {
      setDocumentFromDB({
        fileName: data.file_name,
        fileType: data.file_type,
        filePreview: data.file_url,
        pageCount: data.page_count,
        fileSize: data.file_size,
        file: null,
      });
    }
  };

  /* ----------------------------------------
     RESTORE OR CREATE SESSION (ON LOAD)
     🔴 Reload must NOT reset session
  ---------------------------------------- */
  useEffect(() => {
    const restoreOrCreate = async () => {
      const { data } = await supabase
        .from('print_sessions')
        .select('*')
        .in('status', ['ACTIVE', 'PAID'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) restoreSessionFromDB(data);
      else initializeSession();
    };

    restoreOrCreate();
  }, []);

  /* ----------------------------------------
     REALTIME DOCUMENT SYNC
  ---------------------------------------- */
  useEffect(() => {
    if (!session?.dbId) return;

    fetchUploadedDocument();

    const channel = supabase
      .channel(`kiosk-${session.dbId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'uploaded_documents',
          filter: `session_id=eq.${session.dbId}`,
        },
        fetchUploadedDocument
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session?.dbId]);

  /* ----------------------------------------
     SESSION TIMEOUT HANDLER
  ---------------------------------------- */
  useEffect(() => {
    if (!session) return;

    const timer = setInterval(() => {
      if (getTimeRemaining() <= 0) {
        terminateSession();
        initializeSession();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [session]);

  /* ----------------------------------------
     ACTUAL PRINT HANDLER (REAL PRINT)
  ---------------------------------------- */
const handlePrint = async () => {
  if (!session?.document) return;

  setShowPrintingLoader(true);
  await startPrinting();

  const printWindow = window.open(
    session.document.filePreview,
    '_blank',
    'width=1,height=1,top=0,left=0'
  );

  if (!printWindow) {
    setShowPrintingLoader(false);
    toast.error('Please allow popups to print');
    return;
  }

  // Try auto print
  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
  };

  // Auto cleanup
  setTimeout(async () => {
    try {
      printWindow.close();
    } catch {}

    setShowPrintingLoader(false);
    toast.success('✅ Print completed');

    await terminateSession();
    await initializeSession();
    navigate('/kiosk');
  }, 4000);
};


  /* ----------------------------------------
     MANUAL NEW SESSION
  ---------------------------------------- */
  const handleNewSession = async () => {
    await terminateSession();
    await initializeSession();
  };

  /* ----------------------------------------
     LOADING STATE
  ---------------------------------------- */
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Initializing kiosk…</p>
      </div>
    );
  }

  const uploadUrl = `${window.location.origin}/upload?session=${session.sessionId}`;

  /* ----------------------------------------
     UI
  ---------------------------------------- */
  return (
    <div className="min-h-screen bg-background">
      {showPrintingLoader && <PrintingLoader />}

      {/* Hidden iframe for REAL printing */}
      <iframe ref={printFrameRef} style={{ display: 'none' }} />

      {/* Header */}
      <header className="bg-accent py-4 px-6 shadow">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Printer className="w-6 h-6 text-primary" />
            <div>
              <h1 className="text-xl font-bold text-white">Self-Service Printing</h1>
              <p className="text-xs opacity-70 text-white/70">Kiosk Terminal</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <StatusBadge status={session.sessionStatus} />
            <SessionTimer />
            <Button variant="outline" onClick={handleNewSession}>
              <RefreshCw className="w-4 h-4 mr-2" />
              New Session
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto p-6 grid lg:grid-cols-12 gap-6">
        {/* Left */}
        <div className="lg:col-span-5 space-y-6">
          <div className="kiosk-panel p-6">
            <h2 className="font-semibold mb-4">1. Scan QR to Upload</h2>
            <QRCodeDisplay
              sessionId={session.sessionId}
              uploadUrl={uploadUrl}
            />
          </div>

          <div className="kiosk-panel p-6">
            <h2 className="font-semibold mb-4">2. Document Preview</h2>
            <DocumentPreview
              document={session.document}
              configuration={session.configuration}
            />
          </div>
        </div>

        {/* Right */}
        <div className="lg:col-span-7 space-y-6">
          <div className="kiosk-panel p-6">
            <h2 className="font-semibold mb-4">3. Print Settings</h2>
            <PrintConfiguration
              configuration={session.configuration}
              onUpdate={updateConfiguration}
              disabled={!session.document || session.paymentStatus !== 'SUCCESS'}
            />
          </div>

          <div className="kiosk-panel p-6">
            <h2 className="font-semibold mb-4">4. Print</h2>
            <PrintButton
              paymentStatus={session.paymentStatus}
              sessionStatus={session.sessionStatus}
              hasDocument={!!session.document}
              amount={session.paymentAmount}
              onPrint={handlePrint}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default KioskScreen;
