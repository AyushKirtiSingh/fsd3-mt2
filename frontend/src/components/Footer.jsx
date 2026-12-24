function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-student">
          <span>Ayush Kirti Singh</span>
          <span className="footer-divider" aria-hidden="true">|</span>
          <span className="footer-roll">Roll No: 2500320100368</span>
        </div>
        <div className="footer-meta">
          Campus Event Registration System &copy; {new Date().getFullYear()}
        </div>
      </div>
    </footer>
  );
}

export default Footer;

