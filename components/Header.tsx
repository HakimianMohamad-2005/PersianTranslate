
import React from 'react';
import { LogoIcon } from './icons';

const Header: React.FC = () => {
    return (
        <header className="text-center py-4">
            <div className="flex items-center justify-center gap-4">
                <div className="text-teal-400">
                  <LogoIcon />
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-indigo-400">
                    مترجم زیرنویس هوشمند
                </h1>
            </div>
            <p className="mt-3 text-lg text-slate-400">
                فایل زیرنویس خود را با قدرت هوش مصنوعی به فارسی ترجمه کنید
            </p>
        </header>
    );
};

export default Header;
