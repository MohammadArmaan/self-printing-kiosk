import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePrintSession } from '@/context/PrintSessionContext';

const Index: React.FC = () => {
  const navigate = useNavigate();
  const { initializeSession, terminateSession } = usePrintSession();

  const handleStartPrinting = async () => {
    // 🔥 Ensure a clean new session every time
    await terminateSession();     // safe even if no session exists
    await initializeSession();    // create fresh session
    navigate('/kiosk');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="kiosk-panel p-10 max-w-md w-full text-center space-y-6 animate-scaleIn">
        {/* Icon */}
        <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
          <Printer className="w-10 h-10 text-primary" />
        </div>

        {/* Title */}
        <div>
          <h1 className="text-2xl font-bold">Self-Service Printing</h1>
          <p className="text-muted-foreground mt-1">
            Scan, upload, pay, and print securely
          </p>
        </div>

        {/* CTA */}
        <Button
          className="w-full h-14 text-lg kiosk-button-primary"
          onClick={handleStartPrinting}
        >
          Start Printing
        </Button>

        {/* Helper text */}
        <p className="text-xs text-muted-foreground">
          Tap to begin a new printing session
        </p>
      </div>
    </div>
  );
};

export default Index;
