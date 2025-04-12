import './ContactUs.css';

const ContactUs = () => {
    return (
        <div className="contact-page-container">
            <h1 className="contact-title">Contact Us</h1>
            <p className="contact-intro">We'd love to hear from you! Whether you're a rider, organizer, club, or equestrian enthusiast—feel free to get in touch.</p>

            <section className="contact-section">
                <h2>📌 Contact Information</h2>
                <ul className="contact-info-list">
                    <li>Email: <a href="mailto:affan@equios.co">affan@equios.co</a></li>
                    <li>Phone: <a href="tel:+919480696568">+91 9480696568</a></li>
                    <li>Instagram: <a href="https://instagram.com/equios.co" target="_blank" rel="noopener noreferrer">@equios.co</a></li>
                    <li>Website: <a href="https://www.equios.co">www.equios.co</a></li>
                </ul>
            </section>

            <section className="contact-section">
                <h2>🐎 For Riders</h2>
                <ul>
                    <li>Need help with your rider dashboard?</li>
                    <li>Want your club featured on EquiOS?</li>
                </ul>
                <p>Reach out, and we'll get back to you quickly!</p>
            </section>

            <section className="contact-section">
                <h2>🧑‍💼 For Organizers</h2>
                <p>Looking to stream your next competition, showcase your event, or partner with us? Let's talk.</p>
                <p className="response-time">We aim to respond within 24–48 hours on business days.</p>
            </section>
        </div>
    );
};

export default ContactUs;