import React from 'react';
import './Tags.css';

interface TagsProps {
  text: string;
  className?: string;
}

const Tags: React.FC<TagsProps> = ({ text, className = '' }) => {
  return (
    <div className={`tags ${className}`}>
      <span className="tags__text">{text}</span>
    </div>
  );
};

export default Tags;
