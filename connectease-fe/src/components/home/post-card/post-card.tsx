import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Share2, MoreHorizontal, Send } from 'lucide-react';
import type { Post } from '../../../models/post';
import type { User } from '../../../models/user';
import { postService } from '../../../services/postService';
import './postcard.css';

interface PostCardProps {
  post: Post;
  currentUser: User | null;
  onLike: (id: number) => void;
  onRefresh?: () => void;
  onHashtagClick?: (tag: string) => void;
  isModal?: boolean;
}

export const PostCard: React.FC<PostCardProps> = ({ post, currentUser, onLike, onRefresh, onHashtagClick, isModal }) => {
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);

  const isLiked = post.likes?.some(l => l.id === currentUser?.id);

  const renderContentWithHashtags = (content: string) => {
    if (!content) return null;
    
    // Regex migliorata per catturare hashtag in modo robusto
    const hashtagRegex = /(#[a-zA-Z0-9_]+)/g;
    const parts = content.split(hashtagRegex);
    
    return parts.map((part, index) => {
      if (part.startsWith('#')) {
        return (
          <span 
            key={index} 
            className="post-hashtag" 
            onClick={(e) => {
              e.stopPropagation();
              if (onHashtagClick) onHashtagClick(part);
            }}
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setLoading(true);
    try {
      await postService.addComment(post.id, commentText);
      setCommentText('');
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id={`post-${post.id}`} className="glass-card post-card overflow-hidden mb-4 animate-fade-in">
      {/* Header */}
      <div className="post-header d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-3" onClick={() => navigate(`/profile/${post.author?.id}`)} style={{ cursor: 'pointer' }}>
          <div className="post-author-avatar">
            <img 
              src={post.author?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author?.firstName}`} 
              alt="avatar" 
              className="w-100 h-100 object-fit-cover" 
            />
          </div>
          <div>
            <h6 className="mb-0 fw-bold hover-text-primary transition-colors">{post.author?.firstName} {post.author?.lastName}</h6>
            <small className="text-muted text-uppercase" style={{ fontSize: '10px', letterSpacing: '1px', fontWeight: 600 }}>
              {post.author?.department}
            </small>
          </div>
        </div>
        <button className="btn btn-link text-muted p-2 hover:bg-white/5 rounded-circle">
          <MoreHorizontal size={20} />
        </button>
      </div>
      
      {/* Content */}
      <div className="post-content">
        <p className="mb-0" style={{ fontSize: '1rem', lineHeight: '1.6', color: 'rgba(255,255,255,0.9)' }}>
          {renderContentWithHashtags(post.content)}
        </p>
      </div>

      {post.imageUrl && (
        <div className="post-image-container">
          <img src={post.imageUrl} alt="post" />
        </div>
      )}

      {/* Actions */}
      <div className="post-actions">
        <div className="d-flex gap-2">
          <button 
            onClick={() => onLike(post.id)}
            className={`action-btn ${isLiked ? 'liked' : ''}`}
          >
            <Heart size={20} className={isLiked ? 'fill-current' : ''} />
            <span>{post.likes?.length || 0}</span>
          </button>
          <button 
            onClick={() => setShowComments(!showComments)}
            className={`action-btn ${showComments ? 'text-primary' : ''}`}
          >
            <MessageCircle size={20} />
            <span>{post.comments?.length || 0}</span>
          </button>
        </div>
        <button className="action-btn">
          <Share2 size={20} />
        </button>
      </div>

      {/* Comment Section */}
      {showComments && (
        <div className="comment-section border-top border-white/5">
          <div className="comments-list">
            {post.comments?.map((comment) => (
              <div 
                key={comment.id} 
                className="comment-item" 
                onClick={() => navigate(`/profile/${comment.author?.id}`)} 
                style={{ cursor: 'pointer' }}
              >
                <div className="comment-avatar">
                  <img src={comment.author?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author?.firstName}`} alt="avatar" className="w-100 h-100 object-fit-cover" />
                </div>
                <div className="comment-bubble">
                  <p className="comment-author mb-1 hover-text-primary transition-colors">{comment.author?.firstName} {comment.author?.lastName}</p>
                  <p className="comment-text mb-0">
                    {renderContentWithHashtags(comment.content)}
                  </p>
                </div>
              </div>
            ))}
            {(!post.comments || post.comments.length === 0) && (
              <p className="text-center text-muted small py-3 opacity-50">Ancora nessun commento. Sii il primo!</p>
            )}
          </div>

          <form onSubmit={handleCommentSubmit} className="comment-form">
            <input 
              type="text" 
              className="comment-input" 
              placeholder="Scrivi un commento..." 
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button 
              type="submit" 
              className="comment-submit"
              disabled={loading || !commentText.trim()}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
