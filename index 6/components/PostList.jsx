import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const API_URL = 'https://jsonplaceholder.typicode.com/posts';

export default function PostList() {
  const [posts, setPosts]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    async function fetchPosts() {
      try {
        const response = await fetch(API_URL + '?_limit=20');
        if (!response.ok) throw new Error('Failed to fetch posts');
        const data = await response.json();
        setPosts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);   // [] → run once on mount

  if (loading) return <p className="status">⏳ Loading posts…</p>;
  if (error)   return <p className="status error">⚠️ {error}</p>;

  return (
    <div>
      <h1 className="page-title">All Posts</h1>
      <div className="post-grid">
        {posts.map((post) => (
          <article className="post-card" key={post.id}>
            <Link to={'/post/' + post.id} className="post-link">
              <h2>{post.title}</h2>
            </Link>
            <p>{post.body.slice(0, 100)}…</p>
            <Link to={'/post/' + post.id} className="read-more">
              Read more →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}