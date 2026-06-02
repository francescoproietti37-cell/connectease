import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User as UserIcon, X } from 'lucide-react';
import { Modal } from 'react-bootstrap';
import type { User as UserType } from '../../../models/user';
import { userService } from '../../../services/userService';
import './sidebar.css';

interface SidebarProps {
  user: UserType | null;
  onRefreshProfile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ user, onRefreshProfile }) => {
  const navigate = useNavigate();
  const [suggestedUsers, setSuggestedUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(false);

  // Connections Modal State
  const [showConnectionsModal, setShowConnectionsModal] = useState(false);
  const [connectionsType, setConnectionsType] = useState<'followers' | 'following'>('followers');
  const [connectionsList, setConnectionsList] = useState<UserType[]>([]);
  const [isLoadingConnections, setIsLoadingConnections] = useState(false);

  const fetchSuggested = async () => {
    try {
      const data = await userService.getSuggestedUsers();
      setSuggestedUsers(data);
    } catch (err) {
      console.error("Errore caricamento suggeriti:", err);
    }
  };

  useEffect(() => {
    fetchSuggested();
  }, []);

  const handleFollow = async (userId: number) => {
    try {
      setLoading(true);
      await userService.followUser(userId);
      // Ricarichiamo i suggeriti (l'utente seguito sparirà dai suggeriti)
      await fetchSuggested();
      // Ricarichiamo il profilo per aggiornare il numero di "Following"
      if (onRefreshProfile) {
        onRefreshProfile();
      }
    } catch (err) {
      console.error("Errore durante il follow:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenConnections = async (type: 'followers' | 'following') => {
    if (!user) return;
    setConnectionsType(type);
    setShowConnectionsModal(true);
    setIsLoadingConnections(true);
    try {
      const list = type === 'followers' 
        ? await userService.getFollowers(user.id) 
        : await userService.getFollowing(user.id);
      setConnectionsList(list);
    } catch (err) {
      console.error(`Errore nel recupero dei ${type}:`, err);
    } finally {
      setIsLoadingConnections(false);
    }
  };

  return (
    <aside className="sidebar-container">
      {/* ... Profile Card ... */}
      <div className="profile-card glass-card">
        <Link to="/profile" className="profile-banner-link">
          <div className="profile-banner"></div>
        </Link>
        <div className="profile-info">
          <Link to="/profile" className="avatar-link">
            <div className="avatar-container">
              <img
                src={user?.avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=Fabio"}
                alt="profile"
              />
            </div>
          </Link>
          <Link to="/profile" className="name-link">
            <h3 className="user-name">{user?.firstName} {user?.lastName}</h3>
          </Link>
          <p className="user-meta">{user?.role} • {user?.department}</p>

          <div className="user-stats">
            <div className="stat-item">
              <p className="stat-value">{user?.postCount || 0}</p>
              <p className="stat-label">Post</p>
            </div>
            <div 
              className="stat-item clickable"
              onClick={() => handleOpenConnections('followers')}
            >
              <p className="stat-value">{user?.followersCount || 0}</p>
              <p className="stat-label">Follower</p>
            </div>
            <div 
              className="stat-item clickable"
              onClick={() => handleOpenConnections('following')}
            >
              <p className="stat-value">{user?.followingCount || 0}</p>
              <p className="stat-label">Following</p>
            </div>
          </div>
        </div>
      </div>

      {/* Connections List Modal */}
      <Modal
        show={showConnectionsModal}
        onHide={() => setShowConnectionsModal(false)}
        centered
        className="connections-modal"
      >
        <div className="glass-card p-0 border-0 overflow-hidden">
          <div className="modal-header-custom p-3 d-flex justify-content-between align-items-center border-bottom border-white/5">
            <h4 className="m-0 text-white h5">
              {connectionsType === 'followers' ? 'Follower' : 'Persone seguite'}
            </h4>
            <button className="icon-btn-close" onClick={() => setShowConnectionsModal(false)}>
              <X size={20} />
            </button>
          </div>
          <div className="modal-body-custom p-0 custom-scrollbar" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            {isLoadingConnections ? (
              <div className="p-5 text-center">
                <div className="spinner-border text-primary" role="status"></div>
              </div>
            ) : connectionsList.length > 0 ? (
              <div className="connections-list p-2">
                {connectionsList.map(item => (
                  <div 
                    key={item.id} 
                    className="connection-item-row p-3 d-flex align-items-center gap-3"
                    onClick={() => {
                      setShowConnectionsModal(false);
                      navigate(`/profile/${item.id}`);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <img 
                      src={item.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${item.firstName}`} 
                      alt="" 
                      className="avatar-connection"
                      style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                    />
                    <div className="connection-info">
                      <p className="m-0 fw-bold text-white text-start">{item.firstName} {item.lastName}</p>
                      <p className="m-0 text-muted small text-start">{item.department}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-5 text-center">
                <p className="text-muted">Nessun utente trovato.</p>
              </div>
            )}
          </div>
        </div>
      </Modal>

      <div className="suggested-card glass-card">
        <h4 className="card-title">
          <UserIcon className="w-4 h-4 icon-accent" />
          Suggeriti
        </h4>
        <div className="suggested-list">
          {suggestedUsers.length > 0 ? (
            suggestedUsers.map((sUser) => (
              <div key={sUser.id} className="suggested-item">
                <div className="item-avatar" onClick={() => navigate(`/profile/${sUser.id}`)} style={{ cursor: 'pointer' }}>
                  <img src={sUser.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${sUser.username}`} alt="avatar" />
                </div>
                <div className="item-info" onClick={() => navigate(`/profile/${sUser.id}`)} style={{ cursor: 'pointer' }}>
                  <p className="item-name hover-text-primary transition-colors">{sUser.firstName} {sUser.lastName}</p>
                  <p className="item-dept">{sUser.department}</p>
                </div>
                <button
                  className="follow-btn"
                  onClick={() => handleFollow(sUser.id)}
                  disabled={loading}
                >
                  {loading ? '...' : 'Segui'}
                </button>
              </div>
            ))
          ) : (
            <p className="text-center text-sm py-2">Nessun suggerimento</p>
          )}
        </div>
      </div>
    </aside>
  );
};
