import Navbar from './Navbar';

// Public shell (landing / login / register): exactly one public header.
// Dashboard routes render DashboardLayout instead — no duplicate headers.
export default function PublicLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="public-main">{children}</main>
      <footer className="footer">
        <p>CivicPulse — report it, track it, get it fixed.</p>
      </footer>
    </div>
  );
}
