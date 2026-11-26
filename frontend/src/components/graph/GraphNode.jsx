import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Box, Typography } from '@mui/material';

/**
 * Shared node renderer for the Knowledge Graph. Styling (background
 * color per tier) comes from the node's `style` prop set in
 * graphBuilder.js; this component just lays out the label/sublabel
 * text and the connection handles.
 */
function GraphNode({ data }) {
  return (
    <Box sx={{ textAlign: 'left' }}>
      <Handle type="target" position={Position.Left} style={{ background: '#9AA0B4' }} />
      <Typography variant="body2" fontWeight={700} noWrap sx={{ color: 'inherit' }}>
        {data.label}
      </Typography>
      {data.sublabel && (
        <Typography variant="caption" noWrap sx={{ color: 'inherit', opacity: 0.85, display: 'block' }}>
          {data.sublabel}
        </Typography>
      )}
      <Handle type="source" position={Position.Right} style={{ background: '#9AA0B4' }} />
    </Box>
  );
}

export default memo(GraphNode);
