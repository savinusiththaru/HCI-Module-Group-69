import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import designService from '../services/designService';
import { Layout, Users, Activity, ArrowLeft, Trash2, User as UserIcon, ShoppingCart, DollarSign, TrendingUp, Package } from 'lucide-react';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [designs, setDesigns] = useState([]);
    const [logs, setLogs] = useState([]);
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('analytics');

    useEffect(() => {
        const handleError = (e) => window.alert('Internal Error: ' + e.message);
        window.addEventListener('error', handleError);
        return () => window.removeEventListener('error', handleError);
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };

                // Use designService where possible, axios for users
                const [designsData, logsData, usersData, ordersData] = await Promise.all([
                    designService.getDesigns(user.token),
                    designService.getLogs(user.token),
                    axios.get('http://localhost:5001/api/users', config).then(res => res.data),
                    designService.getOrders(user.token)
                ]);

                setDesigns(designsData || []);
                setLogs(logsData || []);
                setUsers(usersData || []);
                setOrders(ordersData || []);
            } catch (err) {
                console.error('Fetch Admin Data Error:', err);
            } finally {
                setLoading(false);
            }
        };
        if (user && user.token) {
            fetchData();
        }
    }, [user]);

    const stats = {
        totalUsers: users.length,
        totalDesigns: designs.length,
        avgTime: logs.length > 0 ? (logs.reduce((acc, l) => acc + (l.duration || 0), 0) / logs.length).toFixed(1) : 0,
        totalActions: logs.reduce((acc, l) => acc + (l.actionCount || 0), 0),
        revenue: orders.filter(o => o.status !== 'Cancelled').reduce((acc, o) => acc + (o.total || 0), 0)
    };

    const deleteUser = async (id) => {
        if (window.confirm('WARNING: Are you sure you want to delete this user account permanently?')) {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                await axios.delete(`http://localhost:5001/api/users/${id}`, config);
                setUsers(prev => prev.filter(u => u._id !== id));
                window.alert('User deleted successfully');
            } catch (err) {
                console.error('Delete User Error:', err);
                window.alert('Failed to delete user');
            }
        }
    };

    const deleteDesign = async (id) => {
        if (window.confirm('Are you sure you want to delete this design permanently?')) {
            try {
                await designService.deleteDesign(id, user.token);
                setDesigns(prev => prev.filter(d => d._id !== id));
                window.alert('Design deleted successfully');
            } catch (err) {
                console.error('Delete Design Error:', err);
                window.alert('Failed to delete design');
            }
        }
    };

    if (loading) return <div className="admin-container" style={{ padding: '2rem', textAlign: 'center' }}>Loading Admin Panel...</div>;

    return (
        <div className="admin-container" style={{ minHeight: '100vh', padding: '2rem', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
            <nav className="admin-navbar">
                <div className="admin-nav-left">
                    <Link to="/" className="back-link">
                        <ArrowLeft size={18} />
                        <span>Project Planner</span>
                    </Link>
                    <div className="admin-divider" />
                    <h1 className="admin-title">Admin Panel</h1>
                </div>

                <div className="admin-nav-tabs">
                    <button
                        className={`admin-tab ${activeTab === 'analytics' ? 'active' : ''}`}
                        onClick={() => setActiveTab('analytics')}
                    >
                        <Activity size={18} />
                        <span>Usage Logs</span>
                    </button>
                    <button
                        className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => setActiveTab('users')}
                    >
                        <Users size={18} />
                        <span>User Accounts</span>
                    </button>
                    <button
                        className={`admin-tab ${activeTab === 'designs' ? 'active' : ''}`}
                        onClick={() => setActiveTab('designs')}
                    >
                        <Layout size={18} />
                        <span>Design Gallery</span>
                    </button>
                    <button
                        className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`}
                        onClick={() => setActiveTab('orders')}
                    >
                        <Package size={18} />
                        <span>Shop Orders</span>
                        {orders.length > 0 && <span className="tab-count">{orders.length}</span>}
                    </button>
                </div>
            </nav>

            <div className="admin-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div className="stat-card">
                    <Users size={24} color="var(--accent)" />
                    <div><h3 className="stat-num">{stats.totalUsers}</h3><p className="stat-label">Registered Accounts</p></div>
                </div>
                <div className="stat-card">
                    <Layout size={24} color="var(--accent)" />
                    <div><h3 className="stat-num">{stats.totalDesigns}</h3><p className="stat-label">Customer Designs</p></div>
                </div>
                <div className="stat-card">
                    <DollarSign size={24} color="#10b981" />
                    <div><h3 className="stat-num">${stats.revenue.toFixed(2)}</h3><p className="stat-label">Total Shop Sales</p></div>
                </div>
                <div className="stat-card">
                    <TrendingUp size={24} color="#f59e0b" />
                    <div><h3 className="stat-num">{stats.totalActions}</h3><p className="stat-label">HCI Interactions</p></div>
                </div>
            </div>

            {activeTab === 'analytics' && (
                <section className="admin-section">
                    <h3 className="section-title">Global User Activity (HCI Metrics)</h3>
                    <div className="admin-table">
                        <table>
                            <thead>
                                <tr><th>User</th><th>Task</th><th>Duration</th><th>Interactions</th><th>Timestamp</th></tr>
                            </thead>
                            <tbody>
                                {logs.length === 0 ? (
                                    <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No activity logs tracked yet.</td></tr>
                                ) : logs.slice().reverse().map(l => (
                                    <tr key={l._id}>
                                        <td>{l.user?.name || 'Guest'}</td>
                                        <td><span className="badge">{l.taskName}</span></td>
                                        <td>{l.duration}s</td>
                                        <td>{l.actionCount}</td>
                                        <td>{new Date(l.createdAt).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {activeTab === 'users' && (
                <section className="admin-section">
                    <h3 className="section-title">All Registered Customer Accounts</h3>
                    <div className="admin-table">
                        <table>
                            <thead>
                                <tr><th>Customer Name</th><th>Email</th><th>Role</th><th>Member Since</th><th>Actions</th></tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u._id}>
                                        <td>
                                            <div className="user-info">
                                                <UserIcon size={16} />
                                                <strong>{u.name}</strong>
                                            </div>
                                        </td>
                                        <td>{u.email}</td>
                                        <td><span className={`badge ${u.role}`}>{u.role}</span></td>
                                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <button 
                                                className="del-btn" 
                                                onClick={(e) => { e.stopPropagation(); deleteUser(u._id); }} 
                                                disabled={u._id === user._id}
                                                style={{ cursor: u._id === user._id ? 'not-allowed' : 'pointer' }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {activeTab === 'designs' && (
                <section className="admin-section">
                    <h3 className="section-title">Public Design Gallery</h3>
                    <div className="admin-table">
                        <table>
                            <thead>
                                <tr><th>Design Name</th><th>Created By</th><th>Layout Type</th><th>Items</th><th>Actions</th></tr>
                            </thead>
                            <tbody>
                                {designs.length === 0 ? (
                                    <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No shop designs available.</td></tr>
                                ) : designs.map(d => (
                                    <tr key={d._id}>
                                        <td><strong>{d.name}</strong></td>
                                        <td>{d.user?.name || 'Guest'}</td>
                                        <td>{d.roomSettings?.layoutType}</td>
                                        <td>{d.furniture?.length} items</td>
                                        <td>
                                             <button 
                                                className="del-btn" 
                                                onClick={(e) => { e.stopPropagation(); deleteDesign(d._id); }}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {activeTab === 'orders' && (
                <section className="admin-section">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 className="section-title" style={{ margin: 0 }}>Real-Time Shop Orders</h3>
                        <div style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent)', padding: '0.4rem 1rem', borderRadius: '2rem', fontSize: '0.8rem', fontWeight: 700 }}>
                            Live Order Tracking
                        </div>
                    </div>
                    <div className="admin-table">
                        <table>
                            <thead>
                                <tr><th>Order Price</th><th>Customer</th><th>Items Purchased</th><th>Status</th><th>Date</th></tr>
                            </thead>
                            <tbody>
                                {orders.length === 0 ? (
                                    <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No orders have been placed yet.</td></tr>
                                ) : orders.slice().reverse().map(o => (
                                    <tr key={o._id}>
                                        <td><strong>${o.total.toFixed(2)}</strong></td>
                                        <td>{o.user?.name || 'Customer'}</td>
                                        <td>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                                                {o.items.map((it, i) => (
                                                    <span key={i} className="badge" style={{ fontSize: '0.65rem' }}>{it.name}</span>
                                                ))}
                                            </div>
                                        </td>
                                        <td><span className={`badge ${o.status.toLowerCase()}`}>{o.status}</span></td>
                                        <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            <style jsx>{`
                .admin-navbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5rem; padding: 1rem 1.5rem; background: var(--bg-secondary); border-radius: 1.25rem; border: 1px solid var(--border); box-shadow: var(--shadow); backdrop-filter: blur(10px); }
                .admin-nav-left { display: flex; align-items: center; gap: 1.5rem; }
                .back-link { display: flex; align-items: center; gap: 0.5rem; color: var(--text-secondary); text-decoration: none; font-size: 0.875rem; font-weight: 700; padding: 0.5rem 0.75rem; border-radius: 0.75rem; transition: all 0.2s; }
                .back-link:hover { color: var(--accent); border-color: var(--accent); transform: translateX(-4px); }
                .admin-divider { width: 1px; height: 28px; background: var(--border); margin: 0 0.5rem; }
                .admin-title { font-size: 1rem; font-weight: 800; margin: 0; color: var(--text-primary); letter-spacing: -0.01em; text-transform: uppercase; }
                
                .admin-nav-tabs { display: flex; gap: 0.5rem; }
                .admin-tab { display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 1.25rem; border-radius: 0.75rem; border: 1px solid transparent; background: transparent; color: var(--text-secondary); cursor: pointer; font-weight: 700; font-size: 0.875rem; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
                .admin-tab:hover { color: var(--text-primary); background: var(--bg-tertiary); }
                .admin-tab.active { background: var(--accent); color: white; border-color: var(--accent); box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3); }
                .tab-count { background: rgba(255, 255, 255, 0.2); padding: 0.1rem 0.4rem; border-radius: 4px; font-size: 0.7rem; }

                .stat-card { background: var(--bg-secondary); padding: 1.5rem; border-radius: 1rem; display: flex; align-items: center; gap: 1.5rem; border: 1px solid var(--border); transition: transform 0.2s; }
                .stat-card:hover { transform: translateY(-2px); border-color: var(--accent); }
                .stat-num { font-size: 1.75rem; margin: 0; color: var(--text-primary); }
                .stat-label { margin: 0; color: var(--text-secondary); font-size: 0.875rem; }
                .admin-section { background: var(--bg-secondary); padding: 2rem; border-radius: 1.25rem; border: 1px solid var(--border); box-shadow: var(--shadow); }
                .section-title { font-size: 1.25rem; margin-bottom: 2rem; color: var(--text-primary); font-weight: 800; }
                .admin-table { overflow-x: auto; }
                table { width: 100%; border-collapse: collapse; text-align: left; }
                th, td { padding: 1.25rem 1rem; border-bottom: 1px solid var(--border); }
                th { color: var(--accent); font-weight: 700; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; }
                td { color: var(--text-primary); font-size: 0.875rem; }
                .badge { padding: 0.35rem 0.75rem; border-radius: 6px; font-size: 0.7rem; font-weight: 800; background: var(--bg-tertiary); color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.02em; }
                .badge.admin { background: rgba(99, 102, 241, 0.1); color: var(--accent); }
                .badge.completed { background: rgba(16, 185, 129, 0.1); color: #10b981; }
                .badge.processing { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
                .user-info { display: flex; align-items: center; gap: 0.75rem; }
                .del-btn { background: rgba(239, 68, 68, 0.05); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.1); padding: 0.6rem; border-radius: 0.6rem; cursor: pointer; transition: all 0.2s; }
                .del-btn:hover:not(:disabled) { background: #ef4444; color: white; border-color: #ef4444; }
            `}</style>
        </div>
    );
};

export default AdminDashboard;
