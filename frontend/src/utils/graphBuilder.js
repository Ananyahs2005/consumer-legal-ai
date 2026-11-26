const TIER_X_GAP = 260;
const NODE_Y_GAP = 100;

const TIER_STYLES = {
  complaint: { background: '#1E2A5A', color: '#fff' },
  company: { background: '#0F766E', color: '#fff' },
  law: { background: '#1D6FA5', color: '#fff' },
  right: { background: '#6D4AAE', color: '#fff' },
  authority: { background: '#B45309', color: '#fff' },
  letter: { background: '#166534', color: '#fff' },
  prediction: { background: '#B3261E', color: '#fff' },
};

function makeNode(id, tier, tierIndex, label, sublabel, data) {
  return {
    id,
    type: 'graphNode',
    position: { x: tier * TIER_X_GAP, y: tierIndex * NODE_Y_GAP },
    data: { label, sublabel, tier, ...data },
    style: {
      ...TIER_STYLES[tier === 0 ? 'complaint' : undefined],
      borderRadius: 10,
      padding: 10,
      fontSize: 12,
      width: 200,
      border: 'none',
      boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
    },
  };
}

/** Vertically centers a tier's nodes around y=0 once the tier's total node count is known. */
function centerTier(nodes, tierNodeCount) {
  const offset = ((tierNodeCount - 1) * NODE_Y_GAP) / 2;
  nodes.forEach((n) => {
    n.position.y -= offset;
  });
}

/**
 * Builds the Complaint -> Company -> Legal Sections -> Consumer Right
 * -> Authority -> Generated Letter -> Prediction graph for a single
 * complaint, entirely from real, already-fetched backend records.
 * Tiers with no data are simply skipped (no placeholder nodes), and
 * edges only connect tiers that both have data.
 */
export function buildGraphElements({
  complaint,
  retrievedLaws = [],
  graphContext = null,
  authorityRecommendations = [],
  letters = [],
  predictions = [],
}) {
  if (!complaint) return { nodes: [], edges: [] };

  const nodes = [];
  const edges = [];
  let edgeId = 0;
  const addEdge = (source, target, label) => {
    edges.push({
      id: `e${edgeId++}`,
      source,
      target,
      label,
      animated: false,
      style: { stroke: '#9AA0B4' },
      labelStyle: { fontSize: 10, fill: '#5B5F73' },
      labelBgStyle: { fill: '#FFFFFF' },
    });
  };

  // Tier 0: Complaint
  const complaintNode = makeNode(
    'complaint',
    0,
    0,
    `Complaint #${complaint.id}`,
    complaint.category || 'Uncategorized',
    { kind: 'complaint', record: complaint }
  );
  complaintNode.style = { ...complaintNode.style, ...TIER_STYLES.complaint };
  nodes.push(complaintNode);

  let previousTierIds = ['complaint'];

  // Tier 1: Company
  if (complaint.company_name) {
    const node = makeNode('company', 1, 0, complaint.company_name, 'Company', {
      kind: 'company',
    });
    node.style = { ...node.style, ...TIER_STYLES.company };
    nodes.push(node);
    addEdge('complaint', 'company');
    previousTierIds = ['company'];
  }

  // Tier 2: Legal Sections (prefer persisted retrieved laws; fall back to graph context's related laws)
  const lawSource =
    retrievedLaws.length > 0
      ? retrievedLaws.map((l) => ({ id: `law-${l.id}`, title: l.law_title, section: l.law_section }))
      : (graphContext?.related_laws || []).map((l) => ({
          id: `law-${l.law_id}`,
          title: l.title,
          section: l.section,
        }));

  if (lawSource.length > 0) {
    const lawIds = [];
    lawSource.forEach((law, idx) => {
      const node = makeNode(law.id, 2, idx, law.title, law.section || 'Legal Section', { kind: 'law' });
      node.style = { ...node.style, ...TIER_STYLES.law };
      nodes.push(node);
      lawIds.push(law.id);
      previousTierIds.forEach((source) => addEdge(source, law.id));
    });
    centerTier(
      nodes.filter((n) => lawIds.includes(n.id)),
      lawSource.length
    );
    previousTierIds = lawIds;
  }

  // Tier 3: Consumer Right
  if (graphContext?.consumer_right) {
    const node = makeNode('right', 3, 0, graphContext.consumer_right, 'Consumer Right', { kind: 'right' });
    node.style = { ...node.style, ...TIER_STYLES.right };
    nodes.push(node);
    previousTierIds.forEach((source) => addEdge(source, 'right'));
    previousTierIds = ['right'];
  }

  // Tier 4: Authority (prefer persisted recommendations; fall back to graph context's authorities)
  const authoritySource =
    authorityRecommendations.length > 0
      ? authorityRecommendations.map((a) => ({ id: `authority-${a.id}`, name: a.authority_name, type: a.authority_type }))
      : (graphContext?.authorities || []).map((a, idx) => ({ id: `authority-${idx}`, name: a.name, type: a.type }));

  if (authoritySource.length > 0) {
    const authorityIds = [];
    authoritySource.forEach((authority, idx) => {
      const node = makeNode(authority.id, 4, idx, authority.name, authority.type || 'Authority', {
        kind: 'authority',
      });
      node.style = { ...node.style, ...TIER_STYLES.authority };
      nodes.push(node);
      authorityIds.push(authority.id);
      previousTierIds.forEach((source) => addEdge(source, authority.id));
    });
    centerTier(
      nodes.filter((n) => authorityIds.includes(n.id)),
      authoritySource.length
    );
    previousTierIds = authorityIds;
  }

  // Tier 5: Generated Complaint (letters)
  if (letters.length > 0) {
    const letterIds = [];
    letters.forEach((letter, idx) => {
      const node = makeNode(`letter-${letter.id}`, 5, idx, 'Generated Letter', letter.subject, {
        kind: 'letter',
      });
      node.style = { ...node.style, ...TIER_STYLES.letter };
      nodes.push(node);
      letterIds.push(`letter-${letter.id}`);
      previousTierIds.forEach((source) => addEdge(source, `letter-${letter.id}`));
    });
    centerTier(
      nodes.filter((n) => letterIds.includes(n.id)),
      letters.length
    );
    previousTierIds = letterIds;
  }

  // Tier 6: Prediction
  if (predictions.length > 0) {
    const predictionIds = [];
    predictions.forEach((prediction, idx) => {
      const topProbability = Math.max(
        prediction.refund_probability || 0,
        prediction.replacement_probability || 0,
        prediction.compensation_probability || 0
      );
      const node = makeNode(
        `prediction-${prediction.id}`,
        6,
        idx,
        'Outcome Prediction',
        `${Math.round(topProbability * 100)}% top likelihood`,
        { kind: 'prediction' }
      );
      node.style = { ...node.style, ...TIER_STYLES.prediction };
      nodes.push(node);
      predictionIds.push(`prediction-${prediction.id}`);
      previousTierIds.forEach((source) => addEdge(source, `prediction-${prediction.id}`));
    });
    centerTier(
      nodes.filter((n) => predictionIds.includes(n.id)),
      predictions.length
    );
  }

  return { nodes, edges };
}
