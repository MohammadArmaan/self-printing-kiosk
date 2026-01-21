import React from 'react';
import { Upload } from 'lucide-react';
import { UploadedDocument, PrintConfiguration } from '@/context/PrintSessionContext';
import PDFStyleViewer from '@/components/shared/PDFStyleViewer';

interface DocumentPreviewProps {
  document: UploadedDocument | null;
  configuration: PrintConfiguration;
}

const DocumentPreview: React.FC<DocumentPreviewProps> = ({ document, configuration }) => {
  if (!document) {
    return (
      <div className="preview-container h-[400px] animate-fadeIn">
        <div className="text-center text-muted-foreground">
          <Upload className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No Document Uploaded</p>
          <p className="text-sm mt-1">Scan the QR code to upload your file</p>
        </div>
      </div>
    );
  }

  return <PDFStyleViewer document={document} />;
};

export default DocumentPreview;
