import React, { useEffect, useRef, useState } from "react";
import bannerImage from "../../public/images/contact.jpg"; // adjust path based on your project
import { useScrollAnimation } from "../hooks/useScrollAnimation";
import api from "../api/axiosInstance";
import { toast } from "react-toastify";

const Contact: React.FC = () => {
    // For page title
    useEffect(() => {
      document.title = "Contact | Parisian Gypsy";
    }, []);

    // Form state management
    const [formData, setFormData] = useState({
      name: '',
      email: '',
      message: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitMessage, setSubmitMessage] = useState('');

   const refs = {
      mainSection: useRef(null),
      picture: useRef(null),
    };
    const visible = useScrollAnimation(refs);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    // Basic validation
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error('Please fill in all required fields');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await api.post('/contact-form/submit', {
        name: formData.name,
        email: formData.email,
        message: formData.message,
      });

      if (response.data.success) {
        setSubmitMessage('Thank you! Your message has been sent successfully.');
        setFormData({ name: '', email: '', message: '' });
        toast.success('Message sent successfully!');
      } else {
        setSubmitMessage('Error: ' + response.data.message);
        toast.error(response.data.message || 'Failed to send message');
      }
    } catch (error: any) {
      console.error('Contact form error:', error);
      const errorMessage = error.response?.data?.message || 'Error sending message. Please try again.';
      setSubmitMessage('Error: ' + errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  const images = [
    "h1-insta-gallery-img1.jpg",
    "h1-insta-gallery-img2.jpg",
    "h1-insta-gallery-img10.jpg",
    "h1-insta-gallery-img9.jpg",
    "h1-insta-gallery-img8.jpg",
    "h1-insta-gallery-img7.jpg",
    "h1-insta-gallery-img6.jpg",
    "h1-insta-gallery-img5.jpg",
    "h1-insta-gallery-img4.jpg",
    "h1-insta-gallery-img3.jpg",
  ];
  return (
    <main>
      {/* Banner */}
      <div className="banner-section position-relative">
        <img
          src={bannerImage}
          alt="Banner"
          className="w-100 banner-img"
          style={{ maxHeight: "70vh", minHeight: "500px", objectFit: "cover", objectPosition: "top" }}
        />
        <div ref={refs.mainSection}  className={`mainSection position-absolute top-50 start-50 translate-middle text-white ${visible.mainSection ? "animate-fade-in" : "hidden-section"}`}>
          <h1 className="pure-white-text">CONTACT US</h1>
        </div>
      </div>
      {/* Contact Section */}
      <section className="contact-section py-5">
        <div className="custom-container">
          <div className="row align-items-center">
            {/* Contact Info */}
            <div className="col-lg-6 mb-4 mb-lg-0">
              <p className=" mb-1" style={{ fontSize: "14px" }}>
                Since 2010
              </p>
              <h1 className="display-5 mb-4">Contact Us</h1>
              <p className="mb-4" style={{ maxWidth: "90%" }}>
                We create free-spirited goods for everyday magic — expressive apparel,
                ritual smudge supplies, handcrafted jewelry, accessories, paper goods,
                and novelty items. Made for comfort, self‑expression, and bold vibes.
              </p>
              <p className="mb-1">
                609 Saint Andrews Dr
                Kansas City MO, 64145, USA</p>
              <p className="mb-1">Mon–Fri: 9:00 AM – 8:00 PM CT</p>
              <p className="mb-1">
                <a href="tel:+1 816 520 8808" className="text-decoration-none text-reset">
                  +1 816 520 8808
                </a>
              </p>
              <p className="mb-1">
                <a
                  href="mailto:psirhindi@gmail.com"
                  className="text-decoration-none text-reset"
                >
                  psirhindi@gmail.com
                </a>
              </p>
              <p>
                <a
                  href="mailto:psirhindi@gmail.com"
                  className="text-decoration-none text-reset"
                >
                  psirhindi@gmail.com
                </a>
              </p>
            </div>

            {/* Contact Form */}
            <div className="col-lg-6">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    className="custom-form-control"
                    rows={5}
                    placeholder="Your comment*"
                    required
                  ></textarea>
                </div>
                <div className="mb-3">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="custom-form-control"
                    placeholder="Your email*"
                    required
                  />
                </div>
                <div className="mb-4">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="custom-form-control"
                    placeholder="Your name*"
                    required
                  />
                </div>
                <button 
                  type="submit" 
                  className="abt-section-btn py-2 px-4"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Sending...' : 'Submit'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
      {/* Picture Section */}
      <section
        ref={refs.picture}
        className={`pictures-section ${visible.picture ? "animate-fade-from-bottom" : "hidden-section"}`}
      >
        <div className="custom-container">
          <h1>#essentialoils</h1>
          <div className="picture-cards">
            {images.map((img, idx) => (
              <div className="picture-card" key={idx}>
                <img src={`/images/${img}`} alt={`pic-${idx + 1}`} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Contact;
