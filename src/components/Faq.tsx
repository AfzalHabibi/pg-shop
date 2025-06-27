// src/components/Faq.tsx
const Faq: React.FC = () => {
  return (
    <section className="container py-50 px-0">
      <h2 className="text-center fw-semibold fs-50 mb-5 text-white">FAQS</h2>
      <div className="accordion custom-accordion" id="accordionExample">
        <div className="accordion-item">
          <h2 className="accordion-header">
            <button
              className="accordion-button fw-normal"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#collapseOne"
            >
              How easy is it to integrate Voyager drones with my existing
              system?
            </button>
          </h2>
          <div
            id="collapseOne"
            className="accordion-collapse collapse show"
            data-bs-parent="#accordionExample"
          >
            <div className="accordion-body">
              Voyager drones are designed with intuitive interfaces and
              plugandplay compatibility with most industrystandard platforms.
              Whether you're upgrading or starting fresh, we’ve streamlined the
              setup process to ensure you get to work smarter, not harder.
            </div>
          </div>
        </div>
        <div className="accordion-item">
          <h2 className="accordion-header">
            <button
              className="accordion-button fw-normal collapsed"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#collapseTwo"
            >
              Will my investment in Voyager drones pay off long term?
            </button>
          </h2>
          <div
            id="collapseTwo"
            className="accordion-collapse collapse"
            data-bs-parent="#accordionExample"
          >
            <div className="accordion-body">
              Absolutely. Voyager drones are designed for longterm returns
              having high efficiency, low maintenance, and durable build, these
              drones keep you in the sky longer and reduce downtime.
            </div>
          </div>
        </div>
        <div className="accordion-item">
          <h2 className="accordion-header">
            <button
              className="accordion-button fw-normal collapsed"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#collapse3"
            >
              How do I buy Voyager drones?
            </button>
          </h2>
          <div
            id="collapse3"
            className="accordion-collapse collapse"
            data-bs-parent="#accordionExample"
          >
            <div className="accordion-body">
              Purchasing a Voyager drone is as easy as flying one. Simply reach
              out via our website to fulfill orders. Our dedicated sales and
              support team will guide you through selecting the perfect model
              for your goals and handle all the details.
            </div>
          </div>
        </div>
        <div className="accordion-item">
          <h2 className="accordion-header">
            <button
              className="accordion-button fw-normal collapsed"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#collapse4"
            >
              How do you deliver Voyager drones?
            </button>
          </h2>
          <div
            id="collapse4"
            className="accordion-collapse collapse"
            data-bs-parent="#accordionExample"
          >
            <div className="accordion-body">
              We offer fast, reliable shipping to ensure your Voyager drones
              arrive on time and in perfect condition.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faq;
