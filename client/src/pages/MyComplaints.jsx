import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Camera, Plus, LayoutDashboard, Users, SearchCheck } from 'lucide-react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import ComplaintList from '../components/complaints/ComplaintList';
import ComplaintDetail from '../components/complaints/ComplaintDetail';
import api from '../services/api';

const NAV_ITEMS = [
  { key: 'citizen-overview', to: '/citizen', label: 'Overview', icon: LayoutDashboard },
  { key: 'citizen-report', to: '/citizen/report', label: 'Report Issue', icon: Camera },
  { key: 'citizen-my', to: '/citizen/my-complaints', label: 'My Complaints', icon: ClipboardList },
  { key: 'citizen-community', to: '/citizen/community', label: 'Community Issues', icon: Users },
  { key: 'citizen-track', to: '/citizen/track', label: 'Track Status', icon: SearchCheck },
];

export default function MyComplaints() {
  const [selected, setSelected] = useState(null);

  const fetchMine = useCallback(
    async (params) => (await api.get('/complaints/mine', { params })).data,
    []
  );

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title="My complaints"
      subtitle="Everything you have reported, most urgent first."
      actions={
        <Link to="/citizen/report" className="btn btn-primary">
          <Plus size={16} /> Report Issue
        </Link>
      }
    >
      <ComplaintList
        fetchPage={fetchMine}
        onSelect={setSelected}
        emptyTitle="You haven’t reported anything yet"
        emptyMessage="When you report an issue, it will appear here with its live status and history."
      />
      <p className="muted small" style={{ marginTop: '1rem' }}>
        <Camera size={13} style={{ verticalAlign: '-2px' }} /> Tip: reporting with photos and GPS helps departments act faster.
      </p>
      {selected && <ComplaintDetail complaint={selected} onClose={() => setSelected(null)} />}
    </DashboardLayout>
  );
}
