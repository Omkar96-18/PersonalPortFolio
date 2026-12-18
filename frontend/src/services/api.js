import {
  PROFILE,
  SKILLS,
  PROJECTS,
  BLOGS,
  EXPERIENCES,
  TERMINAL_COMMANDS,
  SOCIAL_LINKS,
} from '../data/portfolioData';

/**
 * Pure static portfolio data service.
 * Replaces backend/database API calls so the application runs completely statically.
 */
export const api = {
  getProfile: async () => PROFILE,
  getSkills: async () => SKILLS,
  getProjects: async () => PROJECTS,
  getProject: async (slugOrId) =>
    PROJECTS.find(
      (p) => p.slug === slugOrId || String(p.id) === String(slugOrId)
    ) || null,
  getBlogs: async () => BLOGS.filter((b) => b.is_published !== false),
  getBlog: async (slugOrId) =>
    BLOGS.find(
      (b) =>
        (b.slug === slugOrId || String(b.id) === String(slugOrId)) &&
        b.is_published !== false
    ) || null,
  getExperiences: async () => EXPERIENCES,
  getTerminalCommands: async () => TERMINAL_COMMANDS,
  getSocialLinks: async () => SOCIAL_LINKS.filter((l) => l.is_active !== false),

  getResumeDownloadUrl: () => PROFILE.resume_url,
  getResumeViewUrl: () => PROFILE.resume_url,

  buildContactMailto: ({ name, email, subject, message }) => {
    const recipient = PROFILE.email || 'omkarp.0906@gmail.com';
    const mailSubject = encodeURIComponent(
      subject?.trim() ? `[Portfolio] ${subject.trim()}` : `[Portfolio Inquiry] From ${name.trim()}`
    );
    const mailBody = encodeURIComponent(
      `Hi Omkar,\n\n${message.trim()}\n\n---\nFrom: ${name.trim()}\nReply-to: ${email.trim()}`
    );
    return `mailto:${recipient}?subject=${mailSubject}&body=${mailBody}`;
  },
};
