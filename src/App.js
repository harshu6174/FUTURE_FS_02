import * as XLSX from 'xlsx';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  Users, Phone, MapPin, Mail, LayoutDashboard, 
  CircleDot, Trash2, Search, Pencil, Download, FileText, 
  PlusCircle, ArrowLeft, Eye // Added Eye icon
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  Cell, LabelList, RadialBarChart, RadialBar 
} from 'recharts';

function App() {
  const [leads, setLeads] = useState([]);
  const [view, setView] = useState('dashboard'); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLeadNotes, setSelectedLeadNotes] = useState(null); 
  const [formData, setFormData] = useState({ 
    name: '', email: '', phone: '', city: '', status: 'New', notes: '' 
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/leads');
        setLeads(response.data);
      } catch (error) {
        console.error("Backend not reachable:", error.message);
      }
    };
    fetchLeads();
  }, []);

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          lead.city.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'All' || 
                         (filterStatus === 'New' && lead.status === 'New') ||
                         (filterStatus === 'Converted' && lead.status === 'Closed');
    return matchesSearch && matchesStatus;
  });

  const chartData = [
    { name: 'New', value: leads.filter(l => l.status === 'New').length, color: '#60A5FA' },
    { name: 'Contacted', value: leads.filter(l => l.status === 'Contacted').length, color: '#A78BFA' },
    { name: 'Qualified', value: leads.filter(l => l.status === 'Qualified').length, color: '#FB923C' },
    { name: 'Closed', value: leads.filter(l => l.status === 'Closed').length, color: '#34D399' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const res = await axios.put(`http://localhost:5000/api/leads/${editingId}`, formData);
        setLeads(leads.map(l => (l._id === editingId ? res.data : l)));
      } else {
        const res = await axios.post('http://localhost:5000/api/leads', formData);
        setLeads([...leads, res.data]);
      }
      if (view === 'add-lead') setView('leads');
      closeModal();
    } catch (error) {
      alert("Could not save the lead.");
    }
  };

  const deleteLead = async (id) => {
    if (window.confirm("Are you sure?")) {
      try {
        await axios.delete(`http://localhost:5000/api/leads/${id}`);
        setLeads(leads.filter(lead => lead._id !== id));
      } catch (error) {
        console.error("Delete failed:", error);
      }
    }
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(leads);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");
    XLSX.writeFile(workbook, "CRM_Data.xlsx");
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ name: '', email: '', phone: '', city: '', status: 'New', notes: '' });
  };

  const closedLeadsCount = leads.filter(l => l.status === 'Closed').length;
  const totalLeadsCount = leads.length;
  const percentageValue = totalLeadsCount > 0 ? Math.round((closedLeadsCount / totalLeadsCount) * 100) : 0;

  const gaugeData = [
    { name: 'Background', value: 100, fill: '#1e293b' },
    { name: 'Accuracy', value: percentageValue, fill: '#34D399' }
  ];

  return (
    <div className="min-h-screen bg-crmDark text-slate-100 flex font-sans">
      
      {/* Sidebar */}
      <div className="w-64 bg-crmCard border-r border-slate-800 p-6 flex flex-col justify-between fixed h-full z-50">
        <div>
          <div className="flex items-center gap-2 text-crmBlue mb-10">
            <LayoutDashboard size={28} />
            <h1 className="text-xl font-bold tracking-tight text-white">MiniCRM</h1>
          </div>
          
          <nav className="space-y-2">
            <button onClick={() => setView('dashboard')} className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${view === 'dashboard' ? 'bg-blue-500/10 text-crmBlue border border-blue-500/20' : 'text-slate-400 hover:bg-slate-800'}`}>
              <LayoutDashboard size={20} />
              <span className="font-medium">Dashboard</span>
            </button>
            <button onClick={() => setView('leads')} className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${view === 'leads' ? 'bg-blue-500/10 text-crmBlue border border-blue-500/20' : 'text-slate-400 hover:bg-slate-800'}`}>
              <Users size={20} />
              <span className="font-medium">Leads Page</span>
            </button>
            <button onClick={() => { setEditingId(null); setView('add-lead'); }} className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${view === 'add-lead' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:bg-slate-800'}`}>
              <PlusCircle size={20} />
              <span className="font-medium">Create Lead</span>
            </button>
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-crmBlue to-blue-600 flex items-center justify-center font-bold text-white">A</div>
            <div>
              <p className="text-sm font-bold text-white leading-none">Admin User</p>
              <p className="text-[10px] text-slate-500 mt-1">Super Admin</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 ml-64 p-8 overflow-y-auto">
        
        {view === 'dashboard' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h2 className="text-3xl font-black text-white">Analytics Overview</h2>
                <p className="text-slate-500 font-medium">Visualizing lead distribution and performance.</p>
              </div>
              <div className="bg-slate-800/40 p-3 rounded-2xl border border-slate-700 flex gap-4">
                <div className="text-center">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Conversion Rate</p>
                  <p className="text-xl font-black text-emerald-400">
                    {totalLeadsCount > 0 ? ((closedLeadsCount / totalLeadsCount) * 100).toFixed(1) : 0}%
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Leads', value: leads.length, color: 'border-blue-500/20', text: 'text-blue-400' },
                { label: 'New Leads', value: leads.filter(l => l.status === 'New').length, color: 'border-orange-500/20', text: 'text-orange-400' },
                { label: 'Contacted', value: leads.filter(l => l.status === 'Contacted').length, color: 'border-purple-500/20', text: 'text-purple-400' },
                { label: 'Closed Deals', value: closedLeadsCount, color: 'border-emerald-500/20', text: 'text-emerald-400' },
              ].map((s, i) => (
                <div key={i} className={`bg-crmCard border ${s.color} p-5 rounded-2xl shadow-lg`}>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">{s.label}</p>
                  <p className={`text-2xl font-black ${s.text}`}>{s.value}</p>
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-2 bg-crmCard border border-slate-800 p-8 rounded-3xl shadow-2xl h-[450px]">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Status Distribution</h3>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{fill: '#1e293b'}} 
                      contentStyle={{backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #334155', color: '#fff'}} 
                    />
                    <Bar dataKey="value" radius={[10, 10, 10, 10]} barSize={60}>
                      {chartData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                      <LabelList dataKey="value" position="top" fill="#f8fafc" fontWeight="bold" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-6">
                <div className="bg-crmCard border border-slate-800 p-6 rounded-3xl shadow-xl h-[280px] flex flex-col items-center justify-center relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart cx="50%" cy="50%" innerRadius="75%" outerRadius="100%" barSize={20} startAngle={90} endAngle={-270} data={gaugeData}>
                      <RadialBar clockWise dataKey="value" cornerRadius={15} />
                    </RadialBarChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-4xl font-black text-white leading-none">{percentageValue}%</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter mt-1">Success Rate</p>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/20 p-6 rounded-3xl text-center">
                  <FileText className="text-crmBlue mx-auto mb-2" size={24} />
                  <p className="text-white font-bold text-sm">Download Analytics</p>
                  <button onClick={exportToExcel} className="w-full mt-3 bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold py-2 rounded-xl transition-all">
                    EXPORT DATABASE (XLSX)
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-crmCard border border-slate-800 rounded-3xl p-6 shadow-2xl">
              <div className="flex justify-between items-center mb-6 px-2">
                <h3 className="text-lg font-bold text-white">Recent Lead Activity</h3>
                <button onClick={() => setView('leads')} className="text-crmBlue text-xs font-bold hover:underline">Manage All Leads</button>
              </div>
              <div className="space-y-3">
                {leads.slice(-4).reverse().map((lead, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-slate-900/40 rounded-2xl border border-slate-800/50 hover:border-slate-700 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-crmBlue font-bold border border-slate-700">{lead.name.charAt(0)}</div>
                      <div>
                        <p className="text-sm font-bold text-white">{lead.name}</p>
                        <p className="text-[10px] text-slate-500">{lead.city} • {new Date(lead.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`text-[9px] font-black px-3 py-1 rounded-full border ${lead.status === 'Closed' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5' : 'border-blue-500/20 text-blue-400 bg-blue-500/5'}`}>{lead.status.toUpperCase()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'leads' && (
          <div className="animate-in fade-in duration-500">
             <div className="mb-8 border-b border-slate-800 pb-6 flex justify-between items-end">
              <div>
                <h2 className="text-4xl font-extrabold text-white tracking-tight">Leads Management</h2>
                <p className="text-slate-500 mt-2 font-medium">Real-time client management.</p>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> DATABASE LIVE
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {[
                { label: 'Total Clients', value: leads.length, icon: <Users size={20}/>, color: 'text-blue-400', border: 'border-blue-500/20' },
                { label: 'New Leads', value: leads.filter(l => l.status === 'New').length, icon: <CircleDot size={20}/>, color: 'text-orange-400', border: 'border-orange-500/20' },
                { label: 'Active Cities', value: new Set(leads.map(l => l.city)).size, icon: <MapPin size={20}/>, color: 'text-emerald-400', border: 'border-emerald-500/20' }
              ].map((stat, i) => (
                <div key={i} className={`bg-crmCard border ${stat.border} p-6 rounded-2xl shadow-lg transition-transform hover:scale-[1.02]`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-400 text-sm font-medium uppercase tracking-wider">{stat.label}</span>
                    <div className={`${stat.color} bg-slate-800/50 p-2 rounded-lg`}>{stat.icon}</div>
                  </div>
                  <div className="text-3xl font-black text-white">{stat.value}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-col lg:flex-row justify-between items-center mb-6 bg-slate-900/40 p-4 rounded-xl border border-slate-800 gap-4">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input type="text" placeholder="Search by name or city..." className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm focus:border-crmBlue outline-none text-white" onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <div className="flex gap-3">
                <button onClick={exportToExcel} className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 text-sm font-bold hover:bg-slate-700 transition-all text-slate-300"><Download size={16} /> Export</button>
                <button onClick={() => setView('add-lead')} className="bg-crmBlue text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20">+ Add Lead</button>
              </div>
            </div>

            <div className="bg-crmCard border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
              <table className="w-full text-left">
                <thead className="bg-slate-800/50 text-slate-400 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Client</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">City</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredLeads.map((lead) => (
                    <tr key={lead._id} className="hover:bg-slate-800/30 transition-all group">
                      <td className="p-4">
                        <div className="font-semibold text-crmBlue group-hover:text-blue-400">{lead.name}</div>
                        <div className="text-[10px] text-slate-500 mt-1 uppercase">Added: {new Date(lead.createdAt).toLocaleDateString()}</div>
                      </td>
                      <td className="p-4 text-sm text-slate-300">
                        <div className="flex items-center gap-2"><Mail size={12} className="text-slate-500"/> {lead.email}</div>
                        <div className="mt-1 flex items-center gap-2 text-slate-500"><Phone size={12}/> {lead.phone}</div>
                      </td>
                      <td className="p-4 text-slate-300 text-sm font-medium">{lead.city}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${lead.status === 'New' ? 'text-blue-400 border-blue-400/20 bg-blue-400/5' : lead.status === 'Closed' ? 'text-emerald-400 border-emerald-400/20 bg-emerald-400/5' : 'text-orange-400 border-orange-400/20 bg-orange-400/5'}`}>{lead.status}</span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1">
                          {/* Changed Eye Icon Here */}
                          <button onClick={() => setSelectedLeadNotes(lead)} className="p-2 text-slate-500 hover:text-emerald-400 transition-all">
                            <Eye size={18} />
                          </button>
                          <button onClick={() => { setEditingId(lead._id); setFormData(lead); setView('add-lead'); }} className="p-2 text-slate-500 hover:text-crmBlue transition-all"><Pencil size={18} /></button>
                          <button onClick={() => deleteLead(lead._id)} className="p-2 text-slate-500 hover:text-red-500 transition-all"><Trash2 size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {view === 'add-lead' && (
          <div className="animate-in slide-in-from-right-8 duration-500 max-w-2xl mx-auto py-10">
            <button onClick={() => setView('leads')} className="flex items-center gap-2 text-slate-500 hover:text-white mb-8 transition-all group">
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span className="font-bold">Back to Leads</span>
            </button>
            <div className="bg-crmCard border border-slate-800 p-10 rounded-3xl shadow-2xl border-t-4 border-t-crmBlue">
              <h2 className="text-3xl font-black text-white mb-2">{editingId ? 'Modify Lead' : 'Add New Lead'}</h2>
              <p className="text-slate-500 mb-8">Enter the lead details to update the database records.</p>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                  <input placeholder="John Doe" required value={formData.name} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-crmBlue" onChange={(e) => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                    <select value={formData.status} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-crmBlue" onChange={(e) => setFormData({...formData, status: e.target.value})}>
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">City</label>
                    <input placeholder="New York" value={formData.city} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-crmBlue" onChange={(e) => setFormData({...formData, city: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                  <input placeholder="email@example.com" required type="email" value={formData.email} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-crmBlue" onChange={(e) => setFormData({...formData, email: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Phone Number</label>
                  <input placeholder="+1 234 567 890" value={formData.phone} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-crmBlue" onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Internal Notes</label>
                  <textarea placeholder="Client background, requirements..." value={formData.notes} className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white outline-none h-32 resize-none focus:border-crmBlue" onChange={(e) => setFormData({...formData, notes: e.target.value})} />
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setView('leads')} className="flex-1 text-slate-400 font-bold hover:text-white transition-all">Discard</button>
                  <button type="submit" className="flex-[2] bg-crmBlue py-4 rounded-xl font-bold text-white hover:bg-blue-600 shadow-xl shadow-blue-500/20 transition-all">Save Entry</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {selectedLeadNotes && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[100] backdrop-blur-md">
          <div className="bg-crmCard border border-slate-700 p-8 rounded-2xl w-full max-w-md shadow-2xl border-t-4 border-t-emerald-500">
            <h3 className="text-2xl font-bold text-white mb-2">{selectedLeadNotes.name}</h3>
            <p className="text-slate-500 text-sm mb-6 uppercase tracking-widest font-bold">Internal Lead Notes</p>
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-slate-300 text-sm italic leading-relaxed">{selectedLeadNotes.notes || "No internal notes provided for this lead."}</div>
            <button onClick={() => setSelectedLeadNotes(null)} className="w-full mt-6 bg-slate-800 py-3 rounded-xl font-bold hover:bg-slate-700 transition-all">Close</button>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;