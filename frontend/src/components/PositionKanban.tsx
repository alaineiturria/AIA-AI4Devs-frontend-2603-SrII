import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Spinner, Alert, Button } from 'react-bootstrap';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { ArrowLeft, StarFill, Star } from 'react-bootstrap-icons';
import { getInterviewFlow, getCandidates, updateCandidateStage } from '../services/positionService';
import { InterviewStep, PositionCandidate } from '../types/position';

type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

interface BoardData {
  positionName: string;
  steps: InterviewStep[];
  board: Map<string, PositionCandidate[]>;
}

const UNKNOWN_COLUMN = 'Fase desconocida';

const SCORE_COLORS: Record<number, string> = {
  1: '#dc3545',
  2: '#fd7e14',
  3: '#ffc107',
  4: '#20c997',
  5: '#28a745',
};

function ScoreDisplay({ score }: { score: number }) {
  if (score === 0) {
    return <span className="text-muted" style={{ fontSize: '0.75rem' }}>Sin puntuación</span>;
  }
  const filled = Math.round(score);
  const color = SCORE_COLORS[filled] ?? '#dc3545';
  return (
    <span className="d-flex align-items-center gap-1">
      {Array.from({ length: 5 }, (_, i) =>
        i < filled
          ? <StarFill key={i} size={12} color={color} />
          : <Star key={i} size={12} color="#dee2e6" />
      )}
      <span style={{ fontSize: '0.72rem', color, fontWeight: 600, marginLeft: 2 }}>
        {score.toFixed(1)}
      </span>
    </span>
  );
}

function buildBoard(
  steps: InterviewStep[],
  candidates: PositionCandidate[]
): Map<string, PositionCandidate[]> {
  const sorted = [...steps].sort((a, b) => a.orderIndex - b.orderIndex);
  const map = new Map<string, PositionCandidate[]>();

  sorted.forEach(step => map.set(step.name, []));

  candidates.forEach(candidate => {
    if (map.has(candidate.currentInterviewStep)) {
      map.get(candidate.currentInterviewStep)!.push(candidate);
    } else {
      if (!map.has(UNKNOWN_COLUMN)) {
        map.set(UNKNOWN_COLUMN, []);
      }
      map.get(UNKNOWN_COLUMN)!.push(candidate);
    }
  });

  return map;
}

function PositionKanban() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [pageState, setPageState] = useState<AsyncState<BoardData>>({ status: 'loading' });
  const [dragError, setDragError] = useState<string | null>(null);

  useEffect(() => {
    const positionId = parseInt(id ?? '', 10);

    setPageState({ status: 'loading' });

    Promise.all([getInterviewFlow(positionId), getCandidates(positionId)])
      .then(([flowData, candidatesData]) => {
        const steps = [...flowData.interviewFlow.interviewFlow.interviewSteps].sort(
          (a, b) => a.orderIndex - b.orderIndex
        );
        const board = buildBoard(steps, candidatesData);
        setPageState({
          status: 'success',
          data: {
            positionName: flowData.interviewFlow.positionName,
            steps,
            board,
          },
        });
      })
      .catch((err: unknown) => {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Error al cargar los datos.';
        setPageState({ status: 'error', message });
      });
  }, [id]);

  function handleDragEnd(result: DropResult) {
    if (!result.destination) return;
    if (result.destination.droppableId === result.source.droppableId) return;
    if (pageState.status !== 'success') return;

    const { board, steps } = pageState.data;
    const sourceStepId = result.source.droppableId;
    const destStepId = result.destination.droppableId;
    const draggedIndex = result.source.index;

    const sourceColumn = board.get(sourceStepId) ?? [];
    const destColumn = board.get(destStepId) ?? [];
    const candidate = sourceColumn[draggedIndex];

    if (!candidate) return;

    // Build optimistic board
    const newSourceColumn = sourceColumn.filter((_, i) => i !== draggedIndex);
    const newDestColumn = [...destColumn];
    newDestColumn.splice(result.destination.index, 0, candidate);

    const newBoard = new Map(board);
    newBoard.set(sourceStepId, newSourceColumn);
    newBoard.set(destStepId, newDestColumn);

    // Save pre-drag snapshot for rollback
    const snapshot = new Map(board);

    setPageState({
      status: 'success',
      data: { ...pageState.data, board: newBoard },
    });
    setDragError(null);

    const targetStep = steps.find(s => s.name === destStepId);
    if (!targetStep) {
      // destStepId might be UNKNOWN_COLUMN — no step id to send
      setPageState({
        status: 'success',
        data: { ...pageState.data, board: snapshot },
      });
      setDragError('No se puede mover a la columna de fase desconocida.');
      return;
    }

    updateCandidateStage(candidate.id, candidate.applicationId, targetStep.id).catch(
      (err: unknown) => {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Error al actualizar la fase del candidato.';
        setPageState({
          status: 'success',
          data: { ...pageState.data, board: snapshot },
        });
        setDragError(message);
      }
    );
  }

  if (pageState.status === 'loading') {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </Spinner>
      </Container>
    );
  }

  if (pageState.status === 'error') {
    return (
      <Container className="mt-5">
        <Alert variant="danger" className="mt-3">
          {pageState.message}
        </Alert>
      </Container>
    );
  }

  if (pageState.status !== 'success') return null;

  const { positionName, steps, board } = pageState.data;

  // Build ordered column keys: sorted steps first, then UNKNOWN_COLUMN if present
  const columnKeys: string[] = steps.map(s => s.name);
  if (board.has(UNKNOWN_COLUMN)) {
    columnKeys.push(UNKNOWN_COLUMN);
  }

  const colWidth = Math.max(2, Math.floor(12 / steps.length));

  return (
    <Container className="mt-5">
      <div className="d-flex align-items-center mb-4">
        <Button
          variant="secondary"
          onClick={() => navigate('/positions')}
          className="me-2"
          aria-label="Volver a posiciones"
        >
          <ArrowLeft aria-hidden="true" /> Volver
        </Button>
        <h2 className="text-center mb-0 flex-grow-1">{positionName}</h2>
      </div>

      {dragError && (
        <Alert variant="danger" className="mt-3" onClose={() => setDragError(null)} dismissible>
          {dragError}
        </Alert>
      )}

      <DragDropContext onDragEnd={handleDragEnd}>
        <Row className={steps.length > 6 ? 'flex-nowrap overflow-auto' : ''}>
          {columnKeys.map(stepName => {
            const step = steps.find(s => s.name === stepName);
            const candidates = board.get(stepName) ?? [];

            return (
              <Col
                xs={12}
                md={steps.length > 6 ? undefined : colWidth}
                key={stepName}
                className={`mb-4${steps.length > 6 ? ' flex-shrink-0' : ''}`}
                style={steps.length > 6 ? { minWidth: '220px' } : undefined}
              >
                <Card className="shadow-sm">
                  <Card.Header>
                    <strong>{stepName}</strong>
                  </Card.Header>
                  <Card.Body>
                    <Droppable droppableId={stepName}>
                      {provided => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          style={{ minHeight: '60px' }}
                        >
                          {candidates.length === 0 ? (
                            <p className="text-muted text-center mt-3">Sin candidatos</p>
                          ) : (
                            candidates.map((candidate, index) => (
                              <Draggable
                                key={candidate.id.toString()}
                                draggableId={candidate.id.toString()}
                                index={index}
                              >
                                {providedDraggable => (
                                  <div
                                    ref={providedDraggable.innerRef}
                                    {...providedDraggable.draggableProps}
                                    {...providedDraggable.dragHandleProps}
                                  >
                                    <Card className="shadow-sm mb-2 p-2">
                                      <Card.Title className="fs-6 mb-1">
                                        {candidate.fullName}
                                      </Card.Title>
                                      <div className="mt-1">
                                        <ScoreDisplay score={candidate.averageScore} />
                                      </div>
                                    </Card>
                                  </div>
                                )}
                              </Draggable>
                            ))
                          )}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      </DragDropContext>
    </Container>
  );
}

export default PositionKanban;
