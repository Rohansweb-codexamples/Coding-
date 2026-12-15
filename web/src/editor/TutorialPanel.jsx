import { useState } from 'react'
import { TUTORIALS } from './tutorials.js'

export default function TutorialPanel({ onInsert, onLoadState, initialId = null }) {
  const [activeId, setActiveId] = useState(initialId)
  const [done, setDone] = useState({})
  const active = TUTORIALS.find((tutorial) => tutorial.id === activeId) || null

  const toggleDone = (key) => setDone((current) => ({ ...current, [key]: !current[key] }))

  if (!active) {
    return (
      <div className="tutorials">
        <p className="tutorials__lead">
          Step-by-step guides. Each one hands you the blocks, so you only have to snap them together.
        </p>
        {TUTORIALS.map((tutorial) => {
          const completed = tutorial.steps.filter((_, index) => done[`${tutorial.id}:${index}`]).length
          return (
            <button
              type="button"
              key={tutorial.id}
              className="tutorial-card"
              onClick={() => setActiveId(tutorial.id)}
              style={{ '--accent': tutorial.accent }}
            >
              <div className="tutorial-card__top">
                <span className="tutorial-card__dot" />
                <span className="tutorial-card__level">{tutorial.level}</span>
                <span className="tutorial-card__minutes">{tutorial.minutes} min</span>
              </div>
              <h3>{tutorial.title}</h3>
              <p>{tutorial.blurb}</p>
              <span className="tutorial-card__progress">
                {completed ? `${completed}/${tutorial.steps.length} steps done` : 'Open'}
              </span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div className="tutorial">
      <button type="button" className="tutorial__back" onClick={() => setActiveId(null)}>
        All tutorials
      </button>
      <h3 className="tutorial__title" style={{ '--accent': active.accent }}>
        {active.title}
      </h3>
      <p className="tutorial__intro">{active.intro}</p>

      <button type="button" className="btn btn--primary btn--full" onClick={() => onLoadState(active.state)}>
        {active.routineLabel}
      </button>
      <p className="tutorial__hint">Loads a finished version into the workspace — handy if you get stuck.</p>

      <ol className="steps">
        {active.steps.map((step, index) => {
          const key = `${active.id}:${index}`
          return (
            <li key={key} className={done[key] ? 'step step--done' : 'step'}>
              <button
                type="button"
                className="step__check"
                onClick={() => toggleDone(key)}
                aria-label={done[key] ? 'Mark step as not done' : 'Mark step as done'}
              >
                {done[key] ? <span className="step__tick" aria-hidden="true" /> : index + 1}
              </button>
              <div className="step__body">
                <h4>{step.title}</h4>
                <p>{step.body}</p>
                {step.snippet && (
                  <button type="button" className="btn btn--tiny btn--add" onClick={() => onInsert(step.snippet)}>
                    Add these blocks
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      <div className="challenges">
        <h4>Now try this</h4>
        <ul>
          {active.challenges.map((challenge) => (
            <li key={challenge}>{challenge}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
