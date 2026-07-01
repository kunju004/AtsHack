import React from 'react';
import { User, Briefcase, GraduationCap, Code, FolderGit, Plus, Trash, FileCode, CheckCircle, Shield } from 'lucide-react';

export default function BaseProfile({ baseProfile, onProfileChange, setActiveTab }) {
  const handleContactChange = (field, value) => {
    onProfileChange({
      ...baseProfile,
      contact: {
        ...baseProfile.contact,
        [field]: value
      }
    });
  };

  const handleSummaryChange = (value) => {
    onProfileChange({
      ...baseProfile,
      summary: value
    });
  };

  const handleSkillsChange = (value) => {
    onProfileChange({
      ...baseProfile,
      skills: value
    });
  };

  const handleDemographicsChange = (field, value) => {
    onProfileChange({
      ...baseProfile,
      demographics: {
        ...baseProfile.demographics,
        [field]: value
      }
    });
  };

  // Work Experience Handlers
  const addExperience = () => {
    const newExp = { company: '', role: '', range: '', bulletPoints: '', location: '' };
    onProfileChange({
      ...baseProfile,
      experience: [...baseProfile.experience, newExp]
    });
  };

  const updateExperience = (index, field, value) => {
    const updated = [...baseProfile.experience];
    updated[index] = { ...updated[index], [field]: value };
    onProfileChange({
      ...baseProfile,
      experience: updated
    });
  };

  const removeExperience = (index) => {
    const updated = baseProfile.experience.filter((_, i) => i !== index);
    onProfileChange({
      ...baseProfile,
      experience: updated
    });
  };

  // Education Handlers
  const addEducation = () => {
    const newEdu = { school: '', degree: '', range: '', details: '' };
    onProfileChange({
      ...baseProfile,
      education: [...baseProfile.education, newEdu]
    });
  };

  const updateEducation = (index, field, value) => {
    const updated = [...baseProfile.education];
    updated[index] = { ...updated[index], [field]: value };
    onProfileChange({
      ...baseProfile,
      education: updated
    });
  };

  const removeEducation = (index) => {
    const updated = baseProfile.education.filter((_, i) => i !== index);
    onProfileChange({
      ...baseProfile,
      education: updated
    });
  };

  // Project Handlers
  const addProject = () => {
    const newProj = { title: '', technologies: '', description: '' };
    onProfileChange({
      ...baseProfile,
      projects: [...baseProfile.projects, newProj]
    });
  };

  const updateProject = (index, field, value) => {
    const updated = [...baseProfile.projects];
    updated[index] = { ...updated[index], [field]: value };
    onProfileChange({
      ...baseProfile,
      projects: updated
    });
  };

  const removeProject = (index) => {
    const updated = baseProfile.projects.filter((_, i) => i !== index);
    onProfileChange({
      ...baseProfile,
      projects: updated
    });
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '24px', color: 'var(--text-primary)' }}>Base Professional Profile</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Enter your raw experience, skills, and projects here. The selected model uses this data as the source of truth to rebuild your tailored resume.
          </p>
        </div>
      </div>

      {/* LaTeX Studio pointer */}
      <div className="glass-panel section-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h3 className="section-title" style={{ marginBottom: '6px' }}>
            <FileCode size={18} style={{ color: 'var(--primary-light)' }} />
            Have a LaTeX resume?
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0, lineHeight: 1.4 }}>
            Paste or upload your <code>.tex</code> source in LaTeX Studio to auto-fill the fields below, or tailor it
            directly against a job description without changing its layout.
            {baseProfile.latexSource && (
              <span style={{ color: 'var(--success)', display: 'inline-flex', alignItems: 'center', gap: '4px', marginLeft: '8px' }}>
                <CheckCircle size={13} /> Source loaded
              </span>
            )}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setActiveTab?.('latex')}>
          <FileCode size={16} /> Open LaTeX Studio
        </button>
      </div>

      {/* 1. Contact Information */}
      <div className="glass-panel section-card">
        <h3 className="section-title">
          <User size={18} style={{ color: 'var(--primary-light)' }} />
          Contact Information
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label htmlFor="name-input">Full Name</label>
            <input
              id="name-input"
              type="text"
              className="input-field"
              value={baseProfile.contact.name || ''}
              onChange={(e) => handleContactChange('name', e.target.value)}
              placeholder="e.g. John Doe"
            />
          </div>
          <div className="form-group">
            <label htmlFor="email-input">Email Address</label>
            <input
              id="email-input"
              type="email"
              className="input-field"
              value={baseProfile.contact.email || ''}
              onChange={(e) => handleContactChange('email', e.target.value)}
              placeholder="e.g. john.doe@example.com"
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label htmlFor="phone-input">Phone Number</label>
            <input
              id="phone-input"
              type="text"
              className="input-field"
              value={baseProfile.contact.phone || ''}
              onChange={(e) => handleContactChange('phone', e.target.value)}
              placeholder="e.g. +1 (555) 019-2834"
            />
          </div>
          <div className="form-group">
            <label htmlFor="location-input">Location</label>
            <input
              id="location-input"
              type="text"
              className="input-field"
              value={baseProfile.contact.location || ''}
              onChange={(e) => handleContactChange('location', e.target.value)}
              placeholder="e.g. San Francisco, CA"
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label htmlFor="linkedin-input">LinkedIn Profile URL</label>
            <input
              id="linkedin-input"
              type="text"
              className="input-field"
              value={baseProfile.contact.linkedin || ''}
              onChange={(e) => handleContactChange('linkedin', e.target.value)}
              placeholder="linkedin.com/in/..."
            />
          </div>
          <div className="form-group">
            <label htmlFor="github-input">GitHub Profile URL</label>
            <input
              id="github-input"
              type="text"
              className="input-field"
              value={baseProfile.contact.github || ''}
              onChange={(e) => handleContactChange('github', e.target.value)}
              placeholder="github.com/..."
            />
          </div>
          <div className="form-group">
            <label htmlFor="website-input">Personal Website URL</label>
            <input
              id="website-input"
              type="text"
              className="input-field"
              value={baseProfile.contact.website || ''}
              onChange={(e) => handleContactChange('website', e.target.value)}
              placeholder="portfolio.com"
            />
          </div>
        </div>
      </div>

      {/* 2. Professional Summary */}
      <div className="glass-panel section-card">
        <h3 className="section-title">
          <User size={18} style={{ color: 'var(--secondary)' }} />
          Professional Summary
        </h3>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="summary-textarea">Bio Summary</label>
          <textarea
            id="summary-textarea"
            className="input-field"
            rows="4"
            value={baseProfile.summary || ''}
            onChange={(e) => handleSummaryChange(e.target.value)}
            placeholder="Write a short summary about your background, major skills, and career goals..."
          ></textarea>
        </div>
      </div>

      {/* 3. Core Skills */}
      <div className="glass-panel section-card">
        <h3 className="section-title">
          <Code size={18} style={{ color: 'var(--success)' }} />
          Core Skills & Competencies
        </h3>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="skills-textarea">Skills (Comma separated list)</label>
          <textarea
            id="skills-textarea"
            className="input-field"
            rows="3"
            value={baseProfile.skills || ''}
            onChange={(e) => handleSkillsChange(e.target.value)}
            placeholder="React, Node.js, Express, JavaScript, Python, SQL, REST APIs, Git, AWS"
          ></textarea>
        </div>
      </div>

      {/* 4. Work History */}
      <div className="glass-panel section-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Briefcase size={18} style={{ color: 'var(--primary-light)' }} />
            Work Experience
          </h3>
          <button className="btn btn-secondary" onClick={addExperience} style={{ padding: '6px 12px', fontSize: '12px' }}>
            <Plus size={14} /> Add Experience
          </button>
        </div>

        {baseProfile.experience.map((exp, index) => (
          <div key={index} style={{ borderBottom: index !== baseProfile.experience.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', paddingBottom: '15px', marginBottom: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--primary-light)' }}>Workplace #{index + 1}</span>
              <button onClick={() => removeExperience(index)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                <Trash size={12} /> Remove
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Company Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={exp.company}
                  onChange={(e) => updateExperience(index, 'company', e.target.value)}
                  placeholder="e.g. TechCorp"
                />
              </div>
              <div className="form-group">
                <label>Job Title</label>
                <input
                  type="text"
                  className="input-field"
                  value={exp.role}
                  onChange={(e) => updateExperience(index, 'role', e.target.value)}
                  placeholder="e.g. Software Engineer"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Date Range (Start - End)</label>
                <input
                  type="text"
                  className="input-field"
                  value={exp.range}
                  onChange={(e) => updateExperience(index, 'range', e.target.value)}
                  placeholder="e.g. Jan 2022 - Present"
                />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  className="input-field"
                  value={exp.location}
                  onChange={(e) => updateExperience(index, 'location', e.target.value)}
                  placeholder="e.g. New York, NY (Hybrid)"
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Bullet Achievements (One per line)</label>
              <textarea
                className="input-field"
                rows="4"
                value={exp.bulletPoints}
                onChange={(e) => updateExperience(index, 'bulletPoints', e.target.value)}
                placeholder="- Led frontend development using React and custom state frameworks&#10;- Improved page performance metric by 30% by refactoring image loading&#10;- Mentored 2 junior engineers during onboarding"
              ></textarea>
            </div>
          </div>
        ))}
      </div>

      {/* 5. Projects */}
      <div className="glass-panel section-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FolderGit size={18} style={{ color: 'var(--secondary)' }} />
            Projects
          </h3>
          <button className="btn btn-secondary" onClick={addProject} style={{ padding: '6px 12px', fontSize: '12px' }}>
            <Plus size={14} /> Add Project
          </button>
        </div>

        {baseProfile.projects.map((proj, index) => (
          <div key={index} style={{ borderBottom: index !== baseProfile.projects.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', paddingBottom: '15px', marginBottom: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--secondary)' }}>Project #{index + 1}</span>
              <button onClick={() => removeProject(index)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                <Trash size={12} /> Remove
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Project Title</label>
                <input
                  type="text"
                  className="input-field"
                  value={proj.title}
                  onChange={(e) => updateProject(index, 'title', e.target.value)}
                  placeholder="e.g. E-Commerce Engine"
                />
              </div>
              <div className="form-group">
                <label>Technologies Used</label>
                <input
                  type="text"
                  className="input-field"
                  value={proj.technologies}
                  onChange={(e) => updateProject(index, 'technologies', e.target.value)}
                  placeholder="e.g. React, Node.js, WebSocket"
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Project Description / Key Highlights</label>
              <textarea
                className="input-field"
                rows="3"
                value={proj.description}
                onChange={(e) => updateProject(index, 'description', e.target.value)}
                placeholder="Write about the project's purpose and your individual technical contributions..."
              ></textarea>
            </div>
          </div>
        ))}
      </div>

      {/* 6. Education */}
      <div className="glass-panel section-card" style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GraduationCap size={18} style={{ color: 'var(--success)' }} />
            Education Details
          </h3>
          <button className="btn btn-secondary" onClick={addEducation} style={{ padding: '6px 12px', fontSize: '12px' }}>
            <Plus size={14} /> Add Education
          </button>
        </div>

        {baseProfile.education.map((edu, index) => (
          <div key={index} style={{ borderBottom: index !== baseProfile.education.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', paddingBottom: '15px', marginBottom: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--success)' }}>Institution #{index + 1}</span>
              <button onClick={() => removeEducation(index)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                <Trash size={12} /> Remove
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Institution Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={edu.school}
                  onChange={(e) => updateEducation(index, 'school', e.target.value)}
                  placeholder="e.g. UC Berkeley"
                />
              </div>
              <div className="form-group">
                <label>Degree & Major</label>
                <input
                  type="text"
                  className="input-field"
                  value={edu.degree}
                  onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                  placeholder="e.g. B.S. in Computer Science"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Date Range</label>
                <input
                  type="text"
                  className="input-field"
                  value={edu.range}
                  onChange={(e) => updateEducation(index, 'range', e.target.value)}
                  placeholder="e.g. 2016 - 2020"
                />
              </div>
              <div className="form-group">
                <label>Additional details (GPA, Honours, etc.)</label>
                <input
                  type="text"
                  className="input-field"
                  value={edu.details}
                  onChange={(e) => updateEducation(index, 'details', e.target.value)}
                  placeholder="GPA 3.8, Regent Scholar, Dean's List"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 7. Demographics (Voluntary EEO Self-Identification) */}
      <div className="glass-panel section-card" style={{ marginBottom: '40px' }}>
        <h3 className="section-title">
          <Shield size={18} style={{ color: 'var(--text-secondary)' }} />
          Demographics (Optional)
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px', lineHeight: 1.4 }}>
          Many job applications include voluntary EEO (Equal Employment Opportunity) self-identification
          questions. These are optional, never affect your resume content or ATS score, and are stored only
          in this browser. They exist here purely so the companion extension can autofill matching fields on
          job application forms, if you choose to answer them.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label htmlFor="gender-input">Gender</label>
            <select
              id="gender-input"
              className="input-field"
              value={baseProfile.demographics?.gender || ''}
              onChange={(e) => handleDemographicsChange('gender', e.target.value)}
            >
              <option value="">Prefer not to answer</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="hispanic-input">Hispanic or Latino</label>
            <select
              id="hispanic-input"
              className="input-field"
              value={baseProfile.demographics?.hispanicOrLatino || ''}
              onChange={(e) => handleDemographicsChange('hispanicOrLatino', e.target.value)}
            >
              <option value="">Prefer not to answer</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label htmlFor="ethnicity-input">Race / Ethnicity</label>
            <select
              id="ethnicity-input"
              className="input-field"
              value={baseProfile.demographics?.ethnicity || ''}
              onChange={(e) => handleDemographicsChange('ethnicity', e.target.value)}
            >
              <option value="">Prefer not to answer</option>
              <option value="American Indian or Alaska Native">American Indian or Alaska Native</option>
              <option value="Asian">Asian</option>
              <option value="Black or African American">Black or African American</option>
              <option value="Native Hawaiian or Other Pacific Islander">Native Hawaiian or Other Pacific Islander</option>
              <option value="White">White</option>
              <option value="Two or More Races">Two or More Races</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="veteran-input">Veteran Status</label>
            <select
              id="veteran-input"
              className="input-field"
              value={baseProfile.demographics?.veteranStatus || ''}
              onChange={(e) => handleDemographicsChange('veteranStatus', e.target.value)}
            >
              <option value="">Prefer not to answer</option>
              <option value="I am not a protected veteran">I am not a protected veteran</option>
              <option value="I identify as one or more of the classifications of a protected veteran">I identify as a protected veteran</option>
            </select>
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="disability-input">Disability Status</label>
          <select
            id="disability-input"
            className="input-field"
            value={baseProfile.demographics?.disabilityStatus || ''}
            onChange={(e) => handleDemographicsChange('disabilityStatus', e.target.value)}
          >
            <option value="">Prefer not to answer</option>
            <option value="Yes, I have a disability, or have had one in the past">Yes, I have a disability, or have had one in the past</option>
            <option value="No, I do not have a disability and have not had one in the past">No, I do not have a disability</option>
          </select>
        </div>
      </div>
    </div>
  );
}
