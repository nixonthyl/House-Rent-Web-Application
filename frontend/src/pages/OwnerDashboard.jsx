import { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, Plus } from 'lucide-react';

export default function OwnerDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');
  const [tab, setTab] = useState('add');
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [images, setImages] = useState([]);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [form, setForm] = useState({
    propertyType: 'Residential',
    propertyAdType: 'Rent',
    propertyAddress: '',
    ownerContact: '',
    propertyAmt: '',
    additionalInfo: '',
  });

  const fetchOwnerData = async () => {
    try {
      const [propRes, bookRes] = await Promise.all([
        axios.get('http://localhost:8000/api/owner/getallproperties', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get('http://localhost:8000/api/owner/getallbookings', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      if (propRes.data.success) setProperties(propRes.data.data);
      if (bookRes.data.success) setBookings(bookRes.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchOwnerData();
  }, []);

  const handleAddProperty = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(form).forEach((k) => data.append(k, form[k]));
    for (let i = 0; i < images.length; i++) {
      data.append('propertyImages', images[i]);
    }
    try {
      const res = await axios.post('http://localhost:8000/api/owner/postproperty', data, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      if (res.data.success) {
        setMsg({ type: 'success', text: 'Property added successfully!' });
        setForm({
          propertyType: 'Residential',
          propertyAdType: 'Rent',
          propertyAddress: '',
          ownerContact: '',
          propertyAmt: '',
          additionalInfo: '',
        });
        setImages([]);
        fetchOwnerData();
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to add property.' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:8000/api/owner/deleteproperty/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMsg({ type: 'success', text: 'Property deleted.' });
      fetchOwnerData();
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to delete property.' });
    }
  };

  const handleBookingStatus = async (bookingId, propertyId, status) => {
    try {
      await axios.post(
        'http://localhost:8000/api/owner/handlebookingstatus',
        { bookingId, propertyId, status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg({ type: 'success', text: `Booking marked as ${status}.` });
      fetchOwnerData();
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to update booking status.' });
    }
  };

  return (
    <div className="container">
      <h2 style={{ marginBottom: '0.25rem' }}>Owner Dashboard</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Manage your properties and incoming bookings, {user.name}.</p>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="tabs">
        <button className={`btn ${tab === 'add' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('add')}>
          <Plus size={16} /> Add Property
        </button>
        <button className={`btn ${tab === 'list' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('list')}>
          My Properties ({properties.length})
        </button>
        <button className={`btn ${tab === 'bookings' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('bookings')}>
          Incoming Bookings ({bookings.length})
        </button>
      </div>

      {tab === 'add' && (
        <div className="card" style={{ padding: '1.5rem', maxWidth: '720px' }}>
          <h3 style={{ marginBottom: '1rem' }}>List a New Property</h3>
          <form onSubmit={handleAddProperty}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Property Type</label>
                <select className="select" value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value })}>
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Land/Plot">Land/Plot</option>
                </select>
              </div>
              <div className="form-group">
                <label>Ad Type</label>
                <select className="select" value={form.propertyAdType} onChange={(e) => setForm({ ...form, propertyAdType: e.target.value })}>
                  <option value="Rent">Rent</option>
                  <option value="Sale">Sale</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Address</label>
              <input className="input" required value={form.propertyAddress} onChange={(e) => setForm({ ...form, propertyAddress: e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Owner Contact</label>
                <input className="input" required value={form.ownerContact} onChange={(e) => setForm({ ...form, ownerContact: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Price (Rp)</label>
                <input className="input" type="number" required value={form.propertyAmt} onChange={(e) => setForm({ ...form, propertyAmt: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Additional Info</label>
              <textarea className="textarea" rows="3" value={form.additionalInfo} onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Property Images</label>
              <input className="input" type="file" multiple accept="image/*" onChange={(e) => setImages(e.target.files)} />
            </div>
            <button type="submit" className="btn btn-primary">Submit Property</button>
          </form>
        </div>
      )}

      {tab === 'list' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Ad</th>
                <th>Address</th>
                <th>Price</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((p) => (
                <tr key={p._id}>
                  <td>{p.propertyType}</td>
                  <td>{p.propertyAdType}</td>
                  <td>{p.propertyAddress}</td>
                  <td>Rp {Number(p.propertyAmt || 0).toLocaleString('id-ID')}</td>
                  <td>
                    <span className={`badge ${p.isAvailable === 'Unavailable' ? 'badge-red' : 'badge-green'}`}>
                      {p.isAvailable || 'Available'}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-danger" style={{ padding: '0.35rem 0.65rem' }} onClick={() => handleDelete(p._id)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Renter Name</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.userName}</td>
                  <td>{b.phone}</td>
                  <td>
                    <span className={`badge ${b.bookingStatus === 'booked' ? 'badge-green' : 'badge-blue'}`}>
                      {b.bookingStatus}
                    </span>
                  </td>
                  <td>
                    {b.bookingStatus !== 'booked' ? (
                      <button className="btn btn-primary" style={{ padding: '0.35rem 0.65rem' }} onClick={() => handleBookingStatus(b._id, b.propertId, 'booked')}>
                        Approve
                      </button>
                    ) : (
                      <button className="btn btn-outline" style={{ padding: '0.35rem 0.65rem' }} onClick={() => handleBookingStatus(b._id, b.propertId, 'pending')}>
                        Revert
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}