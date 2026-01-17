import React, { useEffect, useState } from 'react';
import { useExercises } from '../../hooks/useExercises';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Card } from '../UI/Card';
import { Button } from '../UI/Button';
import { THEMES } from '../../data/themes';
import { LEVELS } from '../../data/levels';
import { Users, FileText, Activity, Plus, PlayCircle } from 'lucide-react';

export const Dashboard = ({ onNavigate }) => { // onNavigate passed from App via MainLayout? Check App.jsx logic
    const { exercises } = useExercises();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('google_user');
        if (storedUser) setUser(JSON.parse(storedUser));
    }, []);

    // Stats Thèmes
    const themeData = THEMES.map(t => ({
        name: t.label,
        value: exercises.filter(e => e.theme === t.value).length
    })).filter(d => d.value > 0).sort((a, b) => b.value - a.value).slice(0, 5); // Top 5

    // Stats Niveaux
    const levelData = LEVELS.map(l => ({
        name: l.label,
        value: exercises.filter(e => e.level === l.value).length,
        color: l.color
    })).filter(d => d.value > 0);

    // Stats KPI
    const totalExercises = exercises.length;
    const totalSequences = exercises.reduce((acc, curr) => acc + (curr.sequences?.length || 0), 0);
    const avgSequences = totalExercises ? (totalSequences / totalExercises).toFixed(1) : 0;

    return (
        <div className="space-y-8">
            {/* Header / Welcome */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Bonjour, {user ? user.given_name : 'Coach'} 👋
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Prêt pour l'entraînement ?</p>
                </div>
                {/* Impossible to trigger onNavigate directly here without prop drilling from App -> MainLayout -> Dashboard 
                    Currently Dashboard doesn't receive onNavigate.
                    Ideally we should fix App.jsx to pass onNavigate to Dashboard if we want buttons here.
                    For now, I'll remove buttons or just show stats. 
                    Actually, let's keep it clean without buttons if navigation is tricky, OR assume user uses Sidebar. 
                    BUT user asked for "Améliore le dashboard". Quick actions are nice.
                    I will try to use window event or context? No. 
                    Let's just display stats nicely.
                */}
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="flex items-center gap-4 relative overflow-hidden group">
                    <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <FileText className="w-24 h-24" />
                    </div>
                    <div className="p-4 bg-blue-100 dark:bg-blue-900/50 rounded-2xl text-blue-600 dark:text-blue-300">
                        <FileText className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Exercices</p>
                        <p className="text-3xl font-black text-gray-900 dark:text-white">{totalExercises}</p>
                    </div>
                </Card>

                <Card className="flex items-center gap-4 relative overflow-hidden group">
                    <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Activity className="w-24 h-24" />
                    </div>
                    <div className="p-4 bg-emerald-100 dark:bg-emerald-900/50 rounded-2xl text-emerald-600 dark:text-emerald-300">
                        <Activity className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Moy. Séquences</p>
                        <p className="text-3xl font-black text-gray-900 dark:text-white">{avgSequences}</p>
                    </div>
                </Card>

                <Card className="flex items-center gap-4 relative overflow-hidden group">
                    <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Users className="w-24 h-24" />
                    </div>
                    <div className="p-4 bg-purple-100 dark:bg-purple-900/50 rounded-2xl text-purple-600 dark:text-purple-300">
                        <Users className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Thèmes Variés</p>
                        <p className="text-3xl font-black text-gray-900 dark:text-white">{themeData.length}</p>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart Niveaux */}
                <Card className="h-96 flex flex-col">
                    <h3 className="font-bold text-lg mb-6 dark:text-white">Répartition par Niveau</h3>
                    <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={levelData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                    cornerRadius={6}
                                >
                                    {levelData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Chart Thèmes */}
                <Card className="h-96 flex flex-col">
                    <h3 className="font-bold text-lg mb-6 dark:text-white">Thèmes Populaires</h3>
                    <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={themeData} layout="vertical" margin={{ left: 20 }}>
                                <XAxis type="number" hide />
                                <YAxis
                                    dataKey="name"
                                    type="category"
                                    width={100}
                                    tick={{ fontSize: 13, fontWeight: 500, fill: '#6B7280' }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none' }}
                                />
                                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>
        </div>
    );
};
