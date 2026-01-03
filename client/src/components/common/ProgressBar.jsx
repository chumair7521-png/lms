import './ProgressBar.scss';

const ProgressBar = ({
  percentage = 0,
  showLabel = true,
  size = 'medium',
  color = 'green'
}) => {
  const clampedPercentage = Math.min(100, Math.max(0, percentage));

  return (
    <div className={`progress-bar progress-bar--${size}`}>
      {showLabel && (
        <div className="progress-bar__header">
          <span className="progress-bar__label">Progress</span>
          <span className="progress-bar__percentage">{Math.round(clampedPercentage)}%</span>
        </div>
      )}
      <div className="progress-bar__track">
        <div
          className={`progress-bar__fill progress-bar__fill--${color}`}
          style={{ width: `${clampedPercentage}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
