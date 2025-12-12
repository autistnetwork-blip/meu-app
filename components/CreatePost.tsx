import React, { useState, useRef } from 'react';
import { User } from '../types';
import { Button } from './Button';
import { Image, Video, X, Smile } from 'lucide-react';

interface CreatePostProps {
  currentUser: User;
  onPostCreated: (content: string, image?: string, video?: string) => void;
}

const QUICK_EMOJIS = ['👍', '❤️', '😊', '🙏', '👏', '🧩', '🌟', '💪'];

export const CreatePost: React.FC<CreatePostProps> = ({ currentUser, onPostCreated }) => {
  const [content, setContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<{ type: 'image' | 'video', url: string } | null>(null);
  const [showEmojis, setShowEmojis] = useState(false);
  
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = event.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setSelectedMedia({ type, url: objectUrl });
    }
  };

  const triggerImageUpload = () => imageInputRef.current?.click();
  const triggerVideoUpload = () => videoInputRef.current?.click();

  const clearMedia = () => {
    setSelectedMedia(null);
    if (imageInputRef.current) imageInputRef.current.value = '';
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const addEmoji = (emoji: string) => {
    setContent(prev => prev + emoji);
  };

  const handleSubmit = async () => {
    if (!content.trim() && !selectedMedia) return;
    
    setIsPosting(true);

    // Simular delay de postagem
    setTimeout(() => {
      onPostCreated(
        content, 
        selectedMedia?.type === 'image' ? selectedMedia.url : undefined,
        selectedMedia?.type === 'video' ? selectedMedia.url : undefined
      );
      setContent('');
      setSelectedMedia(null);
      setIsPosting(false);
      setShowEmojis(false);
    }, 800);
  };

  return (
    <div className="bg-white p-4 rounded-3xl shadow-soft mb-6 border border-gray-100">
      <input type="file" accept="image/*" ref={imageInputRef} className="hidden" onChange={(e) => handleFileSelect(e, 'image')} />
      <input type="file" accept="video/*" ref={videoInputRef} className="hidden" onChange={(e) => handleFileSelect(e, 'video')} />

      <div className="flex gap-4">
        <img 
          src={currentUser.avatar} 
          alt={currentUser.name} 
          className="w-12 h-12 rounded-full object-cover border-2 border-tea-primary p-0.5"
        />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`O que vamos compartilhar hoje, ${currentUser.name.split(' ')[0]}?`}
            className="w-full resize-none bg-gray-50 rounded-2xl p-3 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-tea-primary/20 text-base min-h-[80px]"
          />
        </div>
      </div>

      {selectedMedia && (
        <div className="relative mt-3 ml-16 rounded-2xl overflow-hidden bg-black w-fit max-w-full">
          <button 
            onClick={clearMedia}
            className="absolute top-2 right-2 bg-black/60 text-white p-1.5 rounded-full hover:bg-black/80 transition-colors z-10"
          >
            <X size={16} />
          </button>
          {selectedMedia.type === 'image' ? (
            <img src={selectedMedia.url} alt="Preview" className="h-48 rounded-lg object-contain" />
          ) : (
            <div className="h-48 w-full flex items-center justify-center bg-gray-900 rounded-lg">
              <Video size={32} className="text-white" />
            </div>
          )}
        </div>
      )}

      {showEmojis && (
        <div className="flex gap-2 mt-2 ml-16 flex-wrap">
          {QUICK_EMOJIS.map(emoji => (
            <button 
              key={emoji} 
              onClick={() => addEmoji(emoji)}
              className="bg-gray-100 hover:bg-yellow-100 p-2 rounded-xl transition-colors text-xl"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-4 pl-16">
        <div className="flex gap-2">
          <button onClick={triggerImageUpload} className="p-2.5 text-tea-primary bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors">
            <Image size={22} />
          </button>
          <button onClick={triggerVideoUpload} className="p-2.5 text-tea-secondary bg-red-50 hover:bg-red-100 rounded-xl transition-colors">
            <Video size={22} />
          </button>
          <button onClick={() => setShowEmojis(!showEmojis)} className="p-2.5 text-tea-accent bg-yellow-50 hover:bg-yellow-100 rounded-xl transition-colors">
            <Smile size={22} />
          </button>
        </div>
        <Button 
          onClick={handleSubmit} 
          disabled={!content.trim() && !selectedMedia} 
          isLoading={isPosting}
          className="rounded-xl px-8"
        >
          Publicar
        </Button>
      </div>
    </div>
  );
};