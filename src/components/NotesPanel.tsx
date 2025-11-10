import React, { useState } from 'react';
import { Save, Download } from 'lucide-react';

export const NotesPanel: React.FC = () => {
  const [notes, setNotes] = useState('');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const handleSave = () => {
    // Mock save functionality
    setLastSaved(new Date());
  };

  const handleDownload = () => {
    const blob = new Blob([notes], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meeting-notes.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Action buttons - No duplicate header */}
      <div className="p-4 border-b border-gray-700 flex space-x-2">
        <button
          onClick={handleSave}
          className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>Save</span>
        </button>
        <button
          onClick={handleDownload}
          className="flex-1 flex items-center justify-center space-x-2 bg-gray-600 hover:bg-gray-500 text-white py-2 px-4 rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Download</span>
        </button>
      </div>

      {/* Notes editor */}
      <div className="flex-1 p-4">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Take meeting notes here..."
          className="w-full h-full bg-gray-700 text-white rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        {lastSaved ? (
          <p className="text-xs text-gray-400">
            Last saved: {lastSaved.toLocaleTimeString()}
          </p>
        ) : (
          <p className="text-xs text-gray-400">
            Notes are not saved yet
          </p>
        )}
      </div>
    </div>
  );
};