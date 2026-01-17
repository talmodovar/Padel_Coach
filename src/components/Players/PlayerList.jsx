import React, { useState, useEffect } from 'react';
import { usePlayerStore } from '../../store/playerStore';
import { Card } from '../UI/Card';
import { Button } from '../UI/Button';
import { PlayerModal } from './PlayerModal';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { Input } from '../UI/Input';
import toast from 'react-hot-toast';

export const PlayerList = () => {
    const { players, loadPlayers, addPlayer, updatePlayer, deletePlayer } = usePlayerStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPlayer, setEditingPlayer] = useState(null);

    useEffect(() => {
        loadPlayers();
    }, []);

    const filteredPlayers = players.filter(p =>
        p.lastname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.firstname.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSave = async (data) => {
        try {
            if (editingPlayer) {
                await updatePlayer(editingPlayer.id, data);
                toast.success('Joueur modifié');
            } else {
                await addPlayer(data);
                toast.success('Joueur ajouté');
            }
        } catch (error) {
            toast.error(error.message);
        }
        setEditingPlayer(null);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Supprimer ce joueur ?')) {
            await deletePlayer(id);
            toast.success('Joueur supprimé');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex justify-between items-center bg-white dark:bg-dark-card p-4 rounded-apple shadow-sm border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold dark:text-white">Joueurs</h1>
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                        <Input
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Rechercher..."
                            className="pl-10"
                        />
                    </div>
                </div>
                <Button onClick={() => { setEditingPlayer(null); setIsModalOpen(true); }} icon={Plus}>
                    Nouveau
                </Button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPlayers.map(player => (
                    <Card key={player.id} className="flex justify-between items-center group">
                        <div className="flex items-center gap-4">
                            <div className={`
                            w-10 h-10 rounded-full flex items-center justify-center font-bold text-white
                            ${player.gender === 'F' ? 'bg-pink-500' : 'bg-blue-500'}
                        `}>
                                {player.firstname.charAt(0)}{player.lastname.charAt(0)}
                            </div>
                            <div>
                                <p className="font-bold text-gray-900 dark:text-white">
                                    {player.lastname} {player.firstname}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {player.hand === 'left' ? 'Gaucher' : 'Droitier'}
                                </p>
                            </div>
                        </div>

                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="p-1"
                                onClick={() => { setEditingPlayer(player); setIsModalOpen(true); }}
                            >
                                <Edit className="w-4 h-4 text-gray-500" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="p-1 hover:text-red-500"
                                onClick={() => handleDelete(player.id)}
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    </Card>
                ))}

                {filteredPlayers.length === 0 && (
                    <div className="col-span-full text-center py-10 text-gray-500">
                        Aucun joueur trouvé.
                    </div>
                )}
            </div>

            <PlayerModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                initialData={editingPlayer}
            />
        </div>
    );
};
