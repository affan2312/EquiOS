import './Privacy.css';

const Privacy = () => {
    return (
        <div className="privacy-container">
            <h1 className="privacy-title">Privacy Policy</h1>
            <p className="privacy-intro">At EquiOS, we are committed to protecting your privacy and handling your personal data responsibly. This Privacy Policy outlines how we collect, use, store, and share information when you use our platform.</p>
            
            <section className="policy-section">
                <h2>1. Information We Collect</h2>
                <ul>
                    <li><strong>Personal Information:</strong> Name, email, phone number, club details, rider ID, etc., submitted during registration or contact.</li>
                    <li><strong>Usage Data:</strong> IP address, device info, browser type, time spent on the platform, pages visited.</li>
                    <li><strong>Rider Data:</strong> Competition results, performance history, horse pairing, and analytics you upload or that are added through partnered events.</li>
                </ul>
            </section>

            <section className="policy-section">
                <h2>2. How We Use Your Information</h2>
                <ul>
                    <li>To personalize your experience and display rider stats or event information.</li>
                    <li>To notify you of upcoming events, performance changes, or system updates.</li>
                    <li>To improve our platform features and provide customer support.</li>
                    <li>To share event performance publicly (only when consent is given by riders or organizers).</li>
                </ul>
            </section>

            <section className="policy-section">
                <h2>3. Data Sharing & Security</h2>
                <ul>
                    <li>We do not sell your personal data.</li>
                    <li>We only share your data with verified third parties (e.g., club organizers, federation partners) when necessary for platform functions or with your consent.</li>
                    <li>We use industry-standard encryption and data security practices to protect your information.</li>
                </ul>
            </section>

            <section className="policy-section">
                <h2>4. Your Rights</h2>
                <ul>
                    <li>You may access, update, or delete your personal data at any time by contacting us at <a href="mailto:affan@equios.co">affan@equios.co</a>.</li>
                    <li>You can opt out of promotional emails by clicking "unsubscribe" in the footer.</li>
                </ul>
            </section>

            <section className="policy-section">
                <h2>5. Cookies</h2>
                <p>EquiOS uses cookies to improve user experience and analyze site traffic. You can modify cookie preferences through your browser settings.</p>
            </section>

            <section className="policy-section">
                <h2>6. Changes to This Policy</h2>
                <p>We may update this policy periodically. Any major changes will be communicated on our platform or via email.</p>
            </section>

            <div className="policy-footer">
                <p>📩 Questions? Email us at <a href="mailto:affan@equios.co">affan@equios.co</a></p>
            </div>
        </div>
    );
};

export default Privacy;