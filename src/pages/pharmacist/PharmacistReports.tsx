import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

export const PharmacistReports: React.FC = () => {
  
  // 1. Daily Sales
  const salesData = [
    { date: '14 Jul', sales: 4200 },
    { date: '15 Jul', sales: 3800 },
    { date: '16 Jul', sales: 5500 },
    { date: '17 Jul', sales: 4900 },
    { date: '18 Jul', sales: 6200 },
    { date: '19 Jul', sales: 7800 },
    { date: '20 Jul', sales: 9200 },
  ];

  // 2. Top Medicines
  const topMeds = [
    { name: 'Paracetamol', quantity: 240 },
    { name: 'Dolo 650', quantity: 180 },
    { name: 'Azithromycin', quantity: 120 },
    { name: 'Metformin', quantity: 95 },
    { name: 'Pantoprazole', quantity: 80 },
  ];

  // 3. Low stock distribution category
  const categoryStock = [
    { name: 'Analgesics', value: 4 },
    { name: 'Antibiotics', value: 7 },
    { name: 'Antidiabetic', value: 2 },
    { name: 'Antacids', value: 3 },
  ];

  // 4. Monthly trends
  const trendData = [
    { month: 'Feb', rx: 120 },
    { month: 'Mar', rx: 150 },
    { month: 'Apr', rx: 180 },
    { month: 'May', rx: 220 },
    { month: 'Jun', rx: 310 },
    { month: 'Jul', rx: 420 },
  ];

  const PIE_COLORS = ['#EF4444', '#F59E0B', '#3B82F6', '#0e7490'];

  return (
    <div className="space-y-6">
      
      {/* Top row - Sales & Top drugs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Sales Chart */}
        <div className="bg-white p-6 border border-slate-200/60 rounded-2xl shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Daily Sales Revenue (INR)</h3>
            <p className="text-xs text-slate-500">Track financial pharmacy sales trends over the past week.</p>
          </div>
          <div className="h-64 text-xs font-semibold">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0e7490" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0e7490" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Area type="monotone" dataKey="sales" stroke="#0e7490" strokeWidth={2.5} fillOpacity={1} fill="url(#salesGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top medicines bar */}
        <div className="bg-white p-6 border border-slate-200/60 rounded-2xl shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Top Selling Medicines</h3>
            <p className="text-xs text-slate-500">Dispensed volume counts for leading formulations.</p>
          </div>
          <div className="h-64 text-xs font-semibold">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topMeds}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="quantity" fill="#3B82F6" radius={[6, 6, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Bottom row - Low stock & Monthly dispensing */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Low inventory pie */}
        <div className="bg-white p-6 border border-slate-200/60 rounded-2xl shadow-xs space-y-4 lg:col-span-1">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Low Stock Distribution</h3>
            <p className="text-xs text-slate-500">Categories representing most inventory warnings.</p>
          </div>
          <div className="h-56 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryStock}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryStock.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center label */}
            <div className="absolute text-center space-y-0.5">
              <span className="text-2xl font-black text-slate-900">16</span>
              <span className="text-[10px] text-slate-400 block font-semibold uppercase">Alerts</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-600">
            {categoryStock.map((c, i) => (
              <div key={i} className="flex items-center gap-1.5 justify-center py-1 bg-slate-50 rounded-lg border border-slate-100">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                <span>{c.name}: {c.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Trend line */}
        <div className="bg-white p-6 border border-slate-200/60 rounded-2xl shadow-xs space-y-4 lg:col-span-2">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Monthly Consultations & Rx Trends</h3>
            <p className="text-xs text-slate-500">Track prescription volumes filled over the past 6 months.</p>
          </div>
          <div className="h-64 text-xs font-semibold">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Line type="monotone" dataKey="rx" stroke="#6366F1" strokeWidth={3} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
