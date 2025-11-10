import React, { useState } from 'react';
import { X, Copy, Check, Mail, MessageSquare } from 'lucide-react';

interface ShareLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  meetingLink: string;
  roomName: string;
}

export const ShareLinkModal: React.FC<ShareLinkModalProps> = ({
  isOpen,
  onClose,
  meetingLink,
  roomName,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(meetingLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleEmailShare = () => {
    const subject = encodeURIComponent(`Join me in ${roomName}`);
    const body = encodeURIComponent(
      `Hi,\n\nYou're invited to join a video meeting.\n\nMeeting: ${roomName}\nJoin link: ${meetingLink}\n\nBest regards`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Share Meeting Link</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-white text-sm font-medium mb-2">
              Meeting Link
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={meetingLink}
                readOnly
                className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleCopy}
                className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                title="Copy link"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            {copied && (
              <p className="text-green-400 text-xs mt-1">Link copied to clipboard!</p>
            )}
          </div>

          <div>
            <label className="block text-white text-sm font-medium mb-2">
              Meeting ID
            </label>
            <div className="bg-gray-700 text-white rounded-lg px-3 py-2 text-sm font-mono">
              {roomName}
            </div>
          </div>

          <div className="flex space-x-2 pt-4">
            <button
              onClick={handleEmailShare}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              <Mail className="w-4 h-4" />
              <span>Email</span>
            </button>
            <button className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2">
              <MessageSquare className="w-4 h-4" />
              <span>Message</span>
            </button>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-900 bg-opacity-50 rounded-lg">
          <h3 className="text-white font-medium mb-2">Security Notice</h3>
          <p className="text-blue-200 text-sm">
            This meeting link is secure and encrypted. Only people with this link can join the meeting.
          </p>
        </div>
      </div>
    </div>
  );
};