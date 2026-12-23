import React, { useEffect, useState } from 'react';
import AdminDashboard from './AdminDashboard.jsx';
import axios from 'axios';
import { ArrowRight, BookOpen, BriefcaseBusiness, CheckCircle2, GraduationCap, Menu, Mail, Phone, X } from 'lucide-react';

const API = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const fallbackCourses = [
  { id: 1, name: 'Oracle Fusion Financials', description: 'Build practical understanding of Oracle Fusion Financials and its key business processes.', topics: ['General Ledger', 'Accounts Payable', 'Accounts Receivable', 'Fixed Assets', 'Cash Management'], duration: 'Contact academy for details' },
  { id: 2, name: 'Interview Preparation', description: 'Prepare for technical and HR interviews through guided practice and mock sessions.', topics: ['Concept revision', 'Scenario-based questions', 'Mock interviews', 'HR preparation'], duration: 'Contact academy for details' }
];

function App() {
  const [courses, setCourses] = useState(fallbackCourses);
  const [heroSlide, setHeroSlide] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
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
    axios.get(`${API}/api/courses`).then((response) => setCourses(response.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setHeroSlide((current) => (current + 1) % 3), 6000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-on-scroll');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [courses, showAdmin]);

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
      <header className="topbar">
        <a className="brand" href="#home" onClick={closeMenu}>
          <img src="/logo.webp" alt="ERP TECH ACADEMY logo" />
          <span>ERP TECH <b>ACADEMY</b></span>
        </a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          {['About', 'Courses', 'Support', 'Contact'].map((item) => (
            <a key={item} href={item === 'Contact' ? '#enquiry' : `#${item.toLowerCase()}`} onClick={closeMenu}>{item}</a>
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
        <section className={`hero hero-slide-${heroSlide}`} id="home">
          <div className="hero-content hero-content-animated" key={heroSlide}>
            <p className="eyebrow"><span /> LEARN • PRACTICE • GROW</p>
            <h1>{heroSlide === 0 ? <>Build your future with <em>Oracle Fusion</em> expertise.</> : heroSlide === 1 ? <>Understand business flows. <em>Build real confidence.</em></> : <>Prepare for your next step with <em>career-focused learning.</em></>}</h1>
            <p className="hero-copy">{heroSlide === 0 ? 'Practical Oracle Fusion Financials training, interview preparation and career guidance to help you take your next step with confidence.' : heroSlide === 1 ? 'Explore key financial modules, business scenarios and guided learning designed around practical understanding.' : 'Get structured interview preparation, resume guidance and support as you plan your professional journey.'}</p>
            <div className="hero-actions">
              <a className="button primary" href="#courses">Explore Training <ArrowRight size={18} /></a>
              <a className="button secondary" href="#enquiry">Talk to Us</a>
            </div>
            <div className="hero-note"><CheckCircle2 size={18} /> Training and interview support in one learning journey</div>
          </div>
          <div className="hero-art">
            <div className="hero-visual-grid"></div><div className="orb orb-one"></div><div className="orb orb-two"></div>
            <div className="learning-card">
              <div className="card-icon"><BookOpen size={27} /></div>
              <p className="mini-label">YOUR LEARNING PATH</p>
              <h3>Learn the process.<br />Build your confidence.</h3>
              <div className="progress-line"><span></span></div>
              <div className="card-foot"><span>Oracle Fusion Financials</span><b>01 / 04</b></div>
            </div>
            <div className="floating-tag"><GraduationCap size={19} /> Career-focused learning</div>
          </div>
          <div className="hero-slider-controls" aria-label="Hero slides">
            {[0, 1, 2].map((slide) => <button key={slide} className={heroSlide === slide ? 'active' : ''} onClick={() => setHeroSlide(slide)} aria-label={`Show slide ${slide + 1}`} />)}
            <span>0{heroSlide + 1} <i>/ 03</i></span>
          </div>
        </section>

        <section className="trust-strip">
          <span>ORACLE FUSION FINANCIALS</span><i></i><span>PRACTICAL LEARNING</span><i></i><span>INTERVIEW SUPPORT</span><i></i><span>CAREER ASSISTANCE</span>
        </section>

        <section className="academy-highlights reveal-on-scroll" aria-label="Academy learning highlights">
          <div><strong>05<span>+</span></strong><p>Core Financials modules</p></div>
          <div><strong>02</strong><p>Focused learning tracks</p></div>
          <div><strong>03</strong><p>Simple steps to get started</p></div>
          <div className="highlight-note"><span className="pulse-dot"></span><p>Practical learning, guided support</p></div>
        </section>

        <section className="section about reveal-on-scroll" id="about">
          <div className="section-kicker">ABOUT THE ACADEMY</div>
          <div className="two-col">
            <div><h2>Learn with direction.<br /><em>Grow with confidence.</em></h2></div>
            <div><p className="lead">ERP TECH ACADEMY focuses on Oracle Fusion Financials training and career-oriented guidance.</p><p>Our goal is to help learners understand important concepts, become familiar with business scenarios and prepare for the next stage of their professional journey.</p></div>
          </div>
        </section>

        <section className="section courses-section reveal-on-scroll" id="courses">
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

        <section className="support-section reveal-on-scroll" id="support">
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

        <section className="section steps reveal-on-scroll">
          <div className="section-kicker">HOW TO GET STARTED</div><h2>Your next step starts <em>here.</em></h2>
          <div className="step-grid">
            <div><span>01</span><h3>Send an enquiry</h3><p>Tell us what you want to learn.</p></div>
            <div><span>02</span><h3>Connect with the academy</h3><p>Discuss course details, schedule and fees.</p></div>
            <div><span>03</span><h3>Begin your learning</h3><p>Start your training and career preparation.</p></div>
          </div>
        </section>

        <section className="registration-section reveal-on-scroll" id="registration">
          <div className="registration-intro">
            <div className="section-kicker">STUDENT ADMISSIONS</div>
            <h2>Take the first step<br /><em>towards your goals.</em></h2>
            <p>Complete the registration form to express your interest in joining ERP TECH ACADEMY. The academy can contact you to confirm the batch, fees and admission process.</p>
            <div className="registration-points">
              <span><CheckCircle2 size={17} /> Submit your details online</span>
              <span><CheckCircle2 size={17} /> Choose your preferred training mode</span>
              <span><CheckCircle2 size={17} /> Receive follow-up from the academy</span>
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

        <section className="enquiry-section reveal-on-scroll" id="enquiry">
          <div className="enquiry-intro"><div className="section-kicker light">LET'S CONNECT</div><h2>Ready to take<br />the next step?</h2><p>Share your details and the academy can get back to you with more information.</p><div className="contact-details">
            <p><strong>Contact person:</strong> Pullela Siva Reddy</p>
            <p><Phone size={18} /> <a href="tel:+919703745559">+91 97037 45559</a></p>
            <p><Mail size={18} /> <a href="mailto:erptechacademy@gmail.com">erptechacademy@gmail.com</a></p>
          </div></div>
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

      <footer><a className="footer-brand" href="#home">ERP TECH ACADEMY</a><span>Oracle Fusion Financials Training</span><span>© {new Date().getFullYear()} ERP TECH ACADEMY. All rights reserved.</span></footer>
    </>
  );
}

export default App;
