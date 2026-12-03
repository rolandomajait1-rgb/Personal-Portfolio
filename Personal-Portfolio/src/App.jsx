import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Box,
  Briefcase,
  Camera,
  Check,
  Code2,
  Command,
  Copy,
  Download,
  Eye,
  GraduationCap,
  Menu,
  Send,
  X,
} from 'lucide-react';
import './styles/portfolio3d.css';
import AmbientDepth3D from './components/AmbientDepth3D';
import Scene3D from './components/Scene3D';
import Card3D from './components/Card3D';
import HoloPhoto from './components/HoloPhoto';
import ProjectModal from './components/ProjectModal';
import Reveal from './components/Reveal';
import ResumeDrawer from './components/ResumeDrawer';
import CommandPalette from './components/CommandPalette';
import {
  EDUCATION_TIMELINE,
  EXPERIENCE_TIMELINE,
  NAV_ITEMS,
  PROFILE,
  PROJECT_CATEGORIES,
  PROJECTS,
  SKILL_PILLARS,
  STATS,
} from './data/portfolioData';

function SkillIcon({ id }) {
  if (id === 'web') return <Code2 size={20} />;
  if (id === '3d') return <Box size={20} />;
  return <Camera size={20} />;
}

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);

  const [portraitMode, setPortraitMode] = useState('studio');
  const [projectFilter, setProjectFilter] = useState('all');
  const [selectedProject, setSelectedProject] = useState(null);

  const [resumeOpen, setResumeOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);

  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formSent, setFormSent] = useState(false);

  const progressBarRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
      if (e.key === 'Escape') setLightboxImg(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (!progressBarRef.current) return;
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressBarRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / maxS)).toFixed(4)})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-30% 0px -58% 0px', threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const visibleProjects = useMemo(() => {
    if (projectFilter === 'all') return PROJECTS;
    return PROJECTS.filter((p) => p.category === projectFilter);
  }, [projectFilter]);

  const resumeHref = `${import.meta.env.BASE_URL}${PROFILE.resumeFile}`;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore silently
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormSent(true);
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <>
      {/* Full-Page Unified 3D Glass Depth Backdrop */}
      <AmbientDepth3D />

      <div className="studio-foreground">
        {/* ================================================================
            STICKY DARK STUDIO HEADER
        ================================================================ */}
        <header className="studio-header">
          <div className="header-inner">
            <a href="#home" className="brand-mark" onClick={() => setMenuOpen(false)}>
              <span className="brand-badge">{PROFILE.initials}</span>
              <span className="brand-name">{PROFILE.name}</span>
            </a>

            <nav aria-label="Primary navigation">
              <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={activeSection === item.id ? 'active' : ''}
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="header-actions">
              <button type="button" className="cmd-btn" onClick={() => setCmdOpen(true)} title="Ctrl+K">
                <Command size={12} />
                <span>K</span>
              </button>

              <button type="button" className="btn-white-sm" onClick={() => setResumeOpen(true)}>
                <Eye size={13} />
                <span className="header-cv-label">Resume</span>
              </button>

              <button
                type="button"
                className="mobile-menu-btn"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Toggle menu"
              >
                {menuOpen ? <X size={16} /> : <Menu size={16} />}
              </button>
            </div>
          </div>

          <div className="scroll-progress-track" aria-hidden="true">
            <div ref={progressBarRef} className="scroll-progress-fill" />
          </div>
        </header>

        <main>
          {/* ==============================================================
              01 · HERO — INTERACTIVE 3D PORTRAIT + CLEAN TYPOGRAPHY
          ============================================================== */}
          <section id="home" className="hero-section">
            <div className="container">
              <div className="hero-grid">
                <div className="hero-copy">
                  <span className="status-pill-hero">
                    <span className="status-green-dot" />
                    <span>{PROFILE.availability} · {PROFILE.shortLocation}</span>
                  </span>

                  <h1 className="hero-title">{PROFILE.name}</h1>
                  <p className="hero-subtitle">{PROFILE.roleHeadline}</p>
                  <p className="hero-desc">{PROFILE.summary}</p>

                  <div className="hero-cta-row">
                    <button type="button" className="btn-primary" onClick={() => setResumeOpen(true)}>
                      <Eye size={15} />
                      <span>Preview Resume</span>
                    </button>
                    <a href="#projects" className="btn-glass">
                      <span>Explore Work</span>
                      <ArrowDown size={15} />
                    </a>
                  </div>

                  <div className="hero-meta-strip">
                    {STATS.map((st) => (
                      <div key={st.label} className="hero-stat">
                        <strong>{st.value}</strong>
                        <span>{st.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive 3D Portrait of Rolando */}
                <div className="hero-portrait-stage">
                  <Scene3D mode={portraitMode} />
                  <div className="portrait-mode-bar" role="group" aria-label="3D portrait modes">
                    {[
                      { id: 'studio', label: 'Studio' },
                      { id: 'mono', label: 'Mono' },
                      { id: 'scan', label: 'Hologram' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className={`portrait-mode-btn ${portraitMode === m.id ? 'active' : ''}`}
                        onClick={() => setPortraitMode(m.id)}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              02 · SELECTED WORK — VISUAL 3D CARDS WITH STUDIO PICTURES
          ============================================================== */}
          <section id="projects" className="studio-section">
            <div className="container">
              <Reveal className="section-header">
                <div>
                  <span className="section-eyebrow">01 / Selected Work</span>
                  <h2 className="section-heading">Featured Projects</h2>
                </div>

                <div className="filter-row" role="tablist" aria-label="Filter projects">
                  {PROJECT_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={projectFilter === cat.id}
                      className={`filter-btn ${projectFilter === cat.id ? 'active' : ''}`}
                      onClick={() => setProjectFilter(cat.id)}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </Reveal>

              <div className="projects-visual-grid">
                {visibleProjects.map((project, idx) => (
                  <Reveal key={project.id} delay={(idx % 2) * 80}>
                    <Card3D
                      className="project-3d-card hover-arrow-group"
                      style={{ height: '100%' }}
                      onClick={() => setSelectedProject(project)}
                    >
                      <HoloPhoto
                        src={project.image}
                        alt={project.title}
                        className={`project-thumb-wrap ${project.imgFocus || ''}`}
                      >
                        <div className="project-thumb-overlay" />
                        <span className="project-thumb-badge">{project.categoryLabel}</span>
                        <span className={`status-badge project-thumb-status status-${project.statusType}`}>
                          <span className="status-dot" />
                          {project.status}
                        </span>
                      </HoloPhoto>

                      <div className="project-body">
                        <div className="project-title-row">
                          <h3>{project.title}</h3>
                          <ArrowUpRight size={18} className="hover-arrow" style={{ color: '#94a3b8', flexShrink: 0 }} />
                        </div>
                        <p className="project-brief">{project.description}</p>
                        <div className="tag-row">
                          {project.tags.map((tag) => (
                            <span key={tag} className="tag-chip">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Card3D>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* ==============================================================
              03 · SKILLS — 3 SLEEK 3D DISCIPLINE CARDS
          ============================================================== */}
          <section id="skills" className="studio-section">
            <div className="container">
              <Reveal className="section-header">
                <div>
                  <span className="section-eyebrow">02 / Capabilities</span>
                  <h2 className="section-heading">Skills &amp; Toolkit</h2>
                </div>
                <p className="section-sub">
                  Full-stack engineering, 3D modeling in Blender, and visual production.
                </p>
              </Reveal>

              <div className="skills-3d-grid">
                {SKILL_PILLARS.map((pillar, idx) => (
                  <Reveal key={pillar.id} delay={idx * 80}>
                    <Card3D
                      className="skill-3d-card"
                      style={{ '--skill-accent': pillar.accent, height: '100%' }}
                    >
                      <div className="skill-card-head">
                        <div className="skill-icon-box">
                          <SkillIcon id={pillar.id} />
                        </div>
                        <div>
                          <h3>{pillar.title}</h3>
                          <span>{pillar.subtitle}</span>
                        </div>
                      </div>

                      <div className="skill-pills-wrap">
                        {pillar.skills.map((sk) => (
                          <span key={sk} className="skill-pill">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </Card3D>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* ==============================================================
              04 · RESUME — SLEEK DARK EXECUTIVE CV
          ============================================================== */}
          <section id="resume" className="studio-section">
            <div className="container">
              <Reveal className="section-header">
                <div>
                  <span className="section-eyebrow">03 / Curriculum Vitae</span>
                  <h2 className="section-heading">Experience &amp; Education</h2>
                </div>
              </Reveal>

              <div className="resume-grid">
                <Reveal>
                  <Card3D className="resume-card" maxTilt={4} style={{ height: '100%' }}>
                    <span className="resume-col-label">
                      <Briefcase size={15} />
                      <span>Work Experience</span>
                    </span>
                    <div className="cv-entries">
                      {EXPERIENCE_TIMELINE.map((exp) => (
                        <div key={`${exp.period}-${exp.org}`} className="cv-item">
                          <div className="cv-item-top">
                            <h4>{exp.role}</h4>
                            <span className="cv-period">{exp.period}</span>
                          </div>
                          <span className="cv-org">{exp.org}</span>
                        </div>
                      ))}
                    </div>
                  </Card3D>
                </Reveal>

                <Reveal delay={80}>
                  <Card3D className="resume-card" maxTilt={4} style={{ height: '100%' }}>
                    <span className="resume-col-label">
                      <GraduationCap size={15} />
                      <span>Education</span>
                    </span>
                    <div className="cv-entries">
                      {EDUCATION_TIMELINE.map((edu) => (
                        <div key={`${edu.period}-${edu.degree}`} className="cv-item">
                          <div className="cv-item-top">
                            <h4>{edu.degree}</h4>
                            <span className="cv-period">{edu.period}</span>
                          </div>
                          <span className="cv-org">{edu.school}</span>
                        </div>
                      ))}
                    </div>
                  </Card3D>
                </Reveal>
              </div>

              <Reveal delay={120}>
                <Card3D className="resume-bar-card" maxTilt={2}>
                  <p>
                    <strong style={{ color: '#fff' }}>Official Resume (PDF)</strong> · Languages:{' '}
                    {PROFILE.languages.join(' · ')}
                  </p>
                  <div className="hero-cta-row" style={{ marginTop: 0 }}>
                    <button type="button" className="btn-primary" onClick={() => setResumeOpen(true)}>
                      <Eye size={14} />
                      <span>Preview PDF</span>
                    </button>
                    <a href={resumeHref} download={PROFILE.resumeFile} className="btn-glass">
                      <Download size={14} />
                      <span>Download PDF</span>
                    </a>
                  </div>
                </Card3D>
              </Reveal>
            </div>
          </section>

          {/* ==============================================================
              05 · ABOUT — VISUAL DUO + CLEAN STORY
          ============================================================== */}
          <section id="about" className="studio-section">
            <div className="container">
              <Reveal className="about-grid">
                <Card3D className="about-photos-card" maxTilt={4}>
                  <HoloPhoto
                    src={PROFILE.outdoorPhoto}
                    alt="Rolando outdoor portrait"
                    className="about-photo-slot"
                    onClick={() =>
                      setLightboxImg({ src: PROFILE.outdoorPhoto, title: 'Tacloban · Outdoor Photography' })
                    }
                  />
                  <HoloPhoto
                    src={PROFILE.schoolEmblem}
                    alt="La Verdad Christian College"
                    className="about-photo-slot emblem"
                    onClick={() =>
                      setLightboxImg({ src: PROFILE.schoolEmblem, title: 'La Verdad Christian College' })
                    }
                  />
                </Card3D>

                <Card3D className="about-story-card" maxTilt={4}>
                  <span className="section-eyebrow" style={{ marginBottom: 0 }}>
                    04 / About
                  </span>
                  <h3>Code, 3D Craft &amp; Visual Storytelling</h3>
                  <p>
                    I&apos;m Rolando M. Majait from Tacloban City, currently pursuing a BS in
                    Information Systems at La Verdad Christian College. Guided by integrity and
                    continuous learning, I combine full-stack web engineering with Blender 3D
                    visualization and freelance photo &amp; video production.
                  </p>
                  <div className="tag-row">
                    <span className="tag-chip">La Verdad Christian College</span>
                    <span className="tag-chip">BS Information Systems</span>
                    <span className="tag-chip">Tacloban City, PH</span>
                  </div>
                </Card3D>
              </Reveal>
            </div>
          </section>

          {/* ==============================================================
              06 · CONTACT
          ============================================================== */}
          <section id="contact" className="studio-section">
            <div className="container">
              <Reveal className="section-header">
                <div>
                  <span className="section-eyebrow">05 / Contact</span>
                  <h2 className="section-heading">Let&apos;s Work Together</h2>
                </div>
              </Reveal>

              <div className="contact-grid">
                <Reveal>
                  <Card3D className="contact-card" maxTilt={4} style={{ height: '100%' }}>
                    <button type="button" className="big-email-btn" onClick={copyEmail} title="Copy email">
                      <span>{PROFILE.email}</span>
                      {copied ? <Check size={18} color="#4ade80" /> : <Copy size={16} opacity={0.55} />}
                    </button>

                    <div className="contact-meta">
                      <span>{PROFILE.phone}</span>
                      <span>{PROFILE.location}</span>
                    </div>

                    <div className="social-row">
                      <a href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer" className="social-chip hover-arrow-group">
                        GitHub <ArrowUpRight size={13} className="hover-arrow" />
                      </a>
                      <a href={PROFILE.socials.linkedin} target="_blank" rel="noopener noreferrer" className="social-chip hover-arrow-group">
                        LinkedIn <ArrowUpRight size={13} className="hover-arrow" />
                      </a>
                      <a href={PROFILE.socials.facebook} target="_blank" rel="noopener noreferrer" className="social-chip hover-arrow-group">
                        Facebook <ArrowUpRight size={13} className="hover-arrow" />
                      </a>
                      <a href={PROFILE.socials.instagram} target="_blank" rel="noopener noreferrer" className="social-chip hover-arrow-group">
                        Instagram <ArrowUpRight size={13} className="hover-arrow" />
                      </a>
                    </div>
                  </Card3D>
                </Reveal>

                <Reveal delay={80}>
                  <Card3D className="contact-card" maxTilt={4} style={{ height: '100%' }}>
                    <form className="studio-form" onSubmit={handleSubmit}>
                      <input
                        type="text"
                        placeholder="Your Name"
                        value={formData.name}
                        onChange={(e) => {
                          setFormSent(false);
                          setFormData((f) => ({ ...f, name: e.target.value }));
                        }}
                        required
                      />
                      <input
                        type="email"
                        placeholder="Your Email"
                        value={formData.email}
                        onChange={(e) => {
                          setFormSent(false);
                          setFormData((f) => ({ ...f, email: e.target.value }));
                        }}
                        required
                      />
                      <textarea
                        rows={4}
                        placeholder="Tell me about your role or project..."
                        value={formData.message}
                        onChange={(e) => {
                          setFormSent(false);
                          setFormData((f) => ({ ...f, message: e.target.value }));
                        }}
                        required
                      />
                      {formSent && <div className="form-ok">Message received — thank you!</div>}
                      <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start' }}>
                        <Send size={14} />
                        <span>Send Message</span>
                      </button>
                    </form>
                  </Card3D>
                </Reveal>
              </div>
            </div>
          </section>
        </main>

        <footer className="studio-footer">
          <div className="container footer-row">
            <span>© {new Date().getFullYear()} {PROFILE.name.toUpperCase()}</span>
            <span>TACLOBAN CITY, PHILIPPINES</span>
          </div>
        </footer>
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <ResumeDrawer open={resumeOpen} onClose={() => setResumeOpen(false)} resumeHref={resumeHref} />

      {lightboxImg && (
        <div className="lightbox-backdrop" onClick={() => setLightboxImg(null)} role="dialog" aria-modal="true">
          <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-top">
              <span>{lightboxImg.title}</span>
              <button type="button" className="icon-square-btn" onClick={() => setLightboxImg(null)}>
                <X size={16} />
              </button>
            </div>
            <img src={lightboxImg.src} alt={lightboxImg.title} />
          </div>
        </div>
      )}

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onOpenResume={() => setResumeOpen(true)}
        onCopyEmail={copyEmail}
        onCyclePortraitMode={() =>
          setPortraitMode((m) => (m === 'studio' ? 'mono' : m === 'mono' ? 'scan' : 'studio'))
        }
        resumeHref={resumeHref}
      />
    </>
  );
}
