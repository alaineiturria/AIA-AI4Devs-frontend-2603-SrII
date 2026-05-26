export interface InterviewStep {
  id: number;
  interviewFlowId: number;
  interviewTypeId: number;
  name: string;
  orderIndex: number;
}

export interface InterviewFlowResponse {
  interviewFlow: {
    positionName: string;
    interviewFlow: {
      id: number;
      description: string | null;
      interviewSteps: InterviewStep[];
    };
  };
}

export interface PositionCandidate {
  id: number;
  applicationId: number;
  fullName: string;
  currentInterviewStep: string;
  averageScore: number;
}

export type PositionStatus = 'Abierto' | 'Contratado' | 'Cerrado' | 'Borrador';

export const STATUS_BADGE: Record<PositionStatus, string> = {
  Abierto: 'warning',
  Contratado: 'success',
  Cerrado: 'danger',
  Borrador: 'secondary',
};
