import { Stack, Typography } from '@mui/material';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import SectionCard from './SectionCard';
import EmptyState from '../common/EmptyState';
import StatusBadge from '../ui/StatusBadge';
import { formatDate } from '../../utils/helpers';

export default function HistoryTimeline({ historyEntries }) {
  return (
    <SectionCard title="Status History" icon={HistoryOutlinedIcon}>
      {!historyEntries || historyEntries.length === 0 ? (
        <EmptyState title="No history yet" description="Status changes for this complaint will appear here." />
      ) : (
        <Stack spacing={1.5}>
          {historyEntries.map((entry) => (
            <Stack key={entry.id} direction="row" spacing={1.5} alignItems="center">
              {entry.previous_status && (
                <>
                  <StatusBadge status={entry.previous_status} />
                  <Typography variant="body2" color="text.secondary">
                    →
                  </Typography>
                </>
              )}
              <StatusBadge status={entry.current_status} />
              <Typography variant="caption" color="text.secondary">
                {formatDate(entry.timestamp)}
              </Typography>
            </Stack>
          ))}
        </Stack>
      )}
    </SectionCard>
  );
}
