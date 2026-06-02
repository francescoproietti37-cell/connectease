import React, { useState } from 'react';
import { Image, Send } from 'lucide-react';
import type { User } from '../../../models/user';
import './create-post.css';

interface CreatePostProps {
  user: User | null;
  onCreate: (content: string) => void;
}

export const CreatePost: React.FC<CreatePostProps> = ({ user, onCreate }) => {
  const [content, setContent] = useState('');

  const handleSubmit = () => {
    if (content.trim()) {
      onCreate(content);
      setContent('');
    }
  };

  return (
    <div className="create-post-card glass-card">
      <div className="create-post-header">
        <div className="user-avatar-small">
          <img 
            src={user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.firstName || 'User'}`} 
            alt="avatar" 
          />
        </div>
        <textarea 
          placeholder={`Cosa c'è di nuovo in azienda, ${user?.firstName || 'Collega'}?`} 
          className="create-post-input"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        ></textarea>
      </div>
      
      <div className="create-post-actions">
        <div className="action-buttons">
          <button className="action-btn">
            <Image className="w-5 h-5 text-indigo-400" />
            <span>Foto / Video</span>
          </button>
        </div>
        <button 
          className="btn-send btn-primary"
          onClick={handleSubmit}
          disabled={!content.trim()}
        >
          <span>Pubblica</span>
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
