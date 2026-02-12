'use client';

import { useState } from 'react';

interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa: string;
}

interface FormData {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    website: string;
  };
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
}

interface Props {
  onDataChange?: (data: FormData) => void;
}

export default function ResumeBuilderForm({ onDataChange }: Props) {
  const [activeSection, setActiveSection] = useState('personal');
  const [formData, setFormData] = useState<FormData>({
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      website: '',
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
  });

  const [showExperienceForm, setShowExperienceForm] = useState(false);
  const [showEducationForm, setShowEducationForm] = useState(false);
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [editingEduId, setEditingEduId] = useState<string | null>(null);
  const [currentSkill, setCurrentSkill] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const [tempExperience, setTempExperience] = useState<Experience>({
    id: '',
    company: '',
    position: '',
    startDate: '',
    endDate: '',
    current: false,
    description: '',
  });

  const [tempEducation, setTempEducation] = useState<Education>({
    id: '',
    school: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    gpa: '',
  });

  const sections = [
    { id: 'personal', label: 'Personal Info', icon: '👤' },
    { id: 'summary', label: 'Summary', icon: '📝' },
    { id: 'experience', label: 'Experience', icon: '💼' },
    { id: 'education', label: 'Education', icon: '🎓' },
    { id: 'skills', label: 'Skills', icon: '⚡' },
  ];

  const handleInputChange = (section: string, field: string, value: any) => {
    const newData = {
      ...formData,
      [section]: {
        ...(formData[section as keyof FormData] as any),
        [field]: value,
      },
    };
    setFormData(newData);
    onDataChange?.(newData);
  };

  const addExperience = () => {
    const newExp: Experience = {
      ...tempExperience,
      id: editingExpId || Date.now().toString(),
    };

    let newExperience;
    if (editingExpId) {
      newExperience = formData.experience.map(exp =>
        exp.id === editingExpId ? newExp : exp
      );
    } else {
      newExperience = [...formData.experience, newExp];
    }

    const newData = { ...formData, experience: newExperience };
    setFormData(newData);
    onDataChange?.(newData);

    setShowExperienceForm(false);
    setEditingExpId(null);
    setTempExperience({
      id: '',
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
    });
  };

  const editExperience = (exp: Experience) => {
    setTempExperience(exp);
    setEditingExpId(exp.id);
    setShowExperienceForm(true);
  };

  const deleteExperience = (id: string) => {
    const newData = {
      ...formData,
      experience: formData.experience.filter(exp => exp.id !== id),
    };
    setFormData(newData);
    onDataChange?.(newData);
  };

  const addEducation = () => {
    const newEdu: Education = {
      ...tempEducation,
      id: editingEduId || Date.now().toString(),
    };

    let newEducation;
    if (editingEduId) {
      newEducation = formData.education.map(edu =>
        edu.id === editingEduId ? newEdu : edu
      );
    } else {
      newEducation = [...formData.education, newEdu];
    }

    const newData = { ...formData, education: newEducation };
    setFormData(newData);
    onDataChange?.(newData);

    setShowEducationForm(false);
    setEditingEduId(null);
    setTempEducation({
      id: '',
      school: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      gpa: '',
    });
  };

  const editEducation = (edu: Education) => {
    setTempEducation(edu);
    setEditingEduId(edu.id);
    setShowEducationForm(true);
  };

  const deleteEducation = (id: string) => {
    const newData = {
      ...formData,
      education: formData.education.filter(edu => edu.id !== id),
    };
    setFormData(newData);
    onDataChange?.(newData);
  };

  const addSkill = () => {
    if (currentSkill.trim()) {
      const newData = {
        ...formData,
        skills: [...formData.skills, currentSkill.trim()],
      };
      setFormData(newData);
      onDataChange?.(newData);
      setCurrentSkill('');
    }
  };

  const removeSkill = (index: number) => {
    const newData = {
      ...formData,
      skills: formData.skills.filter((_, i) => i !== index),
    };
    setFormData(newData);
    onDataChange?.(newData);
  };

  const generateAISummary = async () => {
    // Check if user has ANY data
    const hasData = formData.experience.length > 0 || 
                    formData.education.length > 0 || 
                    formData.skills.length > 0;

    if (!hasData) {
      alert('Please add at least some experience, education, or skills first so AI can write a better summary!');
      return;
    }

    setAiLoading(true);
    try {
      // Build comprehensive context from user's information
      const context = `
        Name: ${formData.personalInfo.fullName || 'Professional'}
        ${formData.experience.length > 0 ? `
        Recent Roles: 
        ${formData.experience.slice(0, 2).map(exp => 
          `- ${exp.position} at ${exp.company} (${exp.startDate} - ${exp.current ? 'Present' : exp.endDate})`
        ).join('\n')}` : ''}
        ${formData.education.length > 0 ? `
        Education: ${formData.education[0].degree} in ${formData.education[0].field} from ${formData.education[0].school}` : ''}
        ${formData.skills.length > 0 ? `
        Key Skills: ${formData.skills.slice(0, 8).join(', ')}` : ''}
      `;

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: `Write a compelling 2-3 sentence professional summary for this candidate. Focus on their unique value proposition and key achievements: ${context}`,
          section: 'summary',
          personalInfo: formData.personalInfo,
        }),
      });

      if (!response.ok) {
        throw new Error('AI generation failed');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const aiSummary = data.text || `Experienced ${formData.personalInfo.fullName || 'professional'} with a proven track record in delivering high-quality results. Skilled in multiple domains with strong analytical and problem-solving abilities.`;
      
      const newData = { ...formData, summary: aiSummary };
      setFormData(newData);
      onDataChange?.(newData);
    } catch (error) {
      console.error('AI generation failed:', error);
      alert('AI generation is currently unavailable. This can happen if the AI model is loading (first use takes 20-30 seconds). Please try again in a moment, or write your summary manually.');
    } finally {
      setAiLoading(false);
    }
  };

  const improveJobDescription = async () => {
    if (!tempExperience.description) {
      alert('Please enter a description first, then AI can improve it!');
      return;
    }

    setAiLoading(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: tempExperience.description,
          section: 'experience',
        }),
      });

      if (!response.ok) {
        throw new Error('AI improvement failed');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const improvedDescription = data.text || tempExperience.description;
      setTempExperience({ ...tempExperience, description: improvedDescription });
    } catch (error) {
      console.error('AI improvement failed:', error);
      alert('AI is currently loading. Please try again in 20-30 seconds.');
    } finally {
      setAiLoading(false);
    }
  };

  const generateJobDescription = async () => {
    if (!tempExperience.position || !tempExperience.company) {
      alert('Please enter a position and company first!');
      return;
    }

    setAiLoading(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: `Write 3-4 professional bullet points describing typical responsibilities and achievements for a ${tempExperience.position} at ${tempExperience.company}. Use strong action verbs and quantify results where possible.`,
          section: 'experience',
        }),
      });

      if (!response.ok) {
        throw new Error('AI generation failed');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const generatedDescription = data.text || '';
      setTempExperience({ ...tempExperience, description: generatedDescription });
    } catch (error) {
      console.error('AI generation failed:', error);
      alert('AI is currently loading. Please try again in 20-30 seconds.');
    } finally {
      setAiLoading(false);
    }
  };

  const generateSkillSuggestions = async () => {
    setAiLoading(true);
    try {
      const context = `
        Position: ${formData.experience[0]?.position || 'Professional'}
        Industry: ${formData.experience[0]?.company || 'General'}
        Education: ${formData.education[0]?.field || 'Not specified'}
        Current Skills: ${formData.skills.join(', ') || 'None added yet'}
      `;

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: `Suggest 8-10 relevant professional skills for someone with this background: ${context}. Return only a comma-separated list.`,
          section: 'skills',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || 'AI generation failed');
      }

      if (data.error) {
        throw new Error(data.error);
      }

      // Parse the AI response (comma-separated list)
      const skillsList = (data.text || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .slice(0, 10); // Limit to 10 skills
      
      // Add new skills while avoiding duplicates
      const newData = { 
        ...formData, 
        skills: [...new Set([...formData.skills, ...skillsList])] 
      };
      setFormData(newData);
      onDataChange?.(newData);
    } catch (error) {
      console.error('AI skill generation failed:', error);
      alert('AI is temporarily unavailable. Try again in 20-30 seconds.');
    } finally {
      setAiLoading(false);
    }
  };

  const calculateProgress = () => {
    let completed = 0;
    const total = 5;

    if (formData.personalInfo.fullName && formData.personalInfo.email && formData.personalInfo.phone) completed++;
    if (formData.summary) completed++;
    if (formData.experience.length > 0) completed++;
    if (formData.education.length > 0) completed++;
    if (formData.skills.length > 0) completed++;

    return Math.round((completed / total) * 100);
  };

  return (
    <div className="space-y-8">
      {/* AI Features Banner */}
      <div className="bg-gradient-to-r from-warm-brown to-terracotta text-white p-6 rounded-xl shadow-warm animate-scaleIn">
        <h3 className="text-xl font-bold mb-2 flex items-center gap-2" style={{ fontFamily: 'var(--font-playfair)' }}>
          ✨ AI-Powered Resume Builder
        </h3>
        <p className="text-sm opacity-90 mb-4" style={{ fontFamily: 'var(--font-lora)' }}>
          Let AI help you create a professional resume that stands out
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-start gap-2">
            <span className="text-2xl">📝</span>
            <div>
              <strong className="block mb-1">Smart Summaries</strong>
              <p className="opacity-90">AI crafts your professional summary</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-2xl">💼</span>
            <div>
              <strong className="block mb-1">Job Descriptions</strong>
              <p className="opacity-90">AI writes & enhances your experience</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-2xl">⚡</span>
            <div>
              <strong className="block mb-1">Skill Suggestions</strong>
              <p className="opacity-90">AI recommends relevant skills</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <div className="card-warm sticky top-24">
        <h3 
          className="text-lg font-bold text-charcoal mb-4 pb-4 border-b border-sand"
          style={{ fontFamily: 'var(--font-playfair)' }}
        >
          Sections
        </h3>
        <nav className="space-y-2">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                activeSection === section.id
                  ? 'bg-warm-brown text-white shadow-warm'
                  : 'text-text-secondary hover:bg-warm-beige'
              }`}
              style={{ fontFamily: 'var(--font-ui)' }}
            >
              <span className="text-xl">{section.icon}</span>
              <span className="font-medium">{section.label}</span>
            </button>
          ))}
        </nav>

        {/* Progress */}
        <div className="mt-8 pt-6 border-t border-sand">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-text-secondary" style={{ fontFamily: 'var(--font-ui)' }}>
              Progress
            </span>
            <span className="text-sm font-bold text-warm-brown" style={{ fontFamily: 'var(--font-ui)' }}>
              {calculateProgress()}%
            </span>
          </div>
          <div className="h-2 bg-warm-beige rounded-full overflow-hidden">
            <div 
              className="h-full bg-warm-brown rounded-full transition-all duration-500" 
              style={{ width: `${calculateProgress()}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Personal Info Section */}
      {activeSection === 'personal' && (
        <div className="card-warm animate-scaleIn">
          <div className="mb-6">
            <h2 
              className="text-2xl font-bold text-charcoal mb-2"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              Personal Information
            </h2>
            <p className="text-text-secondary" style={{ fontFamily: 'var(--font-lora)' }}>
              Let's start with your basic information
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-secondary mb-2" style={{ fontFamily: 'var(--font-ui)' }}>
                Full Name *
              </label>
              <input
                type="text"
                placeholder="John Doe"
                className="input-warm w-full"
                value={formData.personalInfo.fullName}
                onChange={(e) => handleInputChange('personalInfo', 'fullName', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2" style={{ fontFamily: 'var(--font-ui)' }}>
                Email *
              </label>
              <input
                type="email"
                placeholder="john@example.com"
                className="input-warm w-full"
                value={formData.personalInfo.email}
                onChange={(e) => handleInputChange('personalInfo', 'email', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2" style={{ fontFamily: 'var(--font-ui)' }}>
                Phone *
              </label>
              <input
                type="tel"
                placeholder="+1 (555) 000-0000"
                className="input-warm w-full"
                value={formData.personalInfo.phone}
                onChange={(e) => handleInputChange('personalInfo', 'phone', e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-secondary mb-2" style={{ fontFamily: 'var(--font-ui)' }}>
                Location
              </label>
              <input
                type="text"
                placeholder="San Francisco, CA"
                className="input-warm w-full"
                value={formData.personalInfo.location}
                onChange={(e) => handleInputChange('personalInfo', 'location', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2" style={{ fontFamily: 'var(--font-ui)' }}>
                LinkedIn
              </label>
              <input
                type="url"
                placeholder="linkedin.com/in/johndoe"
                className="input-warm w-full"
                value={formData.personalInfo.linkedin}
                onChange={(e) => handleInputChange('personalInfo', 'linkedin', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2" style={{ fontFamily: 'var(--font-ui)' }}>
                Website/Portfolio
              </label>
              <input
                type="url"
                placeholder="johndoe.com"
                className="input-warm w-full"
                value={formData.personalInfo.website}
                onChange={(e) => handleInputChange('personalInfo', 'website', e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end mt-8 pt-6 border-t border-sand">
            <button 
              className="btn-primary"
              onClick={() => setActiveSection('summary')}
            >
              Continue to Summary →
            </button>
          </div>
        </div>
      )}

      {/* Summary Section */}
      {activeSection === 'summary' && (
        <div className="card-warm animate-scaleIn">
          <div className="mb-6">
            <h2 
              className="text-2xl font-bold text-charcoal mb-2"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              Professional Summary
            </h2>
            <p className="text-text-secondary" style={{ fontFamily: 'var(--font-lora)' }}>
              Write a brief overview of your professional background
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2" style={{ fontFamily: 'var(--font-ui)' }}>
              Summary *
            </label>
            <textarea
              rows={6}
              placeholder="Experienced professional with a track record of..."
              className="input-warm w-full resize-none"
              value={formData.summary}
              onChange={(e) => {
                const newData = { ...formData, summary: e.target.value };
                setFormData(newData);
                onDataChange?.(newData);
              }}
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-text-muted" style={{ fontFamily: 'var(--font-ui)' }}>
                Aim for 3-5 sentences
              </span>
              <button 
                onClick={generateAISummary}
                disabled={aiLoading}
                className="text-sm font-medium text-warm-brown hover:text-dark-brown transition-colors disabled:opacity-50" 
                style={{ fontFamily: 'var(--font-ui)' }}
              >
                {aiLoading ? '⏳ Generating...' : '✨ Generate with AI'}
              </button>
            </div>
          </div>

          <div className="flex justify-between mt-8 pt-6 border-t border-sand">
            <button 
              className="btn-secondary"
              onClick={() => setActiveSection('personal')}
            >
              ← Back
            </button>
            <button 
              className="btn-primary"
              onClick={() => setActiveSection('experience')}
            >
              Continue to Experience →
            </button>
          </div>
        </div>
      )}

      {/* Experience Section */}
      {activeSection === 'experience' && (
        <div className="space-y-6">
          <div className="card-warm animate-scaleIn">
            <div className="mb-6">
              <h2 
                className="text-2xl font-bold text-charcoal mb-2"
                style={{ fontFamily: 'var(--font-playfair)' }}
              >
                Work Experience
              </h2>
              <p className="text-text-secondary" style={{ fontFamily: 'var(--font-lora)' }}>
                Add your professional experience
              </p>
            </div>

            {/* Experience List */}
            {formData.experience.map((exp) => (
              <div key={exp.id} className="bg-warm-beige p-4 rounded-lg mb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-charcoal">{exp.position}</h3>
                    <p className="text-text-secondary">{exp.company}</p>
                    <p className="text-sm text-text-muted">
                      {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => editExperience(exp)}
                      className="text-warm-brown hover:text-dark-brown"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => deleteExperience(exp.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                <p className="text-sm text-text-secondary mt-2">{exp.description}</p>
              </div>
            ))}

            {/* Add Experience Form */}
            {showExperienceForm ? (
              <div className="border-2 border-dashed border-sand p-6 rounded-lg bg-cream">
                <h3 className="font-bold text-charcoal mb-4">
                  {editingExpId ? 'Edit Experience' : 'Add Experience'}
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Position *</label>
                    <input
                      type="text"
                      className="input-warm w-full"
                      value={tempExperience.position}
                      onChange={(e) => setTempExperience({ ...tempExperience, position: e.target.value })}
                      placeholder="Software Engineer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Company *</label>
                    <input
                      type="text"
                      className="input-warm w-full"
                      value={tempExperience.company}
                      onChange={(e) => setTempExperience({ ...tempExperience, company: e.target.value })}
                      placeholder="Tech Corp"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Start Date</label>
                      <input
                        type="month"
                        className="input-warm w-full"
                        value={tempExperience.startDate}
                        onChange={(e) => setTempExperience({ ...tempExperience, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">End Date</label>
                      <input
                        type="month"
                        className="input-warm w-full"
                        value={tempExperience.endDate}
                        onChange={(e) => setTempExperience({ ...tempExperience, endDate: e.target.value })}
                        disabled={tempExperience.current}
                      />
                    </div>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="current-job"
                      checked={tempExperience.current}
                      onChange={(e) => setTempExperience({ ...tempExperience, current: e.target.checked })}
                      className="mr-2"
                    />
                    <label htmlFor="current-job" className="text-sm">I currently work here</label>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-sm font-medium">Description</label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={generateJobDescription}
                          disabled={aiLoading || !tempExperience.position || !tempExperience.company}
                          className="text-xs px-3 py-1 bg-warm-brown text-white rounded-full hover:shadow-warm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{ fontFamily: 'var(--font-ui)' }}
                        >
                          {aiLoading ? '⏳ Writing...' : '✨ AI Write'}
                        </button>
                        <button
                          type="button"
                          onClick={improveJobDescription}
                          disabled={aiLoading || !tempExperience.description}
                          className="text-xs px-3 py-1 bg-gradient-terracotta text-white rounded-full hover:shadow-warm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{ fontFamily: 'var(--font-ui)' }}
                        >
                          {aiLoading ? '⏳ Improving...' : '✨ Improve with AI'}
                        </button>
                      </div>
                    </div>
                    <textarea
                      rows={4}
                      className="input-warm w-full resize-none"
                      value={tempExperience.description}
                      onChange={(e) => setTempExperience({ ...tempExperience, description: e.target.value })}
                      placeholder="Describe your responsibilities and achievements..."
                    />
                    <p className="text-xs text-text-muted mt-1" style={{ fontFamily: 'var(--font-ui)' }}>
                      💡 Click "AI Write" to generate from scratch, or write your own and click "Improve with AI"
                    </p>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => {
                        setShowExperienceForm(false);
                        setEditingExpId(null);
                        setTempExperience({
                          id: '',
                          company: '',
                          position: '',
                          startDate: '',
                          endDate: '',
                          current: false,
                          description: '',
                        });
                      }}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={addExperience}
                      className="btn-primary"
                    >
                      {editingExpId ? 'Update' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {formData.experience.length === 0 && (
                  <div className="text-center py-12 bg-warm-beige rounded-lg border-2 border-dashed border-sand mb-4">
                    <div className="text-4xl mb-4">💼</div>
                    <p className="text-text-secondary mb-4" style={{ fontFamily: 'var(--font-lora)' }}>
                      No experience added yet
                    </p>
                  </div>
                )}
                <button
                  onClick={() => setShowExperienceForm(true)}
                  className="btn-primary w-full"
                >
                  + Add Experience
                </button>
              </div>
            )}

            <div className="flex justify-between mt-8 pt-6 border-t border-sand">
              <button 
                className="btn-secondary"
                onClick={() => setActiveSection('summary')}
              >
                ← Back
              </button>
              <button 
                className="btn-primary"
                onClick={() => setActiveSection('education')}
              >
                Continue to Education →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Education Section */}
      {activeSection === 'education' && (
        <div className="space-y-6">
          <div className="card-warm animate-scaleIn">
            <div className="mb-6">
              <h2 
                className="text-2xl font-bold text-charcoal mb-2"
                style={{ fontFamily: 'var(--font-playfair)' }}
              >
                Education
              </h2>
              <p className="text-text-secondary" style={{ fontFamily: 'var(--font-lora)' }}>
                Add your educational background
              </p>
            </div>

            {/* Education List */}
            {formData.education.map((edu) => (
              <div key={edu.id} className="bg-warm-beige p-4 rounded-lg mb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-charcoal">{edu.degree} in {edu.field}</h3>
                    <p className="text-text-secondary">{edu.school}</p>
                    <p className="text-sm text-text-muted">
                      {edu.startDate} - {edu.endDate}
                      {edu.gpa && ` • GPA: ${edu.gpa}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => editEducation(edu)}
                      className="text-warm-brown hover:text-dark-brown"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => deleteEducation(edu.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Add Education Form */}
            {showEducationForm ? (
              <div className="border-2 border-dashed border-sand p-6 rounded-lg bg-cream">
                <h3 className="font-bold text-charcoal mb-4">
                  {editingEduId ? 'Edit Education' : 'Add Education'}
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">School/University *</label>
                    <input
                      type="text"
                      className="input-warm w-full"
                      value={tempEducation.school}
                      onChange={(e) => setTempEducation({ ...tempEducation, school: e.target.value })}
                      placeholder="Harvard University"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Degree *</label>
                      <input
                        type="text"
                        className="input-warm w-full"
                        value={tempEducation.degree}
                        onChange={(e) => setTempEducation({ ...tempEducation, degree: e.target.value })}
                        placeholder="Bachelor's"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Field of Study *</label>
                      <input
                        type="text"
                        className="input-warm w-full"
                        value={tempEducation.field}
                        onChange={(e) => setTempEducation({ ...tempEducation, field: e.target.value })}
                        placeholder="Computer Science"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Start Year</label>
                      <input
                        type="text"
                        className="input-warm w-full"
                        value={tempEducation.startDate}
                        onChange={(e) => setTempEducation({ ...tempEducation, startDate: e.target.value })}
                        placeholder="2018"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">End Year</label>
                      <input
                        type="text"
                        className="input-warm w-full"
                        value={tempEducation.endDate}
                        onChange={(e) => setTempEducation({ ...tempEducation, endDate: e.target.value })}
                        placeholder="2022"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">GPA (Optional)</label>
                      <input
                        type="text"
                        className="input-warm w-full"
                        value={tempEducation.gpa}
                        onChange={(e) => setTempEducation({ ...tempEducation, gpa: e.target.value })}
                        placeholder="3.8"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => {
                        setShowEducationForm(false);
                        setEditingEduId(null);
                        setTempEducation({
                          id: '',
                          school: '',
                          degree: '',
                          field: '',
                          startDate: '',
                          endDate: '',
                          gpa: '',
                        });
                      }}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={addEducation}
                      className="btn-primary"
                    >
                      {editingEduId ? 'Update' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {formData.education.length === 0 && (
                  <div className="text-center py-12 bg-warm-beige rounded-lg border-2 border-dashed border-sand mb-4">
                    <div className="text-4xl mb-4">🎓</div>
                    <p className="text-text-secondary mb-4" style={{ fontFamily: 'var(--font-lora)' }}>
                      No education added yet
                    </p>
                  </div>
                )}
                <button
                  onClick={() => setShowEducationForm(true)}
                  className="btn-primary w-full"
                >
                  + Add Education
                </button>
              </div>
            )}

            <div className="flex justify-between mt-8 pt-6 border-t border-sand">
              <button 
                className="btn-secondary"
                onClick={() => setActiveSection('experience')}
              >
                ← Back
              </button>
              <button 
                className="btn-primary"
                onClick={() => setActiveSection('skills')}
              >
                Continue to Skills →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Skills Section */}
      {activeSection === 'skills' && (
        <div className="card-warm animate-scaleIn">
          <div className="mb-6">
            <h2 
              className="text-2xl font-bold text-charcoal mb-2"
              style={{ fontFamily: 'var(--font-playfair)' }}
            >
              Skills
            </h2>
            <p className="text-text-secondary" style={{ fontFamily: 'var(--font-lora)' }}>
              Add your professional skills
            </p>
          </div>

          <div className="mb-4">
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                className="input-warm flex-1"
                value={currentSkill}
                onChange={(e) => setCurrentSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                placeholder="Type a skill and press Enter"
              />
              <button
                onClick={addSkill}
                className="btn-primary"
              >
                Add
              </button>
            </div>
            <button
              onClick={generateSkillSuggestions}
              disabled={aiLoading}
              className="w-full text-sm font-medium text-warm-brown hover:text-dark-brown transition-colors disabled:opacity-50 py-2 px-4 border-2 border-dashed border-sand rounded-lg hover:bg-warm-beige"
              style={{ fontFamily: 'var(--font-ui)' }}
            >
              {aiLoading ? '⏳ Generating...' : '✨ Get AI Skill Suggestions'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {formData.skills.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-2 bg-warm-brown text-white px-4 py-2 rounded-full"
              >
                {skill}
                <button
                  onClick={() => removeSkill(index)}
                  className="hover:text-red-300"
                >
                  ×
                </button>
              </span>
            ))}
            {formData.skills.length === 0 && (
              <p className="text-text-muted text-sm">No skills added yet. Start typing to add skills.</p>
            )}
          </div>

          <div className="flex justify-between mt-8 pt-6 border-t border-sand">
            <button 
              className="btn-secondary"
              onClick={() => setActiveSection('education')}
            >
              ← Back
            </button>
            <button 
              className="btn-primary"
              onClick={() => alert('Resume complete! Use the preview to download.')}
            >
              Complete Resume ✓
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
