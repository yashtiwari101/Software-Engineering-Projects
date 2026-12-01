import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

export default function PostDetail() {
  const { id } = useParams();               // id from /post/:id
  const [post, setPost]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    async function fetchPost() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(
          'https://jsonplaceholder.typicode.com/posts/' + id
        );
        if (!response.ok) throw new Error('Post not found');
        const data = await response.json();
        if (!data || !data.id) throw new Error('Post not found');
        setPost(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchPost();
  }, [id]);   // [id] → re-fetch whenever the URL id changes

  return (
    <div>
      <Link to="/" className="back-link">← Back to all posts</Link>

      {loading && <p className="status">⏳ Loading post…</p>}
      {error   && <p className="status error">⚠️ {error}</p>}

      {!loading && !error && post && (
        <article className="post-detail">
          <h1>{post.title}</h1>
          <p className="post-id">Post #{post.id}</p>
          <p className="post-body">{post.body}</p>
        </article>
      )}
    </div>
  );
} 