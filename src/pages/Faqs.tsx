import React, { useEffect } from "react";

const faqs = [
  {
    q: "What is Parisian Gypsy?",
    a: "We're a lifestyle brand offering free-spirited goods: apparel, smudge supplies, handcrafted jewelry, accessories, and novelty items.",
  },
  {
    q: "How long does shipping take?",
    a: "Orders typically ship within 2–3 business days. Delivery times vary by destination and carrier.",
  },
  {
    q: "Who do you ship with?",
    a: "We create labels and manage shipments using Shippo. Carriers and service levels are selected based on speed and value for your destination.",
  },
  {
    q: "Do you ship internationally?",
    a: "Yes. International shipping rates and delivery estimates are shown at checkout. Duties and taxes may be collected by your local customs office.",
  },
  {
    q: "How can I track my order?",
    a: "Once your order ships, you'll receive an email with tracking details. If you have an account, you can also view your order status in your Profile.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "Payments are processed securely by Square. We accept major credit/debit cards and additional methods where available.",
  },
  {
    q: "Can I change or cancel my order?",
    a: "If your order hasn't shipped yet, reach out via our Contact page and we'll do our best to help.",
  },
  {
    q: "What if my item arrives damaged?",
    a: "Please contact us within 7 days of delivery with photos. We'll assist with a replacement or refund per our policy.",
  },
  {
    q: "What is your return policy?",
    a: "Most unused items in original condition can be returned within 14 days of delivery. See the Return & Refund Policy sections below for details.",
  },
  {
    q: "How do I add items to my wishlist?",
    a: "Click the heart icon on product cards. Log in to access and manage your wishlist across devices.",
  },
];

const Faqs: React.FC = () => {
  useEffect(() => {
    document.title = "FAQs | Parisian Gypsy";
  }, []);

  return (
    <section className="custom-container mt-5 pt-5 pb-5" style={{ paddingTop: "6rem" }}>
      <div className="row p-5 justify-content-center">
        <div className="col-lg-10">
          <h1 className="mb-4 text-center">Frequently Asked Questions</h1>
          <p className="text-muted text-center mb-5">
            Answers to common questions about orders, shipping, returns, and payments.
          </p>

          <div className="accordion" id="faqsAccordion">
            {faqs.map((item, idx) => {
              const headingId = `faq-heading-${idx}`;
              const collapseId = `faq-collapse-${idx}`;
              return (
                <div className="accordion-item" key={idx}>
                  <h2 className="accordion-header" id={headingId}>
                    <button
                      className={`accordion-button ${idx === 0 ? "" : "collapsed"}`}
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#${collapseId}`}
                      aria-expanded={idx === 0 ? true : false}
                      aria-controls={collapseId}
                    >
                      {item.q}
                    </button>
                  </h2>
                  <div
                    id={collapseId}
                    className={`accordion-collapse collapse ${idx === 0 ? "show" : ""}`}
                    aria-labelledby={headingId}
                    data-bs-parent="#faqsAccordion"
                  >
                    <div className="accordion-body">{item.a}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <hr className="my-5" />

          <div className="row g-4">
            <div className="col-md-6">
              <div className="p-4 border rounded-3 h-100">
                <h2 className="h4 mb-3">Shipping Policy</h2>
                <ul className="mb-3">
                  <li>Orders typically dispatch within 2–3 business days.</li>
                  <li>Shipments are arranged via Shippo with reputable carriers.</li>
                  <li>Tracking information is emailed once your order ships.</li>
                  <li>International orders may incur customs duties/taxes.</li>
                </ul>
                <p className="mb-0 text-muted">
                  Need more info? See our Return page for additional details or reach out via Contact.
                </p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="p-4 border rounded-3 h-100">
                <h2 className="h4 mb-3">Return & Refund Policy</h2>
                <ul className="mb-3">
                  <li>Most items can be returned within 14 days if unused and in original condition.</li>
                  <li>Start a return by contacting us with your order number.</li>
                  <li>Refunds are processed to your original payment method.</li>
                </ul>
                <div className="d-flex gap-3">
                  <a href="/return" className="btn btn-outline-dark btn-sm">View Return Policy</a>
                  <a href="/refund" className="btn btn-outline-secondary btn-sm">View Refund Policy</a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 text-center text-muted">
            Payments are handled securely by Square. If you have questions about charges, please contact us.
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faqs;
