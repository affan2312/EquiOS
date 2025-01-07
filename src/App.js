import logo from './logo.svg';
import './App.css';
import event1 from './event.jpg';
import user1 from './photo.jpeg';

function App() {
  return (
    <div className="App">
      <nav className="navbar">
        <div className="logo">EQUIOS</div>
        <ul className="nav-links">
          <li><a href="#features">Features</a></li>
          <li><a href="#events">Events</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </nav>

      <header className="hero">
        <div className="hero-content fade-in">
          <h1>EQUIOS</h1>
          <p className="hero-text">
            Your premier platform for equestrian event schedules, live streams, results, and performance analytics
          </p>
          <button className="cta-button slide-up">Explore Now</button>
        </div>
      </header>

      <section className="features" id="features">
        <h2 className="section-title slide-up">Our Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <h3>Seasonal Calendar</h3>
            <p>Stay updated with upcoming equestrian events, competitions, and shows in your area</p>
          </div>
          
          <div className="feature-card">
            <h3>Live Streaming</h3>
            <p>Watch live competitions and never miss a moment of equestrian excellence</p>
          </div>

          <div className="feature-card">
            <h3>Show Results</h3>
            <p>Access comprehensive competition results and rankings in real-time</p>
          </div>

          <div className="feature-card">
            <h3>Rider Stats</h3>
            <p>Track performance metrics and progress for riders across different events</p>
          </div>

          <div className="feature-card">
            <h3>Horse Stats</h3>
            <p>Detailed analytics and performance tracking for equine athletes</p>
          </div>
        </div>
      </section>

      <section className="events" id="events">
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
          {/* Add more event cards as needed */}
        </div>
      </section>

      <section className="testimonials">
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
          {/* Add more testimonials */}
        </div>
      </section>

      <section className="contact" id="contact">
        <h2 className="section-title slide-up">Join Our Community</h2>
        <div className="contact-container">
          <form className="contact-form fade-in">
            <input type="text" placeholder="Name" />
            <input type="email" placeholder="Email" />
            <textarea placeholder="Message"></textarea>
            <button className="submit-btn">Send Message</button>
          </form>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section brand">
            <h3>EQUIOS</h3>
            <p>Elevating equestrian experiences</p>
            <div className="social-links">
              <a href="#"><i className="fab fa-facebook"></i></a>
              <a href="#"><i className="fab fa-instagram"></i></a>
              <a href="#"><i className="fab fa-twitter"></i></a>
              <a href="#"><i className="fab fa-youtube"></i></a>
            </div>
          </div>
          <div className="footer-section links">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#features">Features</a></li>
              <li><a href="#events">Events</a></li>
              <li><a href="#contact">Contact</a></li>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Terms of Service</a></li>
            </ul>
          </div>
          <div className="footer-section contact-info">
            <h4>Contact Us</h4>
            <p><i className="fas fa-phone"></i> +91 6383522927</p>
            <p><i className="fas fa-envelope"></i> affan@eduus.co</p>
            <p><i className="fas fa-map-marker-alt"></i> Bangalore, Karnataka, India</p>
          </div>
          <div className="footer-section newsletter">
            <h4>Newsletter</h4>
            <p>Subscribe for updates on events and news</p>
            <form className="newsletter-form">
              <input type="email" placeholder="Enter your email" />
              <button type="submit">Subscribe</button>
            </form>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 EQUIOS. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
