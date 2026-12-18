'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, ScanLine } from 'lucide-react'
import Image from 'next/image'
import { projects } from '@/lib/data'
import { cycleDuration, paintWorkcell, workcellPose } from '@/lib/workcell'


function Workcell({ onSelect }: { onSelect: (index: number) => void }) {
  const [shown, setShown] = useState(0)
  const [phase, setPhase] = useState('In position')
  const canvas = useRef<HTMLCanvasElement>(null)
  const card = useRef<HTMLDivElement>(null)

  function render(ms: number) {
    const pose = workcellPose(ms)
    const context = canvas.current?.getContext('2d')
    if (context && canvas.current) {
      context.setTransform(canvas.current.width / 700, 0, 0, canvas.current.height / 360, 0, 0)
      paintWorkcell(context, pose)
    }
    if (card.current) {
      card.current.style.left = `${pose.card.x / 7}%`
      card.current.style.top = `${pose.card.y / 3.6}%`
      card.current.style.rotate = `${pose.tilt}deg`
      card.current.style.setProperty('--scan', `${pose.scan * 100}%`)
      card.current.classList.toggle('is-scanning', pose.scan >= 0 && pose.scan <= 1)
    }
  }

  useEffect(() => {
    const surface = canvas.current
    if (!surface) return
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    surface.width = 700 * ratio
    surface.height = 360 * ratio
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let frame = 0
    let previous = 0
    let elapsed = 0
    let current = 0
    function tick(now: number) {
      if (previous) elapsed += Math.min(now - previous, 70)
      previous = now
      if (elapsed >= cycleDuration) {
        elapsed = 0
        current = (current + 1) % projects.length
        setShown(current)
      }
      render(elapsed)
      setPhase(elapsed < 750 ? 'Receiving' : elapsed < 1840 ? 'Placing' : elapsed < 3000 ? 'Inspecting' : elapsed < 5500 ? 'In position' : 'Dispatching')
      frame = requestAnimationFrame(tick)
    }
    function sync() {
      cancelAnimationFrame(frame)
      previous = 0
      if (preference.matches) {
        elapsed = 3600
        render(elapsed)
        setPhase('In position')
      } else if (visible && !document.hidden) {
        frame = requestAnimationFrame(tick)
      }
    }
    render(3600)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(surface)
    preference.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      preference.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  const project = projects[shown]

  return (
    <a className="workcell" href="#project-inspector" aria-label={`View project: ${project.title}`} onClick={() => onSelect(shown)}>
      <div className="cell-heading">
        <span>Project handling cell</span><span className="cell-phase">{phase}</span>
      </div>
      <div className="cell-stage" aria-hidden="true">
        <canvas ref={canvas} width={700} height={360} />
        <span className="stage-label stage-left">A / HANDLING</span>
        <span className="stage-label stage-right">B / INSPECTION</span>
        <div className="cell-card" ref={card}>
          <div><small>PROJECT {project.index}</small><strong>{project.title}</strong></div>
        </div>
      </div>
      <div className="cell-controls"><span>Project {project.index} of 05</span><strong>View project <ArrowUpRight size={16}/></strong></div>
    </a>
  )
}

export function PortfolioWork({ intro }: { intro: ReactNode }) {
  const [selected, setSelected] = useState(0)
  const project = projects[selected]

  return <>
    <section id="top" className="container hero">
      <div className="hero-grid">
        {intro}
        <Workcell onSelect={setSelected} />
      </div>
      <div className="hero-bottom">
        <span><i aria-hidden="true" /> BENGALURU, INDIA</span>
        <a href="#work">PROJECT INDEX <ArrowDownRight size={14} aria-hidden="true" /></a>
      </div>
    </section>

    <section id="work" className="container content-section">
      <div className="section-head">
        <div>

          <h2>Selected work</h2>
        </div>
        <p className="section-subtitle">Autonomous systems, hands-on robotics, and applied AI research.</p>
      </div>
      <div className="work-layout">
        <div className="project-list" aria-label="Choose a project">
          {projects.map((item, index) => {
            return <button type="button" key={item.index} aria-pressed={index === selected} aria-controls="project-inspector" className="project-button" onClick={() => setSelected(index)}>
              <span><strong>{item.title}</strong><small>{item.category}</small></span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          })}
        </div>
        <article className="project-inspector" id="project-inspector" tabIndex={-1} aria-labelledby="active-project">
          <div className="inspector-bar"><span><ScanLine size={15} aria-hidden="true" /> Project notes</span><span>{project.index} / 0{projects.length}</span></div>
          <div className="inspector-body" key={project.index}>
            <div className="inspector-kicker">{project.status}</div>
            <h3 id="active-project">{project.title}</h3>
            <p>{project.description}</p>
            {'metrics' in project && project.metrics && <>
              <figure className="trajectory-figure">
                <Image src="/images/trajectory-prediction.png" alt="nuScenes trajectory plot showing predicted and observed agent paths alongside ground truth" width={1200} height={606} sizes="(max-width: 760px) 92vw, 65vw" />
                <figcaption>Example prediction on nuScenes. The figures below summarize the full evaluation.</figcaption>
              </figure>
              <div className="metric-grid">
                {project.metrics.map(metric => <div key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}
              </div>
              <p>{project.note}</p>
              <a href={project.href} target="_blank" rel="noopener noreferrer" className="external-link">View repository <ArrowUpRight size={15} aria-hidden="true" /></a>
            </>}
            <div className="tag-row">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          </div>
        </article>
      </div>
    </section>
  </>
}
