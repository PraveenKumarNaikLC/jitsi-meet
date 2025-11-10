import React, { useState } from 'react';
import { Poll } from '../types/conference';
import { Plus, BarChart3, Clock, CheckCircle } from 'lucide-react';

interface PollPanelProps {
  polls: Poll[];
  onCreatePoll: (question: string, options: string[]) => void;
}

export const PollPanel: React.FC<PollPanelProps> = ({ polls, onCreatePoll }) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);

  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim() && options.every(opt => opt.trim())) {
      onCreatePoll(question.trim(), options.map(opt => opt.trim()));
      setQuestion('');
      setOptions(['', '']);
      setShowCreateForm(false);
    }
  };

  const addOption = () => {
    setOptions([...options, '']);
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Create poll button - No duplicate header */}
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create Poll</span>
        </button>
      </div>

      {/* Create poll form */}
      {showCreateForm && (
        <div className="p-4 border-b border-gray-700 bg-gray-750">
          <form onSubmit={handleCreatePoll} className="space-y-3">
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Question
              </label>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Enter your poll question..."
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Options
              </label>
              {options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2 mb-2">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              
              <button
                type="button"
                onClick={addOption}
                className="text-blue-400 hover:text-blue-300 text-sm"
              >
                + Add option
              </button>
            </div>
            
            <div className="flex space-x-2">
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors text-sm font-medium"
              >
                Create Poll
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

      {/* Polls list */}
      <div className="flex-1 overflow-y-auto p-4">
        {polls.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No polls yet</p>
            <p className="text-sm mt-2">Create a poll to engage participants</p>
          </div>
        ) : (
          <div className="space-y-4">
            {polls.map((poll) => (
              <PollItem key={poll.id} poll={poll} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface PollItemProps {
  poll: Poll;
}

const PollItem: React.FC<PollItemProps> = ({ poll }) => {
  const totalVotes = Object.values(poll.votes).reduce((sum, count) => sum + count, 0);

  return (
    <div className="bg-gray-700 rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <h4 className="text-white font-medium">{poll.question}</h4>
        <div className="flex items-center space-x-1 text-xs text-gray-400">
          {poll.isActive ? (
            <Clock className="w-3 h-3" />
          ) : (
            <CheckCircle className="w-3 h-3" />
          )}
          <span>{poll.isActive ? 'Active' : 'Closed'}</span>
        </div>
      </div>
      
      <div className="space-y-2">
        {poll.options.map((option, index) => {
          const votes = poll.votes[index] || 0;
          const percentage = totalVotes > 0 ? (votes / totalVotes) * 100 : 0;
          
          return (
            <div key={index} className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-gray-300 text-sm">{option}</span>
                <span className="text-gray-400 text-xs">{votes} votes</span>
              </div>
              <div className="w-full bg-gray-600 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-3 text-xs text-gray-400">
        Total votes: {totalVotes} • Created by {poll.createdBy}
      </div>
    </div>
  );
};