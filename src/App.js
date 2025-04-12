import './App.css';
import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Privacy from './components/privacy';
import ContactUs from './components/contactus';

function App() {
  const [isSidenavOpen, setIsSidenavOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [submitStatus, setSubmitStatus] = useState('');
  

  useEffect(() => {
    const handleScroll = () => {
      // You can remove this effect entirely if you don't need any scroll-based styling
      // Or keep it if you need other scroll-based effects, but remove the logo change
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSidenav = () => {
    setIsSidenavOpen(!isSidenavOpen);
  };

  const closeSidenav = () => {
    setIsSidenavOpen(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('https://equios-node-795560498566.asia-south1.run.app/website/send_feedback_email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setSubmitStatus('Thank you for your feedback!');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setSubmitStatus('Failed to send feedback. Please try again.');
      }
    } catch (error) {
      console.error('Error sending feedback:', error);
      setSubmitStatus('Failed to send feedback. Please try again.');
    }
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <div className="App">
            <nav className="navbar">
              <div className="logo-container">
                <img 
                  src="https://alumnikenverse.blob.core.windows.net/images/logo1.svg"
                  alt="EQUIOS" 
                  className="logo" 
                />
              </div>
              <div className="menu-icon" onClick={toggleSidenav}>
                <i className="fas fa-bars"></i>
              </div>
            </nav>

            {/* Side Navigation */}
            <div className={`sidenav ${isSidenavOpen ? 'active' : ''}`}>
              <div className="sidenav-content">
                <a href="#features" onClick={closeSidenav}>Features</a>
                <a href="#events" onClick={closeSidenav}>Events</a>
                <a href="#contact" onClick={closeSidenav}>Contact</a>
              </div>
            </div>

            {/* Overlay */}
            <div 
              className={`overlay ${isSidenavOpen ? 'active' : ''}`} 
              onClick={closeSidenav}
            ></div>

            <header className="hero">
              <video
                className="hero-video"
                src="https://alumnikenverse.blob.core.windows.net/images/video.mp4"
                autoPlay
                loop
                muted
                playsInline
              ></video>
              <div className="hero-content fade-in">
                {/* <h1>EQUIOS</h1> */}
                <h4 className="hero-text">Connecting the Equestrian World, One Ride at a Time</h4>
                <p className="sub-text">A smarter way to track events, analyze performance, and grow your equestrian journey.</p>
                <button className="cta-button slide-up" onClick={() => window.location.href = 'https://rider.equios.co'}>Explore Now</button>
              </div>
            </header>

            <section className="features" id="features">
              <div className="features-container">
                <div className="features-content">
                  <h2 className="section-title slide-up">Our Features</h2>
                  <div className="features-grid">
                    <div className="feature-card">
                      <div className="feature-icon">
                        <i className="fas fa-calendar-alt"></i>
                      </div>
                      <h3>Seasonal Calendar</h3>
                      <p>Stay ahead of the equestrian season with a curated schedule of upcoming events, competitions, and shows. Plan your rides, register for events, and never miss an important date.</p>
                    </div>
                    
                    <div className="feature-card">
                      <h3>Archive</h3>
                      <p>Access past equestrian events, competition results, and rider performances. Relive key moments, analyze past trends, and celebrate achievements.</p>
                    </div>

                    <div className="feature-card">
                      <h3>Clubs</h3>
                      <p>Discover top riding clubs and explore the equestrian shows they host. Stay connected with exclusive events, training programs, and competitions near you.</p>
                    </div>

                    <div className="feature-card">
                      <h3>Stats</h3>
                      <p>Gain valuable insights into your performance with real-time stats, competition analytics, and progress tracking. Make data-driven decisions to improve your riding skills and strategy.</p>
                    </div>

                    <div className="feature-card">
                      <h3>Dashboard</h3>
                      <p>Track your progress, analyze performance, and celebrate achievements, all in a personalized dashboard. Stay informed with real-time stats, competition history, and key milestones to elevate your riding experience.</p>
                    </div>

                    {/* <div className="feature-card">
                      <h3>Horse Stats</h3>
                      <p>Detailed analytics and performance tracking for equine athletes</p>
                    </div> */}
                  </div>
                </div>
                <div className="features-image">
                  <img src="https://storage.googleapis.com/zipzap_food/rider_image.jpeg" alt="Feature" />
                </div>
              </div>
            </section>

            {/* <section className="events" id="events">
              <h2 className="section-title slide-up">Upcoming Events</h2>
              <div className="events-carousel">
                <div className="event-card">
                  <img src={event1} alt="Event 1" />
                  <div className="event-details">
                    <h3>National Show Jumping Championship</h3>
                    <p className="event-date">June 15-20, 2024</p>
                    <p className="event-location">Kentucky Horse Park</p>
                    <button className="register-btn">Register Now</button>
                  </div>
                </div>
               
              </div>
            </section> */}

            {/* <section className="testimonials">
              <h2 className="section-title slide-up">What Our Users Say</h2>
              <div className="testimonials-grid">
                <div className="testimonial-card fade-in">
                  <p>"EQUIOS has revolutionized how we manage our equestrian events."</p>
                  <div className="testimonial-author">
                    <img src={user1} alt="Testimonial author" />
                    <div className="testimonial-author-info">
                      <span>Sundar Anbu</span>
                      <p>Professional Rider</p>
                    </div>
                  </div>
                </div>
              </div>
            </section> */}

            <section className="contact" id="contact">
              <h2 className="section-title slide-up">Get in Touch</h2>
              <div className="contact-container">
                <form className="contact-form fade-in" onSubmit={handleSubmit}>
                  {submitStatus && <div className="submit-status">{submitStatus}</div>}
                  <input 
                    type="text" 
                    placeholder="Name" 
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                  <input 
                    type="email" 
                    placeholder="Email" 
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                  <textarea 
                    placeholder="Give us a feedback" 
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                  ></textarea>
                  <button type="submit" className="submit-btn">Send Message</button>
                </form>
              </div>
            </section>

            <footer className="footer">
              <div className="footer-content">
                <div className="footer-section brand">
                  <img 
                    src="https://alumnikenverse.blob.core.windows.net/images/logo1.svg"
                    alt="EQUIOS" 
                    className="footer-logo" 
                  />
                  <p>Connecting the Equestrian World, One Ride at a Time</p>
                </div>
                
                <div className="footer-section links">
                  <h4>Quick Links</h4>
                  <ul>
                    <li><a href="#features">Features</a></li>
                    <li><a href="#events">Events</a></li>
                    <li><a href="#contact">Contact</a></li>
                  </ul>
                </div>

                <div className="footer-section contact-info">
                  <h4>Contact Us</h4>
                  <div className="contact-item">
                    <i className="fas fa-phone"></i>
                    <span>+91 9480696568</span>
                  </div>
                  <div className="contact-item">
                    <i className="fas fa-envelope"></i>
                    <span>affan@equios.co</span>
                  </div>
                  <div className="contact-item">
                    <i className="fas fa-map-marker-alt"></i>
                    <span>Bangalore, Karnataka, India</span>
                  </div>
                </div>

                <div className="footer-section social-media">
                  <h4>Follow Us</h4>
                  <p>Stay connected with us on social media</p>
                  <div className="social-links">
                    <a 
                      href="https://www.instagram.com/equios.co" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      aria-label="Follow us on Instagram"
                      className="social-icon instagram"
                    >
                      <img 
                        src="https://alumnikenverse.blob.core.windows.net/images/instagram.avif"
                        alt="Instagram"
                        className="social-icon-image"
                      />
                    </a>
                    <a 
                      href="https://www.linkedin.com/company/equiosapp/" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      aria-label="Follow us on Instagram"
                      className="social-icon instagram"
                      style={{marginLeft: '3%'}}
                    >
                      <img 
                        src="https://storage.googleapis.com/zipzap_food/linkedin-1.png"
                        alt="Instagram"
                        className="social-icon-image"
                      />
                    {/* </a> */}
                    </a>
                  </div>
                </div>
              </div>
              
              <div className="footer-bottom">
                <div className="footer-bottom-content">
                  <p>&copy; {new Date().getFullYear()} EQUIOS. All rights reserved.</p>
                  <div className="footer-bottom-links">
                    <Link to="/privacy">Privacy Policy</Link>
                    <Link to="/contact">Contact Us</Link>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        } />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/contact" element={<ContactUs />} />
      </Routes>
    </Router>
  );
}

export default App;
