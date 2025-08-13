import React from "react";
import bannerImage from "../../public/images/contact-img1.jpg"; // adjust path based on your project
import { main } from "framer-motion/client";

const Contact: React.FC = () => {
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
          style={{ maxHeight: "100%", objectFit: "cover" }}
        />
        <div className="mainSection position-absolute top-50 start-50 translate-middle text-white">
          <h1 className="pure-white-text">CONTACT US</h1>
        </div>
      </div>
      {/* Contact Section */}
      <section className="contact-section py-5">
        <div className="container">
          <div className="row align-items-center">
            {/* Contact Info */}
            <div className="col-lg-6 mb-4 mb-lg-0">
              <p className=" mb-1" style={{ fontSize: "14px" }}>
                since 1982.
              </p>
              <h1 className="display-5 mb-4">CONTACT US</h1>
              <p className="mb-4" style={{ maxWidth: "90%" }}>
                We craft laid-back, statement-making apparel for free spirits who love bold vibes and effortless style. From cheeky graphic tees to whimsical, flowy pants, every piece is designed for comfort, self-expression, and everyday magic. Whether you’re lounging, running errands, or making a statement, our unisex fits and playful designs have you covered. Sustainable fabrics, easy care, and vibes that speak for themselves."
              </p>
              <p className="mb-1">27 Rue du Aire 60000 Tillé, France</p>
              <p className="mb-1">Monday to Friday: 9am to 8pm</p>
              <p>peony@qodeinteractive.com</p>
            </div>

            {/* Contact Form */}
            <div className="col-lg-6">
              <form>
                <div className="mb-3">
                  <textarea
                    className="custom-form-control"
                    rows={5}
                    placeholder="Your comment*"
                  ></textarea>
                </div>
                <div className="mb-3">
                  <input
                    type="email"
                    className="custom-form-control"
                    placeholder="Your email*"
                    required
                  />
                </div>
                <div className="mb-4">
                  <input
                    type="text"
                    className="custom-form-control"
                    placeholder="Your name*"
                    required
                  />
                </div>
                <button type="submit" className="btn">
                  Submit
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
      {/* Picture Section */}
      <section className="pictures-section">
        <div className="container">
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
