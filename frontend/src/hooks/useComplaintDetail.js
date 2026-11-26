import { useCallback, useEffect, useState } from 'react';
import { complaintService } from '../services/complaintService';
import { evidenceService } from '../services/evidenceService';
import { historyService } from '../services/historyService';
import { analysisService } from '../services/analysisService';
import { legalRetrievalService } from '../services/legalRetrievalService';
import { reasoningService } from '../services/reasoningService';
import { predictionService } from '../services/predictionService';
import { letterService } from '../services/letterService';
import { authorityService } from '../services/authorityService';
import { coordinatorService } from '../services/coordinatorService';

/**
 * Orchestrates every backend call the Complaint Details page needs.
 *
 * Persisted resources (retrieved laws, predictions, authority
 * recommendations, letters, evidence, status history) are fetched on
 * mount via GET and can be refetched individually. Non-persisted agent
 * steps (analysis, reasoning) only exist for the lifetime of their
 * POST response, so they're kept as plain state set by their `run*`
 * action rather than fetched.
 */
export function useComplaintDetail(complaintId) {
  const [complaint, setComplaint] = useState(null);
  const [retrievedLaws, setRetrievedLaws] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [authorityRecommendations, setAuthorityRecommendations] = useState([]);
  const [letters, setLetters] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [historyEntries, setHistoryEntries] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [reasoning, setReasoning] = useState(null);
  const [pipelineStepStatus, setPipelineStepStatus] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [
        complaintData,
        retrievedLawsData,
        predictionsData,
        authorityData,
        lettersData,
        evidenceData,
        historyData,
      ] = await Promise.all([
        complaintService.getComplaint(complaintId),
        legalRetrievalService.listRetrievedLaws(complaintId),
        predictionService.listPredictions(complaintId),
        authorityService.listRecommendations(complaintId),
        letterService.listLetters(complaintId),
        evidenceService.listEvidence(complaintId),
        historyService.listHistory(complaintId),
      ]);

      setComplaint(complaintData);
      setRetrievedLaws(retrievedLawsData);
      setPredictions(predictionsData);
      setAuthorityRecommendations(authorityData);
      setLetters(lettersData);
      setEvidence(evidenceData);
      setHistoryEntries(historyData);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [complaintId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ---- Actions (each POSTs to the backend, then refreshes local state) ----

  const updateComplaint = useCallback(
    async (payload) => {
      const updated = await complaintService.updateComplaint(complaintId, payload);
      setComplaint(updated);
      // A status change appends a history entry server-side.
      if (payload.status) {
        setHistoryEntries(await historyService.listHistory(complaintId));
      }
      return updated;
    },
    [complaintId]
  );

  const runAnalysis = useCallback(async () => {
    const result = await analysisService.analyzeComplaint(complaintId);
    setComplaint(result.complaint);
    setAnalysis(result.analysis);
    return result;
  }, [complaintId]);

  const runRetrieveLaws = useCallback(
    async (topK = 5) => {
      const result = await legalRetrievalService.retrieveLaws(complaintId, topK);
      setRetrievedLaws(result);
      return result;
    },
    [complaintId]
  );

  const runReasoning = useCallback(async () => {
    const result = await reasoningService.generateReasoning(complaintId);
    setReasoning(result.reasoning);
    return result;
  }, [complaintId]);

  const runPredictOutcome = useCallback(async () => {
    const result = await predictionService.predictOutcome(complaintId);
    // The backend deletes all prior predictions for this complaint
    // before creating the new one (see outcome_prediction_service.py),
    // so the new result is the complete list, not an addition to it.
    setPredictions([result]);
    return result;
  }, [complaintId]);

  const runRecommendAuthorities = useCallback(async () => {
    const result = await authorityService.recommendAuthorities(complaintId);
    setAuthorityRecommendations(result);
    return result;
  }, [complaintId]);

  const runGenerateLetter = useCallback(async () => {
    const result = await letterService.generateLetter(complaintId);
    setLetters((prev) => [result, ...prev]);
    return result;
  }, [complaintId]);

  const deleteLetter = useCallback(async (letterId) => {
    await letterService.deleteLetter(letterId);
    setLetters((prev) => prev.filter((l) => l.id !== letterId));
  }, []);

  const uploadEvidence = useCallback(
    async (file) => {
      const result = await evidenceService.uploadEvidence(complaintId, file);
      setEvidence((prev) => [result, ...prev]);
      return result;
    },
    [complaintId]
  );

  const deleteEvidence = useCallback(async (evidenceId) => {
    await evidenceService.deleteEvidence(evidenceId);
    setEvidence((prev) => prev.filter((e) => e.id !== evidenceId));
  }, []);

  const extractEvidenceText = useCallback(async (evidenceId) => {
    const result = await evidenceService.extractText(evidenceId);
    setEvidence((prev) => prev.map((e) => (e.id === evidenceId ? result : e)));
    return result;
  }, []);

  const runFullPipeline = useCallback(async () => {
    const result = await coordinatorService.runFullPipeline(complaintId);
    setComplaint(result.complaint);
    if (result.analysis) setAnalysis(result.analysis);
    if (result.retrieved_laws?.length) setRetrievedLaws(result.retrieved_laws);
    if (result.reasoning) setReasoning(result.reasoning);
    if (result.prediction) {
      // Same replace semantics as runPredictOutcome above.
      setPredictions([result.prediction]);
    }
    if (result.generated_letter) setLetters((prev) => [result.generated_letter, ...prev]);
    if (result.authority_recommendations?.length) {
      setAuthorityRecommendations(result.authority_recommendations);
    }
    setPipelineStepStatus(result.step_status);
    return result;
  }, [complaintId]);

  return {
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
    refetch: loadAll,
    actions: {
      updateComplaint,
      runAnalysis,
      runRetrieveLaws,
      runReasoning,
      runPredictOutcome,
      runRecommendAuthorities,
      runGenerateLetter,
      deleteLetter,
      uploadEvidence,
      deleteEvidence,
      extractEvidenceText,
      runFullPipeline,
    },
  };
}
