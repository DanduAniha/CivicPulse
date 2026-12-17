import { Link } from 'react-router-dom';
import {
  ArrowRight, Camera, MapPin, CheckCircle2, SearchCheck,
  Users, Building2, ClipboardList, Landmark,
} from 'lucide-react';
import { useAuth, roleHome } from '../context/AuthContext';
import neighborhood from '../assets/home/neighborhood.webp';
import categoryPhotos from '../assets/home/issue-categories.webp';
import './Landing.css';

const CATEGORIES = [
  { name: 'Roads', description: 'Potholes and damaged roads', position: '0% 13%' },
  { name: 'Sanitation', description: 'Garbage and waste collection', position: '100% 13%' },
  { name: 'Streetlights', description: 'Broken or faulty lights', position: '0% 87%' },
  { name: 'Water', description: 'Leakage and supply issues', position: '100% 87%' },
];

const STEPS = [
  { Icon: Camera, title: 'Report an issue', description: 'Add a description, photo and location of the civic issue.' },
  { Icon: ClipboardList, title: 'Support & track', description: 'Support existing reports and track updates from the assigned department.' },
  { Icon: CheckCircle2, title: 'Confirm resolution', description: 'Confirm when the issue is fixed, or reopen it if more work is needed.' },
];

const FEATURES = [
  { Icon: SearchCheck, title: 'Find duplicate issues', description: 'Similar reports are suggested using category, location and text similarity.' },
  { Icon: Users, title: 'Community support', description: 'Citizen votes help highlight issues that need attention.' },
  { Icon: Building2, title: 'Department routing', description: 'Issues are suggested to the relevant department and assigned by an administrator.' },
];

export default function Landing() {
  const { user } = useAuth();
  const dashboardPath = user ? roleHome(user.role) : '/login';
  const reportPath = user
    ? user.role === 'citizen' ? '/citizen/report' : dashboardPath
    : '/register';

  return (
    <div className="civic-home">
      <section className="civic-home__hero civic-home__container">
        <div className="civic-home__hero-copy">
          <h1>Better streets<br className="civic-home__desktop-break" /> start with <span>you.</span></h1>
          <p>
            Report local civic issues, follow every step of the resolution,
            and help make your neighbourhood a better place.
          </p>
          <div className="civic-home__actions">
            <Link className="civic-home__primary" to={reportPath}>
              {user && user.role !== 'citizen' ? 'Open dashboard' : 'Report an issue'}
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <a className="civic-home__text-link" href="#civic-how-it-works">
              How it works
            </a>
          </div>
          {!user && (
            <p className="civic-home__signin">Already have an account? <Link to="/login">Sign in</Link></p>
          )}
        </div>

        <div className="civic-home__hero-visual">
          <img
            className="civic-home__hero-photo"
            src={neighborhood}
            alt="A leafy Indian residential street with pedestrians and a pothole in the road"
            fetchPriority="high"
            width="1672"
            height="941"
          />
          <div className="civic-home__sample" aria-label="Example complaint">
            <span className="civic-home__sample-icon"><MapPin size={23} aria-hidden="true" /></span>
            <div>
              <small>Example report</small>
              <strong>Pothole on a residential road</strong>
            </div>
            <span className="civic-home__status">In review</span>
          </div>
        </div>
      </section>

      <section className="civic-home__container civic-home__categories" aria-labelledby="civic-categories-heading">
        <div className="civic-home__heading-row">
          <h2 id="civic-categories-heading">Everyday issues. Real impact.</h2>
          <p>Report local issues including drainage and other public infrastructure concerns.</p>
        </div>
        <div className="civic-home__category-grid">
          {CATEGORIES.map(({ name, description, position }) => (
            <article className="civic-home__category" key={name}>
              <div className="civic-home__category-photo" aria-hidden="true" style={{
                backgroundImage: `url(${categoryPhotos})`,
                backgroundPosition: position,
              }} />
              <div className="civic-home__category-caption">
                <h3>{name}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="civic-how-it-works" className="civic-home__how">
        <div className="civic-home__container">
          <div className="civic-home__section-heading">
            <h2>How it works</h2>
            <p>From the first report to a confirmed resolution.</p>
          </div>
          <div className="civic-home__steps">
            {STEPS.map(({ Icon, title, description }, i) => (
              <article className="civic-home__step" key={title}>
                <span className="civic-home__step-icon">
                  <Icon size={26} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div>
                  <h3>{i + 1}. {title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="civic-home__container civic-home__features" aria-labelledby="civic-features-heading">
        <div className="civic-home__section-heading">
          <h2 id="civic-features-heading">Smarter civic reporting</h2>
        </div>
        <div className="civic-home__feature-grid">
          {FEATURES.map(({ Icon, title, description }) => (
            <article className="civic-home__feature" key={title}>
              <Icon size={27} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="civic-home__container civic-home__cta-shell">
        <div className="civic-home__cta">
          <div>
            <h2>See an issue in your area?</h2>
            <p>Take the first step towards getting it resolved.</p>
          </div>
          <Link to={reportPath} className="civic-home__cta-button">
            {user && user.role !== 'citizen' ? 'Open dashboard' : 'Report an issue'}
            <ArrowRight size={19} aria-hidden="true" />
          </Link>
        </div>
        <div className="civic-home__footer">
          <span><Landmark size={18} aria-hidden="true" /> CivicPulse</span>
          <Link to={dashboardPath}>{user ? 'Dashboard' : 'Sign in'}</Link>
        </div>
      </section>
    </div>
  );
}
