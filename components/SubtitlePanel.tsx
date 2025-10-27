
import React from 'react';
import { SubtitleBlock } from '../types';

interface SubtitlePanelProps {
    title: string;
    subtitles: SubtitleBlock[];
    isLoading?: boolean;
}

const SubtitlePanel: React.FC<SubtitlePanelProps> = ({ title, subtitles, isLoading }) => {
    return (
        <div className="bg-slate-800/50 p-4 sm:p-6 rounded-2xl shadow-lg h-96 flex flex-col backdrop-blur-sm border border-slate-700">
            <h2 className="text-xl font-bold mb-4 text-slate-300 border-b border-slate-700 pb-2">{title}</h2>
            <div className="overflow-y-auto pr-2 flex-grow">
                {isLoading && subtitles.length === 0 && (
                    <div className="space-y-4 animate-pulse">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="p-3 rounded-lg bg-slate-700">
                                <div className="h-2.5 bg-slate-600 rounded-full w-24 mb-2"></div>
                                <div className="h-2 bg-slate-600 rounded-full w-48"></div>
                            </div>
                        ))}
                    </div>
                )}
                {!isLoading && subtitles.length === 0 && !isLoading && (
                    <div className="flex items-center justify-center h-full text-slate-500">
                        <p>محتوایی برای نمایش وجود ندارد</p>
                    </div>
                )}
                <ul className="space-y-4">
                    {subtitles.map((sub, index) => (
                        <li key={`${sub.id}-${index}`} className="p-3 rounded-lg bg-slate-800 transition-colors duration-200 hover:bg-slate-700/50 animate-fade-in" style={{ animationDelay: `${index * 20}ms` }}>
                            <div className="flex items-baseline gap-4">
                                <span className="text-xs font-mono text-teal-400">{sub.id}</span>
                                <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{sub.text}</p>
                            </div>
                            <p className="text-right text-xs font-mono text-slate-500 mt-1">{sub.time}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

// Add fade-in animation to tailwind config or global style if needed
// For now, let's add it via a style tag in index.html, but ideally in a CSS file.
const style = document.createElement('style');
style.innerHTML = `
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
  opacity: 0;
}
`;
document.head.appendChild(style);


export default SubtitlePanel;
