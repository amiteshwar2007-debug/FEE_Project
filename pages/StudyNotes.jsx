import { Link } from 'react-router-dom';
import { FaBookOpen, FaClock } from 'react-icons/fa';
import { Tabs } from '../components/UI';

const notes = [
  { id: 'html-1', subject: 'html', meta: 'HTML5 & Semantics', duration: '60 mins', title: 'HTML5 Semantic Structuring', embed: 'https://www.youtube-nocookie.com/embed/kUMe1FH4CHE', desc: 'Master page landmarks, sections, headers, footers, and accessible ARIA attributes.', checklists: ['Semantic vs Non-Semantic Elements', 'Document Hierarchy & Landmarks', 'Accessibility & SEO Standards'] },
  { id: 'html-2', subject: 'html', meta: 'HTML5 Forms & ARIA', duration: '45 mins', title: 'HTML5 Forms & Input Validation', embed: 'https://www.youtube-nocookie.com/embed/fNcJuPIZ2WE', desc: 'Master input types, form constraints, required validation, and screen reader labels.', checklists: ['Form Validation & Input Types', 'ARIA Labels, Roles & States', 'Accessible Form Controls'] },
  { id: 'css-1', subject: 'css', meta: 'CSS3 & Flexbox', duration: '90 mins', title: 'Modern Layouts & Flexbox', embed: 'https://www.youtube-nocookie.com/embed/1Rs2ND1ryYc', desc: 'Deep dive into Flexbox axes, alignment, responsive units, and media queries.', checklists: ['Flexbox Direction, Wrap & Alignment', 'Box Model, Padding & Margins', 'Mobile-First Media Queries'] },
  { id: 'css-2', subject: 'css', meta: 'CSS3 Grid & Layouts', duration: '60 mins', title: 'CSS Grid & Responsive Design', embed: 'https://www.youtube-nocookie.com/embed/jV8B24rSN5o', desc: 'Master 2D layouts with CSS Grid, grid-template areas, minmax, and responsive breakpoints.', checklists: ['Grid Columns, Rows & Gap', 'fr Units & minmax() Sizing', 'Responsive Breakpoints & Layouts'] },
  { id: 'js-1', subject: 'javascript', meta: 'Modern JavaScript', duration: '100 mins', title: 'Modern JavaScript (ES6+) Core', embed: 'https://www.youtube-nocookie.com/embed/hdI2bqOjy3c', desc: 'Closures, scope chains, arrow functions, destructuring, and array methods.', checklists: ['Arrow Functions & Destructuring', 'Scope Chains, Closures & Lexical Env', 'Array Map, Filter, Reduce & Find'] },
  { id: 'js-2', subject: 'javascript', meta: 'Async JavaScript', duration: '75 mins', title: 'Async JS, Promises & Event Loop', embed: 'https://www.youtube-nocookie.com/embed/PoRJizFvM7s', desc: 'Promises, async/await, Fetch API, callback queues, microtasks, and event loop.', checklists: ['Promises & Error Handling', 'async/await & Fetch API', 'Call Stack & Event Loop Architecture'] },
  { id: 'react-1', subject: 'react', meta: 'React & Components', duration: '120 mins', title: 'Component Architecture & State', embed: 'https://www.youtube-nocookie.com/embed/w7ejDZ8SWv8', desc: 'Understand JSX, props, useState hook, component lifecycle, and virtual DOM.', checklists: ['State vs Props Architecture', 'Component Lifecycle & Re-rendering', 'Conditional Rendering & Lists'] },
  { id: 'react-2', subject: 'react', meta: 'React Hooks & State', duration: '80 mins', title: 'React Hooks In-Depth (useEffect & useRef)', embed: 'https://www.youtube-nocookie.com/embed/TNhaISOUy6Q', desc: 'Deep dive into useEffect dependencies, side effects, cleanups, and useRef DOM access.', checklists: ['useEffect Dependency Array & Cleanups', 'useRef for Mutable Values & DOM', 'Custom Hooks Logic Reusability'] },
  { id: 'oops-1', subject: 'oops', meta: 'OOPs & 4 Pillars', duration: '45 mins', title: 'Object-Oriented Programming Core', embed: 'https://www.youtube-nocookie.com/embed/pTB0EiLXUC8', desc: 'The 4 pillars of OOP: encapsulation, abstraction, inheritance, and polymorphism.', checklists: ['Encapsulation & Data Hiding', 'Inheritance & Code Reusability', 'Polymorphism & Abstraction'] },
  { id: 'oops-2', subject: 'oops', meta: 'OOPs & Architecture', duration: '50 mins', title: 'SOLID Principles & Software Design', embed: 'https://www.youtube-nocookie.com/embed/kF7rQmSRlq0', desc: 'Master the 5 SOLID design principles for clean, extensible object-oriented code.', checklists: ['Single Responsibility & Open-Closed', 'Liskov Substitution Principle', 'Interface Segregation & Dependency Inversion'] },
  { id: 'aptitude-1', subject: 'logic_reasoning', meta: 'Quantitative Aptitude', duration: '60 mins', title: 'Quantitative Aptitude & Shortcuts', embed: 'https://www.youtube-nocookie.com/embed/7d8A_5cTq1o', desc: 'Formulas and shortcuts for speed-time-distance, profit & loss, percentages, and ratios.', checklists: ['Speed, Distance & Time Shortcuts', 'Profit, Loss & Percentage Tricks', 'Ratio, Proportion & Work Problems'] },
  { id: 'aptitude-2', subject: 'logic_reasoning', meta: 'Logical Reasoning', duration: '55 mins', title: 'Logical Reasoning & Series Tricks', embed: 'https://www.youtube-nocookie.com/embed/oGmsZ64cW4A', desc: 'Formulas and deduction strategies for number series, coding-decoding, and syllogisms.', checklists: ['Number Series & Pattern Recognition', 'Coding-Decoding & Direction Sense', 'Deductive Reasoning & Syllogisms'] },
];

const renderGrid = (list) => (
  <div className="curriculum-grid">
    {list.map((item) => (
      <article key={item.id} className="video-card">
        <div className="video-frame-wrap">
          <iframe src={item.embed} title={item.title} allowFullScreen loading="lazy" />
        </div>
        <div className="video-content">
          <div className="video-meta">
            <span>{item.meta}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><FaClock /> {item.duration}</span>
          </div>
          <h3>{item.title}</h3>
          <p className="muted" style={{ fontSize: '0.88rem', marginBottom: '0.5rem' }}>{item.desc}</p>
          <ul className="checklist">{item.checklists.map((c, i) => <li key={i}>{c}</li>)}</ul>
          <Link to={`/quiz?subject=${item.subject}`} className="video-cta">Test {item.meta} Knowledge →</Link>
        </div>
      </article>
    ))}
  </div>
);

const tabLabels = { html: 'HTML5', css: 'CSS3', javascript: 'JavaScript', react: 'React', oops: 'OOPs', logic_reasoning: 'Aptitude & Logic' };

export default function StudyNotes() {
  const subjects = [...new Set(notes.map((n) => n.subject))];
  const tabs = [
    { id: 'all', label: 'All Tracks', content: renderGrid(notes) },
    ...subjects.map((s) => ({ id: s, label: tabLabels[s] || s, content: renderGrid(notes.filter((n) => n.subject === s)) })),
  ];

  return (
    <main className="container">
      <div style={{ marginBottom: '2rem' }}>
        <div className="badge" style={{ marginBottom: '0.5rem' }}><FaBookOpen /> Concept Prep &amp; Video Hub</div>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.4rem' }}>Placement Preparation Hub</h1>
        <p className="muted">Review core lectures, checklists, and foundational notes before testing your skills.</p>
      </div>
      <Tabs tabs={tabs} />
    </main>
  );
}
