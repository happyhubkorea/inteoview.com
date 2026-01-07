
import React, { useState, useEffect, useRef } from 'react';
import { Memory } from './types';
import { analyzeMemory } from './services/geminiService';
import { PlusIcon, CameraIcon, TrashIcon, SearchIcon, HeartIcon, MicIcon } from './components/Icons';

const App: React.FC = () => {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newImage, setNewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Section Refs for Navigation
  const heroRef = useRef<HTMLDivElement>(null);
  const shortcutsRef = useRef<HTMLDivElement>(null);
  const latestRef = useRef<HTMLDivElement>(null);
  const archiveRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  const scrollTo = (ref: React.RefObject<HTMLDivElement>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Shortcut Data with targets
  const shortcuts = [
    { title: '해피허브 소개', desc: '(사)행복플랫폼의 비전과 철학을 소개합니다', icon: '❤️', target: heroRef },
    { title: '행복디자이너 김재은', desc: '삶의 행복을 디자인하는 대표의 이야기', icon: '👥', target: footerRef },
    { title: '해피허브 사람들', desc: '함께 행복을 만들어가는 사람들을 만나보세요', icon: '👤', target: latestRef },
    { title: '인터뷰닷컴', desc: '人, 터, View - 다양한 시선으로 만나는 인터뷰', icon: '💬', target: latestRef },
    { title: '해피허브 메타', desc: '메타버스에서 만나는 새로운 행복 공간', icon: '🌐', target: shortcutsRef },
    { title: '알림 게시판', desc: '해피허브의 새소식과 공지사항을 확인하세요', icon: '🔔', target: footerRef },
  ];

  const latestContent = [
    {
      category: '인터뷰',
      title: '삶의 두 번째 막을 시작하다 - 김영희 선생님의 이야기',
      desc: '30년간의 교직 생활을 마치고 새로운 꿈을 찾아 떠난 그녀의 두 번째 인생 이야기를 들어봅니다.',
      author: '편집팀',
      date: '2025.01.05',
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=800',
    },
    {
      category: '걷기',
      title: '북한산 둘레길에서 만난 봄의 향기',
      desc: '겨울의 끝자락에서 봄을 기다리며 걷는 북한산 둘레길. 자연이 주는 위로를 담았습니다.',
      author: '해피허브',
      date: '2025.01.03',
      image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&q=80&w=800',
    },
    {
      category: '칼럼',
      title: '행복은 습관이다 - 매일 작은 감사 찾기',
      desc: '하루에 세 가지 감사할 일을 찾는 것만으로도 삶이 달라집니다. 행복 습관을 만드는 방법을 공유합니다.',
      author: '김재은',
      date: '2025.01.01',
      image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=800',
    },
  ];

  useEffect(() => {
    const saved = localStorage.getItem('happy_hub_memories');
    if (saved) {
      try { setMemories(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('happy_hub_memories', JSON.stringify(memories));
  }, [memories]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const addMemory = async () => {
    if (!newContent.trim()) return;
    setIsAnalyzing(true);
    const analysis = await analyzeMemory(newContent);
    setIsAnalyzing(false);

    const memory: Memory = {
      id: Date.now().toString(),
      title: newTitle || '소중한 순간',
      content: newContent,
      timestamp: Date.now(),
      imageUrl: newImage || undefined,
      aiReflection: analysis.reflection,
      moodEmoji: analysis.suggestedEmoji
    };

    setMemories(prev => [memory, ...prev]);
    resetForm();
    scrollTo(archiveRef);
  };

  const resetForm = () => {
    setNewTitle('');
    setNewContent('');
    setNewImage(null);
    setIsAdding(false);
  };

  const deleteMemory = (id: string) => {
    setMemories(prev => prev.filter(m => m.id !== id));
  };

  const filteredMemories = memories.filter(m => 
    m.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen selection:bg-happy-red selection:text-white bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollTo(heroRef)}>
            <span className="text-2xl font-black text-gray-800 tracking-tighter">
              Happy<span className="text-happy-red bg-happy-red/5 px-2 py-1 rounded-lg ml-1">Hub</span>
            </span>
          </div>
          
          <div className="hidden lg:flex items-center gap-8 text-[14px] font-medium text-gray-600">
            <button onClick={() => scrollTo(heroRef)} className="hover:text-happy-red transition-colors">해피허브 소개 ▾</button>
            <button onClick={() => scrollTo(footerRef)} className="hover:text-happy-red transition-colors">행복디자이너 김재은</button>
            <button onClick={() => scrollTo(latestRef)} className="hover:text-happy-red transition-colors">해피허브 사람들</button>
            <button onClick={() => scrollTo(latestRef)} className="hover:text-happy-red transition-colors">인터뷰닷컴 ▾</button>
            <button onClick={() => scrollTo(shortcutsRef)} className="hover:text-happy-red transition-colors">해피허브 메타</button>
            <button onClick={() => scrollTo(footerRef)} className="hover:text-happy-red transition-colors">알림 게시판</button>
          </div>

          <button 
            onClick={() => scrollTo(archiveRef)}
            className="hidden md:block text-happy-red font-bold text-sm border-2 border-happy-red px-5 py-2.5 rounded-full hover:bg-happy-red hover:text-white transition-all"
          >
            행복 아카이브
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex flex-col items-center justify-center plus-grid text-center px-6 pt-20 overflow-hidden">
        <div className="animate-fade-in space-y-8 max-w-4xl z-10">
          <p className="text-gray-400 font-medium tracking-[0.2em] text-[13px]">(사) 행복플랫폼 해피허브</p>
          
          <h1 className="text-6xl md:text-[90px] font-black leading-tight text-[#332d29]">
            사람의 숲에서<br />
            <span className="text-happy-orange">인생을 만나다</span>
          </h1>
          
          <div className="space-y-1">
            <p className="text-gray-500 text-lg md:text-[22px] font-light">
              한 사람의 이야기가 또 다른 사람의 위로가 됩니다.
            </p>
            <p className="text-gray-500 text-lg md:text-[22px] font-light">
              인터뷰닷컴에서 삶의 지혜와 따뜻한 만남을 경험하세요.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
            <button onClick={() => scrollTo(latestRef)} className="w-full sm:w-auto bg-happy-red text-white font-bold px-12 py-5 rounded-full text-lg shadow-xl shadow-happy-red/30 hover:scale-105 active:scale-95 transition-all">
              인터뷰 보기
            </button>
            <button onClick={() => scrollTo(shortcutsRef)} className="w-full sm:w-auto bg-white border border-gray-200 text-gray-700 font-bold px-12 py-5 rounded-full text-lg hover:bg-gray-50 transition-all">
              해피허브 소개
            </button>
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-30 cursor-pointer" onClick={() => scrollTo(shortcutsRef)}>
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase">Scroll</span>
          <div className="w-px h-12 bg-gray-400"></div>
        </div>
      </section>

      {/* Shortcuts Section ("바로가기") */}
      <section ref={shortcutsRef} className="bg-gray-50/50 py-24 px-6">
        <div className="max-w-7xl mx-auto text-center mb-16">
          <h2 className="text-4xl font-black text-[#332d29] mb-4">바로가기</h2>
          <p className="text-gray-500 font-light">해피허브의 다양한 콘텐츠를 탐색해보세요</p>
        </div>
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shortcuts.map((item, idx) => (
            <div 
              key={idx} 
              onClick={() => scrollTo(item.target)}
              className="bg-white p-8 rounded-[2rem] shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex items-start gap-6 group cursor-pointer active:scale-[0.98]"
            >
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-3xl group-hover:bg-happy-red/5 group-hover:scale-110 transition-all">
                {item.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-[#332d29] mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Content Section ("최신 콘텐츠") */}
      <section ref={latestRef} className="py-24 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-end justify-between mb-16">
          <div className="text-left">
            <h2 className="text-4xl font-black text-[#332d29] mb-4">최신 콘텐츠</h2>
            <p className="text-gray-500 font-light">인터뷰, 걷기, 칼럼의 최신 이야기를 만나보세요</p>
          </div>
          <button className="text-happy-red font-bold text-sm mt-6 md:mt-0 flex items-center gap-1 hover:underline">
            전체 보기 <span>→</span>
          </button>
        </div>
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {latestContent.map((item, idx) => (
            <div key={idx} className="group cursor-pointer">
              <div className="relative h-64 w-full rounded-[2rem] overflow-hidden mb-6">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute top-4 left-4 bg-[#332d29]/80 text-white text-[10px] font-bold px-3 py-1.5 rounded-full backdrop-blur-sm">
                  {item.category}
                </div>
              </div>
              <h3 className="text-2xl font-bold text-[#332d29] mb-4 leading-snug group-hover:text-happy-red transition-colors">
                {item.title}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-2">
                {item.desc}
              </p>
              <div className="flex items-center gap-4 text-[11px] font-bold text-gray-300 tracking-wider uppercase">
                <span className="flex items-center gap-1">👤 {item.author}</span>
                <span className="flex items-center gap-1">📅 {item.date}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Archive Section ("행복 아카이브") */}
      <section ref={archiveRef} className="bg-gray-50 py-24 px-6 border-t border-gray-100">
        <div className="max-w-7xl mx-auto mb-16 flex flex-col md:flex-row items-end justify-between gap-6">
          <div>
            <h2 className="text-4xl font-black text-[#332d29] mb-4">행복 아카이브</h2>
            <p className="text-gray-500 font-light">나만의 소중한 기록을 보관하고 AI의 다정한 코멘트를 받아보세요.</p>
          </div>
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="추억 검색..."
              className="w-full pl-12 pr-6 py-4 rounded-2xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-happy-red/20 text-sm shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300">
              <SearchIcon />
            </span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Add New Trigger */}
          <button 
            onClick={() => setIsAdding(true)}
            className="h-full min-h-[400px] border-2 border-dashed border-gray-200 bg-white rounded-[3rem] flex flex-col items-center justify-center gap-6 hover:border-happy-red/30 hover:bg-happy-red/5 transition-all group shadow-sm"
          >
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 group-hover:bg-happy-red group-hover:text-white transition-all shadow-inner">
              <PlusIcon />
            </div>
            <div className="text-center">
              <span className="block text-xl font-bold text-[#332d29]">새로운 행복 한 조각</span>
              <span className="text-sm text-gray-400 mt-2 block">오늘 당신의 마음은 어떠셨나요?</span>
            </div>
          </button>

          {filteredMemories.map(memory => (
            <div key={memory.id} className="bg-white rounded-[3rem] shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100 overflow-hidden flex flex-col group">
              {memory.imageUrl && (
                <div className="h-64 w-full overflow-hidden">
                  <img src={memory.imageUrl} alt={memory.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                </div>
              )}
              <div className="p-10 flex-grow flex flex-col">
                <div className="flex justify-between items-start mb-6">
                  <span className="text-5xl">{memory.moodEmoji}</span>
                  <button onClick={() => deleteMemory(memory.id)} className="p-2 text-gray-200 hover:text-red-500 transition-colors">
                    <TrashIcon />
                  </button>
                </div>
                <h3 className="text-2xl font-black text-[#332d29] mb-4">{memory.title}</h3>
                <p className="text-gray-500 leading-relaxed line-clamp-4 mb-8 font-light text-[15px]">{memory.content}</p>
                
                {memory.aiReflection && (
                  <div className="mt-auto p-6 bg-orange-50/70 rounded-3xl border-l-4 border-happy-orange italic text-sm text-amber-900 leading-relaxed">
                    "{memory.aiReflection}"
                  </div>
                )}
                
                <div className="mt-8 flex items-center gap-3 text-[10px] font-black text-gray-300 tracking-[0.2em] uppercase">
                  <div className="w-6 h-[1px] bg-gray-200"></div>
                  {new Date(memory.timestamp).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Add Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#332d29]/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-happy-red p-12 text-white flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-black">기록 남기기</h2>
                <p className="text-white/70 mt-2 text-sm">인터뷰하듯 당신의 이야기를 들려주세요.</p>
              </div>
              <button onClick={resetForm} className="text-4xl font-light hover:rotate-90 transition-all opacity-70 hover:opacity-100">
                &times;
              </button>
            </div>
            
            <div className="p-12 space-y-10">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">제목</label>
                <input 
                  type="text" 
                  className="w-full text-2xl font-bold focus:outline-none placeholder-gray-100 border-b-2 border-transparent focus:border-happy-red/10 transition-all pb-2"
                  placeholder="오늘의 테마는 무엇인가요?"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">내용</label>
                <textarea 
                  rows={4}
                  className="w-full text-lg focus:outline-none placeholder-gray-100 resize-none leading-relaxed border-b-2 border-transparent focus:border-happy-red/10 transition-all pb-2"
                  placeholder="그 순간의 감정과 공기를 자유롭게 적어주세요..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-6">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all shadow-sm ${newImage ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-100'}`}
                >
                  <CameraIcon /> {newImage ? '사진 업로드됨' : '사진 첨부'}
                </button>
                <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
                {newImage && <button onClick={() => setNewImage(null)} className="text-red-400 text-xs font-bold underline hover:text-red-600">파일 삭제</button>}
              </div>

              <div className="pt-10 flex justify-end gap-6 items-center">
                <button onClick={resetForm} className="font-bold text-gray-400 hover:text-gray-700 transition-colors">취소</button>
                <button 
                  disabled={!newContent.trim() || isAnalyzing}
                  onClick={addMemory}
                  className={`px-14 py-5 rounded-full font-black text-lg shadow-2xl transition-all ${isAnalyzing ? 'bg-gray-200 text-gray-400' : 'bg-happy-red text-white hover:scale-105 shadow-happy-red/30'}`}
                >
                  {isAnalyzing ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      AI 분석 중
                    </div>
                  ) : '기록하기'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer / Contact */}
      <footer ref={footerRef} className="bg-[#332d29] py-24 px-6 md:px-12 text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-24">
          <div className="space-y-6">
            <div className="text-3xl font-black tracking-tighter cursor-pointer" onClick={() => scrollTo(heroRef)}>
              Happy<span className="text-happy-red ml-1">Hub</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed font-light">
              사람의 숲에서 인생을 만나다.<br />
              (사)행복플랫폼 해피허브가 운영하는 인터뷰 아카이브입니다.
            </p>
          </div>
          
          <div>
            <h4 className="text-lg font-bold mb-8 text-white/90">바로가기</h4>
            <ul className="space-y-4 text-sm text-gray-400 font-light">
              <li><button onClick={() => scrollTo(heroRef)} className="hover:text-happy-red transition-colors">해피허브 소개</button></li>
              <li><button onClick={() => scrollTo(latestRef)} className="hover:text-happy-red transition-colors">인터뷰닷컴</button></li>
              <li><button onClick={() => scrollTo(latestRef)} className="hover:text-happy-red transition-colors">해피허브 사람들</button></li>
              <li><button onClick={() => scrollTo(footerRef)} className="hover:text-happy-red transition-colors">알림 게시판</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-8 text-white/90">연락처</h4>
            <ul className="space-y-4 text-sm text-gray-400 font-light">
              <li className="flex items-center gap-3">📧 contact@inteoview.com</li>
              <li className="flex items-center gap-3">📞 02-1234-5678</li>
              <li className="flex items-center gap-3">📍 서울특별시 OO구 OO로 123</li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs text-gray-500 font-light">© 2025 (사)행복플랫폼 해피허브. All rights reserved.</p>
          <div className="flex gap-8 text-xs text-gray-500 font-light">
            <a href="#" className="hover:text-white transition-colors">개인정보처리방침</a>
            <a href="#" className="hover:text-white transition-colors">이용약관</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
