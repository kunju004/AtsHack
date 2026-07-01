import React from 'react';
import { Download, Check } from 'lucide-react';

export default function ResumePrinter({ resume, onSync }) {
  if (!resume) return null;

  const handlePrint = () => {
    window.print();
  };

  const getBulletPoints = (text) => {
    if (!text) return [];
    return text
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => line.startsWith('-') ? line.substring(1).trim() : line);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', marginBottom: '60px' }}>
      {/* Action Header */}
      <div className="glass-panel section-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', padding: '16px 24px' }}>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Tailored CV Document</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '12px', margin: 0 }}>
            Ready to download. This document uses standard single-column styles for ATS-friendly parsing.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-secondary" onClick={onSync}>
            <Check size={16} style={{ color: 'var(--success)' }} /> Sync to LinkedIn Extension
          </button>
          <button className="btn btn-primary" onClick={handlePrint}>
            <Download size={16} /> Export Vector PDF
          </button>
        </div>
      </div>

      {/* RENDER FOR WORKSPACE PREVIEW & BROWSER PRINT */}
      <div 
        className="printable-resume-container"
        style={{
          background: '#ffffff',
          padding: '40px 50px',
          borderRadius: '8px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          border: '1px solid rgba(0,0,0,0.08)',
          fontFamily: 'Georgia, serif',
          lineHeight: '1.4',
          fontSize: '14px',
          color: '#222'
        }}
      >
        <div className="resume-print-body">
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <h1 className="resume-print-name" style={{ fontSize: '26px', fontWeight: 'bold', margin: '0 0 6px 0', fontFamily: 'Arial, sans-serif', color: '#111', textTransform: 'uppercase' }}>
              {resume.contact?.name}
            </h1>
            <div style={{ fontSize: '12px', color: '#444', fontFamily: 'Arial, sans-serif', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
              {resume.contact?.email && <span>{resume.contact.email}</span>}
              {resume.contact?.email && (resume.contact?.phone || resume.contact?.location) && <span>|</span>}
              {resume.contact?.phone && <span>{resume.contact.phone}</span>}
              {resume.contact?.phone && resume.contact?.location && <span>|</span>}
              {resume.contact?.location && <span>{resume.contact.location}</span>}
            </div>
            
            <div style={{ fontSize: '11px', color: '#555', fontFamily: 'Arial, sans-serif', marginTop: '4px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
              {resume.contact?.linkedin && (
                <a href={resume.contact.linkedin.startsWith('http') ? resume.contact.linkedin : `https://${resume.contact.linkedin}`} target="_blank" rel="noreferrer" style={{ color: '#334155', textDecoration: 'underline' }}>
                  LinkedIn
                </a>
              )}
              {resume.contact?.linkedin && resume.contact?.github && <span>|</span>}
              {resume.contact?.github && (
                <a href={resume.contact.github.startsWith('http') ? resume.contact.github : `https://${resume.contact.github}`} target="_blank" rel="noreferrer" style={{ color: '#334155', textDecoration: 'underline' }}>
                  GitHub
                </a>
              )}
              {resume.contact?.github && resume.contact?.website && <span>|</span>}
              {resume.contact?.website && (
                <a href={resume.contact.website.startsWith('http') ? resume.contact.website : `https://${resume.contact.website}`} target="_blank" rel="noreferrer" style={{ color: '#334155', textDecoration: 'underline' }}>
                  Portfolio
                </a>
              )}
            </div>
          </div>

          {/* Professional Summary */}
          {resume.summary && (
            <div style={{ marginBottom: '18px' }}>
              <h2 className="resume-section-title" style={{ fontSize: '14px', borderBottom: '1px solid #111', paddingBottom: '2px', margin: '0 0 8px 0', color: '#111', fontFamily: 'Arial, sans-serif', fontWeight: 'bold' }}>
                PROFESSIONAL SUMMARY
              </h2>
              <p style={{ margin: 0, textAlign: 'justify', fontSize: '13px' }}>{resume.summary}</p>
            </div>
          )}

          {/* Technical Skills */}
          {resume.skills && (
            <div style={{ marginBottom: '18px' }}>
              <h2 className="resume-section-title" style={{ fontSize: '14px', borderBottom: '1px solid #111', paddingBottom: '2px', margin: '0 0 8px 0', color: '#111', fontFamily: 'Arial, sans-serif', fontWeight: 'bold' }}>
                TECHNICAL SKILLS
              </h2>
              <p style={{ margin: 0, fontSize: '13px' }}>
                {resume.skills}
              </p>
            </div>
          )}

          {/* Experience */}
          {resume.experience && resume.experience.length > 0 && (
            <div style={{ marginBottom: '18px' }}>
              <h2 className="resume-section-title" style={{ fontSize: '14px', borderBottom: '1px solid #111', paddingBottom: '2px', margin: '0 0 8px 0', color: '#111', fontFamily: 'Arial, sans-serif', fontWeight: 'bold' }}>
                PROFESSIONAL EXPERIENCE
              </h2>
              
              {resume.experience.map((exp, index) => (
                <div key={index} style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '13px', color: '#111' }}>
                    <span>{exp.company}</span>
                    <span style={{ fontWeight: 'normal', fontSize: '12px', fontFamily: 'Arial, sans-serif' }}>{exp.location}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontStyle: 'italic', fontSize: '13px', margin: '2px 0 4px 0', color: '#333' }}>
                    <span>{exp.role}</span>
                    <span style={{ fontWeight: 'normal', fontSize: '12px', fontFamily: 'Arial, sans-serif', fontStyle: 'normal' }}>{exp.range}</span>
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px' }}>
                    {getBulletPoints(exp.bulletPoints).map((bp, bpIdx) => (
                      <li key={bpIdx} style={{ marginBottom: '3px', textAlign: 'justify' }}>{bp}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* Projects */}
          {resume.projects && resume.projects.length > 0 && (
            <div style={{ marginBottom: '18px' }}>
              <h2 className="resume-section-title" style={{ fontSize: '14px', borderBottom: '1px solid #111', paddingBottom: '2px', margin: '0 0 8px 0', color: '#111', fontFamily: 'Arial, sans-serif', fontWeight: 'bold' }}>
                PROJECTS
              </h2>
              
              {resume.projects.map((proj, index) => (
                <div key={index} style={{ marginBottom: '10px' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '13px', color: '#111' }}>
                    {proj.title} <span style={{ fontWeight: 'normal', fontStyle: 'italic', fontSize: '12px', color: '#444' }}>— {proj.technologies}</span>
                  </div>
                  <p style={{ margin: '3px 0 0 0', fontSize: '12.5px', textAlign: 'justify' }}>
                    {proj.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          {resume.education && resume.education.length > 0 && (
            <div>
              <h2 className="resume-section-title" style={{ fontSize: '14px', borderBottom: '1px solid #111', paddingBottom: '2px', margin: '0 0 8px 0', color: '#111', fontFamily: 'Arial, sans-serif', fontWeight: 'bold' }}>
                EDUCATION
              </h2>
              
              {resume.education.map((edu, index) => (
                <div key={index} style={{ marginBottom: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '13px', color: '#111' }}>
                    <span>{edu.school}</span>
                    <span style={{ fontWeight: 'normal', fontSize: '12px', fontFamily: 'Arial, sans-serif' }}>{edu.range}</span>
                  </div>
                  <div style={{ fontSize: '12.5px', margin: '1px 0 0 0', color: '#333' }}>
                    {edu.degree} {edu.details && <span>— {edu.details}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
