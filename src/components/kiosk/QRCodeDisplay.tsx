import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Smartphone } from 'lucide-react';

interface QRCodeDisplayProps {
  sessionId: string;
  uploadUrl: string;
}

const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({ sessionId, uploadUrl }) => {
  return (
    <div className="qr-container animate-scaleIn">
      <div className="text-center mb-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-4">
          <Smartphone className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">Scan to Upload</span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border-4 border-accent shadow-lg">
        <QRCodeSVG
          value={uploadUrl}
          size={180}
          level="H"
          includeMargin={false}
          bgColor="#ffffff"
          fgColor="#1a1a2e"
        />
      </div>

      <div className="mt-4 text-center">
        <p className="text-xs text-muted-foreground mb-2">Session ID</p>
        <code className="text-sm font-mono bg-secondary px-3 py-1.5 rounded-lg">
          {sessionId}
        </code>
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-xs text-muted-foreground text-center">
          Or visit: <span className="font-medium text-foreground break-all">{uploadUrl}</span>
        </p>
      </div>
    </div>
  );
};

export default QRCodeDisplay;
