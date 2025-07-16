import React from "react";

const AboutUs: React.FC = () => {
  return (
    <div className="container">
      <div className="row justify-content-center align-items-center">
        <div className="col-md-8 col-12">
          {/* Our Story Section */}
          <section className="our-story section text-center py-100">
            <h1 className="hero-section-sub-heading text-secondary fw-bold">
              Our Story
            </h1>
            <p className="section-description">
              At Voyager, we empower individuals, enterprises, and government
              agencies to see beyond limits. As a premier provider of advanced
              drones, precision accessories, and high-performance parts, we are
              at the forefront of aerial intelligence. From cinematic content
              creators to tactical surveillance teams, our solutions are trusted
              for their reliability, range, and real-time insight.
              <br></br>
              Whether you're mapping terrains, monitoring wildlife, securing
              borders, or conducting critical infrastructure
              inspections—Voyager’s lineup, including high-end surveillance
              drones, delivers the clarity, control, and confidence you need to
              operate with precision from above. We don’t just sell drones—we
              provide aerial dominance.
            </p>
            <div className="">
              <img
                src="/images/aboutus/our_story.png"
                alt="Our Story"
                className="img-fluid"
                width={"100%"}
              />
            </div>
          </section>
        </div>
        <div className="col-12">
          {/* Statistics Section */}
          <section className="text-center">
            <div className="statistics-grid d-flex justify-content-center align-items-center flex-wrap gap-5">
              <div className="stat-item mr-4">
                <h2 className="stat-value text-secondary">12M</h2>
                <p className="stat-label">Lorem ipsum</p>
              </div>
              <div className="stat-item mr-4">
                <h2 className="stat-value text-secondary">100K</h2>
                <p className="stat-label">Lorem ipsum</p>
              </div>
              <div className="stat-item mr-4">
                <h2 className="stat-value text-secondary">31M+</h2>
                <p className="stat-label">Lorem ipsum</p>
              </div>
              <div className="stat-item">
                <h2 className="stat-value text-secondary">123</h2>
                <p className="stat-label">Lorem ipsum</p>
              </div>
            </div>
          </section>

          {/* Vision and Mission Section */}
          <section className="vision-mission section text-center py-100">
            <div className="row equal-height g-0 pb-5">
              <div className="col-md-6">
                <img
                  src="/images/aboutus/vision.png"
                  className="feature-img"
                  alt="Fast Charging"
                />
              </div>
              <div
                className="col-md-6 feature-box px-0"
                style={{ backgroundColor: "transparent" }}
              >
                <div className="text-start px-md-5">
                  <h5 className="text-secondary">Vision</h5>
                  <p>
                    To redefine how the world observes, protects, and explores
                    from above—becoming the most trusted brand in intelligent
                    aerial surveillance and drone innovation.
                  </p>
                </div>
              </div>
            </div>
            <div className="row equal-height g-0 mt-5">
              <div className="col-md-6 order-md-2">
                <img
                  src="/images/aboutus/mission.png"
                  className="feature-img"
                  alt="Fast Charging"
                />
              </div>
              <div
                className="col-md-6 feature-box px-0"
                style={{ backgroundColor: "transparent" }}
              >
                <div className="text-start px-md-5">
                  <h5 className="text-secondary">Mission</h5>
                  <p>
                    To unleash aerial intelligence by delivering
                    state-of-the-art surveillance drones, professional-grade
                    gear, and unmatched support—enabling professionals,
                    agencies, and adventurers to operate smarter, safer, and
                    further.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
