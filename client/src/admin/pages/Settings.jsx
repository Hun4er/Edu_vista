import { Settings as SettingsIcon } from 'lucide-react';

const Settings = () => {
    return (
        <div className="p-4 sm:p-6 lg:p-8 w-full">
            <div className="max-w-7xl mx-auto text-center py-20">
                <div className="w-16 h-16 bg-gray-100 text-gray-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <SettingsIcon className="w-8 h-8" />
                </div>
                <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Platform Settings</h1>
                <p className="text-gray-500">Global Admin configuration tools placeholder.</p>
            </div>
        </div>
    );
};

export default Settings;
