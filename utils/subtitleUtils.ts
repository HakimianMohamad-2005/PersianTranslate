
import { SubtitleBlock } from '../types';

export const parseSrt = (srtContent: string): SubtitleBlock[] => {
    const blocks = srtContent.trim().split(/\n\s*\n/);
    return blocks.map(block => {
        const lines = block.split('\n');
        if (lines.length < 3) {
            // This might not be a valid block, skipping
            return null;
        }
        const id = parseInt(lines[0], 10);
        const time = lines[1];
        const text = lines.slice(2).join('\n');
        
        if (isNaN(id) || !time.includes('-->')) {
            return null;
        }

        return { id, time, text };
    }).filter((b): b is SubtitleBlock => b !== null);
};

export const buildSrt = (subtitles: SubtitleBlock[]): string => {
    return subtitles.map(sub => {
        return `${sub.id}\n${sub.time}\n${sub.text}`;
    }).join('\n\n');
};
