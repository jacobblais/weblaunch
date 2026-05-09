import { useState, useEffect, useMemo } from 'react';
import { 
  Building2, Phone, Globe, User, MapPin, 
  Search, ShieldCheck, ShieldAlert, Shield, CheckCircle, Lightbulb, Copy, ChevronDown, ChevronUp
} from 'lucide-react';
import rawData from './data.json';
import './index.css';

function App() {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterLegitimacy, setFilterLegitimacy] = useState('All');
  const [filterWebsite, setFilterWebsite] = useState('All');
  const [expandedCards, setExpandedCards] = useState({});

  useEffect(() => {
    // Load saved statuses and notes from localStorage
    const savedStates = JSON.parse(localStorage.getItem('businessChecklist')) || {};
    
    const initializedData = rawData.map(biz => ({
      ...biz,
      status: savedStates[biz.id]?.status || 'Not Contacted',
      notes: savedStates[biz.id]?.notes || '',
      createdWebsite: savedStates[biz.id]?.createdWebsite || ''
    }));
    
    setData(initializedData);
  }, []);

  const updateBusiness = (id, field, value) => {
    const newData = data.map(biz => {
      if (biz.id === id) {
        return { ...biz, [field]: value };
      }
      return biz;
    });
    
    setData(newData);
    
    // Save to localStorage
    const savedStates = JSON.parse(localStorage.getItem('businessChecklist')) || {};
    savedStates[id] = {
      ...savedStates[id],
      [field]: value
    };
    localStorage.setItem('businessChecklist', JSON.stringify(savedStates));
  };

  const filteredData = useMemo(() => {
    return data.filter(biz => {
      const matchesSearch = biz.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            biz.industry.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'All' || biz.status === filterStatus;
      const matchesLegitimacy = filterLegitimacy === 'All' || biz.legitimacy === filterLegitimacy;
      const matchesWebsite = filterWebsite === 'All' || biz.has_website === filterWebsite;
      
      return matchesSearch && matchesStatus && matchesLegitimacy && matchesWebsite;
    });
  }, [data, searchTerm, filterStatus, filterLegitimacy, filterWebsite]);

  const stats = useMemo(() => {
    const total = data.length;
    const contacted = data.filter(d => d.status !== 'Not Contacted').length;
    const completed = data.filter(d => d.status === 'Completed').length;
    const missingWebsite = data.filter(d => d.has_website === 'No').length;
    
    return {
      total,
      contacted,
      completed,
      missingWebsite,
      progress: total ? Math.round((contacted / total) * 100) : 0
    };
  }, [data]);

  const getStatusClass = (status) => {
    switch(status) {
      case 'Contacted': return 'status-contacted';
      case 'In Progress': return 'status-in-progress';
      case 'Completed': return 'status-completed';
      default: return 'status-not-contacted';
    }
  };

  const getLegitimacyIcon = (level) => {
    switch(level) {
      case 'High': return <ShieldCheck className="text-green-500" size={16} color="#10b981" />;
      case 'Medium': return <Shield className="text-yellow-500" size={16} color="#f59e0b" />;
      case 'Low': return <ShieldAlert className="text-red-500" size={16} color="#ef4444" />;
      default: return <Shield size={16} />;
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const toggleCard = (id) => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <Globe size={28} />
          <span>WebLaunch</span>
        </div>
        
        <div className="stats-card">
          <h3>Campaign Progress</h3>
          <div className="number">{stats.progress}%</div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${stats.progress}%` }}></div>
          </div>
          <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            {stats.contacted} of {stats.total} businesses contacted
          </p>
        </div>
        
        <div className="stats-card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <h3>Targets</h3>
            <div className="number" style={{ fontSize: '1.5rem', color: '#f59e0b' }}>
              {stats.missingWebsite}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>No Website</span>
          </div>
          <div>
            <h3>Success</h3>
            <div className="number" style={{ fontSize: '1.5rem', color: '#10b981' }}>
              {stats.completed}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Websites Built</span>
          </div>
        </div>

        <div className="filter-group">
          <label>Search Businesses</label>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Name or industry..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.5rem', width: '100%' }}
            />
          </div>
        </div>

        <div className="filter-group">
          <label>Filter by Status</label>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ width: '100%' }}>
            <option value="All">All Statuses</option>
            <option value="Not Contacted">Not Contacted</option>
            <option value="Contacted">Contacted</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Filter by Website</label>
          <select value={filterWebsite} onChange={(e) => setFilterWebsite(e.target.value)} style={{ width: '100%' }}>
            <option value="All">All Businesses</option>
            <option value="Yes">Has Website</option>
            <option value="No">No Website</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Filter by Legitimacy</label>
          <select value={filterLegitimacy} onChange={(e) => setFilterLegitimacy(e.target.value)} style={{ width: '100%' }}>
            <option value="All">All Levels</option>
            <option value="High">High (Has Website)</option>
            <option value="Medium">Medium (No Website, Has Contact)</option>
            <option value="Low">Low (No Website, No Contact)</option>
          </select>
        </div>
      </aside>

      <main className="main-content">
        {filteredData.slice(0, 100).map(biz => {
          const isExpanded = expandedCards[biz.id];
          return (
          <div className={`business-card ${isExpanded ? 'expanded' : ''}`} key={biz.id}>
            <div className="card-header" onClick={() => toggleCard(biz.id)} style={{ cursor: 'pointer' }}>
              <div>
                <h2 className="business-name">{biz.name}</h2>
                <div className="business-industry">{biz.industry}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span className={`status-badge ${getStatusClass(biz.status)}`}>
                  {biz.status}
                </span>
                {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </div>
            </div>

            {isExpanded && (
              <>
                <div className="card-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="info-item">
                  <Phone size={16} />
                  <div className="info-content">
                    <span className="info-label">Phone</span>
                    <span className="info-value">{biz.phone || 'Not available'}</span>
                  </div>
                </div>
                
                <div className="info-item">
                  <User size={16} />
                  <div className="info-content">
                    <span className="info-label">Contact Person</span>
                    <span className="info-value">{biz.contact}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="info-item">
                  <Globe size={16} />
                  <div className="info-content">
                    <span className="info-label">Original Website</span>
                    <span className="info-value">
                      {biz.website ? (
                        <a href={`http://${biz.website}`} target="_blank" rel="noopener noreferrer">
                          {biz.website}
                        </a>
                      ) : (
                        <span style={{ color: 'var(--warning-color)' }}>None</span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="info-item">
                  <MapPin size={16} />
                  <div className="info-content">
                    <span className="info-label">Location</span>
                    <span className="info-value">{biz.address}</span>
                  </div>
                </div>
              </div>

              {biz.createdWebsite && (
                <div style={{ gridColumn: '1 / -1', marginTop: '1rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div className="info-item" style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <CheckCircle size={16} color="var(--success-color)" />
                      <span className="info-label" style={{ color: 'var(--success-color)', margin: 0 }}>Your Created Website</span>
                    </div>
                    <span className="info-value">
                      <a href={biz.createdWebsite.startsWith('http') ? biz.createdWebsite : `https://${biz.createdWebsite}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-primary)' }}>
                        {biz.createdWebsite}
                      </a>
                    </span>
                  </div>
                  <a 
                    href={biz.createdWebsite.startsWith('http') ? biz.createdWebsite : `https://${biz.createdWebsite}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ 
                      display: 'block', 
                      width: '100%', 
                      maxWidth: '800px',
                      height: '350px', 
                      borderRadius: '12px', 
                      overflow: 'hidden',
                      border: '1px solid var(--border-color)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                      transition: 'transform 0.2s',
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <img 
                      src={`https://s0.wordpress.com/mshots/v1/${encodeURIComponent(biz.createdWebsite.startsWith('http') ? biz.createdWebsite : `https://${biz.createdWebsite}`)}?w=800&h=500`}
                      alt="Website Preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </a>
                </div>
              )}
            </div>

            <div className="ai-suggestions">
              <div className="ai-header">
                <Lightbulb size={18} />
                AI Strategy & Prompt
              </div>
              <div className="ai-content">
                <p><strong>Idea:</strong> {biz.idea}</p>
                <div className="prompt-box">
                  {biz.prompt}
                  <button className="copy-btn" onClick={() => copyToClipboard(biz.prompt)} title="Copy Prompt">
                    <Copy size={14} />
                  </button>
                </div>
              </div>
            </div>

            <div className="card-footer">
              <select 
                className="status-select"
                value={biz.status}
                onChange={(e) => updateBusiness(biz.id, 'status', e.target.value)}
              >
                <option value="Not Contacted">Not Contacted</option>
                <option value="Contacted">Contacted</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
              
              <div style={{ display: 'flex', gap: '1rem', flex: 1, marginLeft: '1rem' }}>
                <input 
                  type="text" 
                  className="text-input" 
                  placeholder="Add notes about this lead..." 
                  value={biz.notes}
                  onChange={(e) => updateBusiness(biz.id, 'notes', e.target.value)}
                />
                <input 
                  type="text" 
                  className="text-input" 
                  placeholder="Link to website you created..." 
                  value={biz.createdWebsite}
                  onChange={(e) => updateBusiness(biz.id, 'createdWebsite', e.target.value)}
                />
              </div>
            </div>
              </>
            )}
          </div>
          );
        })}
        {filteredData.length > 100 && (
          <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-secondary)' }}>
            Showing 100 of {filteredData.length} results. Use search to find more.
          </div>
        )}
        {filteredData.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            No businesses found matching your criteria.
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
