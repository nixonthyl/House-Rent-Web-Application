import { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminDashboard() {
  const token = localStorage.getItem('token');
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [msg, setMsg] = useState('');

  const fetchAll = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [uRes, pRes, bRes] = await Promise.all([
        axios.get('http://localhost:8000/api/admin/getallusers', { headers }),
        axios.get('http://localhost:8000/api/admin/getallproperties', { headers }),
        axios.get('http://localhost:8000/api/admin/getallbookings', { headers }),
      ]);
      if (uRes.data.success) setUsers(uRes.data.data);
      if (pRes.data.success) setProperties(pRes.data.data);
      if (bRes.data.success) setBookings(bRes.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const toggleOwnerStatus = async (userid, status) => {
    try {
      const res = await axios.post(
        'http://localhost:8000/api/admin/handlestatus',
        { userid, status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setMsg(`User status updated to ${status}`);
        fetchAll();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container">
      <h2 style={{ marginBottom: '0.25rem' }}>Admin Dashboard</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Monitor all users, owner approvals, properties, and bookings.</p>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="tabs">
        <button className={`btn ${tab === 'users' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('users')}>
          Users ({users.length})
        </button>
        <button className={`btn ${tab === 'properties' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('properties')}>
          Properties ({properties.length})
        </button>
        <button className={`btn ${tab === 'bookings' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('bookings')}>
          Bookings ({bookings.length})
        </button>
      </div>

      {tab === 'users' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Owner Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className="badge badge-blue">{u.type}</span></td>
                  <td>{u.type === 'Owner' ? u.granted || 'ungranted' : '-'}</td>
                  <td>
                    {u.type === 'Owner' && (
                      u.granted === 'granted' ? (
                        <button className="btn btn-outline" style={{ padding: '0.3rem 0.6rem' }} onClick={() => toggleOwnerStatus(u._id, 'ungranted')}>
                          Revoke
                        </button>
                      ) : (
                        <button className="btn btn-primary" style={{ padding: '0.3rem 0.6rem' }} onClick={() => toggleOwnerStatus(u._id, 'granted')}>
                          Approve
                        </button>
                      )
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'properties' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Owner</th>
                <th>Type</th>
                <th>Address</th>
                <th>Price</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((p) => (
                <tr key={p._id}>
                  <td>{p.ownerName}</td>
                  <td>{p.propertyType} ({p.propertyAdType})</td>
                  <td>{p.propertyAddress}</td>
                  <td>Rp {Number(p.propertyAmt || 0).toLocaleString('id-ID')}</td>
                  <td>
                    <span className={`badge ${p.isAvailable === 'Unavailable' ? 'badge-red' : 'badge-green'}`}>
                      {p.isAvailable || 'Available'}
                    </span>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}