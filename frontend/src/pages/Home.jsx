import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Home as HomeIcon, Search } from 'lucide-react';

export default function Home() {
  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState('');
  const [adType, setAdType] = useState('');
  const [propType, setPropType] = useState('');

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/user/getAllProperties');
        if (res.data.success) {
          setProperties(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching properties:', err);
      }
    };
    fetchProperties();
  }, []);

  const filtered = properties.filter((item) => {
    const matchAddress = item.propertyAddress?.toLowerCase().includes(search.toLowerCase());
    const matchAd = adType ? item.propertyAdType === adType : true;
    const matchType = propType ? item.propertyType === propType : true;
    return matchAddress && matchAd && matchType;
  });

  return (
    <div className="container">
      <section className="hero">
        <h1>Find Your Next Home Effortlessly</h1>
        <p>Browse verified rental apartments, houses, and commercial spaces directly from trusted owners.</p>
        <Link to="/register" className="btn" style={{ background: '#fff', color: '#1d4ed8', fontWeight: 600 }}>
          Get Started
        </Link>
      </section>

      <div className="filter-bar">
        <div style={{ flex: '2', minWidth: '200px', position: 'relative' }}>
          <input
            type="text"
            className="input"
            placeholder="Search by address or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="select" style={{ flex: '1', minWidth: '150px' }} value={adType} onChange={(e) => setAdType(e.target.value)}>
          <option value="">All Ad Types</option>
          <option value="Rent">Rent</option>
          <option value="Sale">Sale</option>
        </select>
        <select className="select" style={{ flex: '1', minWidth: '150px' }} value={propType} onChange={(e) => setPropType(e.target.value)}>
          <option value="">All Property Types</option>
          <option value="Residential">Residential</option>
          <option value="Commercial">Commercial</option>
          <option value="Land/Plot">Land/Plot</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: '#64748b' }}>
          <HomeIcon size={36} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
          <p>No properties available yet. Login as an Owner to list your first property!</p>
        </div>
      ) : (
        <div className="grid">
          {filtered.map((item) => (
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-blue">{item.propertyAdType}</span>
                  <span className={`badge ${item.isAvailable === 'Unavailable' ? 'badge-red' : 'badge-green'}`}>
                    {item.isAvailable || 'Available'}
                  </span>
                </div>
                <h3 style={{ marginTop: '0.25rem' }}>{item.propertyType}</h3>
                <p style={{ color: '#64748b', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <MapPin size={15} /> {item.propertyAddress}
                </p>
                <p style={{ fontWeight: 700, fontSize: '1.1rem', color: '#1d4ed8', marginTop: '0.35rem' }}>
                  Rp {Number(item.propertyAmt || 0).toLocaleString('id-ID')}
                </p>
                <Link to="/login" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: '0.6rem' }}>
                  Login to Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}