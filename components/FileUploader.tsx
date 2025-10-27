
import React, { useCallback, useState } from 'react';
import { UploadIcon } from './icons';

interface FileUploaderProps {
    onFileSelect: (file: File) => void;
    fileName: string | null;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, fileName }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onFileSelect(e.dataTransfer.files[0]);
        }
    }, [onFileSelect]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onFileSelect(e.target.files[0]);
        }
    };

    return (
        <div className="flex flex-col gap-2">
            <h3 className="font-semibold text-lg text-slate-200">۱. بارگذاری فایل</h3>
            <div
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={`relative flex flex-col items-center justify-center w-full h-32 px-4 transition-all duration-300 border-2 border-dashed rounded-lg cursor-pointer
                ${isDragging ? 'border-teal-400 bg-slate-700/50' : 'border-slate-600 bg-slate-800 hover:border-slate-500'}`}
            >
                <input
                    type="file"
                    id="file-upload"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleFileChange}
                    accept=".srt"
                />
                <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                    <UploadIcon />
                    <p className="mb-2 text-sm text-slate-400">
                        <span className="font-semibold text-teal-400">اینجا کلیک کنید</span> یا فایل را بکشید و رها کنید
                    </p>
                    <p className="text-xs text-slate-500">فقط فایل SRT</p>
                </div>
            </div>
            {fileName && (
                <div className="mt-2 text-sm text-center text-indigo-300 bg-indigo-900/50 p-2 rounded-md truncate">
                    فایل انتخاب شده: <span className="font-mono">{fileName}</span>
                </div>
            )}
        </div>
    );
};

export default FileUploader;
