import React, { useState } from 'react';
import { Users2, Plus, Settings, Play, Square } from 'lucide-react';

interface BreakoutRoom {
  id: string;
  name: string;
  participants: string[];
  isActive: boolean;
}

export const BreakoutRooms: React.FC = () => {
  const [rooms, setRooms] = useState<BreakoutRoom[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [numRooms, setNumRooms] = useState(2);

  const handleCreateRooms = (e: React.FormEvent) => {
    e.preventDefault();
    const newRooms: BreakoutRoom[] = Array.from({ length: numRooms }, (_, i) => ({
      id: `room-${i + 1}`,
      name: roomName ? `${roomName} ${i + 1}` : `Breakout Room ${i + 1}`,
      participants: [],
      isActive: false,
    }));
    
    setRooms(newRooms);
    setShowCreateForm(false);
    setRoomName('');
  };

  const startAllRooms = () => {
    setRooms(rooms.map(room => ({ ...room, isActive: true })));
  };

  const stopAllRooms = () => {
    setRooms(rooms.map(room => ({ ...room, isActive: false })));
  };

  return (
    <div className="h-full flex flex-col">
      {/* Create rooms button - No duplicate header */}
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create Breakout Rooms</span>
        </button>
      </div>

      {/* Create rooms form */}
      {showCreateForm && (
        <div className="p-4 border-b border-gray-700 bg-gray-750">
          <form onSubmit={handleCreateRooms} className="space-y-3">
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Room Name (optional)
              </label>
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="Breakout Room"
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Number of Rooms
              </label>
              <select
                value={numRooms}
                onChange={(e) => setNumRooms(Number(e.target.value))}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {Array.from({ length: 10 }, (_, i) => i + 2).map(num => (
                  <option key={num} value={num}>{num} rooms</option>
                ))}
              </select>
            </div>
            
            <div className="flex space-x-2">
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors text-sm font-medium"
              >
                Create Rooms
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Room controls */}
      {rooms.length > 0 && (
        <div className="p-4 border-b border-gray-700">
          <div className="flex space-x-2">
            <button
              onClick={startAllRooms}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded-lg transition-colors text-sm flex items-center justify-center space-x-2"
            >
              <Play className="w-4 h-4" />
              <span>Open All Rooms</span>
            </button>
            <button
              onClick={stopAllRooms}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded-lg transition-colors text-sm flex items-center justify-center space-x-2"
            >
              <Square className="w-4 h-4" />
              <span>Close All Rooms</span>
            </button>
          </div>
        </div>
      )}

      {/* Rooms list */}
      <div className="flex-1 overflow-y-auto p-4">
        {rooms.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            <Users2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No breakout rooms yet</p>
            <p className="text-sm mt-2">Create rooms to split participants into smaller groups</p>
          </div>
        ) : (
          <div className="space-y-3">
            {rooms.map((room) => (
              <div key={room.id} className="bg-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Users2 className="w-4 h-4 text-gray-400" />
                    <span className="text-white font-medium">{room.name}</span>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      room.isActive 
                        ? 'bg-green-600 text-white' 
                        : 'bg-gray-600 text-gray-300'
                    }`}>
                      {room.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <button className="p-1 text-gray-400 hover:text-white transition-colors">
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="text-sm text-gray-400">
                  {room.participants.length} participants
                </div>
                
                <div className="mt-3 flex space-x-2">
                  <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-1 px-3 rounded text-xs transition-colors">
                    Assign participants
                  </button>
                  <button className="px-3 py-1 text-gray-400 hover:text-white transition-colors text-xs">
                    Join room
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};