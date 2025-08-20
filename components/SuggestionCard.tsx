
import React from 'react';

interface SuggestionCardProps {
  text: string;
  onClick: () => void;
}

const SuggestionCard: React.FC<SuggestionCardProps> = ({ text, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="bg-white/80 backdrop-blur-sm rounded-xl p-4 text-center cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 shadow-md h-full flex items-center justify-center"
    >
      <p className="text-gray-700 font-medium">{text}</p>
    </button>
  );
};

export default SuggestionCard;
