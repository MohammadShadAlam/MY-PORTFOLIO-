import type { GlyphName } from './glyphs';

/** All copy and links live here. Edit this file to update the site. */

export const profile = {
  name: 'Mohammad Shad Alam',
  role: 'Software Developer',
  focus: 'CSE · Data Science',
  intro: 'Building digital experiences through code, creativity and continuous learning.',
  availability: 'Open to internships and collaborations',
  email: 'mohammadshad054@gmail.com',
};

export const mailto = `mailto:${profile.email}`;
export const mailtoInquiry = `${mailto}?subject=Portfolio%20Inquiry`;

export const socials: { name: string; handle: string; href: string; glyph: GlyphName }[] = [
  { name: 'GitHub', handle: 'MohammadShadAlam', href: 'https://github.com/MohammadShadAlam', glyph: 'github' },
  {
    name: 'LinkedIn',
    handle: 'mohammad-shad-alam',
    href: 'https://www.linkedin.com/in/mohammad-shad-alam-5a710b26a/',
    glyph: 'linkedin',
  },
  { name: 'Instagram', handle: 'shad.ix_', href: 'https://www.instagram.com/shad.ix_/', glyph: 'instagram' },
];

export const navigation = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

export const about = {
  paragraphs: [
    'Hi, I’m Mohammad Shad Alam, a Computer Science and Engineering student specializing in Data Science. I’m passionate about technology, software development and building meaningful digital experiences.',
    'I enjoy exploring modern web technologies, developing practical projects and continuously improving my programming and problem-solving skills.',
    'My goal is to become a skilled software developer and contribute to building useful, innovative and impactful digital products.',
  ],
  facts: [
    { term: 'Name', value: 'Mohammad Shad Alam' },
    { term: 'Location', value: 'Bihar, India' },
    { term: 'Education', value: 'B.Tech CSE (Data Science)' },
    { term: 'College', value: 'Maulana Azad College Of Engineering And Technology, Patna' },
    { term: 'Focus', value: 'Software Development and Web Development' },
  ],
};

export const skillGroups: { name: string; note?: string; tone: 'light' | 'accent' | 'dark'; skills: { name: string; glyph: GlyphName }[] }[] = [
  {
    name: 'Frontend',
    tone: 'light',
    skills: [
      { name: 'HTML5', glyph: 'html5' },
      { name: 'CSS3', glyph: 'css3' },
      { name: 'JavaScript', glyph: 'javascript' },
      { name: 'React.js', glyph: 'react' },
      { name: 'TypeScript', glyph: 'typescript' },
      { name: 'Tailwind CSS', glyph: 'tailwind' },
    ],
  },
  {
    name: 'Backend',
    tone: 'accent',
    skills: [
      { name: 'Python', glyph: 'python' },
      { name: 'FastAPI', glyph: 'fastapi' },
    ],
  },
  {
    name: 'Tools',
    tone: 'dark',
    skills: [
      { name: 'Git', glyph: 'git' },
      { name: 'GitHub', glyph: 'github' },
      { name: 'VS Code', glyph: 'vscode' },
    ],
  },
  {
    name: 'AI Tools',
    note: 'AI tools I have explored or am learning.',
    tone: 'light',
    skills: [
      { name: 'ChatGPT', glyph: 'openai' },
      { name: 'Claude', glyph: 'claude' },
      { name: 'Google Gemini', glyph: 'gemini' },
      { name: 'GitHub Copilot', glyph: 'copilot' },
      { name: 'Cursor AI', glyph: 'cursor' },
    ],
  },
];

export interface Project {
  id: 'dataguard' | 'tripzo' | 'fitflow' | 'darkmetrix' | 'rudoworld' | 'skolowings';
  name: string;
  summary: string;
  details?: string;
  stack?: string[];
  status?: string;
  link?: { label: string; href: string };
}

export const projects: Project[] = [
  {
    id: 'dataguard',
    name: 'DataGuard',
    summary: 'Data Redundancy Removal System',
    details:
      'A project focused on identifying duplicate records and improving data quality through data validation and duplicate detection.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Python', 'FastAPI'],
    // Points to the profile until the repository URL is confirmed.
    link: { label: 'GitHub Profile', href: 'https://github.com/MohammadShadAlam' },
  },
  {
    id: 'tripzo',
    name: 'Tripzo',
    summary: 'Cloud-Based Bus Pass System',
    details:
      'A cloud-based bus booking and pass management project designed to simplify the bus booking experience.',
    stack: ['React', 'TypeScript', 'Cloud-based technologies'],
    link: { label: 'Live Website', href: 'https://code-alpha-cloud-based-bus-pass-sys-xi.vercel.app/' },
  },
  {
    id: 'fitflow',
    name: 'FitFlow',
    summary: 'Professional Gym Management System',
    details: 'A modern gym management application designed to manage gym operations and daily attendance.',
    status: 'Currently In Development',
  },
  {
    id: 'darkmetrix',
    name: 'Dark Metrix',
    summary: 'Digital Agency Website',
    link: { label: 'Live Website', href: 'https://www.darkmetrix.com/' },
  },
  {
    id: 'rudoworld',
    name: 'RudoWorld',
    summary: 'Website Project',
    link: { label: 'Live Website', href: 'https://www.rudoworld.com/' },
  },
  {
    id: 'skolowings',
    name: 'Skolowings',
    summary: 'School-ready, all in one place',
    details: 'A school discovery and e-commerce platform for finding schools and shopping for school essentials.',
    stack: ['Next.js', 'Tailwind CSS'],
    link: { label: 'Live Website', href: 'https://skolowings.com/' },
  },
];

/** Ordered from the ground up: each entry raises one terrace of the sculpture. */
export const education = [
  {
    term: 'College',
    value: 'Maulana Azad College Of Engineering And Technology, Patna',
    note: 'Patna, Bihar, India',
  },
  { term: 'Degree', value: 'Bachelor of Technology (B.Tech)' },
  { term: 'Branch', value: 'Computer Science and Engineering' },
  { term: 'Specialization', value: 'Data Science' },
];

export const contact = {
  text: 'I’m always open to meaningful conversations, learning opportunities, internships and collaborations. Have an idea or opportunity? Let’s connect.',
};