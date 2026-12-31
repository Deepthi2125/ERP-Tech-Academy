import React, { useEffect, useState } from 'react';
import AdminDashboard from './AdminDashboard.jsx';
import axios from 'axios';
import { ArrowRight, BookOpen, BriefcaseBusiness, CheckCircle2, GraduationCap, Menu, Phone, Mail, MessageCircle, Linkedin, X, Users, MousePointer2, ChartNoAxesCombined, Target } from 'lucide-react';

const API = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '');

const fallbackCourses = [
  { id: 1, name: 'Oracle Fusion Financials', description: 'Build practical understanding of Oracle Fusion Financials and its key business processes.', topics: ['General Ledger', 'Accounts Payable', 'Accounts Receivable', 'Fixed Assets', 'Cash Management', 'Tax'], duration: 'Contact academy for details' },
  { id: 2, name: 'Interview Preparation', description: 'Prepare for technical and HR interviews through guided practice and mock sessions.', topics: ['Concept revision', 'Scenario-based questions', 'Mock interviews', 'HR preparation'], duration: 'Contact academy for details' }
];

function App() {
  const [courses, setCourses] = useState(fallbackCourses);
  const [menuOpen, setMenuOpen] = useState(false);
  const [heroSlide, setHeroSlide] = useState(0);

  const heroSlides = [
    { first: 'Build your future with', highlight: 'Oracle Fusion expertise.', copy: 'Practical Oracle Fusion Financials training, interview preparation and career guidance to help you take your next step with confidence.' },
    { first: 'Understand business flows.', highlight: 'Build real confidence.', copy: 'Explore key financial modules, business scenarios and guided learning designed around practical understanding.' },
    { first: 'Prepare for your next step with', highlight: 'career-focused learning.', copy: 'Get structured interview preparation, resume guidance and support as you plan your professional journey.' }
  ];

  useEffect(() => {
    const timer = window.setInterval(() => setHeroSlide((current) => (current + 1) % heroSlides.length), 5000);
    return () => window.clearInterval(timer);
  }, []);
  const [showAdmin, setShowAdmin] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', interest: 'Oracle Fusion Financials', message: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [sending, setSending] = useState(false);
  const [registration, setRegistration] = useState({
    full_name: '', email: '', phone: '', qualification: '',
    course: 'Oracle Fusion Financials', mode: 'Online'
  });
  const [registrationStatus, setRegistrationStatus] = useState({ type: '', message: '' });
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    axios.get(`${API}/api/courses`).then((response) => {
      const updatedCourses = response.data.map((course) =>
        course.name === 'Oracle Fusion Financials' && !course.topics?.includes('Tax')
          ? { ...course, topics: [...(course.topics || []), 'Tax'] }
          : course
      );
      setCourses(updatedCourses);
    }).catch(() => {});
  }, []);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submitEnquiry = async (event) => {
    event.preventDefault();
    setSending(true);
    setStatus({ type: '', message: '' });
    try {
      const response = await axios.post(`${API}/api/enquiries`, form);
      setStatus({ type: 'success', message: response.data.message });
      setForm({ full_name: '', email: '', phone: '', interest: 'Oracle Fusion Financials', message: '' });
    } catch {
      setStatus({ type: 'error', message: 'Could not submit right now. Please check that the backend is running and try again.' });
    } finally {
      setSending(false);
    }
  };

  const updateRegistration = (event) =>
    setRegistration({ ...registration, [event.target.name]: event.target.value });

  const submitRegistration = async (event) => {
    event.preventDefault();
    setRegistering(true);
    setRegistrationStatus({ type: '', message: '' });
    try {
      const response = await axios.post(`${API}/api/registrations`, registration);
      setRegistrationStatus({ type: 'success', message: `${response.data.message} Your registration ID is ${response.data.registration_id}.` });
      setRegistration({ full_name: '', email: '', phone: '', qualification: '', course: 'Oracle Fusion Financials', mode: 'Online' });
    } catch (error) {
      const message = error.response?.data?.detail || 'Registration could not be submitted. Please check the backend and try again.';
      setRegistrationStatus({ type: 'error', message: Array.isArray(message) ? 'Please check the information entered.' : message });
    } finally {
      setRegistering(false);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  if (showAdmin) return <AdminDashboard onBack={() => setShowAdmin(false)} />;

  return (
    <>

      <style>{`
        .hero-stats { position: relative; z-index: 1; margin: -1px 16px 0; padding: 42px clamp(24px, 6vw, 90px); display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); align-items: center; gap: 28px; background: #fff; border: 1px solid #edf0f2; border-radius: 0 0 22px 22px; box-shadow: 0 14px 35px rgba(30, 59, 88, .05); }
        .hero-stat { min-height: 88px; display: flex; flex-direction: column; justify-content: center; padding-right: 24px; border-right: 1px solid #e8edf1; }
        .hero-stat strong { color: #193451; font-size: clamp(32px, 3vw, 42px); line-height: 1.05; letter-spacing: -1px; }
        .hero-stat strong span { color: #54aaa9; }
        .hero-stat p { margin: 12px 0 0; color: #7c8996; font-size: 15px; }
        .hero-stat-note { display: flex; align-items: center; gap: 13px; color: #31475f; font-size: 14px; line-height: 1.35; }
        .hero-stat-note span { width: 12px; height: 12px; border-radius: 50%; background: #58b5ad; flex: 0 0 auto; }
        @media (max-width: 760px) { .hero-stats { margin: 0 10px; padding: 26px 22px; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; } .hero-stat:nth-child(2) { border-right: 0; } .hero-stat:nth-child(3) { border-right: 1px solid #e8edf1; } .hero-stat-note { min-height: 88px; } }
        @media (max-width: 420px) { .hero-stats { grid-template-columns: 1fr 1fr; gap: 16px 12px; padding: 22px 16px; } .hero-stat { padding-right: 10px; } .hero-stat p { font-size: 13px; } .hero-stat-note { font-size: 12px; } }
        .hero-slider { min-height: 690px; display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(420px, .92fr); align-items: center; gap: 44px; overflow: hidden; padding: 76px max(6.3vw, 32px) 58px; background: linear-gradient(112deg, #f4faff 0%, #edf7ff 58%, #dcecff 100%); position: relative; }
        .hero-slide-copy { max-width: 690px; animation: heroCopyIn .65s ease both; }
        .hero-slider .hero-content h1 { font-size: clamp(42px, 5.1vw, 70px); line-height: 1.08; letter-spacing: -2.8px; margin: 34px 0 28px; color: #142b49; }
        .hero-slider .hero-content h1 em { font-style: normal; background: linear-gradient(90deg, #4777ca, #51aeb1); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .hero-slider .hero-copy { max-width: 650px; font-size: clamp(17px, 1.5vw, 21px); line-height: 1.85; color: #738294; }
        .hero-slide-art { min-height: 480px; display: flex; align-items: center; justify-content: center; position: relative; }
        .hero-slide-art .learning-card { position: relative; z-index: 2; width: min(100%, 470px); padding: 38px; border-radius: 22px; background: rgba(255,255,255,.96); box-shadow: 0 24px 70px rgba(43,83,129,.16); animation: cardFloat 5s ease-in-out infinite; }
        .hero-slide-art .learning-card h3 { font-size: clamp(24px, 2.4vw, 32px); line-height: 1.28; color: #17304e; margin: 22px 0 30px; }
        .hero-slide-art .card-icon { width: 66px; height: 66px; display: grid; place-items: center; border-radius: 17px; color: #4d9cae; background: #eaf8f8; }
        .hero-slide-art .mini-label { margin: 26px 0 0; letter-spacing: 2px; font-size: 11px; font-weight: 800; color: #91a0ad; }
        .hero-slide-art .progress-line { height: 8px; border-radius: 10px; background: #e8edf2; overflow: hidden; }
        .hero-slide-art .progress-line span { display: block; height: 100%; width: 68%; border-radius: inherit; background: linear-gradient(90deg,#58b6b7,#4778ce); }
        .hero-slide-art .card-foot { display: flex; justify-content: space-between; gap: 12px; margin-top: 16px; font-size: 12px; color: #8493a2; }
        .hero-slide-art .card-foot b { color: #4a79c8; }
        .hero-glow { position: absolute; border-radius: 50%; filter: blur(1px); }
        .hero-glow-one { width: 370px; height: 370px; background: radial-gradient(circle,rgba(106,215,203,.42),rgba(106,215,203,0)); top: 0; right: 4%; }
        .hero-glow-two { width: 330px; height: 330px; background: radial-gradient(circle,rgba(67,119,205,.35),rgba(67,119,205,0)); bottom: -30px; left: 0; }
        .hero-slide-art .floating-tag { position: absolute; z-index: 3; right: -8px; bottom: 28px; padding: 17px 22px; display: flex; align-items: center; gap: 12px; background: white; color: #29415e; border-radius: 13px; box-shadow: 0 12px 35px rgba(43,83,129,.16); font-weight: 700; }
        .hero-pagination { display: flex; align-items: center; gap: 12px; margin-top: 34px; }
        .hero-pagination button { width: 10px; height: 10px; padding: 0; border: 0; border-radius: 20px; background: #b9c9d9; cursor: pointer; transition: all .25s ease; }
        .hero-pagination button.active { width: 34px; background: #4778c9; }
        .hero-pagination b { margin-left: 8px; font-size: 12px; color: #52677f; }
        @keyframes heroCopyIn { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes cardFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        @media (max-width: 900px) { .hero-slider { grid-template-columns: 1fr; gap: 10px; padding: 58px 28px 44px; } .hero-slide-art { min-height: 390px; } .hero-slide-art .learning-card { max-width: 440px; } .hero-slider .hero-content h1 { letter-spacing: -1.8px; } }
        @media (max-width: 560px) { .hero-slider { padding: 44px 20px 34px; } .hero-slider .hero-content h1 { font-size: 42px; } .hero-slide-art { min-height: 330px; } .hero-slide-art .learning-card { padding: 25px; } .hero-slide-art .floating-tag { right: 0; bottom: 0; font-size: 12px; padding: 12px 14px; } }
        @media (prefers-reduced-motion: reduce) { .hero-slide-copy, .hero-slide-art .learning-card { animation: none; } }
        /* Final hero image treatment: keep the photograph clearly visible */
        .hero-photo-art { position: relative; height: 500px; min-height: 500px; border-radius: 26px; overflow: hidden; isolation: isolate; background: #dcecf8; }
        .hero-photo-art .hero-main-photo { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: contain; object-position: center; border-radius: 26px; filter: none; box-shadow: none; }
        .hero-photo-art .hero-photo-shade { position: absolute; inset: 0; border-radius: 26px; background: linear-gradient(180deg, rgba(10,35,60,.01), rgba(10,35,60,.08)); pointer-events: none; }
        .hero-photo-art .learning-card { position: absolute; left: 24px; bottom: 24px; margin: 0; width: min(270px, 56%); padding: 19px 21px; border-radius: 16px; background: rgba(255,255,255,.97); box-shadow: 0 14px 36px rgba(13,48,79,.16); animation: cardFloat 6s ease-in-out infinite; }
        .hero-photo-art .learning-card .card-icon { width: 38px; height: 38px; margin-bottom: 12px; }
        .hero-photo-art .learning-card .mini-label { margin: 0 0 8px; font-size: 9px; }
        .hero-photo-art .learning-card h3 { font-size: clamp(17px, 1.5vw, 21px); line-height: 1.28; margin: 8px 0 13px; }
        .hero-photo-art .learning-card .progress-line { height: 5px; margin: 12px 0 8px; }
        .hero-photo-art .learning-card .card-foot { font-size: 10px; gap: 8px; }
        .hero-photo-art .floating-tag { right: 16px; bottom: 18px; padding: 12px 15px; border-radius: 11px; font-size: 11px; box-shadow: 0 10px 28px rgba(13,48,79,.14); }
        @media (max-width: 900px) { .hero-photo-art { height: 430px; min-height: 430px; } .hero-photo-art .learning-card { left: 18px; bottom: 18px; width: min(260px, 58%); } }
        @media (max-width: 560px) { .hero-photo-art { height: 340px; min-height: 340px; border-radius: 18px; } .hero-photo-art .hero-main-photo, .hero-photo-art .hero-photo-shade { border-radius: 18px; } .hero-photo-art .learning-card { left: 12px; bottom: 12px; width: 65%; padding: 14px 15px; } .hero-photo-art .learning-card .card-icon { width: 30px; height: 30px; margin-bottom: 8px; } .hero-photo-art .learning-card h3 { font-size: 16px; margin: 6px 0 9px; } .hero-photo-art .learning-card .progress-line { margin: 9px 0 6px; } .hero-photo-art .floating-tag { right: 9px; bottom: 9px; padding: 8px 9px; font-size: 9px; gap: 5px; } }
      `}</style>
      <header className="topbar">
        <a className="brand" href="#home" onClick={closeMenu} style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <img src="/logo.webp" alt="ERP Tech Academy logo" style={{ width: "clamp(76px, 7vw, 104px)", height: "clamp(76px, 7vw, 104px)", objectFit: "contain", flexShrink: 0 }} />
          <span style={{ fontSize: "clamp(21px, 2vw, 30px)", lineHeight: 1.1, whiteSpace: "nowrap" }}>ERP <b>Tech Academy</b></span>
        </a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          {['About', 'Courses', 'Support', 'Contact'].map((item) => (
            <a
              key={item}
              href={item === 'Contact' ? '#enquiry' : `#${item.toLowerCase()}`}
              onClick={closeMenu}
            >
              {item}
            </a>
          ))}
          <a className="nav-cta" href="#enquiry" onClick={closeMenu}>Enquire Now <ArrowRight size={16} /></a>
          <button
            type="button"
            className="nav-cta nav-admin"
            onClick={() => {
              setShowAdmin(true);
              closeMenu();
            }}
            style={{ border: 0, cursor: 'pointer', font: 'inherit' }}
          >
            Admin
          </button>
        </nav>
      </header>

      <main>
        <section className="hero hero-slider" id="home">
          <div className="hero-content hero-slide-copy" key={heroSlide}>
            <p className="eyebrow"><span /> LEARN • PRACTICE • GROW</p>
            <h1>{heroSlides[heroSlide].first}<br /><em>{heroSlides[heroSlide].highlight}</em></h1>
            <p className="hero-copy">{heroSlides[heroSlide].copy}</p>
            <div className="hero-actions">
              <a className="button primary" href="#courses">Explore Training <ArrowRight size={18} /></a>
              <a className="button secondary" href="#enquiry">Talk to Us</a>
            </div>
            <div className="hero-note"><CheckCircle2 size={18} /> Training and interview support in one learning journey</div>
            <div className="hero-pagination" aria-label="Hero slides">
              {heroSlides.map((slide, index) => <button key={index} type="button" className={heroSlide === index ? 'active' : ''} aria-label={`Show slide ${index + 1}`} onClick={() => setHeroSlide(index)} />)}
              <b>0{heroSlide + 1} / 0{heroSlides.length}</b>
            </div>
          </div>
          <div className="hero-art hero-slide-art hero-photo-art">
            <img className="hero-main-photo" src="/erp-intro-photo.webp.jpg" alt="Professionals learning and collaborating in a modern workspace" />
          </div>
        </section>

        <section className="trust-strip">
          <span>ORACLE FUSION FINANCIALS</span><i></i><span>PRACTICAL LEARNING</span><i></i><span>INTERVIEW SUPPORT</span><i></i><span>CAREER ASSISTANCE</span>
        </section>

        <section className="hero-stats" aria-label="Academy highlights">
          <div className="hero-stat">
            <strong>05<span>+</span></strong>
            <p>Core Financials modules</p>
          </div>
          <div className="hero-stat">
            <strong>02</strong>
            <p>Focused learning tracks</p>
          </div>
          <div className="hero-stat">
            <strong>03</strong>
            <p>Simple steps to get started</p>
          </div>
          <div className="hero-stat-note">
            <span></span>
            <b>Practical learning, guided<br /> support</b>
          </div>
        </section>

        <section className="section about" id="about">
          <div className="section-kicker">ABOUT THE ACADEMY</div>
          <div className="two-col">
            <div><h2>Learn with direction.<br /><em>Grow with confidence.</em></h2></div>
            <div><p className="lead">ERP Tech Academy focuses on Oracle Fusion Financials training and career-oriented guidance.</p><p>Our goal is to help learners understand important concepts, become familiar with business scenarios and prepare for the next stage of their professional journey.</p></div>
          </div>
        </section>

        <section className="visual-learning-section">
          <div className="visual-learning-image">
            <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=85" alt="A team collaborating around a table" loading="lazy" />
            <div className="image-caption"><span>LEARN TOGETHER</span><strong>Build skills that<br />connect to business.</strong></div>
          </div>
          <div className="visual-learning-copy">
            <div className="section-kicker">LEARNING THAT CONNECTS</div>
            <h2>From concepts to<br /><em>business confidence.</em></h2>
            <p>Understand how financial processes work in real organisations. Explore Oracle Fusion Financials through structured topics, practical examples and guided preparation.</p>
            <div className="visual-points">
              <div><span>01</span><p><b>Understand the process</b><small>Build a clear foundation in core financial concepts.</small></p></div>
              <div><span>02</span><p><b>Explore real scenarios</b><small>Connect module knowledge with everyday business workflows.</small></p></div>
              <div><span>03</span><p><b>Prepare with confidence</b><small>Practise explaining concepts and answering interview questions.</small></p></div>
            </div>
            <a className="button primary" href="#courses">Explore our training <ArrowRight size={18} /></a>
          </div>
        </section>

        <section className="section courses-section" id="courses">
          <div className="section-heading"><div><div className="section-kicker">WHAT YOU CAN LEARN</div><h2>Training that moves<br /><em>you forward.</em></h2></div><p>Explore the learning areas and contact the academy for the latest batch schedule, duration and fee details.</p></div>
          <div className="course-grid">
            {courses.map((course, index) => (
              <article className="course-card" key={course.id}>
                <div className="course-number">0{index + 1}</div>
                <div className="course-icon">{index === 0 ? <BookOpen /> : <BriefcaseBusiness />}</div>
                <h3>{course.name}</h3><p>{course.description}</p>
                <ul>{course.topics?.map((topic) => <li key={topic}><CheckCircle2 size={15} />{topic}</li>)}</ul>
                <div className="duration">Duration: {course.duration}</div>
              </article>
            ))}
          </div>
        </section>

        <section className="learning-areas-section">
          <div className="section-heading"><div><div className="section-kicker">EXPLORE YOUR LEARNING JOURNEY</div><h2>Knowledge for your<br /><em>next career move.</em></h2></div><p>Build a strong foundation in financial systems and prepare for the opportunities ahead.</p></div>
          <div className="learning-area-grid">
            <article className="learning-area-card"><img src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=85" alt="Financial planning and analysis" loading="lazy" /><div><span>01 / FINANCIALS</span><h3>Understand financial operations</h3><p>Explore the core processes behind enterprise finance.</p></div></article>
            <article className="learning-area-card"><img src="/financial-dashboard-learning.png" alt="Financial Performance Dashboard" loading="lazy" /><div><span>02 / PRACTICAL LEARNING</span><h3>Learn through guided practice</h3><p>Strengthen your understanding with examples and scenarios.</p></div></article>
            <article className="learning-area-card"><img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=85" alt="Students learning together" loading="lazy" /><div><span>03 / CAREER PREPARATION</span><h3>Get ready for interviews</h3><p>Prepare to communicate your knowledge with confidence.</p></div></article>
          </div>
        </section>

        <section className="commitment-section">
          <div className="commitment-copy"><div className="section-kicker light">OUR COMMITMENT</div><h2>Your growth deserves<br /><em>a clear direction.</em></h2><p>We focus on helping learners build understanding, practise with purpose and take informed next steps in their careers.</p><div className="commitment-values"><span><CheckCircle2 size={18} /> Structured learning</span><span><CheckCircle2 size={18} /> Practical understanding</span><span><CheckCircle2 size={18} /> Career guidance</span></div><a className="button light-button" href="#enquiry">Talk to our academy <ArrowRight size={18} /></a></div>
          <div className="commitment-image"><img src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=85" alt="Bright modern collaborative learning workspace" loading="lazy" /></div>
        </section>

        <section className="support-section" id="support">
          <div className="support-copy">
            <div className="section-kicker light">BEYOND THE CLASSROOM</div>
            <h2>Support for your<br /><em>next opportunity.</em></h2>
            <p>Learning is one part of the journey. Build interview confidence and get career guidance as you prepare for opportunities.</p>
            <a className="button light-button" href="#enquiry">Ask about support <ArrowRight size={18} /></a>
          </div>
          <div className="support-list">
            {[
              ['01', 'Resume guidance', 'Get help presenting your skills and learning clearly.'],
              ['02', 'Technical interview preparation', 'Revise concepts and practise scenario-based questions.'],
              ['03', 'Mock interviews', 'Build confidence through interview-style practice.'],
              ['04', 'Placement assistance', 'Receive career guidance and assistance with job opportunities.']
            ].map(([number, title, desc]) => <div className="support-item" key={number}><b>{number}</b><div><h3>{title}</h3><p>{desc}</p></div></div>)}
          </div>
        </section>

        <section className="section steps">
          <div className="section-kicker">HOW TO GET STARTED</div><h2>Your next step starts <em>here.</em></h2>
          <div className="step-grid">
            <div><span>01</span><h3>Send an enquiry</h3><p>Tell us what you want to learn.</p></div>
            <div><span>02</span><h3>Connect with the academy</h3><p>Discuss course details, schedule and fees.</p></div>
            <div><span>03</span><h3>Begin your learning</h3><p>Start your training and career preparation.</p></div>
          </div>
        </section>

        <section className="registration-section" id="registration">
          <div className="registration-intro">
            <div className="section-kicker">STUDENT ADMISSIONS</div>
            <h2>Take the first step<br /><em>towards your goals.</em></h2>
            <p>Complete the registration form to express your interest in joining ERP Tech Academy. The academy can contact you to confirm the batch, fees and admission process.</p>
            <div className="registration-points">
              <span><CheckCircle2 size={17} /> Submit your details online</span>
              <span><CheckCircle2 size={17} /> Choose your preferred training mode</span>
              <span><CheckCircle2 size={17} /> Receive follow-up from the academy</span>
            </div>
            <div className="registration-visual">
              <img src="/registration-learning.png" alt="Students learning and building practical skills" loading="eager" decoding="async" width="1200" height="800" />
              <div className="registration-visual-caption">
                <span>YOUR NEXT STEP STARTS HERE</span>
                <strong>Learn with purpose. Grow with confidence.</strong>
              </div>
            </div>
          </div>
          <form className="enquiry-form registration-form" onSubmit={submitRegistration}>
            <h3>Student registration</h3>
            <p>Please provide accurate contact details. All fields are required.</p>
            <label>Full name *<input name="full_name" value={registration.full_name} onChange={updateRegistration} required minLength="2" maxLength="100" placeholder="Enter your full name" /></label>
            <div className="form-row">
              <label>Email address *<input type="email" name="email" value={registration.email} onChange={updateRegistration} required placeholder="you@example.com" /></label>
              <label>Phone number *<input name="phone" value={registration.phone} onChange={updateRegistration} required minLength="7" maxLength="20" placeholder="Your phone number" /></label>
            </div>
            <label>Highest qualification *<input name="qualification" value={registration.qualification} onChange={updateRegistration} required maxLength="120" placeholder="e.g. B.Com, B.Tech, MBA" /></label>
            <div className="form-row">
              <label>Course *<select name="course" value={registration.course} onChange={updateRegistration}><option>Oracle Fusion Financials</option><option>Interview Preparation</option><option>Other / Need guidance</option></select></label>
              <label>Training mode *<select name="mode" value={registration.mode} onChange={updateRegistration}><option>Online</option><option>Classroom</option><option>Not sure yet</option></select></label>
            </div>
            {registrationStatus.message && <div className={`form-status ${registrationStatus.type}`}>{registrationStatus.message}</div>}
            <button className="button primary submit" disabled={registering}>{registering ? 'Submitting...' : 'Submit registration'} <ArrowRight size={18} /></button>
            <small className="form-disclaimer">Submitting this form sends your details to the academy for admission follow-up. Registration does not confirm admission or payment.</small>
          </form>
        </section>

        <section className="enquiry-section" id="enquiry">
          <div className="enquiry-intro">
            <div className="section-kicker light">LET'S CONNECT</div>
            <h2>Ready to take<br />the next step?</h2>
            <p>Share your details and the academy can get back to you with more information.</p>
            <div className="contact-details" style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
              <h3 style={{ margin: "0 0 4px", lineHeight: 1.3 }}>Contact: ERP Tech Academy</h3>
              <a className="contact-note" style={{ margin: 0, padding: 0, display: "flex", alignItems: "center", gap: "12px", lineHeight: 1.4 }} href="tel:+919703745559"><Phone size={18} /> +91 97037 45559</a>
              <a className="contact-note" style={{ margin: 0, padding: 0, display: "flex", alignItems: "center", gap: "12px", lineHeight: 1.4 }} href="https://wa.me/919703745559" target="_blank" rel="noreferrer"><MessageCircle size={18} /> WhatsApp</a>
              <a className="contact-note" style={{ margin: 0, padding: 0, display: "flex", alignItems: "center", gap: "12px", lineHeight: 1.4 }} href="mailto:erptechacademy@gmail.com"><Mail size={18} /> erptechacademy@gmail.com</a>
              <a className="contact-note" style={{ margin: 0, padding: 0, display: "flex", alignItems: "center", gap: "12px", lineHeight: 1.4 }} href="https://www.linkedin.com/in/erp-tech-academy-7bbb1a458" target="_blank" rel="noreferrer"><Linkedin size={18} /> LinkedIn – ERP Tech Academy</a>
            </div>
          </div>
          <form className="enquiry-form" onSubmit={submitEnquiry}>
            <h3>Send an enquiry</h3><p>Fields marked * are required.</p>
            <label>Full name *<input name="full_name" value={form.full_name} onChange={update} required minLength="2" placeholder="Enter your name" /></label>
            <div className="form-row"><label>Email address *<input type="email" name="email" value={form.email} onChange={update} required placeholder="you@example.com" /></label><label>Phone number *<input name="phone" value={form.phone} onChange={update} required minLength="7" placeholder="Your phone number" /></label></div>
            <label>Interested in *<select name="interest" value={form.interest} onChange={update}><option>Oracle Fusion Financials</option><option>Interview Preparation</option><option>Placement Assistance</option><option>Other enquiry</option></select></label>
            <label>Message<textarea name="message" value={form.message} onChange={update} rows="3" placeholder="Tell us what you'd like to know (optional)" /></label>
            {status.message && <div className={`form-status ${status.type}`}>{status.message}</div>}
            <button className="button primary submit" disabled={sending}>{sending ? 'Submitting...' : 'Submit enquiry'} <ArrowRight size={18} /></button>
          </form>
        </section>
      </main>

      <section className="closing-cta" aria-label="Contact ERP Tech Academy">
        <div className="closing-cta-inner">
          <div className="closing-visual" aria-hidden="true">
            <div className="closing-orbit closing-orbit-one"></div>
            <div className="closing-orbit closing-orbit-two"></div>
            <div className="closing-core"><Users size={54} strokeWidth={1.5} /></div>
            <div className="closing-bubble closing-bubble-top"><Users size={23} /></div>
            <div className="closing-bubble closing-bubble-left"><MousePointer2 size={23} /></div>
            <div className="closing-bubble closing-bubble-right"><ChartNoAxesCombined size={23} /></div>
            <div className="closing-bubble closing-bubble-bottom"><Target size={23} /></div>
          </div>
          <div className="closing-copy">
            <span className="closing-pill">LET'S TALK</span>
            <h2>Let's Build Your<br />Future <em>Together</em></h2>
            <span className="closing-rule"></span>
            <p>Whether you're starting your Oracle Fusion journey or preparing for your next career opportunity, ERP Tech Academy is here to support you with practical learning and career-focused guidance.</p>
            <a className="button closing-button" href="#enquiry"><MessageCircle size={18} /> Contact Us</a>
          </div>
        </div>
      </section>
      <footer><a className="footer-brand" href="#home">ERP Tech Academy</a><span>Oracle Fusion Financials Training</span><span>© {new Date().getFullYear()} ERP Tech Academy. All rights reserved.</span></footer>
    </>
  );
}

export default App;
