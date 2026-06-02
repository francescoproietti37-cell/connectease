import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, User as UserIcon, LogOut, Bell, Search, MessageSquare, Heart, UserPlus, X } from 'lucide-react';
import { Modal } from 'react-bootstrap';
import { notificationService } from '../../services/notificationService';
import { userService } from '../../services/userService';
import { postService } from '../../services/postService';
import { PostCard } from '../home/post-card/post-card';
import type { Notification } from '../../models/notification';
import type { User } from '../../models/user';
import type { Post } from '../../models/post';
import { authService } from '../../services/authService';
import { Logo } from '../common/Logo';
import './navbar.css';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ users: User[], posts: Post[] }>({ users: [], posts: [] });
  const [showSearch, setShowSearch] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  const searchRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Polling ogni 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearch(false);
      }
      if (isMobileSearchOpen && !event.target) {
        setIsMobileSearchOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await notificationService.getNotifications();
      setNotifications(data);
      const count = await notificationService.getUnreadCount();
      setUnreadCount(count);
    } catch (err) {
      console.error("Errore notifiche:", err);
    }
  };

  const [isFocused, setIsFocused] = useState(false);
  const showDropdown = (isFocused || showSearch) && searchQuery.length >= 2;

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    if (query.length < 2) {
      setSearchResults({ users: [], posts: [] });
      setShowSearch(false);
      return;
    }

    setShowSearch(true);
    setIsSearching(true);

    searchTimeout.current = setTimeout(async () => {
      try {
        const [users, posts] = await Promise.all([
          userService.searchUsers(query),
          postService.searchPosts(query)
        ]);
        setSearchResults({ users: users || [], posts: posts || [] });
      } catch (err) {
        console.error("Errore ricerca:", err);
      } finally {
        setIsSearching(false);
      }
    }, 300);
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await notificationService.markAsRead(id);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationClick = async (notif: Notification) => {
    if (!notif.read) {
      try {
        await notificationService.markAsRead(notif.id);
        fetchNotifications();
      } catch (err) {
        console.error(err);
      }
    }
    setShowNotifications(false);

    if (notif.type === 'FOLLOW') {
      navigate(`/profile/${notif.sender.id}`);
    } else {
      try {
        const post = await postService.getPostById(notif.targetId);
        if (post) {
          setSelectedPost(post);
          setShowPostModal(true);
        }
      } catch (err) {
        console.error("Errore nel recupero del post per la notifica:", err);
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const openMobileSearch = () => {
    setIsMobileSearchOpen(true);
    setTimeout(() => {
      mobileSearchInputRef.current?.focus();
    }, 100);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'LIKE': return <Heart className="text-red-500" size={16} />;
      case 'COMMENT': return <MessageSquare className="text-blue-500" size={16} />;
      case 'FOLLOW': return <UserPlus className="text-purple-500" size={16} />;
      default: return <Bell size={16} />;
    }
  };

  return (
    <nav className="navbar-container">
      <div className="navbar-content">
        <Link to="/" className="navbar-logo">
          <Logo />
        </Link>

        <div className="navbar-search" ref={searchRef}>
          <Search className="search-icon w-5 h-5" />
          <input 
            type="text" 
            placeholder="Cerca colleghi o post..." 
            className="input-field"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          />

          {showDropdown && (
            <div className="search-results nav-dropdown">
              <div className="nav-dropdown-header">
                <h3>Risultati Ricerca</h3>
              </div>
              <div className="nav-dropdown-list custom-scrollbar">
                {isSearching ? (
                  <div className="p-8 text-center">
                    <div className="loading-spinner mx-auto mb-2"></div>
                    <p className="text-sm text-gray-400">Ricerca in corso...</p>
                  </div>
                ) : (
                  <>
                    {searchResults.users.length > 0 && (
                      <div className="search-section">
                        <p className="section-label">Colleghi</p>
                        {searchResults.users.map(user => (
                          <div key={user.id} className="search-item" onClick={() => {navigate(`/profile/${user.id}`); setShowSearch(false);}}>
                            <img src={user.avatarUrl} alt="" className="item-avatar" />
                            <div className="item-info">
                              <p className="item-name">{user.firstName} {user.lastName}</p>
                              <p className="item-sub">{user.department}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {searchResults.posts.length > 0 && (
                      <div className="search-section">
                        <p className="section-label">Post</p>
                        {searchResults.posts.map(post => (
                          <div 
                            key={post.id} 
                            className="search-item" 
                            onClick={() => {
                              setSelectedPost(post);
                              setShowPostModal(true);
                              setShowSearch(false);
                            }}
                          >
                            <div className="item-info">
                              <p className="item-content text-truncate">{post.content}</p>
                              <p className="item-sub">di {post.author?.firstName} {post.author?.lastName}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {searchResults.users.length === 0 && searchResults.posts.length === 0 && (
                      <div className="p-8 text-center text-sm text-gray-400">
                        Nessun risultato trovato per "{searchQuery}"
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="navbar-actions">
          <button className="nav-link search-trigger-mobile" onClick={openMobileSearch}>
            <Search className="w-6 h-6" />
          </button>

          <button onClick={() => navigate('/')} className="nav-link desktop-only">
            <Home className="w-6 h-6" />
          </button>
          
          <div className="notification-wrapper" ref={notificationRef}>
            <button 
              className="nav-link notification-badge"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell className="w-6 h-6" />
              {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
            </button>

            {showNotifications && (
              <div className="notification-dropdown nav-dropdown glass-card">
                <div className="nav-dropdown-header">
                  <h3>Notifiche</h3>
                  {unreadCount > 0 && (
                    <button onClick={handleMarkAllAsRead} className="mark-all-btn">
                      Segna tutto come letto
                    </button>
                  )}
                </div>
                <div className="nav-dropdown-list custom-scrollbar">
                  {notifications.length > 0 ? (
                    notifications.map(notif => (
                      <div 
                        key={notif.id} 
                        className={`notification-item ${!notif.read ? 'unread' : ''}`}
                        onClick={() => handleNotificationClick(notif)}
                      >
                        <div className="notif-icon-circle">
                          {getNotificationIcon(notif.type)}
                        </div>
                        <div className="notif-content">
                          <p className="notif-text">{notif.content}</p>
                          <p className="notif-time">
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        {!notif.read && <div className="unread-dot" />}
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-gray-400 d-flex flex-column align-items-center">
                      <Bell size={24} className="mb-2 text-purple-400 opacity-50" />
                      <p className="m-0">Nessuna notifica</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <button onClick={() => navigate('/profile')} className="nav-link">
            <UserIcon className="w-6 h-6" />
          </button>
          <button 
            onClick={handleLogout}
            className="nav-link logout-btn"
          >
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Post Modal */}
      <Modal 
        show={showPostModal} 
        onHide={() => setShowPostModal(false)}
        centered
        size="lg"
        className="post-detail-modal"
      >
        <div className="glass-card">
          {selectedPost && (
            <PostCard 
              post={selectedPost} 
              currentUser={currentUser} 
              onLike={() => {}} 
              onRefresh={() => {}}
              isModal={true}
            />
          )}
        </div>
      </Modal>

      {/* Mobile Search Overlay */}
      {isMobileSearchOpen && (
        <div className="mobile-search-overlay animate-fade-in">
          <div className="mobile-search-header">
            <div className="mobile-search-input-wrapper">
              <Search className="mobile-search-icon" />
              <input 
                ref={mobileSearchInputRef}
                type="text" 
                placeholder="Cerca colleghi o post..." 
                className="mobile-search-input"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            <button className="close-search-btn" onClick={() => setIsMobileSearchOpen(false)}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="mobile-search-results custom-scrollbar">
            {isSearching ? (
              <div className="p-12 text-center">
                <div className="loading-spinner mx-auto mb-4"></div>
                <p className="text-gray-400">Ricerca in corso...</p>
              </div>
            ) : (
              <div className="p-4">
                {searchResults.users.length > 0 && (
                  <div className="search-section mb-6">
                    <p className="section-label">Colleghi</p>
                    {searchResults.users.map(user => (
                      <div key={user.id} className="search-item" onClick={() => {navigate(`/profile/${user.id}`); setIsMobileSearchOpen(false);}}>
                        <img src={user.avatarUrl} alt="" className="item-avatar" />
                        <div className="item-info">
                          <p className="item-name">{user.firstName} {user.lastName}</p>
                          <p className="item-sub">{user.department}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {searchResults.posts.length > 0 && (
                  <div className="search-section">
                    <p className="section-label">Post</p>
                    {searchResults.posts.map(post => (
                      <div 
                        key={post.id} 
                        className="search-item" 
                        onClick={() => {
                          setSelectedPost(post);
                          setShowPostModal(true);
                          setIsMobileSearchOpen(false);
                        }}
                      >
                        <div className="item-info">
                          <p className="item-content">{post.content}</p>
                          <p className="item-sub">di {post.author?.firstName} {post.author?.lastName}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {searchQuery.length >= 2 && searchResults.users.length === 0 && searchResults.posts.length === 0 && !isSearching && (
                  <div className="p-12 text-center text-gray-400">
                    Nessun risultato trovato per "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
