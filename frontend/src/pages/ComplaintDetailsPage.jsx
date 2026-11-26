import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Grid, Stack } from '@mui/material';
import { useComplaintDetail } from '../hooks/useComplaintDetail';
import { useUI } from '../hooks/useUI';
import { complaintService } from '../services/complaintService';
import PageLoader from '../components/common/PageLoader';
import ErrorState from '../components/common/ErrorState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ComplaintOverviewCard from '../components/complaint/ComplaintOverviewCard';
import AnalysisSection from '../components/complaint/AnalysisSection';
import RetrievedLawsSection from '../components/complaint/RetrievedLawsSection';
import ReasoningSection from '../components/complaint/ReasoningSection';
import PredictionSection from '../components/complaint/PredictionSection';
import AuthoritySection from '../components/complaint/AuthoritySection';
import LettersSection from '../components/complaint/LettersSection';
import EvidenceSection from '../components/complaint/EvidenceSection';
import HistoryTimeline from '../components/complaint/HistoryTimeline';
import { getErrorMessage } from '../utils/helpers';
import { ROUTES } from '../utils/constants';

export default function ComplaintDetailsPage() {
  const { complaintId } = useParams();
  const navigate = useNavigate();
  const { showSnackbar } = useUI();
  const [isDeletingComplaint, setIsDeletingComplaint] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const {
    complaint,
    retrievedLaws,
    predictions,
    authorityRecommendations,
    letters,
    evidence,
    historyEntries,
    analysis,
    reasoning,
    pipelineStepStatus,
    isLoading,
    error,
    refetch,
    actions,
  } = useComplaintDetail(complaintId);

  const handleDeleteComplaint = async () => {
    setIsDeletingComplaint(true);
    try {
      await complaintService.deleteComplaint(complaintId);
      showSnackbar('Complaint deleted.', 'success');
      navigate(ROUTES.HISTORY);
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Could not delete complaint.'), 'error');
      setIsDeletingComplaint(false);
    }
  };

  if (isLoading) {
    return <PageLoader fullScreen={false} label="Loading complaint…" />;
  }

  if (error) {
    return <ErrorState message={getErrorMessage(error, 'Could not load this complaint.')} onRetry={refetch} />;
  }

  if (!complaint) return null;

  return (
    <Box>
      <Stack spacing={3}>
        <ComplaintOverviewCard
          complaint={complaint}
          pipelineStepStatus={pipelineStepStatus}
          onUpdateStatus={actions.updateComplaint}
          onRunFullPipeline={actions.runFullPipeline}
          onDeleteRequest={() => setShowDeleteConfirm(true)}
          showSnackbar={showSnackbar}
        />

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Stack spacing={3}>
              <AnalysisSection analysis={analysis} onRunAnalysis={actions.runAnalysis} showSnackbar={showSnackbar} />
              <RetrievedLawsSection
                retrievedLaws={retrievedLaws}
                onRetrieveLaws={actions.runRetrieveLaws}
                showSnackbar={showSnackbar}
              />
              <ReasoningSection
                reasoning={reasoning}
                hasRetrievedLaws={retrievedLaws?.length > 0}
                onRunReasoning={actions.runReasoning}
                showSnackbar={showSnackbar}
              />
              <PredictionSection
                predictions={predictions}
                onPredictOutcome={actions.runPredictOutcome}
                showSnackbar={showSnackbar}
              />
            </Stack>
          </Grid>

          <Grid item xs={12} md={6}>
            <Stack spacing={3}>
              <AuthoritySection
                recommendations={authorityRecommendations}
                hasCategory={Boolean(complaint.category)}
                onRecommendAuthorities={actions.runRecommendAuthorities}
                showSnackbar={showSnackbar}
              />
              <LettersSection
                letters={letters}
                onGenerateLetter={actions.runGenerateLetter}
                onDeleteLetter={actions.deleteLetter}
                showSnackbar={showSnackbar}
              />
              <EvidenceSection
                evidence={evidence}
                onUploadEvidence={actions.uploadEvidence}
                onDeleteEvidence={actions.deleteEvidence}
                onExtractText={actions.extractEvidenceText}
                showSnackbar={showSnackbar}
              />
              <HistoryTimeline historyEntries={historyEntries} />
            </Stack>
          </Grid>
        </Grid>
      </Stack>

      <ConfirmDialog
        open={showDeleteConfirm}
        title="Delete this complaint?"
        description="This complaint and everything linked to it (evidence, letters, predictions, recommendations) will be permanently deleted."
        confirmLabel="Delete"
        confirmColor="error"
        loading={isDeletingComplaint}
        onConfirm={handleDeleteComplaint}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </Box>
  );
}
