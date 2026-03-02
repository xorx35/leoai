import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, Video, Key, Settings, Image as ImageIcon, Plus, Trash2, Send, Loader2, Info, 
  Box, Sparkles, FlaskConical, ChevronDown, Activity, AlignLeft, Lock, Coins, Wand2, ChevronUp,
  Wallet, X, Download, Search, Folder, ExternalLink, RotateCcw, Upload, PlaySquare, Square, LayoutGrid
} from 'lucide-react';

// Impor font dan perbaikan tema Dropdown & Global Styles
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
  
  select option {
    background-color: #1e2430;
    color: #ffffff;
  }
  
  .no-scrollbar::-webkit-scrollbar {
    display: none;
  }
  .no-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }

  /* Perbaikan Dropdown agar tidak tertutup */
  select {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
  }
`;

const STYLE_PRESETS = [
  { name: 'None', id: '556c1ee5-ec38-42e8-955a-1e82dad0ffa1' },
  { name: '3D Render', id: 'debdf72a-91a4-467b-bf61-cc02bdeb69c6' },
  { name: 'Acrylic', id: '3cbb655a-7ca4-463f-b697-8a03ad67327c' },
  { name: 'Creative', id: '6fedbf1f-4a17-45ec-84fb-92fe524a29ef' },
  { name: 'Dynamic', id: '111dc692-d470-4eec-b791-3475abac4c46' },
  { name: 'Fashion', id: '594c4a08-a522-4e0e-b7ff-e4dac4b6b622' },
  { name: 'Game Concept', id: '09d2b5b5-d7c5-4c02-905d-9f84051640f4' },
  { name: 'Graphic Design 2D', id: '703d6fe5-7f1c-4a9e-8da0-5331f214d5cf' },
  { name: 'Graphic Design 3D', id: '7d7c2bc5-4b12-4ac3-81a9-630057e9e89f' },
  { name: 'Illustration', id: '645e4195-f63d-4715-a3f2-3fb1e6eb8c70' },
  { name: 'Portrait', id: '8e2bc543-6ee2-45f9-bcd9-594b6ce84dcd' },
  { name: 'Portrait Cinematic', id: '4edb03c9-8a26-4041-9d01-f85b5d4abd71' },
  { name: 'Portrait Fashion', id: '0d34f8e1-46d4-428f-8ddd-4b11811fa7c9' },
  { name: 'Pro B&W photography', id: '22a9a7d2-2166-4d86-80ff-22e2643adbcf' },
  { name: 'Pro Color Photography', id: '7c3f932b-a572-47cb-9b9b-f20211e63b5b' },
  { name: 'Pro Film Photography', id: '581ba6d6-5aac-4492-bebe-54c424a0d46e' },
  { name: 'Ray Traced', id: 'b504f83c-3326-4947-82e1-7fe9e839ec0f' },
  { name: 'Stock Photo', id: '5bdc3f2a-1be6-4d1c-8e77-992a30824a2c' },
  { name: 'Watercolor', id: '1db308ce-c7ad-4d10-96fd-592fa6b75cc4' }
];

const DIMENSIONS_MAP = {
  '16:9': { sm: { w: 1376, h: 768 }, md: { w: 2752, h: 1536 }, lg: { w: 5504, h: 3072 } },
  '9:16': { sm: { w: 768, h: 1376 }, md: { w: 1536, h: 2752 }, lg: { w: 3072, h: 5504 } },
  '1:1': { sm: { w: 1024, h: 1024 }, md: { w: 2048, h: 2048 }, lg: { w: 4096, h: 4096 } },
  '2:3': { sm: { w: 896, h: 1344 }, md: { w: 1792, h: 2688 }, lg: { w: 3584, h: 5376 } },
  '3:2': { sm: { w: 1344, h: 896 }, md: { w: 2688, h: 1792 }, lg: { w: 5376, h: 3584 } },
};

const RAW_RESOLUTIONS = [672, 768, 848, 896, 928, 1024, 1152, 1200, 1264, 1376, 1344, 1536, 1696, 1792, 1856, 2048, 2304, 2400, 2528, 2752, 2688, 3072, 3392, 3584, 3712, 4096, 4608, 4800, 5056, 5504];

export default function App() {
  const fileInputRef = useRef(null);

  // --- MULTI API KEY STATE ---
  const [rawApiKeys, setRawApiKeys] = useState(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('leonardo_api_keys') || '';
    return '';
  });
  const [currentKeyIndex, setCurrentKeyIndex] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('leonardo_api_index');
      return saved ? parseInt(saved, 10) : 0;
    }
    return 0;
  });
  const [showKeyModal, setShowKeyModal] = useState(false);

  useEffect(() => { localStorage.setItem('leonardo_api_keys', rawApiKeys); }, [rawApiKeys]);
  useEffect(() => { localStorage.setItem('leonardo_api_index', currentKeyIndex.toString()); }, [currentKeyIndex]);

  const [activeTab, setActiveTab] = useState('video'); 
  const [loading, setLoading] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [generatedAssets, setGeneratedAssets] = useState([]);
  const [error, setError] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");

  // --- GENERAL STATE ---
  const [privateMode, setPrivateMode] = useState(false);
  const [advSettingsOpen, setAdvSettingsOpen] = useState(true);

  // --- STATE: IMAGE GENERATION ---
  const [imgPrompt, setImgPrompt] = useState('');
  const [imgModel, setImgModel] = useState('gemini-image-2');
  const [imgEnhance, setImgEnhance] = useState('ON');
  const [imgStyle, setImgStyle] = useState('111dc692-d470-4eec-b791-3475abac4c46'); 
  const [imgRatio, setImgRatio] = useState('16:9');
  const [imgSizePreset, setImgSizePreset] = useState('sm'); 
  const [imgCustomW, setImgCustomW] = useState(1376);
  const [imgCustomH, setImgCustomH] = useState(768);
  const [imgQuantity, setImgQuantity] = useState(3);
  const [imgGuidances, setImgGuidances] = useState([]);

  const currentImgWidth = imgRatio === 'Custom' ? imgCustomW : DIMENSIONS_MAP[imgRatio][imgSizePreset].w;
  const currentImgHeight = imgRatio === 'Custom' ? imgCustomH : DIMENSIONS_MAP[imgRatio][imgSizePreset].h;

  // --- STATE: VIDEO GENERATION ---
  const [vidPrompt, setVidPrompt] = useState('');
  const [vidModel, setVidModel] = useState('VEO3_1FAST'); 
  const [vidDuration, setVidDuration] = useState(8); 
  const [vidQuality, setVidQuality] = useState('1080p'); 
  const [vidRatio, setVidRatio] = useState('16:9'); 
  const [vidStartId, setVidStartId] = useState('');
  const [vidStartType, setVidStartType] = useState('UPLOADED');
  const [useEndFrame, setUseEndFrame] = useState(false);
  const [vidEndId, setVidEndId] = useState('');
  const [vidEndType, setVidEndType] = useState('UPLOADED');

  // --- NEW SIDEBAR STATES ---
  const [collectionOpen, setCollectionOpen] = useState(true);
  const [vidNegativePromptToggle, setVidNegativePromptToggle] = useState(false);
  const [vidNegativePromptText, setVidNegativePromptText] = useState('');
  const [vidFixedSeedToggle, setVidFixedSeedToggle] = useState(false);
  const [vidSeedValue, setVidSeedValue] = useState(0);
  const [vidAudio, setVidAudio] = useState(false);

  // --- BALANCE STATE ---
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [balanceInfo, setBalanceInfo] = useState(null);
  const [isCheckingBalance, setIsCheckingBalance] = useState(false);
  const [headerBalance, setHeaderBalance] = useState(null);

  // --- UPLOAD STATE ---
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedPreview, setUploadedPreview] = useState(null);

  // --- GALLERY STATE ---
  const [gallery, setGallery] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('leonardo_gallery');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [showGallery, setShowGallery] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('leonardo_gallery', JSON.stringify(gallery));
    }
  }, [gallery]);

  // --- HELPERS ---
  const getKeysArray = () => rawApiKeys.split(/[\n,]+/).map(k => k.trim()).filter(Boolean);
  const getActiveKey = () => {
    const keys = getKeysArray();
    return keys[currentKeyIndex] || keys[0] || '';
  };

  const resetDefaults = () => {
    setImgPrompt(''); setVidPrompt(''); setVidStartId(''); setUploadedPreview(null);
    setVidDuration(8); setVidQuality('1080p'); setVidRatio('16:9');
    setVidNegativePromptToggle(false); setVidNegativePromptText('');
    setVidFixedSeedToggle(false); setVidSeedValue(0); setVidAudio(false);
    setError(null); setGeneratedAssets([]);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Set preview for the UI
    const previewUrl = URL.createObjectURL(file);
    setUploadedPreview(previewUrl);

    const key = getActiveKey();
    if (!key) return setError("Masukkan API Key terlebih dahulu!");
    setIsUploading(true); setError(null);
    
    try {
      const initRes = await fetch('https://cloud.leonardo.ai/api/rest/v1/init-image', {
        method: 'POST', headers: { 'accept': 'application/json', 'authorization': `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({ extension: file.name.split('.').pop() })
      });
      const initData = await initRes.json();
      if (!initRes.ok) throw new Error(initData.error || "Gagal inisialisasi gambar");
      const { id, url, fields } = initData.uploadInitImage;
      const formData = new FormData();
      Object.entries(JSON.parse(fields)).forEach(([k, v]) => formData.append(k, v));
      formData.append('file', file);
      const uploadRes = await fetch(url, { method: 'POST', body: formData });
      if (!uploadRes.ok) throw new Error("Gagal mengunggah ke server");
      
      if (activeTab === 'video') { 
        setVidStartId(id); 
        setVidStartType('UPLOADED'); 
      } else { 
        setImgGuidances([{ id: id, type: 'UPLOADED', strength: 'MID' }]); 
      }
    } catch (err) { 
      setError("Gagal Upload: " + err.message); 
      setUploadedPreview(null);
    } finally { 
      setIsUploading(false); 
    }
  };

  const removeUploadedImage = () => {
    setVidStartId('');
    setUploadedPreview(null);
  };

  const checkBalance = async () => {
    const keys = getKeysArray(); if (keys.length === 0) return setError("Masukkan API Key Anda!");
    setShowBalanceModal(true); setIsCheckingBalance(true); setBalanceInfo(null);
    try {
      const promises = keys.map(key => fetch('https://cloud.leonardo.ai/api/rest/v1/me', { headers: { 'authorization': `Bearer ${key}` } }).then(res => res.ok ? res.json() : null));
      const results = await Promise.allSettled(promises);
      let paid = 0, sub = 0, v = 0, inv = 0;
      results.forEach(r => { if (r.status === 'fulfilled' && r.value) { v++; const i = r.value?.user_details?.[0] || r.value; paid += (i?.apiPaidTokens || 0); sub += (i?.subscriptionTokens || 0); } else inv++; });
      setBalanceInfo({ totalKeys: keys.length, validKeys: v, invalidKeys: inv, apiPaidTokens: paid, subscriptionTokens: sub });
      setHeaderBalance((paid * 0.00149425).toFixed(2));
    } catch (err) { setError(err.message); } finally { setIsCheckingBalance(false); }
  };

  const pollGeneration = async (genId, keyToUse) => {
    setIsPolling(true);
    try {
      let complete = false;
      while (!complete) {
        await new Promise(r => setTimeout(r, 3000));
        const res = await fetch(`https://cloud.leonardo.ai/api/rest/v1/generations/${genId}`, {
          headers: { 'accept': 'application/json', 'authorization': `Bearer ${keyToUse}` }
        });
        const data = await res.json();
        const gen = data?.generations_by_pk;
        if (gen?.status === 'COMPLETE') { 
          const assets = gen.generated_images || [];
          setIsPolling(false);
          return assets; 
        } else if (gen?.status === 'FAILED') throw new Error("Generasi gagal di server Leonardo.");
      }
    } catch (err) { throw err; }
  };

  const handleGenerateImage = async () => {
    const keys = getKeysArray(); if (keys.length === 0) return setError("Masukkan API Key Anda!");
    if (!imgPrompt) return setError("Prompt teks wajib diisi!");
    
    setLoading(true); setError(null); setGeneratedAssets([]); setStatusMessage("Menghasilkan gambar...");
    const payload = { model: imgModel, parameters: { width: Number(currentImgWidth), height: Number(currentImgHeight), prompt: imgPrompt, quantity: Number(imgQuantity), prompt_enhance: imgEnhance }, public: !privateMode };
    if (imgStyle !== STYLE_PRESETS[0].id) payload.parameters.style_ids = [imgStyle];
    
    let idx = currentKeyIndex;
    while (idx < keys.length) {
      try {
        const res = await fetch('https://cloud.leonardo.ai/api/rest/v2/generations', {
          method: 'POST', headers: { 'accept': 'application/json', 'authorization': `Bearer ${keys[idx]}`, 'content-type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        const genId = data?.sdGenerationJob?.generationId || data?.generate?.generationId || data?.generationId;
        if (genId) { 
          setCurrentKeyIndex(idx); 
          const results = await pollGeneration(genId, keys[idx]);
          setGeneratedAssets(results);
          // Simpan ke galeri lokal
          setGallery(prev => [{ id: genId, type: 'image', prompt: imgPrompt, assets: results, timestamp: Date.now() }, ...prev]);
          setLoading(false);
          return;
        } else {
           throw new Error("Generation ID tidak ditemukan.");
        }
      } catch { idx++; }
    }
    setError("Gagal menghasilkan gambar. Semua API Key Anda mungkin habis saldo."); setLoading(false);
  };

  const handleGenerateVideo = async () => {
    const keys = getKeysArray(); 
    if (keys.length === 0) return setError("Masukkan API Key Anda!");
    if (!vidPrompt) return setError("Prompt video wajib diisi!");
    
    setLoading(true); setError(null); setGeneratedAssets([]);
    setStatusMessage("Menghasilkan video (Veo 3.1)...");
    
    let idx = currentKeyIndex;
    const is1080 = vidQuality === '1080p', is16by9 = vidRatio === '16:9';
    let lastErrorMsg = "Semua API Key habis saldo atau tidak valid.";
    
    // Payload murni untuk Video
    const payload = { 
      prompt: vidPrompt, 
      resolution: is1080 ? 'RESOLUTION_1080' : 'RESOLUTION_720', 
      duration: Number(vidDuration), 
      height: is1080 ? (is16by9 ? 1080 : 1920) : (is16by9 ? 720 : 1280), 
      width: is1080 ? (is16by9 ? 1920 : 1080) : (is16by9 ? 1280 : 720), 
      model: vidModel 
    };

    // Tentukan Endpoint API berdasarkan apakah user MENGUNGGAH gambar atau murni teks
    let apiEndpoint = 'https://cloud.leonardo.ai/api/rest/v1/generations-text-to-video';

    if (vidStartId) {
      apiEndpoint = 'https://cloud.leonardo.ai/api/rest/v1/generations-image-to-video';
      payload.imageId = vidStartId;
      payload.imageType = vidStartType;
    }
    
    if (useEndFrame && vidEndId) payload.endFrameImage = { id: vidEndId, type: vidEndType };
    if (vidNegativePromptToggle && vidNegativePromptText) payload.negative_prompt = vidNegativePromptText;
    if (vidFixedSeedToggle) payload.seed = Number(vidSeedValue);
    
    // Parameter audio sengaja tidak kita kirimkan ke API karena Public API Leonardo
    // saat ini akan mengembalikan error "Unexpected variable audio" jika ini dikirim.
    // if (vidAudio) payload.audio = true;

    while (idx < keys.length) {
      try {
        const res = await fetch(apiEndpoint, {
          method: 'POST', headers: { 'accept': 'application/json', 'authorization': `Bearer ${keys[idx]}`, 'content-type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        
        // Tangkap eror asli dari Leonardo.Ai jika ada penolakan (misal: prompt dilarang, dsb)
        if (!res.ok) throw new Error(data.error || "Gagal memproses API Video");
        
        const genId = data?.sdGenerationJob?.generationId || data?.generate?.generationId || data?.generationId;
        if (genId) { 
          setCurrentKeyIndex(idx); 
          const results = await pollGeneration(genId, keys[idx]);
          setGeneratedAssets(results);
          // Simpan ke galeri lokal
          setGallery(prev => [{ id: genId, type: 'video', prompt: vidPrompt, assets: results, timestamp: Date.now() }, ...prev]);
          setLoading(false);
          return;
        }
      } catch(e) { 
        console.error("Error Video API:", e);
        lastErrorMsg = e.message;
        idx++; 
      }
    }
    // Tampilkan pesan eror persis seperti balasan dari server (bukan pesan default lagi)
    setError(`Gagal generate video: ${lastErrorMsg}`); 
    setLoading(false);
  };

  return (
    <>
      <style>{globalStyles}</style>
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
      
      <div className="min-h-screen bg-[#0b0f19] text-gray-200 flex flex-col" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        
        {/* Header */}
        <header className="bg-[#0b0f19] border-b border-gray-800 p-3 flex justify-between items-center z-50">
          <div className="flex items-center gap-4 px-2">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="text-white bg-transparent border border-gray-600 rounded p-1"><Activity className="w-4 h-4" /></div>
              <h1 className="text-lg font-bold tracking-tight text-white">LEONARDO.AI</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {headerBalance !== null && (
              <div className="flex items-center bg-[#1e2430] rounded-full px-3 py-1 border border-gray-700">
                <Wallet className="w-3.5 h-3.5 text-green-400 mr-2" /><span className="text-sm font-bold text-white">${headerBalance}</span>
              </div>
            )}
            <button onClick={checkBalance} className="flex items-center bg-[#1e2430] hover:bg-[#2a3140] rounded px-3 py-1.5 border border-gray-700 text-xs font-bold text-white gap-2 transition-colors">
              <Wallet className="w-4 h-4 text-green-400" /> Cek Saldo
            </button>
            <button onClick={() => setShowKeyModal(true)} className="flex items-center w-64 bg-[#1e2430] px-3 py-1.5 rounded border border-gray-700 hover:border-purple-500 text-left transition-colors truncate">
              <Key className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
              <span className="text-xs text-gray-300 truncate">{getKeysArray().length > 0 ? `${getKeysArray().length} API Keys (Aktif: #${currentKeyIndex + 1})` : "Kelola API Keys..."}</span>
            </button>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-72 bg-[#131822] border-r border-gray-800 flex flex-col overflow-y-auto no-scrollbar">
            <div className="p-4 space-y-6 pb-20">
              
              {/* Model Select */}
              <div className="relative">
                <label className="absolute -top-2 left-3 bg-[#178546]/20 text-[#30e176] text-[10px] font-bold px-1.5 rounded z-10">Model</label>
                <div className="relative bg-[#1e2430] border border-gray-700 rounded-lg p-3 hover:border-gray-500 transition-colors cursor-pointer overflow-hidden">
                  <Box className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" />
                  <select 
                    value={activeTab === 'image' ? imgModel : vidModel}
                    onChange={(e) => activeTab === 'image' ? setImgModel(e.target.value) : setVidModel(e.target.value)}
                    className="bg-transparent text-sm font-semibold text-white outline-none w-full pl-8 cursor-pointer relative z-20"
                  >
                    {activeTab === 'image' ? <option value="gemini-image-2">Nano Banana Pro</option> : <><option value="VEO3_1FAST">Veo 3.1 Fast</option><option value="VEO3_1">Veo 3.1</option></>}
                  </select>
                  <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3 top-4 pointer-events-none" />
                </div>
              </div>

              {activeTab === 'image' && (
                <div className="space-y-4">
                  <div className="relative">
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider mb-1 block">Prompt Enhance</label>
                    <div className="relative bg-[#1e2430] border border-gray-700 rounded-lg p-2.5 flex items-center">
                      <Sparkles className="w-4 h-4 text-gray-400 mr-2" />
                      <select value={imgEnhance} onChange={(e)=>setImgEnhance(e.target.value)} className="bg-transparent text-sm font-semibold text-white outline-none w-full cursor-pointer appearance-none">
                        <option value="ON">Auto (ON)</option><option value="OFF">OFF</option>
                      </select>
                      <ChevronDown className="w-3 h-3 text-gray-500 absolute right-3 pointer-events-none" />
                    </div>
                  </div>
                  <div className="relative">
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider mb-1 block">Style</label>
                    <div className="relative bg-[#1e2430] border border-gray-700 rounded-lg p-2.5 flex items-center">
                      <FlaskConical className="w-4 h-4 text-gray-400 mr-2" />
                      <select value={imgStyle} onChange={(e)=>setImgStyle(e.target.value)} className="bg-transparent text-sm font-semibold text-white outline-none w-full cursor-pointer appearance-none">
                        {STYLE_PRESETS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                      <ChevronDown className="w-3 h-3 text-gray-500 absolute right-3 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <span className="text-sm font-bold text-white mb-3 block">Image Dimensions</span>
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {['2:3', '1:1', '16:9', 'Custom'].map(ratio => (
                        <button key={ratio} onClick={() => setImgRatio(ratio)} className={`flex flex-col items-center p-2 rounded-lg border transition-all ${imgRatio === ratio ? 'bg-[#181825] border-[#8a68e8] text-white' : 'bg-[#1e2430] border-gray-700 text-gray-400 hover:border-gray-500'}`}>
                          <div className={`border-2 rounded-sm mb-1 ${imgRatio === ratio ? 'border-[#8a68e8]' : 'border-gray-500'}`} style={{ width: ratio === '16:9' ? '20px' : '12px', height: ratio === '16:9' ? '12px' : '18px' }}></div>
                          <span className="text-[10px]">{ratio}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'video' && (
                <div className="space-y-6">
                  {/* Duration Block */}
                  <div>
                    <span className="text-xs font-bold text-white mb-3 flex items-center gap-1">Duration <div className="w-3 h-3 rounded-full border border-gray-500 flex items-center justify-center text-[8px] text-gray-400 cursor-help">?</div></span>
                    <div className="flex gap-2">
                      {[4, 6, 8].map(d => (
                        <button key={d} onClick={()=>setVidDuration(d)} className={`flex-1 py-2 rounded-xl border text-sm font-bold transition-all ${vidDuration === d ? 'bg-[#181825] border-[#8a68e8] text-white' : 'bg-transparent border-gray-700 text-gray-400 hover:border-gray-500'}`}>
                          {d}s
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Generation Mode */}
                  <div>
                    <span className="text-xs font-bold text-white mb-3 flex items-center gap-1">Generation Mode <div className="w-3 h-3 rounded-full border border-gray-500 flex items-center justify-center text-[8px] text-gray-400 cursor-help">?</div></span>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        {id: '720p', label: 'Quality', sub: '720p'},
                        {id: '1080p', label: 'High Quality', sub: '1080p'}
                      ].map(mode => (
                        <button key={mode.id} onClick={()=>setVidQuality(mode.id)} className={`py-2 rounded-xl border flex flex-col items-center justify-center transition-all ${vidQuality === mode.id ? 'bg-[#181825] border-[#8a68e8] text-white' : 'bg-[#1e2430] border-gray-700 text-gray-400 hover:border-gray-500'}`}>
                          <span className="text-sm font-bold">{mode.label}</span>
                          <span className="text-[10px] text-gray-500 mt-0.5">{mode.sub}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Video Dimensions */}
                  <div>
                    <span className="text-xs font-bold text-white mb-3 flex items-center gap-1">Video Dimensions <div className="w-3 h-3 rounded-full border border-gray-500 flex items-center justify-center text-[8px] text-gray-400 cursor-help">?</div></span>
                    <div className="grid grid-cols-2 gap-2">
                      {['16:9', '9:16'].map(ratio => (
                        <button key={ratio} onClick={()=>setVidRatio(ratio)} className={`py-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${vidRatio === ratio ? 'bg-[#181825] border-[#8a68e8] text-white' : 'bg-[#1e2430] border-gray-700 text-gray-400 hover:border-gray-500'}`}>
                          <div className={`border-2 rounded-sm ${vidRatio === ratio ? 'border-[#8a68e8]' : 'border-gray-500'}`} style={{ width: ratio === '16:9' ? '24px' : '14px', height: ratio === '16:9' ? '14px' : '24px' }}></div>
                          <span className="text-xs font-bold">{ratio}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Private Mode Toggle */}
              <div className="flex justify-between items-center pt-2">
                <span className="text-sm font-bold text-white flex items-center gap-1">Private Mode <div className="w-3 h-3 rounded-full border border-gray-500 flex items-center justify-center text-[8px] text-gray-400 cursor-help">?</div></span>
                <button onClick={() => setPrivateMode(!privateMode)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${privateMode ? 'bg-[#8a68e8]' : 'bg-white'}`}>
                  <span className={`inline-block h-4 w-4 transform rounded-full transition-transform ${privateMode ? 'translate-x-4.5 bg-white' : 'translate-x-0.5 bg-gray-600'}`} />
                </button>
              </div>

              {/* Add to Collection Accordion (Styled to match image) */}
              <div className="pt-4 border-t border-gray-800">
                <button onClick={()=>setCollectionOpen(!collectionOpen)} className="flex justify-between items-center w-full text-sm font-bold text-white mb-3">
                  <span className="flex items-center gap-1">Add to Collection <div className="w-3 h-3 rounded-full border border-gray-500 flex items-center justify-center text-[8px] text-gray-400 cursor-help">?</div></span>
                  {collectionOpen ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>
                
                {collectionOpen && (
                  <div className="bg-[#1e2430] p-3 rounded-xl border border-gray-800 space-y-3">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                      <input type="text" placeholder="Search collections" className="w-full bg-[#131822] border border-gray-700 rounded-lg p-2 pl-9 text-xs text-white outline-none focus:border-[#8a68e8]" />
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-white px-1">
                      <div className="flex items-center gap-2">
                        <ChevronDown className="w-3 h-3 text-gray-500" />
                        <Folder className="w-4 h-4 text-gray-400" />
                        <span>New Collection</span>
                      </div>
                      <Square className="w-4 h-4 text-gray-500" />
                    </div>

                    <button className="flex items-center gap-2 text-xs font-bold text-white hover:text-[#8a68e8] transition-colors w-full px-1">
                      <Plus className="w-3 h-3 text-gray-400" /> 
                      <Folder className="w-4 h-4 text-gray-400" /> 
                      New
                    </button>
                    
                    <div className="pt-2">
                      <button className="flex justify-between items-center w-full bg-[#131822] p-2.5 rounded-lg border border-gray-700 text-xs font-bold text-gray-300 hover:text-white transition-colors">
                        View all <ExternalLink className="w-3 h-3 text-gray-500" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Advanced Settings Accordion */}
              <div className="pt-4 border-t border-gray-800">
                <button onClick={()=>setAdvSettingsOpen(!advSettingsOpen)} className="flex justify-between items-center w-full text-sm font-bold text-white mb-3">
                  <span>Advanced Settings</span> 
                  {advSettingsOpen ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>
                
                {advSettingsOpen && (
                  <div className="space-y-4">
                    {/* KHUSUS VIDEO: HANYA TOGGLES, TIDAK ADA INPUT START FRAME ID */}
                    {activeTab === 'video' && (
                      <div className="space-y-5 px-1">
                        {/* Negative Prompt Toggle */}
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-white flex items-center gap-1">Negative Prompt <div className="w-3 h-3 rounded-full border border-gray-500 flex items-center justify-center text-[8px] text-gray-400 cursor-help">?</div></span>
                            <button onClick={() => setVidNegativePromptToggle(!vidNegativePromptToggle)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${vidNegativePromptToggle ? 'bg-[#8a68e8]' : 'bg-gray-600'}`}>
                              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${vidNegativePromptToggle ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
                            </button>
                          </div>
                          {vidNegativePromptToggle && (
                            <textarea value={vidNegativePromptText} onChange={(e) => setVidNegativePromptText(e.target.value)} placeholder="Type what you don't want to see..." className="w-full bg-[#131822] border border-gray-700 rounded-lg p-3 text-xs text-white outline-none focus:border-[#8a68e8] resize-none h-20 mt-3" />
                          )}
                        </div>

                        {/* Use Fixed Seed Toggle */}
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-white flex items-center gap-1">Use Fixed Seed <div className="w-3 h-3 rounded-full border border-gray-500 flex items-center justify-center text-[8px] text-gray-400 cursor-help">?</div></span>
                            <button onClick={() => setVidFixedSeedToggle(!vidFixedSeedToggle)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${vidFixedSeedToggle ? 'bg-[#8a68e8]' : 'bg-gray-600'}`}>
                              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${vidFixedSeedToggle ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
                            </button>
                          </div>
                          {vidFixedSeedToggle && (
                            <input type="number" value={vidSeedValue} onChange={(e) => setVidSeedValue(e.target.value)} placeholder="Enter seed number..." className="w-full bg-[#131822] border border-gray-700 rounded-lg p-2.5 text-xs text-white outline-none focus:border-[#8a68e8] mt-3" />
                          )}
                        </div>

                        {/* Audio Toggle */}
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-bold text-white flex items-center gap-1">Audio <div className="w-3 h-3 rounded-full border border-gray-500 flex items-center justify-center text-[8px] text-gray-400 cursor-help">?</div></span>
                          <button onClick={() => setVidAudio(!vidAudio)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${vidAudio ? 'bg-[#8a68e8]' : 'bg-gray-600'}`}>
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${vidAudio ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* KHUSUS GAMBAR: IMAGE GUIDANCE */}
                    {activeTab === 'image' && (
                      <div className="bg-[#1e2430] p-3 rounded-xl border border-gray-800">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-semibold text-gray-300">Image Guidance</span>
                          <button onClick={()=>fileInputRef.current.click()} className="text-[10px] bg-[#131822] hover:bg-gray-700 px-2 py-1 rounded transition-colors">+ Upload</button>
                        </div>
                        <div className="space-y-2">
                          {imgGuidances.map((g, i) => (
                            <div key={i} className="flex gap-2 items-center bg-[#131822] p-2 rounded-lg border border-gray-700 text-[10px]">
                              <span className="truncate w-full text-gray-400">{g.id}</span>
                              <button onClick={() => setImgGuidances(imgGuidances.filter((_, idx) => idx !== i))} className="text-gray-500 hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          ))}
                          {imgGuidances.length === 0 && <p className="text-[10px] text-gray-600 text-center py-2">Belum ada gambar panduan.</p>}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="pt-2 pb-6">
                <button onClick={resetDefaults} className="flex items-center justify-center gap-2 w-full text-xs font-bold text-gray-400 hover:text-white transition-colors py-4 border-t border-gray-800 mt-2">
                  <RotateCcw className="w-4 h-4" /> Reset to Defaults
                </button>
              </div>

            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 bg-[#0b0f19] p-6 overflow-y-auto no-scrollbar relative flex flex-col">
            <div className="max-w-4xl mx-auto w-full flex-1">
              {error && <div className="bg-red-900/40 border border-red-500/50 text-red-200 p-4 rounded-xl text-xs mb-4 flex justify-between"><span>{error}</span><button onClick={()=>setError(null)}><X className="w-4 h-4"/></button></div>}
              
              {/* Prompt Box */}
              <div className="bg-[#131822] border border-gray-800 rounded-2xl overflow-hidden relative shadow-lg focus-within:border-gray-600 transition-all">
                <div className="flex flex-col p-5 pb-20">
                  <div className="flex">
                    <button onClick={() => fileInputRef.current.click()} disabled={isUploading} className={`flex-shrink-0 mt-1 mr-4 w-12 h-12 border border-gray-700 rounded-xl flex items-center justify-center transition-all ${isUploading ? 'opacity-50' : 'bg-[#1e2430] hover:bg-gray-700'}`}>
                      {isUploading ? <Loader2 className="w-6 h-6 animate-spin text-[#8a68e8]" /> : <ImageIcon className="w-6 h-6 text-gray-400" />}
                    </button>
                    <textarea 
                      className="w-full bg-transparent text-gray-100 text-sm outline-none resize-none placeholder-gray-600"
                      rows={4} placeholder={activeTab === 'image' ? "Type a prompt to create your image..." : "A hyper-realistic ASMR video generated by AI..."}
                      value={activeTab === 'image' ? imgPrompt : vidPrompt}
                      onChange={(e) => activeTab === 'image' ? setImgPrompt(e.target.value) : setVidPrompt(e.target.value)}
                    />
                  </div>

                  {/* Tampilan Gambar Jika Ada Unggahan di Video Tab */}
                  {activeTab === 'video' && uploadedPreview && (
                    <div className="ml-16 mt-2 relative w-24 h-24 border border-gray-700 rounded-lg overflow-hidden group">
                      <img src={uploadedPreview} className="w-full h-full object-cover" alt="Start Frame" />
                      <button onClick={removeUploadedImage} className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="w-5 h-5 text-white" />
                      </button>
                      <div className="absolute bottom-0 inset-x-0 bg-black/80 text-[8px] text-center text-white py-0.5">Start Frame</div>
                    </div>
                  )}
                </div>
                
                <div className="absolute bottom-5 right-5 flex gap-3 items-center">
                <button className="text-white hover:text-purple-400 transition-colors p-2.5 bg-[#1e2430] rounded-xl border border-gray-700" title="Enhance Prompt">
                  <Wand2 className="w-5 h-5" />
                </button>
                <button onClick={activeTab === 'image' ? handleGenerateImage : handleGenerateVideo} disabled={loading} className="bg-[#8a68e8] hover:bg-[#7b5cce] text-white font-bold py-3 px-6 rounded-xl flex items-center gap-2 shadow-lg transition-all disabled:opacity-50 disabled:scale-100">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                  <span>Generate</span>
                </button>
              </div>
            </div>

            {/* Tabs Navigation */}
            <div className="flex bg-[#131822] border border-gray-800 p-1 rounded-xl w-fit mt-4">
              <button onClick={() => {setActiveTab('image'); setShowGallery(false); setGeneratedAssets([]);}} className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${!showGallery && activeTab === 'image' ? 'bg-[#1e2430] text-white shadow-sm' : 'text-gray-500 hover:text-gray-200'}`}>
                <ImageIcon className="w-4 h-4" /> Image
              </button>
              <button onClick={() => {setActiveTab('video'); setShowGallery(false); setGeneratedAssets([]);}} className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all border-l border-gray-800/50 flex items-center gap-2 ${!showGallery && activeTab === 'video' ? 'bg-[#1e2430] text-purple-400 shadow-sm' : 'text-gray-500 hover:text-gray-200'}`}>
                <PlaySquare className="w-4 h-4" /> Video
              </button>
              <div className="w-px bg-gray-800/50 mx-1"></div>
              <button onClick={() => setShowGallery(true)} className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${showGallery ? 'bg-[#1e2430] text-[#30e176] shadow-sm' : 'text-gray-500 hover:text-gray-200'}`}>
                <LayoutGrid className="w-4 h-4" /> My Gallery
              </button>
            </div>

            {/* Generated Content Area */}
            <div className="mt-12">
              {showGallery ? (
                <div className="animate-in fade-in duration-500">
                  <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <LayoutGrid className="w-6 h-6 text-[#30e176]" /> Galeri Saya
                    </h3>
                    {gallery.length > 0 && (
                      <button 
                        onClick={() => {
                          if(confirmClear) { setGallery([]); setConfirmClear(false); }
                          else { setConfirmClear(true); setTimeout(() => setConfirmClear(false), 3000); }
                        }} 
                        className={`text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm ${confirmClear ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-[#1e2430] hover:bg-gray-800 text-red-400 border border-red-900/30'}`}
                      >
                        {confirmClear ? "Yakin Hapus Semua?" : "Bersihkan Galeri"}
                      </button>
                    )}
                  </div>
                  {gallery.length === 0 ? (
                    <div className="text-center py-24 bg-[#131822]/30 border-2 border-dashed border-gray-800 rounded-3xl flex flex-col items-center">
                      <LayoutGrid className="w-16 h-16 text-gray-700 mb-6" />
                      <p className="text-gray-400 font-medium text-lg">Galeri Anda masih kosong.</p>
                      <p className="text-gray-600 text-sm mt-2">Buat karya pertama Anda di tab Image atau Video!</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {gallery.flatMap(g => g.assets.map((asset, i) => {
                        const fileUrl = asset.motionMP4URL || asset.url;
                        const isVid = fileUrl?.endsWith('.mp4') || g.type === 'video';
                        return (
                        <div key={`${g.id}-${i}`} className="bg-[#1e2430] border border-gray-700 rounded-2xl overflow-hidden shadow-2xl group flex flex-col relative animate-in fade-in zoom-in duration-500">
                          
                          {/* Label Prompt Muncul Saat Di-hover */}
                          <div className="absolute top-3 left-3 right-14 bg-black/80 backdrop-blur-md px-3 py-2 rounded-xl text-xs text-gray-200 opacity-0 group-hover:opacity-100 transition-all z-10 pointer-events-none line-clamp-3 leading-relaxed shadow-lg border border-gray-700/50">
                            <span className="text-[#8a68e8] text-[10px] font-black uppercase tracking-wider block mb-1">{g.type} PROMPT</span>
                            {g.prompt}
                          </div>
                          
                          {/* Tombol Hapus Satuan */}
                          <button onClick={() => setGallery(prev => prev.map(item => item.id === g.id ? {...item, assets: item.assets.filter(a => a.id !== asset.id)} : item).filter(item => item.assets.length > 0))} className="absolute top-3 right-3 bg-red-500/90 hover:bg-red-500 p-2.5 rounded-xl text-white opacity-0 group-hover:opacity-100 transition-all z-20 shadow-lg hover:scale-105 active:scale-95 cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>

                          {isVid ? (
                            <video src={fileUrl} autoPlay loop muted playsInline className="w-full h-auto aspect-[16/9] object-cover bg-black" />
                          ) : (
                            <img src={fileUrl} className="w-full h-auto object-cover aspect-square bg-black" />
                          )}
                          <div className="p-4 bg-[#131822] flex justify-between gap-3 border-t border-gray-700">
                            <button onClick={() => window.open(fileUrl, '_blank')} className="text-xs font-bold bg-[#1e2430] hover:bg-gray-700 border border-gray-600 px-4 py-2.5 rounded-xl text-white flex-1 flex items-center justify-center gap-2 transition-colors"><Download className="w-4 h-4"/> Download {isVid ? 'Video' : 'Image'}</button>
                          </div>
                        </div>
                      )}))}
                    </div>
                  )}
                </div>
              ) : (isPolling || loading) ? (
                <div className="text-center py-24 bg-[#131822]/50 border-2 border-dashed border-gray-800 rounded-3xl flex flex-col items-center">
                  <Loader2 className="w-12 h-12 animate-spin text-[#8a68e8] mb-5" />
                  <p className="text-white font-bold text-xl mb-2">{statusMessage || "Memproses permintaan..."}</p>
                  <p className="text-gray-500 text-sm italic">AI sedang bekerja, mohon jangan tutup halaman ini.</p>
                </div>
              ) : generatedAssets.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {generatedAssets.map((asset, i) => {
                    const fileUrl = asset.motionMP4URL || asset.url;
                    const isVid = fileUrl?.endsWith('.mp4') || activeTab === 'video';
                    return (
                    <div key={i} className="bg-[#1e2430] border border-gray-700 rounded-2xl overflow-hidden shadow-2xl group flex flex-col animate-in fade-in zoom-in duration-500">
                      {isVid ? <video src={fileUrl} autoPlay loop controls className="w-full h-auto aspect-[16/9] object-cover" /> : <img src={fileUrl} className="w-full h-auto object-cover aspect-square" />}
                      <div className="p-4 bg-[#131822] flex justify-between gap-3 border-t border-gray-700">
                        <button onClick={() => window.open(fileUrl, '_blank')} className="text-xs font-bold bg-[#8a68e8] hover:bg-[#7b5cce] px-4 py-2 rounded-lg text-white flex-1 flex items-center justify-center gap-2 transition-colors"><Download className="w-4 h-4"/> Download</button>
                      </div>
                    </div>
                  )})}
                </div>
              ) : (
                <div className="text-center py-32 bg-[#131822] border border-gray-800 rounded-3xl flex flex-col items-center">
                  <p className="text-gray-300 font-bold text-sm">You still have yet to make your first AI {activeTab} generation. Please type a prompt above to create your first {activeTab} set.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
        {showKeyModal && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-4 backdrop-blur-md">
            <div className="bg-[#131822] border border-gray-700 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
              <div className="flex justify-between items-center"><h2 className="text-xl font-bold flex items-center gap-2 text-white"><Key className="text-[#8a68e8] w-6 h-6"/> Kelola API Keys</h2><button onClick={()=>setShowKeyModal(false)} className="text-gray-500 hover:text-white transition-colors"><X/></button></div>
              <textarea className="w-full bg-[#0b0f19] border border-gray-700 rounded-xl p-4 h-52 text-green-400 font-mono text-sm outline-none focus:border-[#8a68e8] transition-all leading-relaxed" placeholder="Paste kunci API Anda di sini (pisahkan baris baru)..." value={rawApiKeys} onChange={(e)=>setRawApiKeys(e.target.value)} />
              <div className="flex justify-end gap-3 pt-2"><button onClick={()=>setRawApiKeys('')} className="bg-transparent border border-gray-700 hover:bg-gray-800 text-gray-400 px-6 py-2.5 rounded-xl transition-all">Bersihkan</button><button onClick={()=>setShowKeyModal(false)} className="bg-[#8a68e8] hover:bg-[#7b5cce] text-white px-8 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-purple-900/30">Simpan</button></div>
            </div>
          </div>
        )}

        {showBalanceModal && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-4 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-[#131822] border border-gray-700 rounded-3xl max-w-lg w-full p-8 space-y-8 overflow-y-auto max-h-[85vh] shadow-2xl relative">
              <button onClick={()=>setShowBalanceModal(false)} className="absolute right-6 top-6 text-gray-500 hover:text-white transition-colors"><X className="w-6 h-6"/></button>
              <div className="text-center"><h2 className="text-2xl font-black text-white mb-2">Estimasi Saldo Akun</h2><p className="text-gray-500 text-sm">Akumulasi dari seluruh API Key yang valid</p></div>
              {isCheckingBalance ? <div className="py-12 flex flex-col items-center gap-4"><Loader2 className="w-12 h-12 animate-spin text-[#8a68e8]"/><span className="text-gray-400">Sedang menghitung...</span></div> : (
                <div className="space-y-6">
                  <div className="bg-gradient-to-br from-purple-600/10 to-blue-600/10 border border-purple-500/30 p-8 rounded-3xl text-center shadow-inner">
                    <h3 className="text-[#8a68e8] text-xs font-black uppercase tracking-widest mb-3">Total Saldo (USD)</h3>
                    <div className="text-5xl font-black text-green-400 drop-shadow-sm">${(balanceInfo?.apiPaidTokens * 0.00149425).toFixed(2)}</div>
                    <div className="text-gray-500 text-xs mt-3 font-medium">Setara dengan {balanceInfo?.apiPaidTokens?.toLocaleString()} API Tokens</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-[#1e2430] p-4 rounded-2xl border border-gray-800 text-center"><span className="text-gray-500 text-[10px] uppercase font-bold block mb-1">Keys Valid</span><div className="text-white text-xl font-black">{balanceInfo?.validKeys}</div></div>
                    <div className="bg-[#1e2430] p-4 rounded-2xl border border-gray-800 text-center"><span className="text-gray-500 text-[10px] uppercase font-bold block mb-1">Keys Gagal</span><div className="text-red-400 text-xl font-black">{balanceInfo?.invalidKeys}</div></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </>
  );
}