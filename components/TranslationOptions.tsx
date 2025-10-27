
import React from 'react';
import { TranslationOptionsState } from '../types';
import { CheckIcon } from './icons';

interface TranslationOptionsProps {
    options: TranslationOptionsState;
    setOptions: React.Dispatch<React.SetStateAction<TranslationOptionsState>>;
}

const Checkbox: React.FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void; description: string;}> = ({ label, checked, onChange, description }) => {
    return (
        <label className="flex items-start p-4 rounded-lg cursor-pointer transition-colors duration-200 bg-slate-800 hover:bg-slate-700/50 border border-slate-700">
            <div className="flex items-center h-6">
                 <input 
                    type="checkbox" 
                    checked={checked} 
                    onChange={e => onChange(e.target.checked)} 
                    className="sr-only"
                 />
                 <div className={`w-5 h-5 rounded flex items-center justify-center transition-all duration-200 ${checked ? 'bg-teal-500' : 'bg-slate-600 border border-slate-500'}`}>
                     {checked && <CheckIcon />}
                 </div>
            </div>
            <div className="mr-3 text-sm">
                <div className="font-semibold text-slate-200">{label}</div>
                <p className="text-slate-400">{description}</p>
            </div>
        </label>
    );
};


const TranslationOptions: React.FC<TranslationOptionsProps> = ({ options, setOptions }) => {
    const handleOptionChange = (option: keyof TranslationOptionsState, value: boolean) => {
        setOptions(prev => ({ ...prev, [option]: value }));
    };

    return (
        <div className="flex flex-col gap-2">
            <h3 className="font-semibold text-lg text-slate-200 mb-2">۲. تنظیمات ترجمه</h3>
            <div className="flex flex-col gap-3">
                <Checkbox
                    label="ترجمه به زبان فارسی بومی ایرانی"
                    checked={options.isNative}
                    onChange={checked => handleOptionChange('isNative', checked)}
                    description="استفاده از واژگان و اصطلاحات رایج در ایران."
                />
                <Checkbox
                    label="ترجمه به صورت محاوره‌ای و گفتاری"
                    checked={options.isConversational}
                    onChange={checked => handleOptionChange('isConversational', checked)}
                    description="ترجمه به سبکی نزدیک به زبان گفتاری روزمره."
                />
                <Checkbox
                    label="ترجمه به صورت مفهومی"
                    checked={options.isConceptual}
                    onChange={checked => handleOptionChange('isConceptual', checked)}
                    description="تمرکز بر انتقال معنا و حس به جای ترجمه کلمه به کلمه."
                />
            </div>
        </div>
    );
};

export default TranslationOptions;
