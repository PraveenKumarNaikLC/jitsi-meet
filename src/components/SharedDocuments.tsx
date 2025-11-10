import React, { useState, useEffect, useRef } from 'react';
import { FileText, Plus, Download, Share2, Edit3, Eye, Trash2, Clock, User, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, Undo, Redo, Type, Palette, Users } from 'lucide-react';

interface Document {
  id: string;
  title: string;
  content: string;
  lastModified: Date;
  modifiedBy: string;
  isEditing: boolean;
  collaborators: Collaborator[];
  version: number;
  cursors: Record<string, CursorPosition>;
}

interface Collaborator {
  id: string;
  name: string;
  color: string;
  isActive: boolean;
  lastSeen: Date;
}

interface CursorPosition {
  userId: string;
  position: number;
  selection?: { start: number; end: number };
}

interface TextFormat {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  fontSize: number;
  color: string;
  align: 'left' | 'center' | 'right';
}

export const SharedDocuments: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      title: 'Meeting Notes - Q4 Planning',
      content: `# Q4 Planning Meeting Notes

## Attendees
- John Doe (Product Manager)
- Jane Smith (Engineering Lead)
- Mike Johnson (Design Lead)
- Sarah Wilson (Marketing)

## Agenda Items

### 1. Product Roadmap Review
We discussed the upcoming features for Q4:
- **User Dashboard Redesign**: Complete overhaul of the main dashboard
- **Advanced Analytics**: New reporting capabilities
- **Mobile App Updates**: Performance improvements and new features

### 2. Resource Allocation
Current team capacity and project assignments:
- Engineering: 8 developers available
- Design: 3 designers, 1 researcher
- QA: 2 testers

### 3. Timeline and Milestones
Key dates for Q4:
- October 15: Design mockups complete
- November 1: Development phase begins
- December 15: Beta testing starts
- December 31: Q4 features released

## Action Items
1. [ ] John to finalize feature specifications by Oct 10
2. [ ] Jane to assign development teams by Oct 12
3. [ ] Mike to complete user research by Oct 8
4. [ ] Sarah to prepare marketing materials by Nov 15

## Next Steps
- Weekly check-ins every Tuesday at 2 PM
- Design review scheduled for October 20
- Engineering kickoff meeting on November 1

---
*Last updated: ${new Date().toLocaleDateString()} by John Doe*`,
      lastModified: new Date(Date.now() - 1000 * 60 * 5),
      modifiedBy: 'John Doe',
      isEditing: false,
      collaborators: [
        { id: '1', name: 'John Doe', color: '#3B82F6', isActive: true, lastSeen: new Date() },
        { id: '2', name: 'Jane Smith', color: '#10B981', isActive: true, lastSeen: new Date(Date.now() - 1000 * 30) },
        { id: '3', name: 'Mike Johnson', color: '#F59E0B', isActive: false, lastSeen: new Date(Date.now() - 1000 * 60 * 10) },
      ],
      version: 1,
      cursors: {},
    },
    {
      id: '2',
      title: 'Project Requirements Document',
      content: `# Project Requirements Document

## Project Overview
This document outlines the requirements for the new customer portal project.

## Functional Requirements

### User Authentication
- Users must be able to register with email and password
- Support for social login (Google, Microsoft)
- Password reset functionality
- Two-factor authentication support

### Dashboard Features
- Overview of account status
- Recent activity feed
- Quick access to common actions
- Customizable widgets

### Account Management
- Profile editing capabilities
- Billing and subscription management
- Usage analytics and reports
- Support ticket system

## Technical Requirements

### Performance
- Page load times under 2 seconds
- Support for 10,000 concurrent users
- 99.9% uptime SLA
- Mobile responsive design

### Security
- HTTPS encryption for all communications
- Regular security audits
- GDPR compliance
- Data backup and recovery procedures

## Timeline
- Phase 1: Authentication and basic dashboard (6 weeks)
- Phase 2: Account management features (4 weeks)
- Phase 3: Advanced analytics and reporting (3 weeks)
- Phase 4: Testing and deployment (2 weeks)

Total estimated timeline: 15 weeks`,
      lastModified: new Date(Date.now() - 1000 * 60 * 15),
      modifiedBy: 'Jane Smith',
      isEditing: false,
      collaborators: [
        { id: '2', name: 'Jane Smith', color: '#10B981', isActive: true, lastSeen: new Date() },
        { id: '4', name: 'Alex Chen', color: '#8B5CF6', isActive: false, lastSeen: new Date(Date.now() - 1000 * 60 * 5) },
      ],
      version: 1,
      cursors: {},
    },
  ]);

  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [currentFormat, setCurrentFormat] = useState<TextFormat>({
    bold: false,
    italic: false,
    underline: false,
    fontSize: 14,
    color: '#000000',
    align: 'left',
  });
  const [isTyping, setIsTyping] = useState(false);
  const [collaboratorCursors, setCollaboratorCursors] = useState<Record<string, CursorPosition>>({});

  const editorRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Simulate real-time collaboration
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate other users typing
      if (Math.random() > 0.7 && selectedDoc) {
        const doc = documents.find(d => d.id === selectedDoc);
        if (doc && doc.collaborators.length > 1) {
          const activeCollaborators = doc.collaborators.filter(c => c.isActive && c.id !== '1');
          if (activeCollaborators.length > 0) {
            const randomCollaborator = activeCollaborators[Math.floor(Math.random() * activeCollaborators.length)];
            setCollaboratorCursors(prev => ({
              ...prev,
              [randomCollaborator.id]: {
                userId: randomCollaborator.id,
                position: Math.floor(Math.random() * 100),
              }
            }));
            
            // Clear cursor after a few seconds
            setTimeout(() => {
              setCollaboratorCursors(prev => {
                const newCursors = { ...prev };
                delete newCursors[randomCollaborator.id];
                return newCursors;
              });
            }, 3000);
          }
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedDoc, documents]);

  const handleCreateDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (newDocTitle.trim()) {
      const newDoc: Document = {
        id: Date.now().toString(),
        title: newDocTitle.trim(),
        content: `# ${newDocTitle.trim()}\n\nStart writing your document here...`,
        lastModified: new Date(),
        modifiedBy: 'You',
        isEditing: false,
        collaborators: [
          { id: '1', name: 'You', color: '#3B82F6', isActive: true, lastSeen: new Date() }
        ],
        version: 1,
        cursors: {},
      };
      
      setDocuments([newDoc, ...documents]);
      setNewDocTitle('');
      setShowCreateForm(false);
      setSelectedDoc(newDoc.id);
    }
  };

  const handleDocumentEdit = (docId: string, content: string) => {
    setDocuments(docs => docs.map(doc => 
      doc.id === docId 
        ? { 
            ...doc, 
            content, 
            lastModified: new Date(), 
            modifiedBy: 'You',
            version: doc.version + 1
          }
        : doc
    ));

    // Simulate typing indicator
    setIsTyping(true);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  const handleDeleteDocument = (docId: string) => {
    setDocuments(docs => docs.filter(doc => doc.id !== docId));
    if (selectedDoc === docId) {
      setSelectedDoc(null);
    }
  };

  const applyFormat = (format: keyof TextFormat, value: any) => {
    setCurrentFormat(prev => ({ ...prev, [format]: value }));
    
    // Apply formatting to selected text in editor
    if (editorRef.current) {
      const start = editorRef.current.selectionStart;
      const end = editorRef.current.selectionEnd;
      const selectedText = editorRef.current.value.substring(start, end);
      
      if (selectedText) {
        let formattedText = selectedText;
        
        switch (format) {
          case 'bold':
            formattedText = `**${selectedText}**`;
            break;
          case 'italic':
            formattedText = `*${selectedText}*`;
            break;
          case 'underline':
            formattedText = `<u>${selectedText}</u>`;
            break;
        }
        
        const newContent = 
          editorRef.current.value.substring(0, start) + 
          formattedText + 
          editorRef.current.value.substring(end);
        
        if (selectedDoc) {
          handleDocumentEdit(selectedDoc, newContent);
        }
      }
    }
  };

  const insertList = (ordered: boolean = false) => {
    if (editorRef.current && selectedDoc) {
      const start = editorRef.current.selectionStart;
      const listItem = ordered ? '1. ' : '- ';
      const newContent = 
        editorRef.current.value.substring(0, start) + 
        '\n' + listItem + 'List item\n' + 
        editorRef.current.value.substring(start);
      
      handleDocumentEdit(selectedDoc, newContent);
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const exportDocument = (format: 'txt' | 'md' | 'html') => {
    const selectedDocument = documents.find(doc => doc.id === selectedDoc);
    if (!selectedDocument) return;

    let content = selectedDocument.content;
    let mimeType = 'text/plain';
    let extension = 'txt';

    switch (format) {
      case 'md':
        mimeType = 'text/markdown';
        extension = 'md';
        break;
      case 'html':
        // Convert markdown to basic HTML
        content = content
          .replace(/^# (.*$)/gm, '<h1>$1</h1>')
          .replace(/^## (.*$)/gm, '<h2>$1</h2>')
          .replace(/^### (.*$)/gm, '<h3>$1</h3>')
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>')
          .replace(/\n/g, '<br>');
        content = `<!DOCTYPE html><html><head><title>${selectedDocument.title}</title></head><body>${content}</body></html>`;
        mimeType = 'text/html';
        extension = 'html';
        break;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedDocument.title}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const selectedDocument = documents.find(doc => doc.id === selectedDoc);

  return (
    <div className="h-full flex flex-col">
      {/* Create document button */}
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Document</span>
        </button>
      </div>

      {/* Create document form */}
      {showCreateForm && (
        <div className="p-4 border-b border-gray-700 bg-gray-750">
          <form onSubmit={handleCreateDocument} className="space-y-3">
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Document Title
              </label>
              <input
                type="text"
                value={newDocTitle}
                onChange={(e) => setNewDocTitle(e.target.value)}
                placeholder="Enter document title..."
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                autoFocus
              />
            </div>
            
            <div className="flex space-x-2">
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors text-sm font-medium"
              >
                Create Document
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

      <div className="flex-1 flex overflow-hidden">
        {/* Documents list */}
        <div className="w-80 border-r border-gray-700 overflow-y-auto">
          {documents.length === 0 ? (
            <div className="text-center text-gray-400 py-8 px-4">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No documents yet</p>
              <p className="text-sm mt-2">Create a document to start collaborating</p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDoc(doc.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    selectedDoc === doc.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 hover:bg-gray-650 text-white'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium truncate">{doc.title}</h4>
                    <div className="flex items-center space-x-1 ml-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDocument(doc.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                        title="Delete document"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-sm opacity-75 line-clamp-2 mb-2">
                    {doc.content.replace(/[#*\-]/g, '').substring(0, 100)}...
                  </p>
                  
                  <div className="flex items-center justify-between text-xs opacity-60">
                    <div className="flex items-center space-x-1">
                      <User className="w-3 h-3" />
                      <span>{doc.modifiedBy}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimeAgo(doc.lastModified)}</span>
                    </div>
                  </div>
                  
                  {/* Collaborators */}
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex -space-x-1">
                      {doc.collaborators.slice(0, 4).map((collaborator) => (
                        <div
                          key={collaborator.id}
                          className="w-5 h-5 rounded-full border border-gray-600 flex items-center justify-center text-xs font-medium relative"
                          style={{ backgroundColor: collaborator.color }}
                          title={`${collaborator.name} ${collaborator.isActive ? '(active)' : ''}`}
                        >
                          {collaborator.name.charAt(0).toUpperCase()}
                          {collaborator.isActive && (
                            <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full border border-gray-800"></div>
                          )}
                        </div>
                      ))}
                      {doc.collaborators.length > 4 && (
                        <div className="w-5 h-5 bg-gray-600 rounded-full border border-gray-600 flex items-center justify-center text-xs">
                          +{doc.collaborators.length - 4}
                        </div>
                      )}
                    </div>
                    <span className="text-xs opacity-60">v{doc.version}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Document editor */}
        <div className="flex-1 flex flex-col">
          {selectedDocument ? (
            <>
              {/* Document header */}
              <div className="p-4 border-b border-gray-700 bg-gray-750">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-white font-semibold text-lg">{selectedDocument.title}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-400 mt-1">
                      <div className="flex items-center space-x-1">
                        <User className="w-3 h-3" />
                        <span>Last edited by {selectedDocument.modifiedBy}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimeAgo(selectedDocument.lastModified)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <FileText className="w-3 h-3" />
                        <span>Version {selectedDocument.version}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <button className="flex items-center space-x-2 bg-gray-600 hover:bg-gray-500 text-white px-3 py-2 rounded-lg transition-colors text-sm">
                        <Download className="w-4 h-4" />
                        <span>Export</span>
                      </button>
                      <div className="absolute right-0 top-full mt-1 bg-gray-700 rounded-lg py-2 min-w-32 z-10 hidden group-hover:block">
                        <button 
                          onClick={() => exportDocument('txt')}
                          className="w-full px-3 py-2 text-left text-white hover:bg-gray-600 transition-colors text-sm"
                        >
                          Text (.txt)
                        </button>
                        <button 
                          onClick={() => exportDocument('md')}
                          className="w-full px-3 py-2 text-left text-white hover:bg-gray-600 transition-colors text-sm"
                        >
                          Markdown (.md)
                        </button>
                        <button 
                          onClick={() => exportDocument('html')}
                          className="w-full px-3 py-2 text-left text-white hover:bg-gray-600 transition-colors text-sm"
                        >
                          HTML (.html)
                        </button>
                      </div>
                    </div>
                    <button className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors text-sm">
                      <Share2 className="w-4 h-4" />
                      <span>Share</span>
                    </button>
                  </div>
                </div>

                {/* Formatting toolbar */}
                <div className="flex items-center space-x-1 p-2 bg-gray-700 rounded-lg">
                  <button
                    onClick={() => applyFormat('bold', !currentFormat.bold)}
                    className={`p-2 rounded transition-colors ${
                      currentFormat.bold ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600'
                    }`}
                    title="Bold"
                  >
                    <Bold className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => applyFormat('italic', !currentFormat.italic)}
                    className={`p-2 rounded transition-colors ${
                      currentFormat.italic ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600'
                    }`}
                    title="Italic"
                  >
                    <Italic className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => applyFormat('underline', !currentFormat.underline)}
                    className={`p-2 rounded transition-colors ${
                      currentFormat.underline ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600'
                    }`}
                    title="Underline"
                  >
                    <Underline className="w-4 h-4" />
                  </button>
                  
                  <div className="w-px h-6 bg-gray-600 mx-2"></div>
                  
                  <button
                    onClick={() => applyFormat('align', 'left')}
                    className={`p-2 rounded transition-colors ${
                      currentFormat.align === 'left' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600'
                    }`}
                    title="Align Left"
                  >
                    <AlignLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => applyFormat('align', 'center')}
                    className={`p-2 rounded transition-colors ${
                      currentFormat.align === 'center' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600'
                    }`}
                    title="Align Center"
                  >
                    <AlignCenter className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => applyFormat('align', 'right')}
                    className={`p-2 rounded transition-colors ${
                      currentFormat.align === 'right' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600'
                    }`}
                    title="Align Right"
                  >
                    <AlignRight className="w-4 h-4" />
                  </button>
                  
                  <div className="w-px h-6 bg-gray-600 mx-2"></div>
                  
                  <button
                    onClick={() => insertList(false)}
                    className="p-2 rounded text-gray-300 hover:bg-gray-600 transition-colors"
                    title="Bullet List"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => insertList(true)}
                    className="p-2 rounded text-gray-300 hover:bg-gray-600 transition-colors"
                    title="Numbered List"
                  >
                    <ListOrdered className="w-4 h-4" />
                  </button>
                  
                  <div className="w-px h-6 bg-gray-600 mx-2"></div>
                  
                  <select
                    value={currentFormat.fontSize}
                    onChange={(e) => applyFormat('fontSize', parseInt(e.target.value))}
                    className="bg-gray-600 text-white rounded px-2 py-1 text-sm"
                  >
                    <option value={12}>12px</option>
                    <option value={14}>14px</option>
                    <option value={16}>16px</option>
                    <option value={18}>18px</option>
                    <option value={20}>20px</option>
                    <option value={24}>24px</option>
                  </select>
                  
                  <input
                    type="color"
                    value={currentFormat.color}
                    onChange={(e) => applyFormat('color', e.target.value)}
                    className="w-8 h-8 rounded border-none bg-transparent cursor-pointer"
                    title="Text Color"
                  />
                </div>
              </div>

              {/* Document content */}
              <div className="flex-1 p-4 relative">
                <textarea
                  ref={editorRef}
                  value={selectedDocument.content}
                  onChange={(e) => handleDocumentEdit(selectedDocument.id, e.target.value)}
                  placeholder="Start typing your document content..."
                  className="w-full h-full bg-gray-700 text-white rounded-lg p-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono leading-relaxed"
                  style={{ fontSize: `${currentFormat.fontSize}px` }}
                />
                
                {/* Collaborator cursors */}
                {Object.values(collaboratorCursors).map((cursor) => {
                  const collaborator = selectedDocument.collaborators.find(c => c.id === cursor.userId);
                  if (!collaborator) return null;
                  
                  return (
                    <div
                      key={cursor.userId}
                      className="absolute pointer-events-none"
                      style={{
                        top: `${Math.min(cursor.position, 90)}%`,
                        left: '20px',
                      }}
                    >
                      <div 
                        className="w-0.5 h-5 animate-pulse"
                        style={{ backgroundColor: collaborator.color }}
                      />
                      <div 
                        className="text-xs text-white px-2 py-1 rounded mt-1 whitespace-nowrap"
                        style={{ backgroundColor: collaborator.color }}
                      >
                        {collaborator.name}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Collaboration status */}
              <div className="p-4 border-t border-gray-700 bg-gray-750">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-sm text-gray-400">
                        {selectedDocument.collaborators.filter(c => c.isActive).length} active collaborator{selectedDocument.collaborators.filter(c => c.isActive).length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    
                    {isTyping && (
                      <div className="flex items-center space-x-2 text-sm text-blue-400">
                        <div className="flex space-x-1">
                          <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce"></div>
                          <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span>You are typing...</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <span>Auto-saved</span>
                      <div className="w-1 h-1 bg-green-400 rounded-full"></div>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-400">
                        {selectedDocument.collaborators.length} collaborator{selectedDocument.collaborators.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center text-gray-400">
              <div>
                <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">Select a Document</h3>
                <p className="text-sm">Choose a document from the list to start collaborating</p>
                <p className="text-sm mt-2 text-gray-500">Real-time collaboration • Auto-save • Version history</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};