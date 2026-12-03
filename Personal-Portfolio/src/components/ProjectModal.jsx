import React, { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="project-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div className="modal-surface" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={17} />
        </button>

        {project.image && (
          <img
            src={project.image}
            alt={project.title}
            className="modal-hero-img"
            style={project.imgPos ? { objectPosition: project.imgPos } : undefined}
          />
        )}

        <div className="modal-body-pad">
          <div className="modal-meta-row">
            <span className={`status-badge status-${project.statusType}`}>
              <span className="status-dot" />
              {project.status}
            </span>
            <span className="project-cat-label">{project.categoryLabel}</span>
            <span className="project-role">· {project.role}</span>
          </div>

          <h3 className="modal-title">{project.title}</h3>
          <p className="modal-desc">{project.description}</p>

          {project.highlights && project.highlights.length > 0 && (
            <div className="modal-highlights-box">
              <h4>Key Highlights</h4>
              <ul>
                {project.highlights.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={15} color="#3b82f6" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="tag-row">
            {project.tags.map((tag) => (
              <span key={tag} className="tag-chip">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
