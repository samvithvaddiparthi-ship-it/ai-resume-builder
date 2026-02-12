import { ResumeData } from './types';

export const generateResumeId = (): string => {
  return `resume_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const formatDate = (date: string): string => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
};

export const validateEmail = (email: string): boolean => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const re = /^[\d\s\-\+\(\)]+$/;
  return re.test(phone);
};

export const saveToLocalStorage = (key: string, data: any): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

export const getFromLocalStorage = (key: string): any => {
  if (typeof window !== 'undefined') {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }
  return null;
};

export const exportToJSON = (data: ResumeData, filename: string = 'resume.json'): void => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

export const calculateProgress = (data: ResumeData): number => {
  let completed = 0;
  const total = 5;

  if (data.personalInfo?.fullName && data.personalInfo?.email) completed++;
  if (data.summary && data.summary.length > 50) completed++;
  if (data.experience && data.experience.length > 0) completed++;
  if (data.education && data.education.length > 0) completed++;
  if (data.skills && data.skills.length > 0) completed++;

  return Math.round((completed / total) * 100);
};

export const generateShareableLink = (resumeId: string): string => {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  return `${baseUrl}/preview/${resumeId}`;
};
