import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { questionBank, type Question, type Domain } from './quizData'

type Screen = 'start' | 'subject' | 'quiz' | 'result'

type AnswersState = {
  [questionId: string]: string[] // single + multi + text (normalized)
}

type QuestionResult = {
  question: Question
  userAnswer: string[]
  isCorrect: boolean
}

type ResultSummary = {
  score: number
  total: number
  correctCount: number
  questionResults: QuestionResult[]
}

const LS_THEME_KEY = 'quiz-theme'
const LS_LAST_SCORE_KEY = 'quiz-last-score'
const LS_USED_IDS_KEY_PREFIX = 'quiz-used-question-ids'
const QUIZ_LENGTH = 5

function useDarkMode() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    const stored = window.localStorage.getItem(LS_THEME_KEY)
    if (stored === 'dark') return true
    if (stored === 'light') return false
    return window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
      ? true
      : false
  })

  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
      window.localStorage.setItem(LS_THEME_KEY, 'dark')
    } else {
      root.classList.remove('dark')
      window.localStorage.setItem(LS_THEME_KEY, 'light')
    }
  }, [isDark])

  return {
    isDark,
    toggle: () => setIsDark((prev: boolean) => !prev),
  }
}

function calculateResult(
  questions: Question[],
  answers: AnswersState,
): ResultSummary {
  let correctCount = 0
  const questionResults: QuestionResult[] = []

  for (const q of questions) {
    const userAnswer = answers[q.id] ?? []
    const correct = q.correctAnswer
    let isCorrect = false

    if (q.type === 'text') {
      const userText = (userAnswer[0] ?? '').trim().toLowerCase()
      const expected = (correct[0] ?? '').trim().toLowerCase()
      if (userText && userText === expected) {
        correctCount++
        isCorrect = true
      }
    } else {
      const sortedUser = [...userAnswer].sort()
      const sortedCorrect = [...correct].sort()
      if (
        sortedUser.length === sortedCorrect.length &&
        sortedUser.every((val, idx) => val === sortedCorrect[idx])
      ) {
        correctCount++
        isCorrect = true
      }
    }

    questionResults.push({
      question: q,
      userAnswer,
      isCorrect,
    })
  }

  const total = questions.length
  const score = Math.round((correctCount / total) * 100)

  return { score, total, correctCount, questionResults }
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

function buildNewQuizQuestions(domain: Domain): Question[] {
  if (typeof window === 'undefined') {
    // Fallback for environments without window (e.g. build time)
    return shuffle(
      questionBank.filter((q) => q.domain === domain),
    ).slice(0, QUIZ_LENGTH)
  }

  const domainQuestions = questionBank.filter((q) => q.domain === domain)

  let usedIds: string[] = []
  const key = `${LS_USED_IDS_KEY_PREFIX}-${domain}`
  const stored = window.localStorage.getItem(key)
  if (stored) {
    try {
      usedIds = JSON.parse(stored) as string[]
    } catch {
      usedIds = []
    }
  }

  // Prefer questions that were never used before (within this domain).
  let pool = domainQuestions.filter((q) => !usedIds.includes(q.id))

  // If we don't have enough unused questions to build a full quiz,
  // reset and start a fresh cycle.
  if (pool.length < QUIZ_LENGTH) {
    usedIds = []
    pool = domainQuestions
  }

  const nextQuestions = shuffle(pool).slice(0, QUIZ_LENGTH)
  const nextIds = nextQuestions.map((q) => q.id)

  const updatedUsed = [...usedIds, ...nextIds]
  window.localStorage.setItem(key, JSON.stringify(updatedUsed))

  return nextQuestions
}

function formatAnswerText(question: Question, values: string[]): string {
  if (question.type === 'text') {
    return (values[0] ?? '').trim() || '—'
  }

  if (!question.options || question.options.length === 0) {
    return values.join(', ')
  }

  const labelById = new Map(
    question.options.map((opt) => [opt.id, opt.label] as const),
  )

  const labels = values
    .map((id) => labelById.get(id) ?? id)
    .filter((label) => label && label.trim().length > 0)

  return labels.length > 0 ? labels.join(', ') : '—'
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('start')
  const [domain, setDomain] = useState<Domain | null>(null)
  const [questions, setQuestions] = useState<Question[]>(() =>
    buildNewQuizQuestions('networking'),
  )
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswersState>({})
  const [result, setResult] = useState<ResultSummary | null>(null)

  const { isDark, toggle } = useDarkMode()

  const totalQuestions = questions.length
  const currentQuestion = useMemo(
    () => questions[currentIndex],
    [questions, currentIndex],
  )

  useEffect(() => {
    const last = window.localStorage.getItem(LS_LAST_SCORE_KEY)
    if (last) {
      try {
        const parsed = JSON.parse(last) as ResultSummary
        setResult(parsed)
      } catch {
        // ignore invalid data
      }
    }
  }, [])

  const handleStart = () => {
    setScreen('subject')
  }

  const handleDomainSelect = (nextDomain: Domain) => {
    setDomain(nextDomain)
    const nextQuestions = buildNewQuizQuestions(nextDomain)
    setQuestions(nextQuestions)
    setAnswers({})
    setScreen('quiz')
    setCurrentIndex(0)
  }

  const handleAnswerChange = (question: Question, value: string | string[]) => {
    setAnswers((prev: AnswersState) => {
      if (question.type === 'single' || question.type === 'text') {
        return { ...prev, [question.id]: [typeof value === 'string' ? value : value[0] ?? ''] }
      }
      // multi-select: value is an array
      return { ...prev, [question.id]: Array.isArray(value) ? value : [value] }
    })
  }

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev: number) => prev + 1)
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev: number) => prev - 1)
    }
  }

  const handleSubmit = () => {
    const confirmSubmit = window.confirm(
      'Submit quiz? You will see your score and feedback.',
    )
    if (!confirmSubmit) return

    const summary = calculateResult(questions, answers)
    setResult(summary)
    window.localStorage.setItem(LS_LAST_SCORE_KEY, JSON.stringify(summary))
    setScreen('result')
  }

  const handleRestart = () => {
    setAnswers({})
    setCurrentIndex(0)
    setScreen('start')
  }

  const progressLabel = `${currentIndex + 1} / ${totalQuestions}`

  const currentAnswer = answers[currentQuestion.id] ?? []

  const progressPercent = ((currentIndex + 1) / totalQuestions) * 100

  return (
    <div className="w-full px-4 py-10">
      <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.8)] backdrop-blur-xl ring-1 ring-white/10 dark:bg-slate-950/70">
        <header className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              Daily Quiz Lab
            </h1>
            <p className="text-xs text-slate-300">
              Tiny bites of frontend, built for Gen‑Z focus sessions.
            </p>
          </div>
          <button
            type="button"
            onClick={toggle}
            className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <span
              aria-hidden
              className="text-base leading-none"
            >
              {isDark ? '🌙' : '☀️'}
            </span>
            <span>{isDark ? 'Dark' : 'Light'}</span>
          </button>
        </header>

        {screen === 'start' && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-slate-50">
                Choose your practice mode
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Short 5-question sets focused on one topic at a time. Perfect
                for quick revision sprints.
              </p>

              {result && (
                <div className="mt-2 rounded-lg bg-slate-900/70 px-3 py-2 text-xs text-slate-200">
                  <p className="font-medium">
                    Last score: {result.score}% ({result.correctCount} of{' '}
                    {result.total} correct)
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleStart}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 via-violet-400 to-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-md shadow-sky-900/40 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <span>Pick Subject</span>
              <span aria-hidden>🎯</span>
            </button>

            <p className="text-[11px] text-slate-400">
              No login. No ads. Bas daily thoda sa consistent practice.
            </p>
          </div>
        )}

        {screen === 'subject' && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-slate-50">
                Pick a subject
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Har subject ke multiple sets hain. Jo area weak lag raha ho,
                usko baar‑baar practice karo.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 text-sm text-slate-100 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleDomainSelect('networking')}
                className="rounded-2xl border border-sky-500/40 bg-sky-500/10 px-4 py-3 text-left shadow-sm shadow-sky-900/40 transition hover:border-sky-400 hover:bg-sky-500/20"
              >
                <p className="flex items-center gap-2 font-semibold">
                  <span>Networking</span>
                  <span aria-hidden>🌐</span>
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  OSI, TCP/UDP, IP, subnetting — placement ke favourite topics.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleDomainSelect('dbms')}
                className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-left shadow-sm shadow-emerald-900/40 transition hover:border-emerald-400 hover:bg-emerald-500/20"
              >
                <p className="flex items-center gap-2 font-semibold">
                  <span>DBMS / SQL</span>
                  <span aria-hidden>🗄️</span>
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Keys, joins, normalization, performance — interview must‑haves.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleDomainSelect('oops')}
                className="rounded-2xl border border-violet-500/40 bg-violet-500/10 px-4 py-3 text-left shadow-sm shadow-violet-900/40 transition hover:border-violet-400 hover:bg-violet-500/20"
              >
                <p className="flex items-center gap-2 font-semibold">
                  <span>OOPs</span>
                  <span aria-hidden>🧩</span>
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Encapsulation, inheritance, polymorphism, abstraction — theory
                  + examples.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleDomainSelect('technical')}
                className="rounded-2xl border border-fuchsia-500/40 bg-fuchsia-500/10 px-4 py-3 text-left shadow-sm shadow-fuchsia-900/40 transition hover:border-fuchsia-400 hover:bg-fuchsia-500/20"
              >
                <p className="flex items-center gap-2 font-semibold">
                  <span>Core Tech Mix</span>
                  <span aria-hidden>🧠</span>
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Mixed conceptual questions for overall technical confidence.
                </p>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setScreen('start')}
              className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-medium text-slate-200 shadow-sm transition hover:border-slate-500 hover:bg-slate-900"
            >
              ⬅️ Back
            </button>
          </div>
        )}

        {screen === 'quiz' && (
          <div className="space-y-6">
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/80 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-slate-100">
                  <span className="text-[13px]">🔥</span>
                  Question {currentIndex + 1}
                </span>
                <span>{progressLabel}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-medium leading-relaxed text-slate-50">
                {currentQuestion.question}
              </p>

              {currentQuestion.type === 'single' && currentQuestion.options && (
                <div className="space-y-2">
                  {currentQuestion.options.map((opt) => (
                    <label
                      key={opt.id}
                      className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 shadow-sm shadow-black/40 transition hover:border-sky-400/80 hover:bg-slate-900"
                    >
                      <input
                        type="radio"
                        name={currentQuestion.id}
                        className="h-4 w-4 text-sky-400 focus:ring-sky-400"
                        checked={currentAnswer[0] === opt.id}
                        onChange={() =>
                          handleAnswerChange(currentQuestion, opt.id)
                        }
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              )}

              {currentQuestion.type === 'multi' && currentQuestion.options && (
                <div className="space-y-2">
                  {currentQuestion.options.map((opt) => {
                    const checked = currentAnswer.includes(opt.id)
                    return (
                      <label
                        key={opt.id}
                        className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 shadow-sm shadow-black/40 transition hover:border-violet-400/80 hover:bg-slate-900"
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 text-violet-400 focus:ring-violet-400"
                          checked={checked}
                          onChange={(
                            _event: ChangeEvent<HTMLInputElement>,
                          ) => {
                            const next = checked
                              ? currentAnswer.filter((id: string) => id !== opt.id)
                              : [...currentAnswer, opt.id]
                            handleAnswerChange(currentQuestion, next)
                          }}
                        />
                        <span>{opt.label}</span>
                      </label>
                    )
                  })}
                </div>
              )}

              {currentQuestion.type === 'text' && (
                <div className="space-y-1">
                  <input
                    type="text"
                    value={currentAnswer[0] ?? ''}
                    onChange={(event: ChangeEvent<HTMLInputElement>) =>
                      handleAnswerChange(currentQuestion, event.target.value)
                    }
                    placeholder="Type your answer here"
                    className="w-full rounded-2xl border border-slate-700/80 bg-slate-900/60 px-3 py-2 text-sm text-slate-50 shadow-sm shadow-black/40 outline-none ring-0 transition placeholder:text-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400"
                  />
                  <p className="text-[11px] text-slate-300">
                    Answers are checked in a simple case-insensitive way.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="inline-flex items-center justify-center rounded-2xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-100 shadow-sm shadow-black/40 transition hover:border-slate-400 hover:bg-slate-800 disabled:cursor-not-allowed disabled:border-slate-800 disabled:text-slate-500"
              >
                Previous
              </button>

              <div className="flex flex-1 justify-end gap-2">
                {currentIndex < totalQuestions - 1 && (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-sky-400 to-violet-400 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm shadow-sky-900/40 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                  >
                    Next
                  </button>
                )}

                {currentIndex === totalQuestions - 1 && (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm shadow-emerald-900/40 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    Submit Quiz
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {screen === 'result' && result && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-slate-50">
                Quiz Summary
              </h2>
              <p className="text-sm text-slate-300">
                You answered {result.correctCount} out of {result.total}{' '}
                questions correctly.
              </p>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 rounded-2xl bg-slate-900/70 px-3 py-2 shadow-sm shadow-black/40">
                  <p className="text-xs font-medium text-slate-300">
                    Final Score
                  </p>
                  <p className="text-2xl font-semibold text-slate-50">
                    {result.score}%
                  </p>
                </div>

                <div className="flex-1 rounded-2xl bg-slate-900/70 px-3 py-2 shadow-sm shadow-black/40">
                  <p className="text-xs font-medium text-slate-300">
                    Feedback
                  </p>
                  <div className="space-y-1 text-sm text-slate-200">
                    <p>
                      {result.score === 100 &&
                        'Perfect! You have a solid grip on the basics.'}
                      {result.score >= 70 && result.score < 100 &&
                        'Nice work. A quick review of missed questions can make this 100%.'}
                      {result.score >= 40 && result.score < 70 &&
                        'Good effort. Try the quiz again after revising the topics.'}
                      {result.score < 40 &&
                        'No worries. This quiz is meant for gentle practice—try again when you like.'}
                    </p>
                    <p className="text-[11px] text-slate-300/90">
                      {result.score === 100 &&
                        'Legend mode ON 😎 — ab doston ka bhi test lo!'}
                      {result.score >= 70 && result.score < 100 &&
                        'Bahut ache! Thoda aur padhoge toh full topper vibes aa jayenge 🚀'}
                      {result.score >= 40 && result.score < 70 &&
                        'Decent hai yaar, ab thoda revision karo aur next attempt mein dho daalo 💪'}
                      {result.score < 40 &&
                        'Tension mat le, har pro kabhi na kabhi noob tha. Chill kar, phir se try karte hain 😄'}
                    </p>
                  </div>
                </div>
              </div>

              {result.questionResults.some((r) => !r.isCorrect) && (
                <div className="mt-4 space-y-3 rounded-2xl bg-slate-900/70 p-3 text-xs text-slate-200 shadow-sm shadow-black/40">
                  <p className="font-semibold text-slate-100">
                    Review incorrect answers
                  </p>
                  <div className="space-y-3">
                    {result.questionResults
                      .filter((r) => !r.isCorrect)
                      .map((r) => (
                        <div
                          key={r.question.id}
                          className="rounded-2xl border border-slate-700/70 bg-slate-950/60 px-3 py-2"
                        >
                          <p className="text-[13px] font-medium text-slate-50">
                            {r.question.question}
                          </p>
                          <p className="mt-1 text-[11px] text-red-400">
                            Your answer:{' '}
                            <span className="font-medium">
                              {formatAnswerText(r.question, r.userAnswer)}
                            </span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-emerald-400">
                            Correct answer:{' '}
                            <span className="font-medium">
                              {formatAnswerText(
                                r.question,
                                r.question.correctAnswer,
                              )}
                            </span>
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 via-violet-400 to-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-sm shadow-sky-900/40 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <span>Restart Quiz</span>
              <span aria-hidden>🔁</span>
            </button>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              You can retake this quiz as many times as you like. It&apos;s
              designed for calm, everyday practice.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}


