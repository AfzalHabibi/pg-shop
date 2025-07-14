import { useNavigate, useLocation } from "react-router-dom";
import { TiTickOutline } from "react-icons/ti";

export const steps = [
  { label: "My products", path: "/return" },
  { label: "Return reason", path: "/return/reason" },
  { label: "Delivery option", path: "/return/delivery" },
  { label: "Refund choice", path: "/return/refund" },
  { label: "Confirmation", path: "/return/confirmation" },
];

const ReturnSteps = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const currentIndex = steps.findIndex((s) => s.path === location.pathname);

  return (
    <div
      style={{ backgroundColor: "var(--darkWhiteColor)" }}
      className="rounded d-flex flex-column flex-md-row justify-content-between align-items-center gap-4 px-4 py-5 mb-4"
    >
      {steps.map((step, i) => (
        <div
          key={i}
          className="text-center"
          style={{ cursor: i <= currentIndex ? "pointer" : "not-allowed" }}
          onClick={() => i <= currentIndex && navigate(step.path)}
        >
          <div
            className="rounded-circle mx-auto mb-2 text-white d-flex align-items-center justify-content-center"
            style={{
              width: 40,
              height: 40,
              backgroundColor: `var(${
                i <= currentIndex ? "--greenColor" : "--lightGreenColor"
              })`,
            }}
          >
            <TiTickOutline size={20} />
          </div>
          <div
            style={{
              fontSize: 12,
              color: `var(${
                i <= currentIndex ? "--black-color" : "--black-color"
              })`,
              maxWidth: 100,
              wordBreak: "break-word",
            }}
          >
            {step.label}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ReturnSteps;
