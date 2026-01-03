import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import './SplashScreen.scss';

const SplashScreen = ({ onComplete }) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      setTimeout(() => {
        if (onComplete) onComplete();
      }, 500);
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className={`splash-screen ${!isLoading ? 'fade-out' : ''}`}>
      <div className="splash-content">
        <div className="splash-logo">
          <BookOpen className="logo-icon" size={80} strokeWidth={2.5} />
        </div>
        <h1 className="splash-title">LMS</h1>
        <p className="splash-subtitle">Learning Management System</p>
        <div className="splash-loader">
          <div className="loader-bar"></div>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
