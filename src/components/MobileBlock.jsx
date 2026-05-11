import "./MobileBlock.css";

const MobileBlock = () => {
  return (
    <div className="mobile-block">
      <div className="mb-icon">🖥️</div>
      <h2>Desktop Required</h2>
      <p>Please use a <strong>desktop or laptop</strong> to access this examination.</p>
      <p className="mb-sub">Mobile browsers are not supported for exam security reasons.</p>
      <div className="mb-badge">Minimum screen width: 1024px</div>
    </div>
  );
};

export default MobileBlock;
