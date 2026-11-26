import { useCallback, useEffect, useMemo, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Box, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import { complaintService } from '../services/complaintService';
import { legalRetrievalService } from '../services/legalRetrievalService';
import { graphService } from '../services/graphService';
import { authorityService } from '../services/authorityService';
import { letterService } from '../services/letterService';
import { predictionService } from '../services/predictionService';
import { buildGraphElements } from '../utils/graphBuilder';
import GraphNode from '../components/graph/GraphNode';
import GraphNodeDetailsPanel from '../components/graph/GraphNodeDetailsPanel';
import PageLoader from '../components/common/PageLoader';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { getErrorMessage } from '../utils/helpers';

const nodeTypes = { graphNode: GraphNode };

const TIER_LEGEND = [
  { label: 'Complaint', color: '#1E2A5A' },
  { label: 'Company', color: '#0F766E' },
  { label: 'Legal Section', color: '#1D6FA5' },
  { label: 'Consumer Right', color: '#6D4AAE' },
  { label: 'Authority', color: '#B45309' },
  { label: 'Generated Letter', color: '#166534' },
  { label: 'Prediction', color: '#B3261E' },
];

function GraphCanvas({ nodes, edges }) {
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState(nodes);
  const [flowEdges, setFlowEdges, onEdgesChange] = useEdgesState(edges);
  const [selectedNode, setSelectedNode] = useState(null);

  useEffect(() => {
    setFlowNodes(nodes);
    setFlowEdges(edges);
    setSelectedNode(null);
  }, [nodes, edges, setFlowNodes, setFlowEdges]);

  const handleNodeClick = useCallback((_, node) => setSelectedNode(node), []);

  return (
    <Box sx={{ position: 'relative', height: 560, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={16} />
        <Controls />
        <MiniMap
          nodeColor={(n) => n.style?.background || '#9AA0B4'}
          maskColor="rgba(240,240,245,0.6)"
          pannable
          zoomable
        />
      </ReactFlow>
      <GraphNodeDetailsPanel node={selectedNode} onClose={() => setSelectedNode(null)} />
    </Box>
  );
}

/**
 * Visualizes the relational chain for a single complaint — Complaint
 * -> Company -> Legal Sections -> Consumer Right -> Authority ->
 * Generated Letter -> Prediction — built entirely from real backend
 * records for the selected complaint (no hardcoded nodes). Tiers with
 * no data for that complaint are simply omitted from the graph.
 */
export default function KnowledgeGraphPage() {
  const [complaints, setComplaints] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [graphData, setGraphData] = useState(null);
  const [isLoadingComplaints, setIsLoadingComplaints] = useState(true);
  const [isLoadingGraph, setIsLoadingGraph] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    complaintService
      .listComplaints()
      .then((list) => {
        setComplaints(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .catch(setError)
      .finally(() => setIsLoadingComplaints(false));
  }, []);

  const loadGraph = useCallback(async (complaintId) => {
    if (!complaintId) {
      setGraphData(null);
      return;
    }
    setIsLoadingGraph(true);
    setError(null);
    try {
      const [complaint, retrievedLaws, graphContext, authorityRecommendations, letters, predictions] =
        await Promise.all([
          complaintService.getComplaint(complaintId),
          legalRetrievalService.listRetrievedLaws(complaintId),
          graphService.getGraphContext(complaintId),
          authorityService.listRecommendations(complaintId),
          letterService.listLetters(complaintId),
          predictionService.listPredictions(complaintId),
        ]);
      setGraphData({ complaint, retrievedLaws, graphContext, authorityRecommendations, letters, predictions });
    } catch (err) {
      setError(err);
      setGraphData(null);
    } finally {
      setIsLoadingGraph(false);
    }
  }, []);

  useEffect(() => {
    loadGraph(selectedId);
  }, [selectedId, loadGraph]);

  const elements = useMemo(() => buildGraphElements(graphData || {}), [graphData]);
  const hasMultipleTiers = elements.nodes.length > 1;

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Knowledge Graph
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Relational legal context for a complaint — from the complaint itself through to its
        predicted outcome — sourced live from the backend.
      </Typography>

      {isLoadingComplaints ? (
        <PageLoader fullScreen={false} label="Loading complaints…" />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={<HubOutlinedIcon sx={{ fontSize: 48, opacity: 0.5 }} />}
          title="No complaints yet"
          description="Submit a complaint to explore its knowledge graph."
        />
      ) : (
        <>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ mb: 2 }}>
            <TextField
              select
              label="Select a complaint"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              sx={{ minWidth: 260 }}
            >
              {complaints.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  #{c.id} — {c.category || 'Uncategorized'}
                </MenuItem>
              ))}
            </TextField>
            <Stack direction="row" flexWrap="wrap" gap={1}>
              {TIER_LEGEND.map((tier) => (
                <Chip
                  key={tier.label}
                  size="small"
                  label={tier.label}
                  sx={{ bgcolor: tier.color, color: '#fff' }}
                />
              ))}
            </Stack>
          </Stack>

          {isLoadingGraph && <PageLoader fullScreen={false} label="Building graph…" />}

          {!isLoadingGraph && error && (
            <ErrorState
              message={getErrorMessage(error, 'Could not load graph data.')}
              onRetry={() => loadGraph(selectedId)}
            />
          )}

          {!isLoadingGraph && !error && graphData && !hasMultipleTiers && (
            <EmptyState
              icon={<HubOutlinedIcon sx={{ fontSize: 48, opacity: 0.5 }} />}
              title="Not enough data to graph yet"
              description="Run the AI pipeline on this complaint (analysis, legal retrieval, authority recommendation, letter generation) from its detail page to populate the graph."
            />
          )}

          {!isLoadingGraph && !error && graphData && hasMultipleTiers && (
            <ReactFlowProvider>
              <GraphCanvas nodes={elements.nodes} edges={elements.edges} />
            </ReactFlowProvider>
          )}
        </>
      )}
    </Box>
  );
}
