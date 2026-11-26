import { Box, Chip, Divider, IconButton, Paper, Stack, Typography } from '@mui/material';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import StatusBadge from '../ui/StatusBadge';
import { formatDate } from '../../utils/helpers';

const KIND_LABELS = {
  complaint: 'Complaint',
  company: 'Company',
  law: 'Legal Section',
  right: 'Consumer Right',
  authority: 'Authority',
  letter: 'Generated Letter',
  prediction: 'Outcome Prediction',
};

/** Renders whatever detail fields make sense for the selected node's kind. */
function NodeBody({ node }) {
  const { kind, record } = node.data;

  if (kind === 'complaint' && record) {
    return (
      <Stack spacing={1}>
        <StatusBadge status={record.status} />
        <Typography variant="body2">{record.complaint_text}</Typography>
        <Typography variant="caption" color="text.secondary">
          Submitted {formatDate(record.created_at)}
        </Typography>
      </Stack>
    );
  }

  return (
    <Stack spacing={1}>
      <Typography variant="body1" fontWeight={600}>
        {node.data.label}
      </Typography>
      {node.data.sublabel && (
        <Typography variant="body2" color="text.secondary">
          {node.data.sublabel}
        </Typography>
      )}
    </Stack>
  );
}

export default function GraphNodeDetailsPanel({ node, onClose }) {
  if (!node) return null;

  return (
    <Paper
      variant="outlined"
      sx={{
        position: 'absolute',
        top: 16,
        right: 16,
        width: 280,
        maxWidth: 'calc(100% - 32px)',
        p: 2,
        zIndex: 5,
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Chip size="small" label={KIND_LABELS[node.data.kind] || 'Node'} />
        <IconButton size="small" onClick={onClose}>
          <CloseOutlinedIcon fontSize="small" />
        </IconButton>
      </Stack>
      <Divider sx={{ mb: 1.5 }} />
      <Box>
        <NodeBody node={node} />
      </Box>
    </Paper>
  );
}
