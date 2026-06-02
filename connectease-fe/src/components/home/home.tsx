import React, { useState, useEffect } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { postService } from '../../services/postService';
import { authService } from '../../services/authService';
import { userService } from '../../services/userService';
import { trendService } from '../../services/trendService';
import type { Post } from '../../models/post';
import type { User } from '../../models/user';
import type { Trend } from '../../models/trend';
import { CreatePost } from './create-post/create-post';
import { PostCard } from './post-card/post-card';
import { Sidebar } from './sidebar/sidebar';
import { TrendingUp, Users } from 'lucide-react';
import './home.css';

export const Home: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [fullUser, setFullUser] = useState<User | null>(null);
  const [trends, setTrends] = useState<Trend[]>([]);
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const currentUser = authService.getCurrentUser();
  
  // Combiniamo i dati del login con i dati freschi del profilo
  const user = fullUser || currentUser;

  const fetchPosts = async () => {
    try {
      let data;
      if (filterTag) {
        data = await postService.searchPosts(filterTag);
      } else {
        data = await postService.getPosts();
      }
      setPosts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUserProfile = async () => {
    if (currentUser?.id) {
      try {
        const data = await userService.getUserProfile(currentUser.id);
        setFullUser(data);
      } catch (err) {
        console.error("Errore nel caricamento del profilo:", err);
      }
    }
  };

  const fetchTrends = async () => {
    try {
      const data = await trendService.getTopTrends();
      setTrends(data);
    } catch (err) {
      console.error("Errore nel caricamento dei trend:", err);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [filterTag]);

  useEffect(() => {
    fetchUserProfile();
    fetchTrends();
  }, []);

  const handleCreatePost = async (content: string) => {
    try {
      await postService.createPost(content);
      fetchPosts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async (postId: number) => {
    try {
      await postService.likePost(postId);
      fetchPosts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Container fluid className="home-main-container">
      <Row className="g-4">
        {/* Left Sidebar */}
        <Col lg={3} className="d-none d-lg-block">
          <div className="sticky-top" style={{ top: '100px', zIndex: 10 }}>
            <Sidebar user={user} onRefreshProfile={fetchUserProfile} />
          </div>
        </Col>

        {/* Main Feed */}
        <Col lg={9} xl={6}>
          <div className="feed-section">
            <CreatePost user={user} onCreate={handleCreatePost} />
            
            {filterTag && (
              <div className="filter-status-banner glass-card p-3 mb-4 d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-3">
                  <div className="status-indicator-pulse"></div>
                  <span className="filter-label">
                    Filtrando per: <span className="active-tag">{filterTag}</span>
                  </span>
                </div>
                <button className="clear-filter-btn" onClick={() => setFilterTag(null)}>
                  Ritorna al Feed
                </button>
              </div>
            )}
            
            <div className="posts-list d-flex flex-column gap-4">
              {Array.isArray(posts) && posts.map((post) => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  currentUser={user} 
                  onLike={handleLike} 
                  onRefresh={fetchPosts}
                  onHashtagClick={(tag) => setFilterTag(tag)}
                />
              ))}
            </div>
          </div>
        </Col>

        {/* Right Sidebar - Trending */}
        <Col xl={3} className="d-none d-xl-block">
          <div className="sticky-top" style={{ top: '100px', zIndex: 10 }}>
            <div className="glass-card p-4">
              <h4 className="trending-title">
                <TrendingUp className="trending-icon" />
                Trend Aziendali
              </h4>
              <div className="trending-list">
                {trends.length > 0 ? (
                  trends.map(trend => (
                    <div 
                      key={trend.id} 
                      className="trending-item" 
                      onClick={() => setFilterTag(trend.hashtag)}
                      style={{ cursor: 'pointer' }}
                    >
                      <p className="hashtag">{trend.hashtag}</p>
                      <p className="trend-name">{trend.description}</p>
                      <p className="trend-stats">{trend.postCount} post oggi</p>
                    </div>
                  ))
                ) : (
                  <p className="text-muted small py-3 text-center">Nessun trend disponibile</p>
                )}
              </div>

              <div className="trending-footer mt-4 pt-4 border-top border-white/5">
                <button className="group-btn btn btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-2">
                  <Users size={18} />
                  <span>Gruppi di Lavoro</span>
                </button>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
};
