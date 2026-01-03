import { Loader2, BookOpen } from 'lucide-react';
import './Loading.scss';

const Loading = ({ fullScreen = false, text = 'Loading...', type = 'spinner' }) => {
  if (fullScreen) {
    return (
      <div className="loading-fullscreen">
        <div className="loading-content">
          {type === 'spinner' ? (
            <>
              <div className="loading-logo">
                <BookOpen size={48} strokeWidth={2} />
              </div>
              <div className="loading-spinner-container">
                <Loader2 size={40} className="loading-spinner-icon" />
              </div>
              <p className="loading-text">{text}</p>
            </>
          ) : (
            <div className="loading-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="loading-inline">
      <Loader2 size={24} className="loading-spinner-icon" />
    </div>
  );
};

export const SkeletonCard = () => (
  <div className="skeleton-card">
    <div className="skeleton-image"></div>
    <div className="skeleton-content">
      <div className="skeleton-title"></div>
      <div className="skeleton-text"></div>
      <div className="skeleton-text short"></div>
    </div>
  </div>
);

export const SkeletonTable = ({ rows = 5 }) => (
  <div className="skeleton-table">
    {[...Array(rows)].map((_, i) => (
      <div key={i} className="skeleton-row">
        <div className="skeleton-cell"></div>
        <div className="skeleton-cell"></div>
        <div className="skeleton-cell"></div>
        <div className="skeleton-cell short"></div>
      </div>
    ))}
  </div>
);

export default Loading;
