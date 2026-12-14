/**
 * AscQuizPage — sequential one-question-at-a-time quiz for ASC learners
 * (docs/Math.md §7.2, §7.5). The server owns selection + grading; this
 * page renders exactly one question, submits one answer at a time, and
 * shows feedback only after the server persists it.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';

import { Seo } from '../components/seo/index.js';
import {
  Alert,
  Button,
  Card,
  Icon,
  Skeleton,
  toast,
} from '../components/ui/index.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import {
  finishQuizSession,
  getQuizCurrent,
  startQuizSession,
  submitQuizAnswer,
} from '../services/learning.service.js';
import { learningTracker } from '../utils/learningTelemetry.js';
import { getAscSession } from '../utils/ascSession.js';
import { ROUTES } from '../utils/constants.js';

const uuid = () =>
  crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function AscQuizPage() {
  const { quizId } = useParams();
  const session = getAscSession();
  useDocumentTitle('Bài kiểm tra');

  const [state, setState] = useState('loading'); // loading|ready|done|error
  const [error, setError] = useState(null);
  const [quizSession, setQuizSession] = useState(null);
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null); // {correct, explanation}
  const [attempt, setAttempt] = useState(null);
  const [busy, setBusy] = useState(false);

  const shownAtRef = useRef(null);
  const revisionsRef = useRef(0);
  const idempotencyRef = useRef(null);

  /* --------------------------- session ----------------------------- */

  const applyQuestion = useCallback((q, sess) => {
    setQuestion(q);
    setSelected(null);
    setFeedback(null);
    shownAtRef.current = q ? Date.now() : null;
    revisionsRef.current = 0;
    idempotencyRef.current = q ? uuid() : null;
    if (sess) setQuizSession(sess);
    if (q) {
      learningTracker.track('question_shown', {
        quizSessionId: sess?._id,
        questionId: q._id,
        displaySequence: sess?.answeredCount ?? 0,
      });
    }
  }, []);

  useEffect(() => {
    if (!session?.token) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const res = await startQuizSession(quizId);
        if (cancelled) return;
        setQuizSession(res.session);
        applyQuestion(res.question, res.session);
        setState(res.done ? 'done' : 'ready');
        if (res.done) await finish(res.session._id);
      } catch (err) {
        if (cancelled) return;
        setError(err?.message ?? 'Không thể bắt đầu bài kiểm tra.');
        setState('error');
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId, session?.token]);

  const finish = useCallback(async (sessionId) => {
    try {
      const res = await finishQuizSession(sessionId);
      setAttempt(res?.attempt ?? null);
      setState('done');
    } catch {
      setState('done');
    }
  }, []);

  /* ---------------------------- answer ------------------------------ */

  const handleSelect = (idx) => {
    if (feedback || busy) return;
    if (selected !== idx) revisionsRef.current += 1;
    setSelected(idx);
    learningTracker.track('answer_changed', {
      questionId: question?._id,
      optionIndex: idx,
      revision: revisionsRef.current,
    });
  };

  const handleSubmit = async () => {
    if (selected === null || busy || !quizSession || !question) return;
    setBusy(true);
    try {
      const res = await submitQuizAnswer(quizSession._id, {
        questionId: question._id,
        selectedIndex: selected,
        idempotencyKey: idempotencyRef.current,
        responseTimeMs: shownAtRef.current ? Date.now() - shownAtRef.current : null,
        revisionCount: revisionsRef.current,
      });
      setFeedback({ correct: res.correct, explanation: res.explanation });
      learningTracker.track('answer_submitted', {
        questionId: question._id,
        selectedIndex: selected,
        responseTimeMs: shownAtRef.current ? Date.now() - shownAtRef.current : null,
      });
      setQuizSession((prev) => ({ ...prev, answeredCount: res.progress?.answered ?? prev.answeredCount }));
      if (res.done) {
        await finish(quizSession._id);
      }
    } catch (err) {
      toast.error(err?.message ?? 'Gửi câu trả lời thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleNext = () => {
    // The answer response already advanced the session; fetch current.
    getQuizCurrent(quizSession._id)
      .then((res) => {
        if (res.done || !res.question) {
          finish(quizSession._id);
          return;
        }
        applyQuestion(res.question, res.session);
        setState('ready');
      })
      .catch(() => toast.error('Không tải được câu tiếp theo.'));
  };

  /* ----------------------------- render ----------------------------- */

  if (!session?.token) return <Navigate to={ROUTES.classroomActivate} replace />;

  const total = quizSession?.maxQuestions || '?';
  const answered = quizSession?.answeredCount ?? 0;

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-8">
      <Seo title="Bài kiểm tra" noIndex />

      <header className="mb-5">
        <Link
          to={ROUTES.classroom}
          className="mb-2 inline-flex items-center gap-1 text-sm text-text-muted hover:text-text"
        >
          <Icon name="ArrowLeft" size={14} />
          Về lớp học
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-text">Bài kiểm tra</h1>
        {state !== 'done' && (
          <p className="mt-1 text-sm text-text-muted">
            Câu {Math.min(answered + 1, Number(total) || answered + 1)} / {total}
          </p>
        )}
      </header>

      {state === 'loading' && (
        <div className="space-y-3">
          <Skeleton className="h-6 w-3/4" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      )}

      {state === 'error' && (
        <Alert variant="danger" title="Lỗi">
          {error}
        </Alert>
      )}

      {state === 'done' && (
        <Card className="p-6 text-center">
          <span className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
            <Icon name={attempt?.passed ? 'CheckCircle2' : 'Award'} size={24} />
          </span>
          <h2 className="text-xl font-semibold text-text">
            {attempt?.passed ? 'Đạt' : 'Hoàn thành'}
          </h2>
          {attempt && (
            <p className="mt-2 text-text-muted">
              Điểm: <strong className="text-text">{attempt.score}</strong>/100 ·{' '}
              {attempt.correctCount}/{attempt.totalQuestions} câu đúng
            </p>
          )}
          <div className="mt-5 flex justify-center gap-2">
            <Link to={ROUTES.classroom}>
              <Button variant="outline">Về lớp học</Button>
            </Link>
          </div>
        </Card>
      )}

      {state === 'ready' && question && (
        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-base font-medium leading-relaxed text-text">
              {question.question}
            </p>
          </Card>

          <ul className="space-y-2" role="radiogroup" aria-label="Lựa chọn trả lời">
            {question.options.map((opt, idx) => {
              const isSelected = selected === idx;
              return (
                <li key={idx}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={Boolean(feedback) || busy}
                    onClick={() => handleSelect(idx)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                      isSelected
                        ? 'border-primary bg-primary/5 text-text'
                        : 'border-border bg-bg-subtle text-text hover:border-primary/40'
                    } ${feedback ? 'cursor-default opacity-90' : ''}`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                        isSelected ? 'border-primary bg-primary text-white' : 'border-border text-text-muted'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {feedback && (
            <Alert
              variant={feedback.correct ? 'success' : 'warning'}
              title={feedback.correct ? 'Chính xác!' : 'Chưa đúng'}
            >
              {feedback.explanation || 'Tiếp tục với câu hỏi tiếp theo.'}
            </Alert>
          )}

          <div className="flex justify-end gap-2 pt-1">
            {!feedback ? (
              <Button onClick={handleSubmit} disabled={selected === null || busy}>
                {busy ? 'Đang gửi…' : 'Gửi câu trả lời'}
              </Button>
            ) : (
              <Button onClick={handleNext}>Câu tiếp theo</Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
