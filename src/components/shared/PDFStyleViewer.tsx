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
  Download,
  Image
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
        return <FileText className="w-12 h-12 text-red-500" />;
      case 'IMAGE':
        return <Image className="w-12 h-12 text-blue-500" />;
      case 'DOCX':
        return <FileType className="w-12 h-12 text-blue-600" />;
      default:
        return <FileText className="w-12 h-12" />;
    }
  };

  const viewerHeight = compact ? '300px' : '450px';

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-lg">
      {/* Toolbar */}
      <div className="flex items-center justify-between bg-gray-50 px-3 py-2 border-b border-gray-200">
        {/* Left: File info */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <FileText className="w-4 h-4 text-gray-500 flex-shrink-0" />
          <span className="text-sm font-medium truncate text-gray-900">{document.fileName}</span>
        </div>

        {/* Center: Page navigation */}
        {(document.fileType === 'PDF' || document.fileType === 'DOCX') && document.pageCount > 1 && (
          <div className="flex items-center gap-1 mx-4">
            <button
              className="h-8 w-8 flex items-center justify-center hover:bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handlePrevPage}
              disabled={currentPage <= 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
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
                className="w-10 h-7 text-center text-sm bg-white border border-gray-300 rounded"
                min={1}
                max={document.pageCount}
              />
              <span className="text-sm text-gray-500">/ {document.pageCount}</span>
            </div>
            <button
              className="h-8 w-8 flex items-center justify-center hover:bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleNextPage}
              disabled={currentPage >= document.pageCount}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Right: Zoom & tools */}
        <div className="flex items-center gap-1">
          <button
            className="h-8 w-8 flex items-center justify-center hover:bg-gray-200 rounded disabled:opacity-50"
            onClick={handleZoomOut}
            disabled={zoom <= 50}
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-medium w-12 text-center">{zoom}%</span>
          <button
            className="h-8 w-8 flex items-center justify-center hover:bg-gray-200 rounded disabled:opacity-50"
            onClick={handleZoomIn}
            disabled={zoom >= 200}
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="w-px h-5 bg-gray-300 mx-1" />
          <button
            className="h-8 w-8 flex items-center justify-center hover:bg-gray-200 rounded"
            onClick={handleRotate}
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Document Viewport */}
      <div
        className="bg-gray-100 overflow-hidden flex items-center justify-center p-4"
        style={{ height: viewerHeight }}
      >
        {document.filePreview ? (
          document.fileType === 'PDF' ? (
            <div className="w-full h-full flex items-center justify-center">
              <iframe
                src={`${document.filePreview}#page=${currentPage}&zoom=${zoom}&toolbar=0`}
                className="bg-white shadow-2xl rounded"
                style={{
                  width: `${zoom}%`,
                  height: '100%',
                  maxWidth: '100%',
                  border: 'none'
                }}
                title={document.fileName}
              />
            </div>
          ) : document.fileType === 'IMAGE' ? (
            <div
              className="flex items-center justify-center"
              style={{
                transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                transformOrigin: 'center center',
                transition: 'transform 0.2s ease',
              }}
            >
              <img
                src={document.filePreview}
                alt={document.fileName}
                className="max-w-full max-h-full object-contain shadow-2xl rounded"
                style={{
                  maxHeight: `calc(${viewerHeight} - 2rem)`,
                  maxWidth: '100%'
                }}
              />
            </div>
          ) : (
            <div className="w-full h-full bg-white rounded-lg shadow-2xl flex items-center justify-center">
              <div className="text-center p-8">
                {getFileIcon()}
                <p className="text-sm text-gray-600 mt-4 font-medium">
                  {document.fileName}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  DOCX preview not available
                </p>
                <p className="text-xs text-gray-500">
                  {document.pageCount} page{document.pageCount > 1 ? 's' : ''}
                </p>
              </div>
            </div>
          )
        ) : (
          <div className="text-center p-8 bg-white rounded-lg shadow-2xl">
            {getFileIcon()}
            <p className="text-sm text-gray-600 mt-4 font-medium">
              No preview available
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between bg-gray-50 px-4 py-2 text-xs text-gray-500 border-t border-gray-200">
        <div className="flex items-center gap-4">
          <span>{document.fileType}</span>
          <span>{document.pageCount} page{document.pageCount > 1 ? 's' : ''}</span>
          <span>{(document.fileSize / 1024).toFixed(1)} KB</span>
        </div>
        <span className="text-blue-600 font-medium">Page {currentPage}</span>
      </div>
    </div>
  );
};

export default PDFStyleViewer;