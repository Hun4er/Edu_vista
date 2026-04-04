const Loader = () => {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="relative">
                <div className="w-12 h-12 rounded-full border-[3px] border-primary-200 border-t-primary-600 animate-spin" />
                <div className="absolute inset-0 w-12 h-12 rounded-full border-[3px] border-transparent border-b-accent-400 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
            </div>
        </div>
    );
};

export default Loader;
