import React, {
  createContext,
  useContext,
  useState,
  useCallback,
} from 'react';
import { supabase } from '@/lib/supabaseClient';

/* =======================
   TYPES
======================= */

export type SessionStatus = 'ACTIVE' | 'PAID' | 'PRINTED' | 'TERMINATED';
export type PaymentStatus = 'PENDING' | 'SUCCESS';
export type PaperSize = 'A4' | 'A3' | 'A2';
export type Orientation = 'Portrait' | 'Landscape';
export type PrintMode = 'Color' | 'BlackWhite';

export interface UploadedDocument {
  fileName: string;
  fileType: 'PDF' | 'DOCX' | 'IMAGE';
  filePreview: string;
  pageCount: number;
  fileSize: number;
  file: File | null; // only available on upload device
}

export interface PrintConfiguration {
  paperSize: PaperSize;
  orientation: Orientation;
  printMode: PrintMode;
  copies: number;
  width: number;
  height: number;
  scale: number;
}

export interface PrintSession {
  dbId: string;
  sessionId: string;
  sessionStatus: SessionStatus;
  paymentStatus: PaymentStatus;
  paymentAmount: number;
  expiresAt: Date;
  document: UploadedDocument | null;
  configuration: PrintConfiguration;
}

interface PrintSessionContextType {
  session: PrintSession | null;

  initializeSession: () => Promise<void>;
  loadSessionByCode: (code: string) => Promise<boolean>;
  restoreSessionFromDB: (data: any) => void;

  uploadDocument: (doc: UploadedDocument) => Promise<void>;
  setDocumentFromDB: (doc: UploadedDocument) => void;

  updateConfiguration: (config: Partial<PrintConfiguration>) => Promise<void>;
  confirmPayment: () => Promise<void>;

  startPrinting: () => Promise<void>;
  completePrinting: () => Promise<void>;
  terminateSession: () => Promise<void>;

  getTimeRemaining: () => number;
}

/* =======================
   CONSTANTS
======================= */

const defaultConfiguration: PrintConfiguration = {
  paperSize: 'A4',
  orientation: 'Portrait',
  printMode: 'Color',
  copies: 1,
  width: 210,
  height: 297,
  scale: 100,
};

const generateSessionCode = () =>
  `KSK-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase()}`;

/* =======================
   CONTEXT
======================= */

const PrintSessionContext = createContext<PrintSessionContextType | undefined>(
  undefined
);

export const PrintSessionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [session, setSession] = useState<PrintSession | null>(null);

  /* =======================
     CREATE SESSION (KIOSK)
  ======================= */
  const initializeSession = useCallback(async () => {
    const sessionCode = generateSessionCode();

    const { data, error } = await supabase
      .from('print_sessions')
      .insert({
        session_code: sessionCode,
        status: 'ACTIVE',
        payment_status: 'PENDING',
        payment_amount: 0,
        expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      })
      .select()
      .single();

    if (error || !data) {
      console.error('Failed to create session', error);
      return;
    }

    setSession({
      dbId: data.id,
      sessionId: data.session_code,
      sessionStatus: data.status,
      paymentStatus: data.payment_status,
      paymentAmount: data.payment_amount,
      expiresAt: new Date(data.expires_at),
      document: null,
      configuration: { ...defaultConfiguration },
    });
  }, []);

  /* =======================
     LOAD SESSION (MOBILE)
  ======================= */
  const loadSessionByCode = useCallback(async (code: string) => {
    const { data, error } = await supabase
      .from('print_sessions')
      .select('*')
      .eq('session_code', code)
      .single();

    if (error || !data) return false;

    setSession({
      dbId: data.id,
      sessionId: data.session_code,
      sessionStatus: data.status,
      paymentStatus: data.payment_status,
      paymentAmount: data.payment_amount,
      expiresAt: new Date(data.expires_at),
      document: null,
      configuration: { ...defaultConfiguration },
    });

    return true;
  }, []);

  const restoreSessionFromDB = useCallback((data: any) => {
  setSession({
    dbId: data.id,
    sessionId: data.session_code,
    sessionStatus: data.status,
    paymentStatus: data.payment_status,
    paymentAmount: data.payment_amount,
    expiresAt: new Date(data.expires_at),
    document: null,
    configuration: { ...defaultConfiguration },
  });
}, []);

  /* =======================
     UPLOAD DOCUMENT (PHONE)
  ======================= */
  const uploadDocument = useCallback(
    async (doc: UploadedDocument) => {
      if (!session || !doc.file) return;

      const path = `${session.sessionId}/${Date.now()}-${doc.fileName}`;

      await supabase.storage
        .from('documents')
        .upload(path, doc.file, { upsert: true });

      const { data } = supabase.storage
        .from('documents')
        .getPublicUrl(path);

      await supabase.from('uploaded_documents').insert({
        session_id: session.dbId,
        file_name: doc.fileName,
        file_type: doc.fileType,
        page_count: doc.pageCount,
        file_size: doc.fileSize,
        file_url: data.publicUrl,
      });

      const basePrice =
        session.configuration.printMode === 'Color' ? 3 : 1;

      const amount =
        doc.pageCount * basePrice * session.configuration.copies;

      await supabase
        .from('print_sessions')
        .update({ payment_amount: amount })
        .eq('id', session.dbId);

      setSession({
        ...session,
        document: { ...doc, filePreview: data.publicUrl },
        paymentAmount: amount,
      });
    },
    [session]
  );

  /* =======================
     HYDRATE DOCUMENT (KIOSK)
  ======================= */
  const setDocumentFromDB = (doc: UploadedDocument) => {
    setSession(prev => {
      if (!prev) return prev;
      if (prev.document) return prev; // prevent overwrite
      return { ...prev, document: doc };
    });
  };

  /* =======================
     UPDATE CONFIG
  ======================= */
  const updateConfiguration = useCallback(
    async (config: Partial<PrintConfiguration>) => {
      if (!session) return;

      const updated = { ...session.configuration, ...config };

      const sizes = {
        A4: { w: 210, h: 297 },
        A3: { w: 297, h: 420 },
        A2: { w: 420, h: 594 },
      };

      if (config.paperSize) {
        updated.width = sizes[config.paperSize].w;
        updated.height = sizes[config.paperSize].h;
      }

      const basePrice =
        updated.printMode === 'Color' ? 0.5 : 0.25;

      const amount =
        (session.document?.pageCount || 1) *
        basePrice *
        updated.copies;

      await supabase
        .from('print_sessions')
        .update({ payment_amount: amount })
        .eq('id', session.dbId);

      setSession({
        ...session,
        configuration: updated,
        paymentAmount: amount,
      });
    },
    [session]
  );

  /* =======================
     PAYMENT CONFIRM
  ======================= */
  const confirmPayment = useCallback(async () => {
    if (!session) return;

    await supabase
      .from('print_sessions')
      .update({
        payment_status: 'SUCCESS',
        status: 'PAID',
      })
      .eq('id', session.dbId);

    setSession({
      ...session,
      paymentStatus: 'SUCCESS',
      sessionStatus: 'PAID',
    });
  }, [session]);

  /* =======================
     PRINT FLOW
  ======================= */
  const startPrinting = async () => {
    if (!session) return;

    await supabase
      .from('print_sessions')
      .update({ status: 'PRINTED' })
      .eq('id', session.dbId);

    setSession({ ...session, sessionStatus: 'PRINTED' });
  };

  const completePrinting = async () => {
    if (!session) return;

    await supabase
      .from('print_sessions')
      .update({ status: 'TERMINATED' })
      .eq('id', session.dbId);

    setSession(null);
  };

  const terminateSession = async () => {
    if (!session) return;

    await supabase
      .from('print_sessions')
      .update({ status: 'TERMINATED' })
      .eq('id', session.dbId);

    setSession(null);
  };

  const getTimeRemaining = useCallback(() => {
  if (!session) return 0;
  return Math.max(
    0,
    session.expiresAt.getTime() - Date.now()
  );
}, [session]);

  return (
    <PrintSessionContext.Provider
      value={{
        session,
        initializeSession,
        loadSessionByCode,
        restoreSessionFromDB,
        uploadDocument,
        setDocumentFromDB,
        updateConfiguration,
        confirmPayment,
        startPrinting,
        completePrinting,
        terminateSession,
        getTimeRemaining
      }}
    >
      {children}
    </PrintSessionContext.Provider>
  );
};

/* =======================
   HOOK
======================= */

export const usePrintSession = () => {
  const ctx = useContext(PrintSessionContext);
  if (!ctx) {
    throw new Error('usePrintSession must be used inside PrintSessionProvider');
  }
  return ctx;
};
