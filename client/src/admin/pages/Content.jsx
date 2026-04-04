import { FileText } from 'lucide-react';

const Content = () => {
    return (
        <div className="p-4 sm:p-6 lg:p-8 w-full">
            <div className="max-w-7xl mx-auto text-center py-20">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8" />
                </div>
                <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Content Management</h1>
                <p className="text-gray-500">Site-wide content editing (CMS) capabilities will be added here. Placeholder constructed for routing.</p>
            </div>
        </div>
    );
};

export default Content;
