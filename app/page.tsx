import { ArrowDownRight, ArrowUpRight, Github, Linkedin, MapPin } from 'lucide-react'
import Image from 'next/image'
import { ThemeToggle } from '@/components/theme-toggle'
import { ContactLink } from '@/components/contact-link'
import { ProfileHead } from '@/components/profile-head'
import { PortfolioWork } from '@/components/portfolio-work'
import { achievements, profile, skills } from '@/lib/data'

const external = {target:'_blank',rel:'noopener noreferrer'} as const
function SectionHead({label,title,sub}: {label:string,title:string,sub?:string}) { return <div className="section-head"><div><p className="overline">{label}</p><h2>{title}</h2></div>{sub && <p className="section-subtitle">{sub}</p>}</div> }
function External({href,children,label}: {href:string,children:React.ReactNode,label?:string}) { return <a href={href} {...external} aria-label={label} className="external-link focus-ring">{children}<ArrowUpRight size={15} aria-hidden="true" /></a> }

export default function Home() {
  return <>
    <a href="#main" className="skip-link">Skip to main content</a>
    <header className="site-header"><div className="container nav-inner"><a href="#top" aria-label="Atri Dasgupta — Back to top" className="brand focus-ring"><span className="brand-mark" aria-hidden="true">AD</span><span className="brand-caption"><strong>Atri Dasgupta</strong><small>Engineering portfolio</small></span></a><nav aria-label="Primary navigation" className="primary-nav"><a href="#work">Work</a><a href="#skills">Expertise</a><a href="#background">Background</a><a href="#contact" className="nav-contact">Contact <ArrowUpRight size={13} aria-hidden="true" /></a><ThemeToggle/></nav></div></header>
    <main id="main">
      <PortfolioWork intro={
        <div className="hero-copy">
          <p className="overline"><span aria-hidden="true" /> AI &amp; ROBOTICS PORTFOLIO</p>
          <h1>Atri<br/>Dasgupta<span>.</span></h1>
          <h2>Engineering intelligent systems.</h2>
          <p className="hero-description">I’m an AI and Robotics undergraduate at MIT Bengaluru. I build and evaluate intelligent systems, from autonomous mobility models to legged robots and robotic arms.</p>
          <div className="hero-actions">
            <a className="primary-button" href="#work">Explore projects <ArrowDownRight size={17} aria-hidden="true" /></a>
            <External href={profile.github}><Github size={16} aria-hidden="true" /> GitHub</External>
          </div>
        </div>
      }/>
      <section id="skills" className="skills-section"><div className="container content-section"><SectionHead label="TOOLKIT" title="Technical expertise" sub="A practical toolkit spanning software, robotics, and simulation."/><div className="skills-layout"><div className="skill-rows">{skills.map((skill,i)=><div className="skill-row" key={skill.label}><span className="skill-number">0{i+1}</span><div><h3>{skill.label}</h3><p>{skill.values.join(' / ')}</p></div></div>)}</div><ProfileHead/></div></div></section>
      <section id="background" className="container content-section"><SectionHead label="BACKGROUND" title="Experience & recognition" sub="Robotics competitions, early-stage research, leadership, and formal education."/><div className="profile-summary">
        <Image src="/images/atri-portrait.png" alt="Atri Dasgupta in formal attire" width={180} height={180} sizes="(max-width: 540px) 108px, 148px" className="profile-portrait" />
        <div><p className="overline"><MapPin size={14} aria-hidden="true" /> MIT BENGALURU</p><h3>About me</h3><p>I design, prototype, and evaluate intelligent robotic systems. I led a four-member team in a national autonomous mobility challenge, where we developed and tested a multi-agent trajectory prediction system. I’m gaining hands-on experience with humanoid platforms, legged robots, and robotic manipulators.</p></div>
      </div><div className="background-grid"><div><h3 className="column-title">Competition & Research</h3><div className="recognition-list">{achievements.map((item,i)=><article key={item.title} className="recognition-item"><span className="recognition-num">{String(i+1).padStart(2,'0')}</span><div><p className="recognition-result">{item.result}</p><h4>{item.title}</h4><p>{item.detail}</p></div></article>)}</div></div><div><h3 className="column-title">Education & Leadership</h3><div className="timeline"><article className="timeline-entry"><span className="timeline-date">2025 — 2029</span><h4>B.Tech in Artificial Intelligence & Robotics</h4><p>Manipal Institute of Technology, Bengaluru</p></article><article className="timeline-entry"><span className="timeline-date">CURRENT</span><h4>Humanoid Club · CRIM LAB</h4><p>I work on the Booster T1 humanoid with the Humanoid Club at the Center of Robotics and Intelligent Manufacturing (CRIM LAB), MIT Bengaluru.</p></article><article className="timeline-entry"><span className="timeline-date">AUG 2026 — PRESENT</span><h4>Vice President · SDG Club</h4><p>MIT Bengaluru · Coordinate members, events, activities and volunteering alongside the core team.</p></article><article className="timeline-entry"><span className="timeline-date">2010 — 2024</span><h4>Computer Science</h4><p>Bal Bharati Public School, Noida</p></article></div><div className="extra-details"><div><span>CERTIFICATION</span><strong>Linux for Beginners</strong></div><div><span>LANGUAGES</span><strong>English / Hindi / Bengali</strong></div></div></div></div></section>
      <section id="contact" className="contact-section"><div className="container contact-grid"><div><span className="overline">CONTACT</span><h2>Let’s build<br/>what’s <em>next.</em></h2><p>Interested in robotics, AI research, or engineering collaboration? Connect through the channels below.</p></div><div className="contact-details"><div className="contact-detail"><span>EMAIL</span><ContactLink kind="email"/></div><div className="contact-detail"><span>PHONE</span><ContactLink kind="phone"/></div><div className="contact-detail"><span>PROFILES</span><div className="contact-socials"><External href={profile.github}><Github size={18} aria-hidden="true"/> GitHub</External><External href={profile.linkedin}><Linkedin size={18} aria-hidden="true"/> LinkedIn</External></div></div></div></div></section>
    </main>
    <footer className="site-footer"><div className="container footer-inner"><span>© {new Date().getFullYear()} ATRI DASGUPTA</span><span>ROBOTICS · ARTIFICIAL INTELLIGENCE · ENGINEERING</span><a href="#top" aria-label="Back to top">BACK TO TOP ↑</a></div></footer>
  </>
}
