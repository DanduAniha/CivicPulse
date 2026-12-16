import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, LayoutDashboard, Camera, ClipboardList, SearchCheck } from 'lucide-react';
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

export default function CommunityIssues() {
  const [params] = useSearchParams();
  const highlightId = params.get('highlight');
  const [selected, setSelected] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  function handleSupportChange(data) {
    setSelected(current =>
      current?._id === data.complaintId
        ? {
            ...current,
            voteCount: data.voteCount,
            priorityScore: data.priorityScore,
          }
        : current
    );

    setRefreshKey(value => value + 1);
  }

  const fetchCommunity = useCallback(
    async (pageParams) => (await api.get('/complaints', { params: pageParams })).data,
    []
  );

  // The duplicate checker links here with ?highlight=<id> so citizens can
  // view an existing complaint before deciding to support it (Phase D) or
  // submit separately.
  useEffect(() => {
    if (!highlightId) return undefined;
    let cancelled = false;
    api.get(`/complaints/${highlightId}`)
      .then(({ data }) => { if (!cancelled) setSelected(data.complaint); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [highlightId]);

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title="Community issues"
      subtitle="Explore community issues and support complaints that need attention."
    >
      <ComplaintList
        fetchPage={fetchCommunity}
        refreshKey={refreshKey}
        onSelect={setSelected}
        emptyTitle="No community issues yet"
        emptyMessage="Be the first to report an issue in your area."
      />
      {selected && (
        <ComplaintDetail
          complaint={selected}
          onClose={() => setSelected(null)}
          onSupportChange={handleSupportChange}
        />
      )}
    </DashboardLayout>
  );
}
