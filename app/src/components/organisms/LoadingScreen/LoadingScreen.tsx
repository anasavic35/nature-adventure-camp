import React from 'react';
import FootprintsIcon from '../../atoms/FootprintsIcon/FootprintsIcon';
import './LoadingScreen.css';

interface LoadingScreenProps {
  className?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ className = '' }) => {
  return (
    <div className={`loading-screen ${className}`}>
      <div className="loading-screen__content">
        <FootprintsIcon />
      </div>
    </div>
  );
};

export default LoadingScreen;

