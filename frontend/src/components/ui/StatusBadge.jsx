import { Chip } from '@mui/material';
import { getStatusMeta } from '../../utils/constants';

/** Small colored chip for a complaint's status, using the shared status→color mapping. */
export default function StatusBadge({ status, size = 'small' }) {
  const meta = getStatusMeta(status);
  return <Chip label={meta.label} color={meta.color} size={size} variant="filled" />;
}
