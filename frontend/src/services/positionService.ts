import axios from 'axios';
import { InterviewFlowResponse, PositionCandidate } from '../types/position';

const BASE = 'http://localhost:3010';

export const getInterviewFlow = (positionId: number): Promise<InterviewFlowResponse> =>
  axios.get<InterviewFlowResponse>(`${BASE}/position/${positionId}/interviewflow`).then(r => r.data);

export const getCandidates = (positionId: number): Promise<PositionCandidate[]> =>
  axios.get<PositionCandidate[]>(`${BASE}/position/${positionId}/candidates`).then(r => r.data);

export const updateCandidateStage = (
  candidateId: number,
  applicationId: number,
  currentInterviewStep: number
): Promise<void> =>
  axios
    .put(`${BASE}/candidates/${candidateId}`, { applicationId, currentInterviewStep })
    .then(r => r.data);
