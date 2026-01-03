import { useState } from 'react';
import { Play, AlertCircle } from 'lucide-react';
import './VideoPlayer.scss';

const VideoPlayer = ({ url, title = 'Video' }) => {
  const [error, setError] = useState(false);

  if (!url) {
    return (
      <div className="video-player video-player--empty">
        <Play size={48} />
        <p>No video available</p>
      </div>
    );
  }

  // Extract video ID and determine platform
  const getVideoEmbed = () => {
    // YouTube
    const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const youtubeMatch = url.match(youtubeRegex);
    if (youtubeMatch) {
      return {
        type: 'youtube',
        embedUrl: `https://www.youtube.com/embed/${youtubeMatch[1]}?rel=0&modestbranding=1`
      };
    }

    // Vimeo
    const vimeoRegex = /(?:vimeo\.com\/)(\d+)/;
    const vimeoMatch = url.match(vimeoRegex);
    if (vimeoMatch) {
      return {
        type: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`
      };
    }

    // Direct video URL (mp4, webm, ogg)
    const videoExtensions = /\.(mp4|webm|ogg)(\?.*)?$/i;
    if (videoExtensions.test(url)) {
      return {
        type: 'direct',
        embedUrl: url
      };
    }

    // Default: try as iframe
    return {
      type: 'iframe',
      embedUrl: url
    };
  };

  const { type, embedUrl } = getVideoEmbed();

  if (error) {
    return (
      <div className="video-player video-player--error">
        <AlertCircle size={48} />
        <p>Unable to load video</p>
        <a href={url} target="_blank" rel="noopener noreferrer">
          Open in new tab
        </a>
      </div>
    );
  }

  if (type === 'direct') {
    return (
      <div className="video-player">
        <video
          controls
          className="video-player__video"
          onError={() => setError(true)}
        >
          <source src={embedUrl} />
          Your browser does not support the video tag.
        </video>
      </div>
    );
  }

  return (
    <div className="video-player">
      <iframe
        className="video-player__iframe"
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        onError={() => setError(true)}
      />
    </div>
  );
};

export default VideoPlayer;
