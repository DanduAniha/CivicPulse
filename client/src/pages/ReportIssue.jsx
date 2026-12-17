import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera, MapPin, Navigation, X, AlertCircle, CheckCircle2, Loader2,
  Eye, ThumbsUp, ChevronRight, ShieldAlert,
  LayoutDashboard, ClipboardList, Users, SearchCheck, Trash2,
} from 'lucide-react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import { CATEGORIES, categoryLabel, normalizeLandmark } from '../components/complaints/complaintMeta';
import api, { apiErrorMessage } from '../services/api';

// Every item needs a real `icon` — Sidebar renders <Icon/> unconditionally
// before the guard was added; missing icons crashed the page.
const NAV_ITEMS = [
  { key: 'citizen-overview', to: '/citizen', label: 'Overview', icon: LayoutDashboard },
  { key: 'citizen-report', to: '/citizen/report', label: 'Report Issue', icon: Camera },
  { key: 'citizen-my', to: '/citizen/my-complaints', label: 'My Complaints', icon: ClipboardList },
  { key: 'citizen-community', to: '/citizen/community', label: 'Community Issues', icon: Users },
  { key: 'citizen-track', to: '/citizen/track', label: 'Track Status', icon: SearchCheck },
];

const MAX_PHOTOS = 3;
const MAX_PHOTO_MB = 5;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function useObjectUrls(files) {
  const urlsRef = useRef([]);
  useEffect(() => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = files.map((f) => URL.createObjectURL(f));
    return () => urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);
  return urlsRef.current;
}

export default function ReportIssue() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    title: '', description: '', category: '',
    addressLine: '', locality: '', city: '', state: '', landmark: '',
  });
  const [errors, setErrors] = useState({});
  const [photos, setPhotos] = useState([]);
  const [photoError, setPhotoError] = useState('');
  const [gps, setGps] = useState(null); // { lat, lng } | null
  const [gpsStatus, setGpsStatus] = useState(''); // '', 'locating', 'granted', 'denied'
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [duplicates, setDuplicates] = useState(null); // null=not checked, []=none, [...]=matches
  const [successRef, setSuccessRef] = useState('');

  const previewUrls = useObjectUrls(photos);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required.';
    else if (form.title.trim().length < 3) next.title = 'Title must be at least 3 characters.';
    if (!form.description.trim()) next.description = 'Description is required.';
    else if (form.description.trim().length < 10) next.description = 'Description must be at least 10 characters.';
    if (!form.category) next.category = 'Please select a category.';
    const hasAddress = [form.addressLine, form.locality, form.city, form.state, form.landmark].some((v) => v.trim());
    if (!gps && !hasAddress) {
      next.location = 'Add your location: use “Use my current location” or fill in an address below.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildPayload = () => {
    const params = new URLSearchParams();
    const entries = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      addressLine: form.addressLine.trim(),
      locality: form.locality.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      landmark: normalizeLandmark(form.landmark),
    };
    if (gps) entries.location = JSON.stringify([gps.lng, gps.lat]);
    Object.entries(entries).forEach(([k, v]) => params.set(k, v));
    return params;
  };

  const checkForDuplicates = async () => {
    setChecking(true);
    setServerError('');
    try {
      const { data } = await api.post('/complaints/duplicates/check', buildPayload(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      setDuplicates(data.duplicates || []);
      return data.duplicates || [];
    } catch (error) {
      setServerError(apiErrorMessage(error, 'Could not check for duplicates.'));
      return null;
    } finally {
      setChecking(false);
    }
  };

  const submitComplaint = async () => {
    setSubmitting(true);
    setServerError('');
    try {
      const fd = new FormData();
      fd.set('title', form.title.trim());
      fd.set('description', form.description.trim());
      fd.set('category', form.category);
      fd.set('addressLine', form.addressLine.trim());
      fd.set('locality', form.locality.trim());
      fd.set('city', form.city.trim());
      fd.set('state', form.state.trim());
      fd.set('landmark', normalizeLandmark(form.landmark));
      if (gps) fd.set('location', JSON.stringify([gps.lng, gps.lat]));
      photos.forEach((f) => fd.append('photos', f));

      const { data } = await api.post('/complaints', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccessRef(data.complaint?.referenceId || '');
      setDuplicates([]);
    } catch (error) {
      setServerError(apiErrorMessage(error, 'Could not submit your complaint.'));
    } finally {
      setSubmitting(false);
    }
  };

  const onCheckAndReview = async (e) => {
    e.preventDefault();
    setServerError('');
    setDuplicates(null);
    if (!validate()) return;
    const matches = await checkForDuplicates();
    if (matches && matches.length > 0) return; // show duplicate panel
    // No duplicates — submit directly.
    await submitComplaint();
  };

  // Reverse-geocode the GPS fix (via our API → Nominatim) and pre-fill the
  // editable address fields. On failure the fields stay manual.
  const applyReverseGeocode = async (lat, lng) => {
    setGpsStatus('geocoding');
    try {
      const { data } = await api.get('/geocode/reverse', { params: { lat, lng } });
      if (data.address) {
        setForm((prev) => ({
          ...prev,
          addressLine: prev.addressLine || data.address.line || '',
          locality: prev.locality || data.address.locality || '',
          city: prev.city || data.address.city || '',
          state: prev.state || data.address.state || '',
        }));
        setGpsStatus('granted');
        return;
      }
      setGpsStatus('geo-failed');
    } catch {
      setGpsStatus('geo-failed');
    }
  };

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      setErrors((prev) => ({ ...prev, location: 'Geolocation is not supported by this browser — please enter your address manually.' }));
      return;
    }
    setGpsStatus('locating');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setErrors((prev) => ({ ...prev, location: undefined }));
        await applyReverseGeocode(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        setGpsStatus('denied');
        setErrors((prev) => ({ ...prev, location: 'Location permission was denied — you can enter your address manually instead.' }));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Drop the GPS fix entirely so duplicate matching uses the typed address
  // only — prevents mixed GPS/manual locations producing wrong matches.
  const clearGps = () => {
    setGps(null);
    setGpsStatus('');
  };

  const onFiles = (e) => {
    setPhotoError('');
    const incoming = Array.from(e.target.files || []);
    const valid = [];
    for (const file of incoming) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setPhotoError(`“${file.name}” is not a JPEG, PNG or WebP image.`);
        continue;
      }
      if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
        setPhotoError(`“${file.name}” is larger than ${MAX_PHOTO_MB} MB.`);
        continue;
      }
      valid.push(file);
    }
    setPhotos((prev) => {
      const merged = [...prev, ...valid].slice(0, MAX_PHOTOS);
      if (prev.length + valid.length > MAX_PHOTOS) {
        setPhotoError(`You can attach at most ${MAX_PHOTOS} photos.`);
      }
      return merged;
    });
    e.target.value = '';
  };

  const removePhoto = (index) => setPhotos((prev) => prev.filter((_, i) => i !== index));

  if (successRef) {
    return (
      <DashboardLayout items={NAV_ITEMS} title="Report submitted" subtitle="Your complaint is now with the community.">
        <div className="card panel" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <div className="feature-icon" style={{ margin: '0 auto 1rem', background: '#dcfce7', color: '#166534' }}>
            <CheckCircle2 size={24} />
          </div>
          <h2>Complaint submitted</h2>
          <p className="muted" style={{ marginTop: '0.4rem' }}>
            Reference <strong>{successRef}</strong>. You can track its status under My Complaints.
          </p>
          <div className="page-actions" style={{ justifyContent: 'center', marginTop: '1.25rem' }}>
            <Link to="/citizen/my-complaints" className="btn btn-primary">View my complaints</Link>
            <button type="button" className="btn btn-outline" onClick={() => { setSuccessRef(''); setForm({ title: '', description: '', category: '', addressLine: '', locality: '', city: '', state: '', landmark: '' }); setPhotos([]); setGps(null); setGpsStatus(''); }}>
              Report another
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title="Report an issue"
      subtitle="Tell us what needs fixing. We check for existing reports nearby before you submit."
    >
      {serverError && (
        <div className="alert alert-error" role="alert" style={{ marginTop: 0, marginBottom: '1rem' }}>
          <AlertCircle size={16} /> <span>{serverError}</span>
        </div>
      )}

      <div className="report-grid">
        <form className="card panel" onSubmit={onCheckAndReview} noValidate>
          <label className="field" style={{ marginTop: 0 }}>
            <span>Issue title</span>
            <input type="text" value={form.title} onChange={set('title')} placeholder="e.g. Broken streetlight on MG Road" aria-invalid={Boolean(errors.title)} />
            {errors.title && <small className="field-error">{errors.title}</small>}
          </label>

          <label className="field">
            <span>Category</span>
            <select value={form.category} onChange={set('category')} aria-invalid={Boolean(errors.category)}>
              <option value="">Select a category…</option>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            {errors.category && <small className="field-error">{errors.category}</small>}
          </label>

          <label className="field">
            <span>Description</span>
            <textarea rows={4} value={form.description} onChange={set('description')}
              placeholder="Describe the problem, since when, and who it affects…" aria-invalid={Boolean(errors.description)} />
            {errors.description && <small className="field-error">{errors.description}</small>}
          </label>

          <fieldset className="location-box">
            <legend><MapPin size={15} /> Location</legend>
            <p className="muted small" style={{ marginTop: 0 }}>
              Use GPS for accurate duplicate matching, or type the address. You never need to enter coordinates yourself.
            </p>
            <button type="button" className="btn btn-outline" onClick={requestLocation}
              disabled={gpsStatus === 'locating' || gpsStatus === 'geocoding'}>
              {gpsStatus === 'locating' ? <><Loader2 size={15} className="spin" /> Locating…</>
                : gpsStatus === 'geocoding' ? <><Loader2 size={15} className="spin" /> Finding address…</>
                : <><Navigation size={15} /> Use my current location</>}
            </button>
            {gpsStatus === 'granted' && gps && (
              <div style={{ marginTop: '0.5rem' }}>
                <p className="small" style={{ color: 'var(--success-text)', margin: 0 }}>
                  <CheckCircle2 size={14} style={{ verticalAlign: '-2px' }} /> Location detected — address filled in below (you can edit it).
                </p>
                <button type="button" className="btn btn-ghost btn-sm" onClick={clearGps} style={{ marginTop: '0.25rem' }}>
                  <Trash2 size={13} /> Clear detected location — use my typed address instead
                </button>
              </div>
            )}
            {gpsStatus === 'geo-failed' && gps && (
              <div style={{ marginTop: '0.5rem' }}>
                <p className="small" style={{ color: 'var(--warn-text)', margin: 0 }}>
                  <AlertCircle size={14} style={{ verticalAlign: '-2px' }} /> Couldn’t look up the address for your location — please fill it in manually. Your GPS position is still used for duplicate matching.
                </p>
                <button type="button" className="btn btn-ghost btn-sm" onClick={clearGps} style={{ marginTop: '0.25rem' }}>
                  <Trash2 size={13} /> Clear detected location — use my typed address instead
                </button>
              </div>
            )}
            {gpsStatus === 'denied' && (
              <p className="small" style={{ color: 'var(--warn-text)', marginTop: '0.5rem' }}>
                <AlertCircle size={14} style={{ verticalAlign: '-2px' }} /> GPS unavailable — please enter the address manually below.
              </p>
            )}

            <div className="form-grid" style={{ marginTop: '0.85rem' }}>
              <label className="field">
                <span>Address / street</span>
                <input type="text" value={form.addressLine} onChange={set('addressLine')} placeholder="House / street / area" />
              </label>
              <label className="field">
                <span>Locality</span>
                <input type="text" value={form.locality} onChange={set('locality')} placeholder="e.g. Gandhi Nagar" />
              </label>
              <label className="field">
                <span>City</span>
                <input type="text" value={form.city} onChange={set('city')} placeholder="e.g. Hyderabad" />
              </label>
              <label className="field">
                <span>State</span>
                <input type="text" value={form.state} onChange={set('state')} placeholder="e.g. Telangana" />
              </label>
              <label className="field">
                <span>Landmark (optional)</span>
                <input type="text" value={form.landmark} onChange={set('landmark')} placeholder="e.g. Near bus stand" />
              </label>
            </div>
            {errors.location && <small className="field-error">{errors.location}</small>}
          </fieldset>

          <div className="field">
            <span>Photos (optional, up to {MAX_PHOTOS} · JPEG/PNG/WebP · max {MAX_PHOTO_MB} MB each)</span>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={onFiles} />
            <button type="button" className="btn btn-outline" onClick={() => fileInputRef.current?.click()}>
              <Camera size={16} /> Add photos
            </button>
            {photoError && <small className="field-error">{photoError}</small>}
            {photos.length > 0 && (
              <div className="photo-previews">
                {photos.map((file, i) => (
                  <figure key={`${file.name}-${i}`} className="photo-thumb">
                    <img src={previewUrls[i]} alt={file.name} />
                    <button type="button" className="photo-remove" onClick={() => removePhoto(i)} aria-label={`Remove ${file.name}`}>
                      <X size={14} />
                    </button>
                    <figcaption className="cell-sub">{file.name}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>

          <div className="modal-actions" style={{ justifyContent: 'flex-start' }}>
            <button type="submit" className="btn btn-primary" disabled={checking || submitting}>
              {checking ? <><Loader2 size={16} className="spin" /> Checking for duplicates…</> : submitting ? <><Loader2 size={16} className="spin" /> Submitting…</> : <>Check &amp; submit <ChevronRight size={16} /></>}
            </button>
            <Link to="/citizen/community" className="btn btn-ghost">Browse community issues</Link>
          </div>
        </form>

        <aside>
          {duplicates && duplicates.length > 0 ? (
            <section className="card panel" aria-live="polite">
              <h2><ShieldAlert size={18} /> Possible duplicate{duplicates.length === 1 ? '' : 's'} found</h2>
              <p className="muted small" style={{ marginTop: '0.4rem' }}>
                Someone may have already reported this. Supporting an existing issue raises its
                priority — or continue with a separate complaint if yours is different.
              </p>
              <div className="dup-list">
                {duplicates.map(({ complaint, reasons }) => (
                  <article key={complaint._id} className="dup-card">
                    <div className="cell-main">{complaint.title}</div>
                    <p className="muted small" style={{ margin: '0.25rem 0' }}>{complaint.description}</p>
                    <div className="dup-reasons">
                      {reasons.map((r) => <span key={r} className="badge badge-dept">{r}</span>)}
                    </div>
                    <div className="row-actions" style={{ marginTop: '0.6rem' }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate(`/citizen/community?highlight=${complaint._id}`)}>
                        <Eye size={14} /> View existing
                      </button>
                      <span className="badge badge-pending" title="Voting arrives in Phase D">
                        <ThumbsUp size={12} /> Support — Phase D
                      </span>
                    </div>
                  </article>
                ))}
              </div>
              <div className="modal-actions" style={{ justifyContent: 'flex-start' }}>
                <button type="button" className="btn btn-primary" onClick={submitComplaint} disabled={submitting}>
                  {submitting ? <><Loader2 size={16} className="spin" /> Submitting…</> : 'Submit as separate complaint'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setDuplicates([])}>Go back</button>
              </div>
            </section>
          ) : (
            <section className="card panel">
              <h2>How duplicate detection works</h2>
              <p className="muted small" style={{ marginTop: '0.5rem' }}>
                We compare {categoryLabel(form.category || 'roads')} reports in the same category.
                With GPS, issues within 200 m and similar wording are suggested. Without GPS,
                we match on locality/address plus wording. Nothing is merged automatically —
                you always choose.
              </p>
            </section>
          )}
        </aside>
      </div>
    </DashboardLayout>
  );
}
