import React, { useState, useEffect, useCallback } from 'react';
import { Discount } from '../../types';

const AdminDiscounts: React.FC = () => {
    const [discounts, setDiscounts] = useState<Discount[]>([]);
    const [newCode, setNewCode] = useState('');
    const [newPercentage, setNewPercentage] = useState<number | ''>('');
    const [error, setError] = useState('');

    const loadDiscounts = useCallback(() => {
        try {
            const storedDiscounts = localStorage.getItem('discounts');
            setDiscounts(storedDiscounts ? JSON.parse(storedDiscounts) : []);
        } catch (e) {
            setDiscounts([]);
        }
    }, []);

    useEffect(() => {
        loadDiscounts();
    }, [loadDiscounts]);

    const saveDiscounts = (updatedDiscounts: Discount[]) => {
        localStorage.setItem('discounts', JSON.stringify(updatedDiscounts));
        setDiscounts(updatedDiscounts);
    };

    const handleAddDiscount = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!newCode.trim()) {
            setError('Discount code cannot be empty.');
            return;
        }
        if (newPercentage === '' || newPercentage <= 0 || newPercentage > 100) {
            setError('Percentage must be between 1 and 100.');
            return;
        }
        if (discounts.some(d => d.code.toLowerCase() === newCode.trim().toLowerCase())) {
            setError('This discount code already exists.');
            return;
        }

        const newDiscount: Discount = {
            code: newCode.trim().toUpperCase(),
            percentage: newPercentage,
            isActive: true,
        };
        saveDiscounts([...discounts, newDiscount]);
        setNewCode('');
        setNewPercentage('');
    };
    
    const handleToggleStatus = (code: string) => {
        const updatedDiscounts = discounts.map(d => 
            d.code === code ? { ...d, isActive: !d.isActive } : d
        );
        saveDiscounts(updatedDiscounts);
    };
    
    const handleDelete = (code: string) => {
        if (window.confirm(`Are you sure you want to delete the discount code "${code}"?`)) {
            const updatedDiscounts = discounts.filter(d => d.code !== code);
            saveDiscounts(updatedDiscounts);
        }
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-white mb-6">Discount Codes</h1>
            
            <div className="bg-brand-bg p-6 rounded-lg mb-8">
                <h2 className="text-xl font-bold text-white mb-4">Add New Discount</h2>
                <form onSubmit={handleAddDiscount} className="flex flex-col md:flex-row gap-4 items-start">
                    <div className="flex-grow w-full">
                        <label htmlFor="code" className="block text-sm font-medium text-brand-secondary mb-1">Code</label>
                        <input id="code" type="text" value={newCode} onChange={e => setNewCode(e.target.value)} placeholder="e.g., SAVE20" className="w-full px-3 py-2 text-white bg-brand-surface border border-brand-muted/30 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary/50"/>
                    </div>
                    <div className="w-full md:w-40">
                         <label htmlFor="percentage" className="block text-sm font-medium text-brand-secondary mb-1">Percentage (%)</label>
                        <input id="percentage" type="number" value={newPercentage} onChange={e => setNewPercentage(e.target.value === '' ? '' : Number(e.target.value))} placeholder="e.g., 20" className="w-full px-3 py-2 text-white bg-brand-surface border border-brand-muted/30 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary/50"/>
                    </div>
                    <button type="submit" className="w-full md:w-auto self-end bg-brand-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-red-700 transition-colors h-[42px]">Add</button>
                </form>
                 {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            </div>

            <div className="bg-brand-bg rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-900/50">
                            <tr>
                                <th className="p-4 font-semibold">Code</th>
                                <th className="p-4 font-semibold">Discount</th>
                                <th className="p-4 font-semibold">Status</th>
                                <th className="p-4 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-surface">
                            {discounts.map(d => (
                                <tr key={d.code} className="hover:bg-brand-surface/50">
                                    <td className="p-4 font-mono font-bold text-lg">{d.code}</td>
                                    <td className="p-4 text-brand-secondary">{d.percentage}%</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${d.isActive ? 'bg-green-500/20 text-green-300' : 'bg-gray-500/20 text-gray-400'}`}>
                                            {d.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="p-4 flex gap-2">
                                        <button onClick={() => handleToggleStatus(d.code)} className="bg-blue-900/80 text-blue-200 text-xs font-semibold py-1 px-3 rounded-md hover:bg-blue-900 transition-colors">
                                            Toggle
                                        </button>
                                         <button onClick={() => handleDelete(d.code)} className="bg-red-900/80 text-red-200 text-xs font-semibold py-1 px-3 rounded-md hover:bg-red-900 transition-colors">
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 {discounts.length === 0 && (
                    <p className="p-8 text-center text-brand-muted">No discount codes have been created yet.</p>
                )}
            </div>
        </div>
    );
};

export default AdminDiscounts;
