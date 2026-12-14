
import React from 'react';
import { GrammarTopic } from '../types';

interface TopicCardProps {
  topic: GrammarTopic;
  isActive: boolean;
  onClick: () => void;
}

// Mảng màu xoay vòng cho các topic — phối hài hòa với nền hồng nhạt
const TOPIC_COLORS = [
  { bg: 'linear-gradient(135deg, #fff3e0, #ffe0b2)', border: '#ffb74d', activeBg: 'linear-gradient(135deg, #ff9800, #f57c00)', text: '#e65100', activeText: 'white', tag: '🌅' },
  { bg: 'linear-gradient(135deg, #fce4ec, #f8bbd0)', border: '#f06292', activeBg: 'linear-gradient(135deg, #ec407a, #d81b60)', text: '#c2185b', activeText: 'white', tag: '🌸' },
  { bg: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)', border: '#66bb6a', activeBg: 'linear-gradient(135deg, #43a047, #2e7d32)', text: '#2e7d32', activeText: 'white', tag: '🌿' },
  { bg: 'linear-gradient(135deg, #e3f2fd, #bbdefb)', border: '#42a5f5', activeBg: 'linear-gradient(135deg, #1e88e5, #1565c0)', text: '#1565c0', activeText: 'white', tag: '🌊' },
  { bg: 'linear-gradient(135deg, #f3e5f5, #e1bee7)', border: '#ab47bc', activeBg: 'linear-gradient(135deg, #9c27b0, #7b1fa2)', text: '#7b1fa2', activeText: 'white', tag: '🌺' },
  { bg: 'linear-gradient(135deg, #fff8e1, #ffecb3)', border: '#ffa726', activeBg: 'linear-gradient(135deg, #ff9800, #ef6c00)', text: '#e65100', activeText: 'white', tag: '⭐' },
  { bg: 'linear-gradient(135deg, #e0f7fa, #b2ebf2)', border: '#26c6da', activeBg: 'linear-gradient(135deg, #00bcd4, #0097a7)', text: '#00838f', activeText: 'white', tag: '💎' },
  { bg: 'linear-gradient(135deg, #fbe9e7, #ffccbc)', border: '#ff7043', activeBg: 'linear-gradient(135deg, #ff5722, #e64a19)', text: '#bf360c', activeText: 'white', tag: '🔥' },
];

const TopicCard: React.FC<TopicCardProps> = ({ topic, isActive, onClick }) => {
  // Lấy index dựa trên topic.id hash để phân bố màu đều
  const colorIndex = topic.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % TOPIC_COLORS.length;
  const colors = TOPIC_COLORS[colorIndex];

  return (
    <button
      onClick={onClick}
      className="text-left w-full p-4 rounded-2xl transition-all duration-300 border-2 group"
      style={{
        background: isActive ? colors.activeBg : colors.bg,
        borderColor: isActive ? 'transparent' : colors.border + '40',
        boxShadow: isActive
          ? `0 8px 24px ${colors.border}50`
          : '0 2px 8px rgba(0,0,0,0.04)',
        transform: isActive ? 'scale(1.02)' : 'scale(1)',
      }}
    >
      <div className="flex items-start gap-2">
        <span className="text-lg mt-0.5 shrink-0">{colors.tag}</span>
        <div className="min-w-0">
          <h3
            className="font-bold text-sm leading-snug"
            style={{ color: isActive ? colors.activeText : colors.text }}
          >
            {topic.title}
          </h3>
          <p
            className="text-xs mt-1 line-clamp-2 leading-relaxed"
            style={{
              color: isActive ? 'rgba(255,255,255,0.85)' : colors.text + 'aa',
            }}
          >
            {topic.description}
          </p>
        </div>
      </div>
    </button>
  );
};

export default TopicCard;
