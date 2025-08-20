
import React from 'react';

const BackgroundPattern: React.FC = () => {
    const patternId = "vietnam-pattern";
    const patternColor = "#e6e2d3";

    return (
        <div className="absolute inset-0 w-full h-full opacity-40 overflow-hidden">
            <svg className="w-full h-full">
                <defs>
                    <pattern id={patternId} patternUnits="userSpaceOnUse" width="150" height="150">
                        {/* Simplified representation of Dong Son drum patterns */}
                        {/* Outer circle */}
                        <circle cx="75" cy="75" r="70" stroke={patternColor} strokeWidth="1" fill="none" />
                        {/* Inner circles */}
                        <circle cx="75" cy="75" r="60" stroke={patternColor} strokeWidth="0.5" fill="none" />
                        <circle cx="75" cy="75" r="50" stroke={patternColor} strokeWidth="0.5" fill="none" />
                        
                        {/* Ray lines from center */}
                        {Array.from({ length: 12 }).map((_, i) => (
                            <line
                                key={i}
                                x1="75"
                                y1="75"
                                x2={75 + 45 * Math.cos(i * 2 * Math.PI / 12)}
                                y2={75 + 45 * Math.sin(i * 2 * Math.PI / 12)}
                                stroke={patternColor}
                                strokeWidth="0.5"
                            />
                        ))}

                        {/* Dashed line accent */}
                         <path d="M 120,20 L 140,40" stroke="#fde047" strokeWidth="2" strokeDasharray="4 2" />
                         <path d="M 20,120 L 40,140" stroke="#fde047" strokeWidth="2" strokeDasharray="4 2" />

                         <circle cx="135" cy="90" r="2" fill="#fde047" />
                         <circle cx="95" cy="130" r="2" fill="#fde044" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#${patternId})`} />
            </svg>
        </div>
    );
};

export default BackgroundPattern;
