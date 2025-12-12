import React, { useCallback } from 'react';
import { Upload, FileSpreadsheet, Loader2 } from 'lucide-react';
import { parseFile } from '../services/excelService';
import { StudySet } from '../types';

interface FileUploadProps {
  onSetCreated: (set: StudySet) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onSetCreated }) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    try {
      // Dynamic import check for xlsx would be here in a real build environment if not global
      // Assuming XLSX is available or bundled
      const newSet = await parseFile(file);
      onSetCreated(newSet);
    } catch (e) {
      console.error(e);
      setError("Failed to parse file. Please ensure it is a valid Excel (.xlsx, .xls) or CSV file with at least two columns.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        processFile(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
        isDragging ? 'border-brand-500 bg-brand-50' : 'border-gray-300 hover:border-brand-400 hover:bg-gray-50'
      }`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => document.getElementById('fileInput')?.click()}
    >
      <input 
        type="file" 
        id="fileInput" 
        className="hidden" 
        accept=".xlsx, .xls, .csv" 
        onChange={handleFileChange}
      />
      
      {isProcessing ? (
        <div className="flex flex-col items-center justify-center py-4">
            <Loader2 className="w-10 h-10 text-brand-600 animate-spin mb-3" />
            <p className="text-gray-600 font-medium">Processing your learning set...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-4">
            <div className="bg-brand-100 p-4 rounded-full mb-4">
                <FileSpreadsheet className="w-8 h-8 text-brand-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Import Flashcards</h3>
            <p className="text-sm text-gray-500 max-w-sm mb-4">
                Drag and drop your Excel or CSV file here. 
                <br/>Column A: Term (English), Column B: Definition (Chinese).
            </p>
            <button className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors">
                Select File
            </button>
            {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
        </div>
      )}
    </div>
  );
};

export default FileUpload;