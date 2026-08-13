interface LogoProps {
    className?: string;
    showText?: boolean;
    dark?: boolean;
}

export default function Logo({ className = "h-8", showText = true, dark = false }: LogoProps) {
    return (
        <div className={`flex items-center gap-3 ${className}`}>
            <div className="relative w-12 h-12 flex-shrink-0 flex items-center justify-center">
                {/* Brand Logo SVG - Precise recreation of user-provided asset */}
                <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Heart Outline - Deep Blue */}
                    <path 
                        d="M50 88L44.5 83C25 63 10 50 10 34C10 21 21 10 34 10C41 10 48 13.5 50 19.5C52 13.5 59 10 66 10C79 10 90 21 90 34C90 50 76 63 55.5 83L50 88Z" 
                        stroke={dark ? '#60a5fa' : '#1e3a8a'} 
                        strokeWidth="6"
                        strokeLinecap="round"
                    />
                    
                    {/* Sound Waves (Left) - Teal */}
                    <rect x="25" y="42" width="3" height="12" rx="1.5" fill="#2dd4bf" />
                    <rect x="31" y="38" width="3" height="20" rx="1.5" fill="#2dd4bf" />
                    <rect x="37" y="44" width="3" height="8" rx="1.5" fill="#2dd4bf" />
                    
                    {/* Stylized Ear (Center) - Blue */}
                    <path 
                        d="M50 32c-5.5 0-10 4.5-10 10c0 4 3 8 7 8c1 0 1.5-0.5 1.5-1.5s-4-2-4-6.5c0-3.5 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5c0 4-4.5 6.5-4.5 9c0 2 1 3 2.5 3c5 0 8.5-4 8.5-9c0-6.5-5.5-13-12-13z" 
                        fill="#2563eb"
                    />
                    
                    {/* Pulse Line (Right) - Teal */}
                    <path 
                        d="M62 48h6l3-8l4 16l4-8h6" 
                        stroke="#2dd4bf" 
                        strokeWidth="4" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                    />
                </svg>
            </div>
            
            {showText && (
                <div className="flex flex-col leading-none">
                    <span className={`font-black text-2xl tracking-tighter ${dark ? 'text-white' : 'text-[#2563eb]'}`}>
                        HearSafe
                    </span>
                    <span className={`text-[9px] font-bold uppercase tracking-[0.1em] mt-1 ${dark ? 'text-blue-200/70' : 'text-gray-600'}`}>
                        Early Detection Saves Futures
                    </span>
                </div>
            )}
        </div>
    );
}
