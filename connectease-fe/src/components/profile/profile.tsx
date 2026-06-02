import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Row, Col, Modal, Form } from 'react-bootstrap';
import { User, Mail, Building, Calendar, Edit3, Settings, MapPin, Briefcase, UserPlus, X, Save } from 'lucide-react';
import { authService } from '../../services/authService';
import { userService } from '../../services/userService';
import { postService } from '../../services/postService';
import type { User as UserType } from '../../models/user';
import type { Post, Comment } from '../../models/post';
import { PostCard } from '../home/post-card/post-card';
import { MessageSquare, Layout } from 'lucide-react';
import './profile.css';

export const Profile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const currentUser = authService.getCurrentUser();
  const currentUserId = currentUser?.id;
  const [user, setUser] = useState<UserType | null>(null);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [userComments, setUserComments] = useState<Comment[]>([]);
  const [activeTab, setActiveTab] = useState<'posts' | 'comments'>('posts');

  // Edit Profile State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    department: '',
    avatarUrl: '',
    bio: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  // Follow State
  const [isFollowed, setIsFollowed] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  // Connections Modal State
  const [showConnectionsModal, setShowConnectionsModal] = useState(false);
  const [connectionsType, setConnectionsType] = useState<'followers' | 'following'>('followers');
  const [connectionsList, setConnectionsList] = useState<UserType[]>([]);
  const [isLoadingConnections, setIsLoadingConnections] = useState(false);

  const isOwnProfile = !id || (currentUser && currentUser.id === parseInt(id, 10));

  useEffect(() => {
    const fetchProfileData = async () => {
      const targetId = id ? parseInt(id, 10) : currentUserId;
      if (targetId) {
        try {
          // Fetch profile info
          const profileData = await userService.getUserProfile(targetId);
          setUser(profileData);

          // Check if current user follows this profile
          if (currentUserId && !isOwnProfile) {
            const myProfile = await userService.getUserProfile(currentUserId);
            const followed = myProfile.followingIds?.includes(targetId) || false;
            setIsFollowed(followed);
          }

          // Fetch posts
          const postsData = await postService.getUserPosts(targetId);
          setUserPosts(postsData);

          // Fetch comments
          const commentsData = await postService.getUserComments(targetId);
          setUserComments(commentsData);
        } catch (err) {
          console.error("Errore nel caricamento dei dati profilo:", err);
        }
      }
    };
    fetchProfileData();
  }, [id, currentUserId, isOwnProfile]);

  const handleEditOpen = () => {
    if (user) {
      setEditForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        department: user.department || '',
        avatarUrl: user.avatarUrl || '',
        bio: user.bio || ''
      });
      setShowEditModal(true);
    }
  };

  const handleEditSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const updatedUser = await userService.updateProfile(user.id, editForm);
      setUser(updatedUser);
      setShowEditModal(false);
      // Optionally update current user in local storage if it's the own profile
      if (isOwnProfile) {
        const fullUser = { ...currentUser, ...updatedUser };
        localStorage.setItem('user', JSON.stringify(fullUser));
      }
    } catch (err) {
      console.error("Errore nel salvataggio del profilo:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!user) return;
    setIsFollowing(true);
    try {
      if (isFollowed) {
        await userService.unfollowUser(user.id);
        setIsFollowed(false);
        setUser(prev => prev ? { ...prev, followersCount: (prev.followersCount || 1) - 1 } : null);
      } else {
        await userService.followUser(user.id);
        setIsFollowed(true);
        setUser(prev => prev ? { ...prev, followersCount: (prev.followersCount || 0) + 1 } : null);
      }
    } catch (err) {
      console.error("Errore nel toggle follow:", err);
    } finally {
      setIsFollowing(false);
    }
  };

  const handleOpenConnections = async (type: 'followers' | 'following') => {
    if (!user || !isOwnProfile) return;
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
    <Container className="profile-page-container py-4 animate-fade-in">
      <Row className="g-4">
        {/* Main Profile Header */}
        <Col xs={12}>
          <div className="glass-card profile-main-card">
            <div className="profile-banner-large"></div>
            <div className="profile-content-wrapper">
              <div className="profile-header-main">
                <div className="profile-avatar-large">
                  <img
                    src={user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.firstName}`}
                    alt="profile"
                  />
                </div>
                <div className="profile-actions-top">
                  {isOwnProfile ? (
                    <>
                      <button className="btn-primary" onClick={handleEditOpen}>
                        <Edit3 size={18} />
                        <span>Modifica Profilo</span>
                      </button>
                      <button className="icon-btn-outline">
                        <Settings size={20} />
                      </button>
                    </>
                  ) : (
                    <button
                      className={isFollowed ? "btn-secondary-glass" : "btn-primary"}
                      onClick={handleFollowToggle}
                      disabled={isFollowing}
                    >
                      {isFollowing ? (
                        <div className="spinner-border spinner-border-sm" role="status"></div>
                      ) : isFollowed ? (
                        <>
                          <X size={18} />
                          <span>Smetti di seguire</span>
                        </>
                      ) : (
                        <>
                          <UserPlus size={18} />
                          <span>Segui</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="profile-identity">
                <div className="d-flex flex-column align-items-center justify-content-center gap-3 mb-2">
                  <h1 className="profile-name m-0">{user?.firstName} {user?.lastName}</h1>
                  <div className="profile-stats-inline d-flex gap-4">
                    <div className="stat-item-mini">
                      <strong>{user?.postCount || 0}</strong>
                      <span className="text-muted small ms-1">post</span>
                    </div>
                    <div
                      className={`stat-item-mini ${isOwnProfile ? 'clickable' : ''}`}
                      onClick={() => isOwnProfile && handleOpenConnections('followers')}
                    >
                      <strong>{user?.followersCount || 0}</strong>
                      <span className="text-muted small ms-1">follower</span>
                    </div>
                    <div
                      className={`stat-item-mini ${isOwnProfile ? 'clickable' : ''}`}
                      onClick={() => isOwnProfile && handleOpenConnections('following')}
                    >
                      <strong>{user?.followingCount || 0}</strong>
                      <span className="text-muted small ms-1">seguiti</span>
                    </div>
                  </div>
                </div>
                <div className="profile-badges">
                  <span className="badge-tech">{user?.role}</span>
                  <span className="badge-tech">{user?.department}</span>
                </div>
                <p className="profile-bio">
                  {user?.bio || "Nessuna biografia inserita. Racconta qualcosa di te!"}
                </p>
              </div>

              <div className="profile-info-grid">
                <div className="info-item">
                  <Mail className="info-icon" />
                  <div className="info-text">
                    <span className="info-label">Email Aziendale</span>
                    <span className="info-value">{user?.email}</span>
                  </div>
                </div>
                <div className="info-item">
                  <Building className="info-icon" />
                  <div className="info-text">
                    <span className="info-label">Sede</span>
                    <span className="info-value">Milano Hub</span>
                  </div>
                </div>
                <div className="info-item">
                  <Calendar className="info-icon" />
                  <div className="info-text">
                    <span className="info-label">In azienda da</span>
                    <span className="info-value">Maggio 2026</span>
                  </div>
                </div>
                <div className="info-item">
                  <User className="info-icon" />
                  <div className="info-text">
                    <span className="info-label">Username</span>
                    <span className="info-value">@{user?.username}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Col>

        {/* Stats Section */}
        <Col lg={4}>
          <div className="glass-card p-4 h-100">
            <h4 className="section-title mb-4">Statistiche Attività</h4>
            <div className="stats-vertical">
              <div className="stat-row">
                <span className="stat-label">Post Pubblicati</span>
                <span className="stat-number">{user?.postCount || 0}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Follower</span>
                <span className="stat-number">{user?.followersCount || 0}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Following</span>
                <span className="stat-number">{user?.followingCount || 0}</span>
              </div>
            </div>
          </div>
        </Col>

        {/* Additional Info / Skills */}
        <Col lg={8}>
          <div className="glass-card p-4 h-100">
            <h4 className="section-title mb-4">Competenze & Reparto</h4>
            <div className="skills-container">
              <div className="skill-tag">React.js</div>
              <div className="skill-tag">TypeScript</div>
              <div className="skill-tag">UI/UX Design</div>
              <div className="skill-tag">Cloud Computing</div>
              <div className="skill-tag">Team Leadership</div>
            </div>

            <div className="mt-4 pt-4 border-top border-white/5">
              <div className="d-flex align-items-center gap-2" style={{ color: '#cbd5e1' }}>
                <Briefcase size={18} className="text-purple-400" />
                <span className="small">Attualmente lavorando nel team: <strong className="text-white">Innovazione Digitale</strong></span>
              </div>
              <div className="d-flex align-items-center gap-2 mt-2" style={{ color: '#cbd5e1' }}>
                <MapPin size={18} className="text-purple-400" />
                <span className="small">Remoto (Hybrid)</span>
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* Activity Sections */}
      <div className="profile-activity-section mt-5">
        <div className="activity-tabs glass-card mb-4">
          <button
            className={`tab-btn ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            <Layout size={18} />
            <span>Post Pubblicati</span>
            <span className="count-pill">{userPosts.length}</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'comments' ? 'active' : ''}`}
            onClick={() => setActiveTab('comments')}
          >
            <MessageSquare size={18} />
            <span>Commenti Recenti</span>
            <span className="count-pill">{userComments.length}</span>
          </button>
        </div>

        <Row>
          <Col xs={12}>
            {activeTab === 'posts' ? (
              <div className="posts-feed d-flex flex-column gap-4">
                {userPosts.length > 0 ? (
                  userPosts.map(post => (
                    <PostCard
                      key={post.id}
                      post={post}
                      currentUser={currentUser}
                      onLike={() => { }}
                      onRefresh={() => { }}
                    />
                  ))
                ) : (
                  <div className="glass-card p-5 text-center">
                    <p className="text-muted">Nessun post pubblicato ancora.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="comments-feed d-flex flex-column gap-3">
                {userComments.length > 0 ? (
                  userComments.map(comment => (
                    <div key={comment.id} className="glass-card p-4 activity-comment-card">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div className="comment-context">
                          <span className="small">Hai commentato il post di </span>
                          <strong className="text-white small">{comment.postAuthor}</strong>
                        </div>
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="comment-body mb-0">{comment.content}</p>
                    </div>
                  ))
                ) : (
                  <div className="glass-card p-5 text-center">
                    <p className="text-muted">Nessun commento recente.</p>
                  </div>
                )}
              </div>
            )}
          </Col>
        </Row>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        centered
        className="profile-edit-modal"
      >
        <div className="glass-card p-4 border-0">
          <Modal.Header className="border-0 p-0 mb-4 d-flex justify-content-between align-items-center">
            <Modal.Title className="h4 m-0 text-white">Modifica Profilo</Modal.Title>
            <button className="icon-btn-close" onClick={() => setShowEditModal(false)}>
              <X size={24} />
            </button>
          </Modal.Header>
          <Modal.Body className="p-0">
            <Form>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="text-muted small">Nome</Form.Label>
                    <Form.Control
                      type="text"
                      className="input-field"
                      value={editForm.firstName}
                      onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="text-muted small">Cognome</Form.Label>
                    <Form.Control
                      type="text"
                      className="input-field"
                      value={editForm.lastName}
                      onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                    />
                  </Form.Group>
                </Col>
                <Col xs={12}>
                  <Form.Group className="mb-3">
                    <Form.Label className="text-muted small">Dipartimento</Form.Label>
                    <Form.Control
                      type="text"
                      className="input-field"
                      value={editForm.department}
                      onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    />
                  </Form.Group>
                </Col>
                <Col xs={12}>
                  <Form.Group className="mb-4">
                    <Form.Label className="text-muted small">URL Avatar</Form.Label>
                    <Form.Control
                      type="text"
                      className="input-field"
                      placeholder="https://example.com/avatar.png"
                      value={editForm.avatarUrl}
                      onChange={(e) => setEditForm({ ...editForm, avatarUrl: e.target.value })}
                    />
                  </Form.Group>
                </Col>
                <Col xs={12}>
                  <Form.Group className="mb-4">
                    <Form.Label className="text-muted small">Biografia</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      className="input-field"
                      placeholder="Racconta qualcosa di te..."
                      value={editForm.bio}
                      onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          </Modal.Body>
          <Modal.Footer className="border-0 p-0 mt-2 d-flex gap-2">
            <button className="btn-secondary-glass flex-grow-1" onClick={() => setShowEditModal(false)}>
              Annulla
            </button>
            <button
              className="btn-primary flex-grow-1"
              onClick={handleEditSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                  <span>Salvataggio...</span>
                </>
              ) : (
                <>
                  <Save size={18} />
                  <span>Salva Modifiche</span>
                </>
              )}
            </button>
          </Modal.Footer>
        </div>
      </Modal>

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
                    />
                    <div className="connection-info">
                      <p className="m-0 fw-bold text-white">{item.firstName} {item.lastName}</p>
                      <p className="m-0 text-muted small">{item.department}</p>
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
    </Container>
  );
};

