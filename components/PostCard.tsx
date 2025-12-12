import React, { useState } from 'react';
import { PostCardProps } from '../types';
import { Heart, MessageCircle, MoreHorizontal, Flag, Ban, AlertTriangle, CheckCircle, MapPin, DollarSign, Copy, X, Send, Repeat, Puzzle, Megaphone, ExternalLink } from 'lucide-react';

const REPORT_REASONS = [
  "Spam", "Nudez ou Conteúdo Sexual", "Discurso de Ódio", "Violência", "Assédio ou Bullying", "Golpe ou Fraude", "Informação Falsa", "Venda de Produtos Ilegais", "Outro"
];

const BLOCK_REASONS = [
  "Spam ou Golpe",
  "Assédio ou Bullying",
  "Conteúdo Inadequado",
  "Discurso de Ódio",
  "Não tenho interesse",
  "Outro"
];

export const PostCard: React.FC<PostCardProps> = ({ post, currentUser, onComment, onShare, onReport, onBlock, onViewProfile, isNested = false }) => {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [showMenu, setShowMenu] = useState(false);
  const [isReported, setIsReported] = useState(false);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [showReportReasonModal, setShowReportReasonModal] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [selectedBlockReason, setSelectedBlockReason] = useState<string | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');

  const handleLike = () => {
    if (liked) setLikeCount(prev => prev - 1);
    else setLikeCount(prev => prev + 1);
    setLiked(!liked);
  };

  const handleSubmitComment = () => {
    if (!newComment.trim()) return;
    onComment(post.id, newComment);
    setNewComment('');
  };

  const handleShareClick = () => onShare(post.id);

  const handleBlockClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    setShowBlockModal(true);
  };

  const confirmBlock = () => {
    if (onBlock) onBlock(post.author.id);
    setShowBlockModal(false);
    setSelectedBlockReason(null);
  };

  const copyPixKey = () => {
    if (post.author.pixKey) {
      navigator.clipboard.writeText(post.author.pixKey);
      alert("Chave copiada com sucesso.");
    }
  };

  const isDiary = post.type === 'diary';
  const isReport = post.type === 'report';
  const isShared = post.type === 'shared';
  const isAd = post.type === 'ad';

  // Verifica se o perfil é o oficial de publicidade para remover opções de denúncia/bloqueio
  const isPublicityProfile = post.author.id === 'publicity_sys' || post.author.name === "Conexão TEA Publicidade";

  let containerClasses = "bg-white p-5 rounded-3xl shadow-sm border-2 border-gray-100 mb-6 transition-all relative";
  
  if (isDiary) {
    containerClasses = "bg-[#FFFDE7] p-6 rounded-3xl border-l-8 border-l-tea-accent border-y-2 border-r-2 border-yellow-200 mb-6 relative shadow-md";
  } else if (isReport) {
    containerClasses = "bg-red-50 p-6 rounded-3xl border-8 border-red-500 shadow-md mb-6 relative";
  } else if (isAd) {
    containerClasses = "bg-gray-900 p-0 rounded-3xl border-4 border-gray-800 shadow-xl mb-6 relative overflow-hidden group";
  } else if (isNested) {
    containerClasses = "bg-gray-50 p-4 rounded-2xl border-2 border-gray-200 mt-3";
  }

  // Renderização Específica para Anúncios (Estilo LED)
  if (isAd) {
    return (
      <article className={containerClasses}>
          {/* Tag Patrocinado */}
          <div className="absolute top-4 left-4 z-20 bg-yellow-500 text-yellow-900 text-[10px] font-black px-2 py-1 rounded shadow-sm">
             PATROCINADO
          </div>
          
          {/* Header Simplificado para Ads */}
          <div className="absolute top-4 right-4 z-20 flex items-center gap-2 bg-black/60 backdrop-blur-sm p-1 pr-3 rounded-full">
             <img src={post.author.avatar} className="w-6 h-6 rounded-full bg-white p-0.5" />
             <span className="text-xs font-bold text-white">{post.author.name}</span>
          </div>

          {/* Mídia Full Cover */}
          <div className="w-full aspect-video relative">
             <div className="absolute inset-0 z-10 bg-gradient-to-t from-black via-transparent to-black/40 pointer-events-none"></div>
             {post.video ? (
                <video src={post.video} autoPlay muted loop playsInline className="w-full h-full object-cover brightness-110" />
             ) : (
                <img src={post.image} className="w-full h-full object-cover brightness-110" />
             )}
          </div>

          {/* Conteúdo Overlay */}
          <div className="p-5 bg-gray-900 text-white relative z-20 -mt-2">
             <div className="flex justify-between items-start">
                <p className="text-gray-200 font-medium text-sm mb-4 flex-1">{post.content}</p>
                <button className="bg-tea-primary text-white p-2 rounded-xl hover:bg-blue-600 transition-colors shadow-lg shadow-blue-900/50">
                   <ExternalLink size={20} />
                </button>
             </div>
             <div className="flex items-center gap-4 text-xs font-bold text-gray-500 uppercase tracking-widest">
                <span>Parceiro Verificado</span>
                <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                <span>Conexão TEA</span>
             </div>
          </div>
      </article>
    );
  }

  // Helper para estilos de moldura do diário
  const getDiaryFrameClass = (style?: string) => {
      switch(style) {
          case 'polaroid':
              return 'bg-white p-3 pb-12 shadow-xl rotate-1 border border-gray-200';
          case 'rainbow':
              return 'p-3 bg-gradient-to-tr from-pink-400 via-yellow-400 to-blue-400 rounded-2xl -rotate-1 shadow-lg';
          case 'tape':
              return 'p-1 bg-yellow-300 border-4 border-dashed border-black rotate-1 shadow-md';
          case 'cute':
              return 'p-4 bg-pink-100 rounded-[30px] border-4 border-pink-300 rotate-2 shadow-lg';
          case 'sketch':
              return 'p-3 bg-white border-4 border-gray-800 border-dashed -rotate-1 shadow-md grayscale-[0.2]';
          default:
              return 'border-8 border-white shadow-lg rotate-1';
      }
  };

  return (
    <article className={containerClasses}>
      
      {/* Modal de Motivo da Denúncia */}
      {showReportReasonModal && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4" onClick={() => setShowReportReasonModal(false)}>
           <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="bg-gray-100 p-4 border-b border-gray-200 flex justify-between items-center">
                 <h3 className="font-bold text-gray-800">Por que denunciar?</h3>
                 <button onClick={() => setShowReportReasonModal(false)}><X size={24} className="text-gray-500"/></button>
              </div>
              <div className="p-2 bg-gray-50">
                 {REPORT_REASONS.map((reason, idx) => (
                    <button key={idx} onClick={() => { setShowReportReasonModal(false); setIsReported(true); setTimeout(() => setIsReported(false), 2000); }} className="w-full text-left p-3 font-medium text-gray-700 hover:bg-red-500 hover:text-white rounded-xl transition-colors mb-1">
                       {reason}
                    </button>
                 ))}
              </div>
           </div>
        </div>
      )}

      {/* Modal de Motivo do Bloqueio */}
      {showBlockModal && (
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowBlockModal(false)}>
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl border-2 border-gray-100" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-xl text-gray-900 flex items-center gap-2">
                <Ban className="text-red-500" /> Bloquear Usuário
              </h3>
              <button onClick={() => setShowBlockModal(false)} className="p-1 rounded-full hover:bg-gray-100"><X size={20} className="text-gray-400"/></button>
            </div>
            
            <p className="text-sm text-gray-500 mb-4 font-bold">Por qual motivo você deseja bloquear <span className="text-gray-800">{post.author.name}</span>?</p>
            
            <div className="space-y-2 mb-6">
              {BLOCK_REASONS.map(reason => (
                <button
                  key={reason}
                  onClick={() => setSelectedBlockReason(reason)}
                  className={`w-full text-left p-3 rounded-xl font-bold text-sm border-2 transition-all flex items-center justify-between ${selectedBlockReason === reason ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-100 text-gray-600 hover:bg-gray-50'}`}
                >
                  {reason}
                  {selectedBlockReason === reason && <CheckCircle size={16} className="text-red-500"/>}
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowBlockModal(false)} className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancelar</button>
              <button 
                onClick={confirmBlock} 
                disabled={!selectedBlockReason}
                className="flex-1 py-3 font-bold text-white bg-red-600 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-700 shadow-lg shadow-red-200 transition-all active:scale-95"
              >
                Confirmar Bloqueio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pix */}
      {showDonationModal && (
        <div className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4" onClick={() => setShowDonationModal(false)}>
           <div className="bg-white rounded-3xl w-full max-w-xs p-6 shadow-2xl text-center border-4 border-tea-green" onClick={(e) => e.stopPropagation()}>
             <h3 className="font-black text-xl text-tea-dark mb-4">Apoiar {post.author.name}</h3>
             <div className="bg-white p-2 rounded-xl border-2 border-gray-200 mb-4 inline-block">
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${post.author.pixKey}`} className="w-40 h-40" />
             </div>
             <p className="text-xs text-gray-500 mb-4 font-mono bg-gray-100 p-2 rounded break-all">{post.author.pixKey}</p>
             <button onClick={copyPixKey} className="bg-tea-green text-white font-bold w-full py-3 rounded-xl hover:bg-green-600 shadow-lg flex items-center justify-center gap-2">
                <Copy size={20} /> Copiar Chave Pix
             </button>
           </div>
        </div>
      )}

      {isReported && (
        <div className="absolute inset-0 z-10 bg-white/90 flex flex-col items-center justify-center rounded-3xl">
          <CheckCircle size={48} className="text-green-500 mb-2" />
          <p className="text-gray-800 font-bold text-lg">Denúncia Enviada</p>
          <p className="text-gray-500 text-sm">Obrigado por manter a comunidade segura.</p>
        </div>
      )}

      {/* Header do Post (Padrão) */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <img 
            src={post.author.avatar} 
            alt={post.author.name} 
            onClick={() => onViewProfile && onViewProfile(post.author)}
            className={`${isNested ? 'w-10 h-10' : 'w-14 h-14'} rounded-full object-cover border-2 border-tea-primary cursor-pointer`}
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 onClick={() => onViewProfile && onViewProfile(post.author)} className={`font-bold text-gray-900 ${isNested ? 'text-sm' : 'text-lg'} cursor-pointer hover:underline`}>
                {post.author.name}
              </h3>
              {post.author.isVerified && <Puzzle size={18} className="text-tea-primary fill-current" />}
              {isReport && <Megaphone size={28} className="text-red-600 animate-pulse" />}
            </div>
            
            {isDiary && (
               <div className="flex flex-col">
                  <span className="text-xs font-bold text-yellow-700 uppercase tracking-wider bg-yellow-200 px-2 py-0.5 rounded w-fit mb-0.5">DIÁRIO</span>
                  {post.timestamp.includes('Escrito') && <span className="text-black font-black text-xs">{post.timestamp}</span>}
                  {post.diaryPage && <span className="text-tea-accent font-black text-sm">Página {post.diaryPage}</span>}
               </div>
            )}
            {!isDiary && <p className="text-xs text-gray-400 font-bold">{post.timestamp}</p>}
          </div>
        </div>
        
        {!isNested && (
          <div className="relative">
            <button onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }} className="text-gray-400 hover:text-gray-600 p-2">
              <MoreHorizontal size={24} />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)}></div>
                <div className="absolute right-0 top-10 w-56 bg-red-600 rounded-2xl shadow-2xl border-2 border-red-700 z-50 overflow-hidden py-2">
                  {/* Esconde opções de denúncia e bloqueio se for o perfil oficial de publicidade */}
                  {!isPublicityProfile ? (
                    <>
                      <button onClick={() => { setShowReportReasonModal(true); setShowMenu(false); }} className="w-full text-left px-4 py-3 text-sm font-black text-white hover:bg-red-700 flex items-center gap-3">
                        <Flag size={18} /> DENUNCIAR POST
                      </button>
                      <button onClick={handleBlockClick} className="w-full text-left px-4 py-3 text-sm font-black text-white hover:bg-red-700 flex items-center gap-3 border-t border-red-500">
                        <Ban size={18} /> BLOQUEAR PERFIL
                      </button>
                    </>
                  ) : (
                    <div className="px-4 py-3 text-sm font-black text-white text-center opacity-70 italic">
                       Perfil Oficial Verificado
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Conteúdo Texto */}
      <div className={`mb-4 text-base ${isDiary ? 'font-serif text-lg leading-relaxed text-gray-800 italic' : 'text-gray-700 leading-normal'} ${isReport ? 'font-bold text-lg text-red-900' : ''}`}>
        {isReport && (
           <div className="mb-2 inline-block bg-red-600 text-white font-black px-3 py-1 rounded text-xs uppercase shadow-sm">
              DENÚNCIA PÚBLICA
           </div>
        )}
        {isReport && post.reportLocation && (
           <div className="mb-3 flex items-center gap-1 font-bold text-red-700 bg-red-100 p-2 rounded-lg w-fit">
              <MapPin size={16} />
              {post.reportLocation}
           </div>
        )}
        {post.content}
      </div>

      {/* Mídia */}
      {post.image && (
        <div className={`mb-4 overflow-hidden mx-auto ${isDiary ? getDiaryFrameClass(post.diaryFrameStyle) + ' max-w-sm' : 'rounded-2xl border border-gray-100'}`}>
           <img src={post.image} alt="Conteúdo" className={`w-full h-auto object-cover max-h-[500px] ${isDiary ? 'rounded-sm' : ''}`} />
        </div>
      )}

      {post.video && (
        <div className="mb-4 rounded-2xl overflow-hidden bg-black shadow-lg border-4 border-gray-800">
          <video src={post.video} controls className="w-full h-auto max-h-[500px]" />
        </div>
      )}
      
      {isShared && post.originalPost && (
         <div className="mb-4">
             <PostCard post={post.originalPost} currentUser={currentUser} onComment={() => {}} onShare={() => {}} isNested={true} />
         </div>
      )}

      {/* Ações Grid */}
      {!isNested && (
        <div className="grid grid-cols-3 gap-2 pt-4 border-t-2 border-gray-100">
          
          <div className="flex items-center gap-4 justify-start">
            <button onClick={handleLike} className={`flex items-center gap-1.5 font-bold transition-colors ${liked ? 'text-red-500' : 'text-gray-400 hover:text-gray-600'}`}>
              <Heart size={24} className={liked ? "fill-current" : ""} />
              <span>{likeCount}</span>
            </button>
            <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-1.5 font-bold text-gray-400 hover:text-tea-primary transition-colors">
              <MessageCircle size={24} />
              <span>{post.comments.length}</span>
            </button>
          </div>

          <div className="flex justify-center">
             {post.author.pixKey && (
              <button onClick={() => setShowDonationModal(true)} className="flex items-center gap-1 px-4 py-2 bg-tea-green text-white rounded-full text-xs font-black shadow-md hover:scale-105 transition-transform">
                <DollarSign size={16} /> APOIAR
              </button>
            )}
          </div>

          <div className="flex justify-end">
            <button onClick={handleShareClick} className="flex items-center gap-1.5 font-bold text-gray-400 hover:text-tea-primary transition-colors">
              <Repeat size={24} />
              <span>{post.shares || 0}</span>
            </button>
          </div>
        </div>
      )}

      {/* Comentários */}
      {showComments && !isNested && (
        <div className="mt-4 pt-4 border-t border-gray-100 bg-gray-50 -mx-5 -mb-5 p-5 rounded-b-3xl">
          {post.comments.length > 0 && (
            <div className="space-y-3 mb-4">
              {post.comments.map(comment => (
                <div key={comment.id} className="flex gap-3">
                  <img src={comment.author.avatar} className="w-8 h-8 rounded-full object-cover mt-1" />
                  <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm flex-1">
                     <span className="font-bold text-sm text-gray-800 block">{comment.author.name}</span>
                     <p className="text-gray-600">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2 items-center">
             <img src={currentUser.avatar} className="w-8 h-8 rounded-full object-cover" />
             <div className="flex-1 relative">
                <input 
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Escreva um comentário..."
                  className="w-full bg-white border-2 border-gray-200 rounded-full py-2 px-4 pr-10 text-sm focus:outline-none focus:border-tea-primary"
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmitComment()}
                />
                <button onClick={handleSubmitComment} disabled={!newComment.trim()} className="absolute right-2 top-2 text-tea-primary disabled:opacity-50">
                  <Send size={18} />
                </button>
             </div>
          </div>
        </div>
      )}
    </article>
  );
};