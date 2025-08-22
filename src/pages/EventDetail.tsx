import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, Link } from "react-router-dom";
import { fetchEventById } from "../redux/slices/eventSlice";
import { RootState, AppDispatch } from "../redux/store";

const EventDetail: React.FC = () => {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const { event, loading } = useSelector((state: RootState) => state.events);

  useEffect(() => {
    if (id) dispatch(fetchEventById(Number(id)));
  }, [dispatch, id]);

  if (loading || !event) return <div className="text-center py-5">Loading...</div>;

  return (
    <div className="container py-5">
      <Link to="/events" className="btn btn-link mb-3">&lt; Back to Events</Link>
      <div className="row">
        <div className="col-md-7">
          <img
            src={event.imageUrl || '/images/event-placeholder.jpg'}
            alt={event.name}
            className="img-fluid rounded mb-3"
            style={{ maxHeight: 350, objectFit: "cover" }}
          />
          <h2>{event.name}</h2>
          <div className="mb-2 text-muted">{event.venue} | {event.eventType?.name}</div>
          <div className="mb-2">
            <span className="badge bg-info me-2">{event.organizer}</span>
            <span className="badge bg-secondary">{new Date(event.startDate).toLocaleDateString()} - {new Date(event.endDate).toLocaleDateString()}</span>
          </div>
          <p>{event.description}</p>
        </div>
        <div className="col-md-5">
          <div className="mb-3">
            <strong>Address:</strong> {event.address}
          </div>
          <div className="mb-3">
            <strong>Contact:</strong> {event.contactInfo}
          </div>
          <div className="mb-3">
            <strong>Start Time:</strong> {event.startTime} <br />
            <strong>End Time:</strong> {event.endTime}
          </div>
          {/* Map Embed */}
          {event.address && (
            <iframe
              title="Event Location"
              width="100%"
              height="250"
              style={{ border: 0, borderRadius: 8 }}
              loading="lazy"
              allowFullScreen
              src={`https://www.google.com/maps?q=${encodeURIComponent(event.address)}&output=embed`}
            ></iframe>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetail;