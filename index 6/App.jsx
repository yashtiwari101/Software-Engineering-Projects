import { Routes, Route, Link } from 'react-router-dom';
import PostList from './components/PostList';
import PostDetail from './components/PostDetail';
import './App.css';

export default function App() {
  return (
    <div className="app">
      <header className="site-header">
        <Link to="/" className="brand">📝 Blog Viewer</Link>
        <nav>
          <Link to="/">Home</Link>
        </nav>
      </header>

      <main className="content">
        <Routes>
          <Route path="/" element={<PostList />} />
          <Route path="/post/:id" element={<PostDetail />} />
          <Route path="*" element={<h2 className="not-found">404 — Page Not Found</h2>} />
        </Routes>
      </main>

      <footer className="site-footer">
        <p>Posts fetched from JSONPlaceholder API</p>
      </footer>
    </div>
  );
}