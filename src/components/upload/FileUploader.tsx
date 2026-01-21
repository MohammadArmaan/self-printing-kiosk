import React, { useCallback, useState } from 'react';
import { Upload, FileText, Image as ImageIcon, FileType, X, AlertCircle } from 'lucide-react';
import { UploadedDocument } from '@/context/PrintSessionContext';
import { Button } from '@/components/ui/button';

interface FileUploaderProps {
  onUpload: (document: UploadedDocument) => void;
  currentDocument: UploadedDocument | null;
}

const ACCEPTED_TYPES = {
  'application/pdf': 'PDF',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'image/jpeg': 'IMAGE',
  'image/png': 'IMAGE',
  'image/webp': 'IMAGE',
} as const;

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const FileUploader: React.FC<FileUploaderProps> = ({ onUpload, currentDocument }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback(async (file: File) => {
    setError(null);

    // Validate file type
    const fileType = ACCEPTED_TYPES[file.type as keyof typeof ACCEPTED_TYPES];
    if (!fileType) {
      setError('Unsupported file type. Please upload PDF, DOCX, or image files.');
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      setError('File too large. Maximum size is 10MB.');
      return;
    }

    // Generate preview - create object URL for all file types
    const preview = URL.createObjectURL(file);
    let pageCount = 1;

    if (fileType === 'PDF') {
      // For PDFs, we estimate page count (in production, use PDF.js)
      pageCount = Math.max(1, Math.floor(file.size / 50000)); // Rough estimate
    } else if (fileType === 'DOCX') {
      pageCount = Math.max(1, Math.floor(file.size / 20000)); // Rough estimate
    }

    const uploadedDoc: UploadedDocument = {
      fileName: file.name,
      fileType,
      filePreview: preview,
      pageCount,
      fileSize: file.size,
      file,
    };

    onUpload(uploadedDoc);
  }, [onUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'PDF':
        return <FileText className="w-8 h-8 text-destructive" />;
      case 'IMAGE':
        return <ImageIcon className="w-8 h-8 text-primary" />;
      case 'DOCX':
        return <FileType className="w-8 h-8 text-primary" />;
      default:
        return <FileText className="w-8 h-8" />;
    }
  };

  if (currentDocument) {
    return (
      <div className="kiosk-panel p-6 animate-slideUp">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Uploaded Document</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onUpload(null as any)}
            className="text-muted-foreground hover:text-destructive"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="flex items-center gap-4 p-4 bg-secondary/50 rounded-lg">
          {currentDocument.filePreview ? (
            <img 
              src={currentDocument.filePreview} 
              alt="Preview"
              className="w-16 h-16 object-cover rounded-lg"
            />
          ) : (
            <div className="w-16 h-16 bg-secondary rounded-lg flex items-center justify-center">
              {getFileIcon(currentDocument.fileType)}
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{currentDocument.fileName}</p>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span>{currentDocument.fileType}</span>
              <span>•</span>
              <span>{currentDocument.pageCount} page{currentDocument.pageCount > 1 ? 's' : ''}</span>
              <span>•</span>
              <span>{(currentDocument.fileSize / 1024).toFixed(1)} KB</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ${
          isDragging 
            ? 'border-primary bg-primary/5 scale-[1.02]' 
            : 'border-border hover:border-primary/50'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept=".pdf,.docx,.jpg,.jpeg,.png,.webp"
          onChange={handleFileSelect}
        />
        
        <div className="space-y-4">
          <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center transition-colors ${
            isDragging ? 'bg-primary/20' : 'bg-secondary'
          }`}>
            <Upload className={`w-10 h-10 transition-colors ${
              isDragging ? 'text-primary' : 'text-muted-foreground'
            }`} />
          </div>
          
          <div>
            <label 
              htmlFor="file-upload"
              className="text-lg font-semibold text-primary cursor-pointer hover:underline"
            >
              Click to upload
            </label>
            <span className="text-muted-foreground"> or drag and drop</span>
          </div>
          
          <p className="text-sm text-muted-foreground">
            PDF, DOCX, or Images (max 10MB)
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg animate-fadeIn">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
