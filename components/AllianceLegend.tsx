
import React from 'react';
import { Alliance } from '../types';
import { ALLIANCE_DATA } from '../constants';

const FactionIcon: React.FC<{alliance: Alliance}> = ({alliance}) => {
    const info = ALLIANCE_DATA[alliance];
    const iconColor = info.iconColor.replace('text-', ''); // Hacky way to get raw color
    return (
        <svg viewBox="0 0 24 24" className={`w-5 h-5 ${info.iconColor}`} fill="currentColor">
            <defs>
                <radialGradient id={`${alliance}-icon-grad`}>
                    <stop offset="0%" stopColor="white" stopOpacity="0.7"/>
                    <stop offset="100%" stopColor="currentColor"/>
                </radialGradient>
            </defs>
            <path fill={`url(#${alliance}-icon-grad)`} d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5-10-5-10 5z"></path>
        </svg>
    )
}

const AllianceLegend: React.FC = () => {
    return (
        <div className="w-full max-w-2xl mt-4 px-4 py-2 bg-black/30 backdrop-blur-sm border border-gray-700/50 rounded-lg flex justify-around items-center gap-4">
            {(Object.keys(ALLIANCE_DATA) as Alliance[]).map(alliance => {
                const info = ALLIANCE_DATA[alliance];
                return (
                    <div key={info.name} className="flex items-center space-x-2">
                        <FactionIcon alliance={alliance} />
                        <span className="font-semibold text-sm text-gray-300">{info.name}</span>
                    </div>
                );
            })}
        </div>
    );
};

export default AllianceLegend;
