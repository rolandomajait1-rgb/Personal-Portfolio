import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Briefcase,
  Check,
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
import Scene3D from './components/Scene3D';
import ProjectModal from './components/ProjectModal';
import ProjectArtwork from './components/ProjectArtwork';
import TechMarquee from './components/TechMarquee';
import Reveal from './components/Reveal';
import ResumeDrawer from './components/ResumeDrawer';
import CommandPalette from './components/CommandPalette';
import rolandoImg from './assets/Imgs/rolando.jpg';
import landoImg from './assets/Imgs/lando.jpg';
import {
  EDUCATION_TIMELINE,
  EXPERIENCE_TIMELINE,
  NAV_ITEMS,
  PROFILE,
  PROJECT_CATEGORIES,
  PROJECTS,
  SKILL_PILLARS,
} from './data/portfolioData';

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);

  // 3D GLSL Sculpture controls
  const [focusTone, setFocusTone] = useState('all');
  const [wireframe, setWireframe] = useState(false);

  // Work Index
  const [projectFilter, setProjectFilter] = useState('all');
  const [hoveredProject, setHoveredProject] = useState(PROJECTS[0]);
  const [selectedProject, setSelectedProject] = useState(null);

  // Overlays
  const [resumeOpen, setResumeOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);

  // Contact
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

  const activePreview = useMemo(() => {
    if (hoveredProject && visibleProjects.some((p) => p.id === hoveredProject.id)) {
      return hoveredProject;
    }
    return visibleProjects[0] || PROJECTS[0];
  }, [hoveredProject, visibleProjects]);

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
      <div className="paper-grain-overlay" aria-hidden="true" />

      {/* ====================================================================
          HEADER
      ==================================================================== */}
      <header className="site-header">
        <div className="header-inner">
          <a href="#home" className="brand-mark" onClick={() => setMenuOpen(false)}>
            <span className="brand-square">{PROFILE.initials}</span>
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

            <button type="button" className="header-cv-btn" onClick={() => setResumeOpen(true)}>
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
        {/* ==================================================================
            01 · HERO (MINIMAL TEXT + LIQUID-OBSIDIAN GLSL 3D SCULPTURE)
        ================================================================== */}
        <section id="home" className="hero-band">
          <div className="container">
            <div className="hero-grid">
              <div className="hero-left">
                <span className="hero-status">
                  <span className="pulse-dot" />
                  <span>Available · Tacloban City, PH</span>
                </span>

                <h1 className="hero-name">
                  Rolando Majait
                  <span className="serif-italic">Web, 3D &amp; Visual Craft.</span>
                </h1>

                <p className="hero-tagline">
                  Full-stack web developer, Blender 3D artist, and photo &amp; video editor.
                </p>

                <div className="hero-cta-row">
                  <button type="button" className="btn-vermilion" onClick={() => setResumeOpen(true)}>
                    <Eye size={14} />
                    <span>Preview Resume</span>
                  </button>
                  <a href="#projects" className="btn-dark-outline">
                    <span>Selected Work</span>
                    <ArrowDown size={14} />
                  </a>
                </div>
              </div>

              {/* Seamless Custom GLSL 3D Liquid Studio Sculpture */}
              <div className="hero-sculpture-col">
                <Scene3D activeFocus={focusTone} wireframe={wireframe} />

                <div className="sculpture-controls">
                  {[
                    { id: 'all', label: 'Studio', color: '#ff4d1c' },
                    { id: 'web', label: 'Web', color: '#3b82f6' },
                    { id: 'animation', label: '3D', color: '#f59e0b' },
                    { id: 'photography', label: 'Media', color: '#14b8a6' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`sculpt-pill ${focusTone === item.id ? 'active' : ''}`}
                      style={{ '--pill-accent': item.color }}
                      onClick={() => setFocusTone(item.id)}
                    >
                      <span className="sculpt-dot" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`sculpt-pill ${wireframe ? 'active' : ''}`}
                    style={{ '--pill-accent': '#ffffff' }}
                    onClick={() => setWireframe((w) => !w)}
                  >
                    <span>{wireframe ? 'Solid' : 'Mesh'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <TechMarquee />

        {/* ==================================================================
            02 · SELECTED WORK (CLEAN INDEX + LIVE HOVER PREVIEW)
        ================================================================== */}
        <section id="projects" className="band-cream">
          <div className="container">
            <Reveal className="section-top">
              <div>
                <span className="eyebrow">01 // Work</span>
                <h2 className="section-title">
                  Selected <span className="serif-italic">Projects</span>
                </h2>
              </div>

              <div className="filter-pills" role="tablist" aria-label="Filter projects">
                {PROJECT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={projectFilter === cat.id}
                    className={`filter-pill-btn ${projectFilter === cat.id ? 'active' : ''}`}
                    onClick={() => setProjectFilter(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </Reveal>

            <div className="work-split">
              <div className="work-list">
                {visibleProjects.map((project, idx) => (
                  <button
                    key={project.id}
                    type="button"
                    className={`work-row hover-arrow-group ${activePreview?.id === project.id ? 'active' : ''}`}
                    onMouseEnter={() => setHoveredProject(project)}
                    onFocus={() => setHoveredProject(project)}
                    onClick={() => setSelectedProject(project)}
                  >
                    <span className="row-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="row-title">{project.title}</span>
                    <span className="row-cat">{project.categoryLabel}</span>
                    <span className={`status-badge status-${project.statusType}`}>
                      <span className="status-dot" />
                      {project.status}
                    </span>
                    <ArrowUpRight size={16} className="hover-arrow" />
                  </button>
                ))}
              </div>

              {activePreview && (
                <div className="preview-card">
                  <div className="preview-art">
                    <ProjectArtwork project={activePreview} />
                  </div>
                  <div className="preview-foot">
                    <span className="eyebrow" style={{ marginBottom: 0 }}>
                      {activePreview.role}
                    </span>
                    <h3>{activePreview.title}</h3>
                    <div className="tag-row">
                      {activePreview.tags.map((tag) => (
                        <span key={tag} className="tag-chip">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="btn-vermilion"
                      style={{ alignSelf: 'flex-start', padding: '10px 16px' }}
                      onClick={() => setSelectedProject(activePreview)}
                    >
                      <span>Details</span>
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ==================================================================
            03 · SKILLS (ULTRA-CLEAN 3-ROW CHIP MATRIX)
        ================================================================== */}
        <section id="skills" className="band-obsidian">
          <div className="container">
            <Reveal className="section-top">
              <div>
                <span className="eyebrow">02 // Capabilities</span>
                <h2 className="section-title">
                  Skills &amp; <span className="serif-italic">Toolkit</span>
                </h2>
              </div>
            </Reveal>

            <div className="skills-rows">
              {SKILL_PILLARS.map((pillar, idx) => (
                <Reveal key={pillar.id} delay={idx * 70} className="skill-discipline-row">
                  <div className="discipline-label">
                    <span className="discipline-num">0{idx + 1}</span>
                    <h3>{pillar.title}</h3>
                  </div>
                  <div className="skill-chip-cloud">
                    {pillar.skills.map((sk) => (
                      <span key={sk.name} className="skill-pill">
                        {sk.name}
                      </span>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ==================================================================
            04 · RESUME (CONCISE SCANNABLE CV)
        ================================================================== */}
        <section id="resume" className="band-white">
          <div className="container">
            <Reveal className="section-top">
              <div>
                <span className="eyebrow">03 // Curriculum Vitae</span>
                <h2 className="section-title">
                  Experience &amp; <span className="serif-italic">Education</span>
                </h2>
              </div>
            </Reveal>

            <div className="cv-grid">
              <Reveal>
                <div className="cv-col-title">
                  <Briefcase size={14} color="#ff4d1c" />
                  <span>Experience</span>
                </div>
                <div className="cv-list">
                  {EXPERIENCE_TIMELINE.map((exp) => (
                    <div key={`${exp.period}-${exp.org}`} className="cv-entry">
                      <div className="cv-entry-top">
                        <h4>{exp.role}</h4>
                        <span className="cv-period">{exp.period}</span>
                      </div>
                      <span className="cv-org">{exp.org}</span>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={80}>
                <div className="cv-col-title">
                  <GraduationCap size={14} color="#ff4d1c" />
                  <span>Education</span>
                </div>
                <div className="cv-list">
                  {EDUCATION_TIMELINE.map((edu) => (
                    <div key={`${edu.period}-${edu.degree}`} className="cv-entry">
                      <div className="cv-entry-top">
                        <h4>{edu.degree}</h4>
                        <span className="cv-period">{edu.period}</span>
                      </div>
                      <span className="cv-org">{edu.school}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <Reveal delay={120}>
              <div className="cv-cta-strip">
                <span>Languages: {PROFILE.languages.join(' · ')}</span>
                <div className="hero-cta-row" style={{ marginTop: 0 }}>
                  <button type="button" className="btn-vermilion" onClick={() => setResumeOpen(true)}>
                    <Eye size={14} />
                    <span>Preview PDF</span>
                  </button>
                  <a href={resumeHref} download={PROFILE.resumeFile} className="btn-dark-outline">
                    <Download size={14} />
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ==================================================================
            05 · ABOUT (VISUAL PHOTO DUO + 2 CONCISE SENTENCES)
        ================================================================== */}
        <section id="about" className="band-cream">
          <div className="container">
            <Reveal className="about-minimal-grid">
              <div className="about-photo-duo">
                <div
                  className="about-photo portrait"
                  onClick={() => setLightboxImg({ src: rolandoImg, title: PROFILE.name })}
                >
                  <img src={rolandoImg} alt={PROFILE.name} loading="lazy" />
                </div>
                <div
                  className="about-photo outdoor"
                  onClick={() => setLightboxImg({ src: landoImg, title: 'Tacloban · Photography' })}
                >
                  <img src={landoImg} alt="Rolando outdoor portrait" loading="lazy" />
                </div>
              </div>

              <div className="about-copy">
                <span className="eyebrow">04 // About</span>
                <h2 className="section-title">
                  Code, 3D &amp; <span className="serif-italic">Visual Storytelling.</span>
                </h2>
                <p>
                  I&apos;m Rolando M. Majait, a BS Information Systems student at La Verdad
                  Christian College from Tacloban City. I combine modern web development with
                  Blender 3D visualization and freelance photo &amp; video editing.
                </p>
                <div className="about-meta-chips">
                  <span className="about-chip">La Verdad Christian College</span>
                  <span className="about-chip">Tacloban City, PH</span>
                  <span className="about-chip">BS Information Systems</span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ==================================================================
            06 · CONTACT (BIG EMAIL + QUICK MESSAGE)
        ================================================================== */}
        <section id="contact" className="band-obsidian">
          <div className="container">
            <Reveal className="contact-split">
              <div>
                <span className="eyebrow">05 // Contact</span>
                <h2 className="section-title" style={{ marginBottom: 24 }}>
                  Let&apos;s <span className="serif-italic" style={{ color: '#ff4d1c' }}>connect.</span>
                </h2>

                <button type="button" className="big-email-btn" onClick={copyEmail} title="Click to copy email">
                  <span>{PROFILE.email}</span>
                  {copied ? <Check size={20} color="#22c55e" /> : <Copy size={18} opacity={0.5} />}
                </button>

                <div className="contact-meta-line">
                  <span>{PROFILE.phone}</span>
                  <span>·</span>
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
              </div>

              <form className="quick-form" onSubmit={handleSubmit}>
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
                  rows={3}
                  placeholder="Message or project brief..."
                  value={formData.message}
                  onChange={(e) => {
                    setFormSent(false);
                    setFormData((f) => ({ ...f, message: e.target.value }));
                  }}
                  required
                />
                {formSent && <div className="form-ok">Message received — thank you!</div>}
                <button type="submit" className="btn-vermilion" style={{ alignSelf: 'flex-start' }}>
                  <Send size={14} />
                  <span>Send</span>
                </button>
              </form>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-row">
          <span>© {new Date().getFullYear()} {PROFILE.name.toUpperCase()}</span>
          <span>TACLOBAN CITY, PHILIPPINES</span>
        </div>
      </footer>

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
        onToggleWireframe={() => setWireframe((w) => !w)}
        resumeHref={resumeHref}
      />
    </>
  );
}
