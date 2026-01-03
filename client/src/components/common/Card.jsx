import './Card.scss';

const Card = ({ children, className = '', hover = false, onClick }) => {
  const cardClass = `card ${hover ? 'card-hover' : ''} ${className}`.trim();

  return (
    <div className={cardClass} onClick={onClick}>
      {children}
    </div>
  );
};

export default Card;
