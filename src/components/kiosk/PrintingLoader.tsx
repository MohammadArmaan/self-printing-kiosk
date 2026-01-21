import React, { useState, useEffect } from 'react';
import { Printer, CheckCircle, FileText, Loader2 } from 'lucide-react';

interface PrintingLoaderProps {
  onComplete: () => void;
}

const PrintingLoader: React.FC<PrintingLoaderProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<'preparing' | 'printing' | 'complete'>('preparing');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate printing process
    const prepareTimer = setTimeout(() => setStage('printing'), 2000);
    
    return () => clearTimeout(prepareTimer);
  }, []);

  useEffect(() => {
    if (stage === 'printing') {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setStage('complete');
            return 100;
          }
          return prev + 10;
        });
      }, 300);

      return () => clearInterval(interval);
    }
  }, [stage]);

  useEffect(() => {
    if (stage === 'complete') {
      const completeTimer = setTimeout(onComplete, 2000);
      return () => clearTimeout(completeTimer);
    }
  }, [stage, onComplete]);

  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
      <div className="kiosk-panel p-12 max-w-md w-full mx-4 text-center">
        {stage === 'preparing' && (
          <div className="animate-slideUp">
            <div className="w-24 h-24 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center">
              <FileText className="w-12 h-12 text-primary animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Preparing Document</h2>
            <p className="text-muted-foreground">Setting up your print job...</p>
            <Loader2 className="w-8 h-8 mx-auto mt-6 text-primary animate-spin" />
          </div>
        )}

        {stage === 'printing' && (
          <div className="animate-slideUp">
            <div className="w-24 h-24 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center">
              <Printer className="w-12 h-12 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Printing in Progress</h2>
            <p className="text-muted-foreground mb-6">Please wait while your document prints...</p>
            
            <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-muted-foreground mt-2">{progress}% complete</p>
          </div>
        )}

        {stage === 'complete' && (
          <div className="animate-scaleIn">
            <div className="w-24 h-24 mx-auto mb-6 bg-success/10 rounded-full flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-success" />
            </div>
            <h2 className="text-2xl font-bold mb-2 text-success">Print Complete!</h2>
            <p className="text-muted-foreground">
              Please collect your document from the printer.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PrintingLoader;
