import React from 'react';

interface HealthBarProps {
  health: number;
  maxHealth: number;
}

const HealthBar: React.FC<HealthBarProps> = ({ health, maxHealth }) => {
  const healthPercentage = (health / maxHealth) * 100;

  const getHealthColor = () => {
    if (healthPercentage > 60) return 'bg-green-500';
    if (healthPercentage > 30) return 'bg-yellow-500';
    return 'bg-red-600';
  };

  return (
    <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden border border-black/50">
      <div
        className={`h-full ${getHealthColor()} transition-all duration-300 ease-linear`}
        style={{ width: `${healthPercentage}%` }}
      />
    </div>
  );
};

export default HealthBar;
