import { useEffect, useState } from 'react';
import axios from 'axios';
import { MapPin, CalendarCheck } from 'lucide-react';

export default function RenterDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');
  const [tab, setTab] = useState('properties');
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedProp, setSelectedProp] = useState(null);
  const [form, setForm] = useState({ fullName: user.name || '', phone: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  const fetchProperties = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/user/getAllProperties');
      if (res.data.success) setProperties(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBookings = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/user/getallbookings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) setBookings(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProperties();
    fetchBookings();
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!selectedProp) return;
    try {
      const res = await axios.post(
        `http://localhost:8000/api/user/bookinghandle/${selectedProp._id}`,
        {
          userDetails: { fullName: form.fullName, phone: form.phone },
          status: 'pending',
          ownerId: selectedProp.ownerId,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setMsg({ type: 'success', text: 'Booking request submitted successfully!' });
        setSelectedProp(null);
        setForm({ fullName: user.name || '', phone: '' });
        fetchBookings();
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to submit booking.' });
    }
  };

  return (
    <div className="container">
      <h2 style={{ marginBottom: '0.25rem' }}>Renter Dashboard</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Welcome back, {user.name}!</p>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="tabs">
        <button className={`btn ${tab === 'properties' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('properties')}>
          Browse Properties
        </button>
        <button className={`btn ${tab === 'bookings' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('bookings')}>
          My Bookings ({bookings.length})
        </button>
      </div>

      {selectedProp && (
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderColor: '#2563eb' }}>
          <h3 style={{ marginBottom: '0.75rem' }}>Book Property: {selectedProp.propertyType}</h3>
          <form onSubmit={handleBook} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>Full Name</label>
              <input
                className="input"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem' }}>Phone Number</label>
              <input
                className="input"
                required
                placeholder="08xxxxxxxxxx"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary">Confirm Booking</button>
            <button type="button" className="btn btn-outline" onClick={() => setSelectedProp(null)}>Cancel</button>
          </form>
        </div>
      )}

      {tab === 'properties' ? (
        <div className="grid">
          {properties.map((item) => (
            <div className="card" key={item._id}>
              <img
                src={
                  item.propertyImage && item.propertyImage.length > 0
                    ? `http://localhost:8000${item.propertyImage[0].path}`
                    : 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80'
                }
                alt={item.propertyType}
                className="card-img"
              />
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="badge badge-blue">{item.propertyAdType}</span>
                  <span className={`badge ${item.isAvailable === 'Unavailable' ? 'badge-red' : 'badge-green'}`}>
                    {item.isAvailable || 'Available'}
                  </span>
                </div>
                <h3>{item.propertyType}</h3>
                <p style={{ color: '#64748b', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <MapPin size={15} /> {item.propertyAddress}
                </p>
                <p style={{ fontWeight: 700, color: '#1d4ed8' }}>
                  Rp {Number(item.propertyAmt || 0).toLocaleString('id-ID')}
                </p>
                <p style={{ fontSize: '0.82rem', color: '#64748b' }}>{item.additionalInfo}</p>
                {item.isAvailable !== 'Unavailable' && (
                  <button
                    className="btn btn-primary"
                    style={{ marginTop: '0.5rem', justifyContent: 'center' }}
                    onClick={() => setSelectedProp(item)}
                  >
                    <CalendarCheck size={16} /> Book Now
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr><td colSpan="4" style={{ textAlign: 'center', color: '#64748b' }}>No bookings yet.</td></tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b._id}>
                    <td>{b._id.slice(-6)}</td>
                    <td>{b.userName}</td>
                    <td>{b.phone}</td>
                    <td>
                      <span className={`badge ${b.bookingStatus === 'booked' ? 'badge-green' : 'badge-blue'}`}>
                        {b.bookingStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}