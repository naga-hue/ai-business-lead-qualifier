import React from 'react';

interface WelcomeProps {
    onGetStarted: () => void;
}

const FeatureIcon: React.FC<{ icon: React.ReactNode }> = ({ icon }) => (
    <div className="flex-shrink-0 h-12 w-12 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
        {icon}
    </div>
);

const StepNumber: React.FC<{ number: string }> = ({ number }) => (
    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-indigo-400">
        {number}
    </div>
);

export const Welcome: React.FC<WelcomeProps> = ({ onGetStarted }) => {
    return (
        <div className="max-w-3xl mx-auto text-center animate-fade-in-up">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Welcome to the AI Lead Qualifier</h2>
            <p className="mt-4 text-lg text-slate-400">
                Turn a simple Google search into a powerful, automated list of qualified business leads.
            </p>

            <div className="mt-10 text-left space-y-6">
                 <div className="flex items-start gap-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
                    <StepNumber number="1" />
                    <div>
                        <h3 className="font-semibold text-white">Define Your Search</h3>
                        <p className="text-slate-400">Provide a product, business category, and location to target the right companies.</p>
                    </div>
                </div>
                 <div className="flex items-start gap-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
                    <StepNumber number="2" />
                    <div>
                        <h3 className="font-semibold text-white">Initiate Live Analysis</h3>
                        <p className="text-slate-400">The app performs a live search and begins analyzing each website's content in real-time.</p>
                    </div>
                </div>
                 <div className="flex items-start gap-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
                    <StepNumber number="3" />
                    <div>
                        <h3 className="font-semibold text-white">Qualify & Enrich</h3>
                        <p className="text-slate-400">Gemini AI classifies each company, identifying qualified leads which you can then enrich with CRM and Apollo.io data.</p>
                    </div>
                </div>
            </div>

            <div className="mt-10">
                <button
                    onClick={onGetStarted}
                    className="w-full sm:w-auto inline-flex items-center justify-center py-3 px-8 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500 transition-all duration-200 transform hover:scale-105"
                >
                    Get Started
                </button>
            </div>
        </div>
    );
};