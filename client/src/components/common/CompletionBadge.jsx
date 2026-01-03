import { CheckCircle, Clock, Award } from 'lucide-react';
import './CompletionBadge.scss';

const CompletionBadge = ({ status = 'active', size = 'medium', showLabel = true }) => {
  const getIcon = () => {
    switch (status) {
      case 'completed':
        return <Award size={size === 'small' ? 14 : size === 'large' ? 20 : 16} />;
      case 'active':
        return <Clock size={size === 'small' ? 14 : size === 'large' ? 20 : 16} />;
      default:
        return <Clock size={size === 'small' ? 14 : size === 'large' ? 20 : 16} />;
    }
  };

  const getLabel = () => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'active':
        return 'In Progress';
      case 'dropped':
        return 'Dropped';
      default:
        return status;
    }
  };

  return (
    <span className={`completion-badge completion-badge--${status} completion-badge--${size}`}>
      {getIcon()}
      {showLabel && <span className="completion-badge__label">{getLabel()}</span>}
    </span>
  );
};

export default CompletionBadge;
