'use client'

import { useState } from 'react'
import { skills } from '@/lib/data'

const views = ['Skills', 'Focus', 'Education'] as const

export function ProfileHead() {
  const [selected, setSelected] = useState<typeof views[number]>('Skills')
  return <section className="profile-head" aria-label="Humanoid profile display">
    <div className="head-shell">
      <div className="brow-lens" aria-hidden="true"><i/></div>
      <div className="face-glass">
        <div className="face-eyes" aria-hidden="true"><i/><i/></div>
        <div className="face-switch" role="group" aria-label="Profile views">
          {views.map(view => <button key={view} type="button" aria-pressed={selected === view}
            aria-controls="face-readout" onClick={() => setSelected(view)}>{view}</button>)}
        </div>
        <div className="face-readout" id="face-readout" aria-live="polite">
          <dl aria-hidden={selected !== 'Skills'}>
            {skills.map(skill => <div key={skill.label}><dt>{skill.label}</dt><dd>{skill.values.join(' · ')}</dd></div>)}
          </dl>
          <div aria-hidden={selected !== 'Focus'}><h3>Research interests</h3>
            <ul><li>Autonomous systems and trajectory prediction</li><li>Humanoid and legged robotics</li><li>Digital twinning and simulation</li></ul>
          </div>
          <div aria-hidden={selected !== 'Education'}><h3>AI &amp; Robotics</h3><p>B.Tech · 2025 to 2029</p><p>Manipal Institute of Technology, Bengaluru</p></div>
        </div>
      </div>
      <div className="jaw-vent" aria-hidden="true"/>
    </div>
    <div className="neck-joint" aria-hidden="true"/><div className="head-base" aria-hidden="true"/>
  </section>
}
