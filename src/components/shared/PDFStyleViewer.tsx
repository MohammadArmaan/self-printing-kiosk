import React, { useState } from 'react';
import { 
  FileText, 
  Image as ImageIcon, 
  FileType, 
  ZoomIn, 
  ZoomOut, 
  ChevronLeft, 
  ChevronRight,
  Maximize2,
  RotateCw,
  Download
} from 'lucide-react';
import { UploadedDocument } from '@/context/PrintSessionContext';
import { Button } from '@/components/ui/button';

interface PDFStyleViewerProps {
  document: UploadedDocument;
  compact?: boolean;
}

const PDFStyleViewer: React.FC<PDFStyleViewerProps> = ({ document, compact = false }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 25, 200));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 25, 50));
  const handlePrevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage(prev => Math.min(prev + 1, document.pageCount));
  const handleRotate = () => setRotation(prev => (prev + 90) % 360);

  const getFileIcon = () => {
    switch (document.fileType) {
      case 'PDF':
        return <FileText className="w-12 h-12 text-destructive" />;
      case 'IMAGE':
        return <ImageIcon className="w-12 h-12 text-primary" />;
      case 'DOCX':
        return <FileType className="w-12 h-12 text-primary" />;
      default:
        return <FileText className="w-12 h-12" />;
    }
  };

  const viewerHeight = compact ? '300px' : '450px';

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden shadow-lg animate-fadeIn">
      {/* Toolbar - PDF Reader Style */}
      <div className="flex items-center justify-between bg-muted/80 px-3 py-2 border-b border-border">
        {/* Left: File info */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <span className="text-sm font-medium truncate">{document.fileName}</span>
        </div>

        {/* Center: Page navigation */}
        <div className="flex items-center gap-1 mx-4">
          <Button 
            variant="ghost" 
            size="icon"
            className="h-8 w-8"
            onClick={handlePrevPage}
            disabled={currentPage <= 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-1 px-2">
            <input
              type="number"
              value={currentPage}
              onChange={(e) => {
                const page = parseInt(e.target.value);
                if (page >= 1 && page <= document.pageCount) {
                  setCurrentPage(page);
                }
              }}
              className="w-10 h-7 text-center text-sm bg-background border border-border rounded"
              min={1}
              max={document.pageCount}
            />
            <span className="text-sm text-muted-foreground">/ {document.pageCount}</span>
          </div>
          <Button 
            variant="ghost" 
            size="icon"
            className="h-8 w-8"
            onClick={handleNextPage}
            disabled={currentPage >= document.pageCount}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Right: Zoom & tools */}
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon"
            className="h-8 w-8"
            onClick={handleZoomOut}
            disabled={zoom <= 50}
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-xs font-medium w-12 text-center">{zoom}%</span>
          <Button 
            variant="ghost" 
            size="icon"
            className="h-8 w-8"
            onClick={handleZoomIn}
            disabled={zoom >= 200}
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
          
          <div className="w-px h-5 bg-border mx-1" />
          
          <Button 
            variant="ghost" 
            size="icon"
            className="h-8 w-8"
            onClick={handleRotate}
          >
            <RotateCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Document Viewport - iframe style */}
      <div 
        className="bg-muted/30 overflow-auto flex items-center justify-center p-4"
        style={{ height: viewerHeight }}
      >
        {document.filePreview ? (
          document.fileType === 'PDF' ? (
            // Render PDF in iframe
            <iframe
                src={`${document.filePreview}#page=${currentPage}&zoom=${zoom}&toolbar=0&navpanes=0&scrollbar=0`}
                className="w-full h-full rounded-lg shadow-2xl"
                style={{ height: viewerHeight, width: '100%' }}
                title={document.fileName}
                scrolling="no"
              />
          ) : document.fileType === 'IMAGE' ? (
            // Render image with zoom and rotation
            <div 
              className="bg-white shadow-2xl rounded-lg overflow-hidden flex items-center justify-center"
              style={{ 
                transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                transformOrigin: 'center center',
                maxWidth: '100%',
                maxHeight: '100%',
              }}
            >
              <img 
                src={document.filePreview} 
                alt={document.fileName}
                className="max-w-full max-h-full object-contain"
                style={{ maxHeight: viewerHeight }}
              />
            </div>
          ) : (
            // DOCX or other - show as embedded object
            <div className="w-full h-full bg-white rounded-lg shadow-2xl flex items-center justify-center">
              <div className="text-center p-8">
                {getFileIcon()}
                <p className="text-sm text-muted-foreground mt-4 font-medium">
                  {document.fileName}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  DOCX preview not available
                </p>
                <p className="text-xs text-muted-foreground">
                  {document.pageCount} page{document.pageCount > 1 ? 's' : ''}
                </p>
              </div>
            </div>
          )
        ) : (
          <div className="text-center p-8 bg-white rounded-lg shadow-2xl">
            {getFileIcon()}
            <p className="text-sm text-muted-foreground mt-4 font-medium">
              No preview available
            </p>
          </div>
        )}
      </div>

      {/* Footer - File details */}
      <div className="flex items-center justify-between bg-muted/50 px-4 py-2 text-xs text-muted-foreground border-t border-border">
        <div className="flex items-center gap-4">
          <span>{document.fileType}</span>
          <span>{document.pageCount} page{document.pageCount > 1 ? 's' : ''}</span>
          <span>{(document.fileSize / 1024).toFixed(1)} KB</span>
        </div>
        <span className="text-primary font-medium">Page {currentPage}</span>
      </div>
    </div>
  );
};

export default PDFStyleViewer;