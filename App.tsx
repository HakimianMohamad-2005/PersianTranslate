import React, { useState, useCallback } from 'react';
import { SubtitleBlock, TranslationOptionsState } from './types';
import { parseSrt, buildSrt } from './utils/subtitleUtils';
import { translateSubtitleBatch } from './services/geminiService';
import Header from './components/Header';
import FileUploader from './components/FileUploader';
import SubtitlePanel from './components/SubtitlePanel';
import TranslationOptions from './components/TranslationOptions';
import ProgressBar from './components/ProgressBar';
import { DownloadIcon, TranslateIcon } from './components/icons';

const App: React.FC = () => {
    const [originalSubtitles, setOriginalSubtitles] = useState<SubtitleBlock[]>([]);
    const [translatedSubtitles, setTranslatedSubtitles] = useState<SubtitleBlock[]>([]);
    const [fileName, setFileName] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [progress, setProgress] = useState<number>(0);
    const [error, setError] = useState<string | null>(null);

    const [translationOptions, setTranslationOptions] = useState<TranslationOptionsState>({
        isNative: true,
        isConversational: false,
        isConceptual: false,
    });

    const handleFileChange = (file: File) => {
        if (!file) return;

        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            try {
                const parsed = parseSrt(content);
                setOriginalSubtitles(parsed);
                setTranslatedSubtitles([]);
                setError(null);
                setProgress(0);
            } catch (err) {
                setError('فایل زیرنویس نامعتبر است. لطفاً یک فایل با فرمت SRT صحیح بارگذاری کنید.');
                setOriginalSubtitles([]);
            }
        };
        reader.onerror = () => {
            setError('خطا در خواندن فایل.');
        };
        reader.readAsText(file);
    };

    const handleTranslate = useCallback(async () => {
        if (originalSubtitles.length === 0) return;

        setIsLoading(true);
        setProgress(0);
        setError(null);
        setTranslatedSubtitles([]);

        try {
            const BATCH_SIZE = 20;
            const CONCURRENCY_LIMIT = 5; // Process 5 batches in parallel at a time

            const batches: SubtitleBlock[][] = [];
            for (let i = 0; i < originalSubtitles.length; i += BATCH_SIZE) {
                batches.push(originalSubtitles.slice(i, i + BATCH_SIZE));
            }

            let completedBatchesCount = 0;
            const totalBatches = batches.length;
            const allTranslatedBlocks: SubtitleBlock[] = [];

            for (let i = 0; i < totalBatches; i += CONCURRENCY_LIMIT) {
                const chunk = batches.slice(i, i + CONCURRENCY_LIMIT);

                const promises = chunk.map(batch =>
                    translateSubtitleBatch(batch.map(b => b.text).join('\n\n'), translationOptions)
                        .then(translatedBatchText => {
                            const translatedTexts = translatedBatchText.split(/\n\s*\n/);
                            return batch.map((originalBlock, index) => ({
                                ...originalBlock,
                                text: translatedTexts[index] || "[ترجمه نشد]",
                            }));
                        })
                        .catch(err => {
                            console.error("A batch failed to translate:", err);
                            return batch.map(b => ({ ...b, text: `[خطا در ترجمه]` }));
                        })
                        .finally(() => {
                            completedBatchesCount++;
                            setProgress(Math.round((completedBatchesCount / totalBatches) * 100));
                        })
                );
                
                const translatedChunks = await Promise.all(promises);

                for (const blocks of translatedChunks) {
                    allTranslatedBlocks.push(...blocks);
                }
                
                allTranslatedBlocks.sort((a, b) => a.id - b.id);
                setTranslatedSubtitles([...allTranslatedBlocks]);
            }
        } catch (err) {
            console.error(err);
            setError('یک خطای غیرمنتظره در فرآیند ترجمه رخ داد.');
        } finally {
            setIsLoading(false);
            setProgress(100);
        }
    }, [originalSubtitles, translationOptions]);


    const handleDownload = () => {
        if (translatedSubtitles.length === 0) return;
        const srtContent = buildSrt(translatedSubtitles);
        const blob = new Blob([srtContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const newFileName = fileName.replace('.srt', '_persian.srt');
        link.download = newFileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };


    return (
        <div className="bg-slate-900 text-slate-200 min-h-screen flex flex-col items-center p-4 sm:p-6 lg:p-8 transition-colors duration-500">
            <div className="w-full max-w-7xl mx-auto">
                <Header />

                <main className="mt-8 flex flex-col gap-8">
                    <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg backdrop-blur-sm border border-slate-700">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                           <div className="lg:col-span-1">
                             <FileUploader onFileSelect={handleFileChange} fileName={fileName} />
                           </div>
                           <div className="lg:col-span-2">
                            <TranslationOptions options={translationOptions} setOptions={setTranslationOptions} />
                           </div>
                        </div>
                        <div className="mt-6 flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={handleTranslate}
                                disabled={isLoading || originalSubtitles.length === 0}
                                className="w-full sm:w-auto flex-grow flex items-center justify-center gap-3 px-6 py-3 bg-teal-500 text-white font-bold rounded-lg shadow-lg hover:bg-teal-400 transition-all duration-300 disabled:bg-slate-600 disabled:cursor-not-allowed disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-slate-900"
                            >
                                <TranslateIcon />
                                {isLoading ? 'در حال ترجمه...' : 'ترجمه کن'}
                            </button>
                            {translatedSubtitles.length > 0 && !isLoading && (
                                <button
                                    onClick={handleDownload}
                                    className="w-full sm:w-auto flex-grow flex items-center justify-center gap-3 px-6 py-3 bg-indigo-500 text-white font-bold rounded-lg shadow-lg hover:bg-indigo-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900"
                                >
                                    <DownloadIcon />
                                    <span>دانلود زیرنویس ترجمه‌شده</span>
                                </button>
                            )}
                        </div>
                        {isLoading && <ProgressBar progress={progress} />}
                        {error && <div className="mt-4 text-center text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</div>}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <SubtitlePanel title="متن ترجمه شده (فارسی)" subtitles={translatedSubtitles} isLoading={isLoading} />
                        <SubtitlePanel title="متن اصلی" subtitles={originalSubtitles} />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default App;
