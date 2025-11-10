import React, { useState } from 'react';
import { Upload, Download, FileText, Image, Video, Music, Archive, Trash2 } from 'lucide-react';

interface SharedFile {
  id: string;
  name: string;
  size: string;
  type: string;
  sharedBy: string;
  sharedAt: Date;
}

export const FileShare: React.FC = () => {
  const [files, setFiles] = useState<SharedFile[]>([
    {
      id: '1',
      name: 'Meeting Agenda.pdf',
      size: '256 KB',
      type: 'pdf',
      sharedBy: 'John Doe',
      sharedAt: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    },
    {
      id: '2',
      name: 'Presentation.pptx',
      size: '2.1 MB',
      type: 'presentation',
      sharedBy: 'Jane Smith',
      sharedAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    },
  ]);

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf':
      case 'doc':
      case 'docx':
      case 'presentation':
        return FileText;
      case 'image':
      case 'jpg':
      case 'png':
      case 'gif':
        return Image;
      case 'video':
      case 'mp4':
      case 'avi':
        return Video;
      case 'audio':
      case 'mp3':
      case 'wav':
        return Music;
      case 'zip':
      case 'rar':
        return Archive;
      default:
        return FileText;
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = Array.from(e.target.files || []);
    uploadedFiles.forEach(file => {
      const newFile: SharedFile = {
        id: Date.now().toString(),
        name: file.name,
        size: formatFileSize(file.size),
        type: getFileType(file.name),
        sharedBy: 'You',
        sharedAt: new Date(),
      };
      setFiles(prev => [newFile, ...prev]);
    });
    e.target.value = '';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileType = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(extension || '')) return 'image';
    if (['mp4', 'avi', 'mov', 'wmv'].includes(extension || '')) return 'video';
    if (['mp3', 'wav', 'ogg', 'flac'].includes(extension || '')) return 'audio';
    if (['zip', 'rar', '7z'].includes(extension || '')) return 'zip';
    return extension || 'file';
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

  const removeFile = (fileId: string) => {
    setFiles(files.filter(file => file.id !== fileId));
  };

  return (
    <div className="h-full flex flex-col">
      {/* Upload area - No duplicate header */}
      <div className="p-4 border-b border-gray-700">
        <label className="block w-full cursor-pointer">
          <input
            type="file"
            multiple
            onChange={handleFileUpload}
            className="hidden"
            accept="*/*"
          />
          <div className="border-2 border-dashed border-gray-600 rounded-lg p-4 text-center hover:border-blue-500 transition-colors">
            <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">
              Click to upload or drag and drop files
            </p>
            <p className="text-gray-500 text-xs mt-1">
              Max file size: 100MB
            </p>
          </div>
        </label>
      </div>

      {/* Files list */}
      <div className="flex-1 overflow-y-auto">
        {files.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No files shared yet</p>
            <p className="text-sm mt-2">Upload files to share with participants</p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {files.map((file) => {
              const FileIcon = getFileIcon(file.type);
              
              return (
                <div key={file.id} className="bg-gray-700 rounded-lg p-3 hover:bg-gray-650 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-gray-600 rounded-lg">
                      <FileIcon className="w-4 h-4 text-gray-300" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-white text-sm font-medium truncate">
                          {file.name}
                        </h4>
                        <div className="flex items-center space-x-1">
                          <button
                            className="p-1 text-gray-400 hover:text-white transition-colors"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => removeFile(file.id)}
                            className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                            title="Remove"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-gray-400 text-xs">{file.size}</span>
                        <span className="text-gray-500 text-xs">•</span>
                        <span className="text-gray-400 text-xs">
                          Shared by {file.sharedBy}
                        </span>
                        <span className="text-gray-500 text-xs">•</span>
                        <span className="text-gray-400 text-xs">
                          {formatTimeAgo(file.sharedAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};