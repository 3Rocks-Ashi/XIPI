import React, { useState, useRef } from 'react';
import { Plus, Trash2, Download, Image as ImageIcon, Settings, Info, Shirt, Scissors, Globe } from 'lucide-react';

// 多语言翻译字典
const TRANSLATIONS = {
  en: {
    tshirt: 'T-Shirt', pants: 'Pants', shorts: 'Shorts', hoodie: 'Hoodie',
    chest: 'Chest', length: 'Length', shoulder: 'Shoulder', sleeve: 'Sleeve',
    waist: 'Waist', hip: 'Hip', bottom: 'Bottom', leg_opening: 'Leg Opening', height: 'Height', weight: 'Weight',
    size: 'SIZE', title_suffix: 'SIZE CHART', settings: 'Settings', garment_type: 'Garment Type', chart_title: 'Chart Title',
    unit: 'Measurement Unit', custom_logo: 'Custom Logo', visible_cols: 'Visible Columns', size_data: 'Size Data', add_size: 'Add Size', download: 'Download Image (PNG)',
    cm: 'Centimeters (cm)', inch: 'Inches (in)', tolerance: 'Tolerance of ± 0.5 inch',
    info: 'Height and Weight columns are highly recommended for better buyer guidance.',
    subtitle: 'Select garment type, customize columns, and download the image.',
    unit_note: 'All measurements are in', language: 'Language', app_title: 'Visual Size Chart Generator', size_label: 'Size'
  },
  th: {
    tshirt: 'เสื้อยืด', pants: 'กางเกงขายาว', shorts: 'กางเกงขาสั้น', hoodie: 'เสื้อฮู้ด',
    chest: 'รอบอก', length: 'ความยาว', shoulder: 'ไหล่กว้าง', sleeve: 'ความยาวแขน',
    waist: 'รอบเอว', hip: 'สะโพก', bottom: 'ปลายขา', leg_opening: 'รอบขา', height: 'ส่วนสูง', weight: 'น้ำหนัก',
    size: 'ไซส์', title_suffix: 'ตารางไซส์', settings: 'การตั้งค่า', garment_type: 'ประเภทเสื้อผ้า', chart_title: 'ชื่อตารางไซส์',
    unit: 'หน่วยวัด', custom_logo: 'โลโก้ที่กำหนดเอง', visible_cols: 'คอลัมน์ที่แสดง', size_data: 'ข้อมูลไซส์', add_size: 'เพิ่มไซส์', download: 'ดาวน์โหลด (PNG)',
    cm: 'เซนติเมตร (cm)', inch: 'นิ้ว (in)', tolerance: 'ความคลาดเคลื่อน ± 0.5 นิ้ว',
    info: 'แนะนำให้ระบุส่วนสูงและน้ำหนักเพื่อช่วยในการตัดสินใจของลูกค้า',
    subtitle: 'เลือกประเภทเสื้อผ้า ปรับแต่งคอลัมน์ และดาวน์โหลดรูปภาพ',
    unit_note: 'การวัดทั้งหมดอยู่ในหน่วย', language: 'ภาษา', app_title: 'เครื่องมือสร้างตารางไซส์', size_label: 'ไซส์'
  },
  id: {
    tshirt: 'Kaos', pants: 'Celana Panjang', shorts: 'Celana Pendek', hoodie: 'Jaket Hoodie',
    chest: 'Lingkar Dada', length: 'Panjang', shoulder: 'Lebar Bahu', sleeve: 'Panjang Lengan',
    waist: 'Lingkar Pinggang', hip: 'Lingkar Pinggul', bottom: 'Lebar Bawah', leg_opening: 'Lingkar Paha', height: 'Tinggi Badan', weight: 'Berat Badan',
    size: 'UKURAN', title_suffix: 'PANDUAN UKURAN', settings: 'Pengaturan', garment_type: 'Jenis Pakaian', chart_title: 'Judul Tabel Ukuran',
    unit: 'Satuan Ukuran', custom_logo: 'Logo Kustom', visible_cols: 'Kolom Tampil', size_data: 'Data Ukuran', add_size: 'Tambah Ukuran', download: 'Unduh Gambar',
    cm: 'Sentimeter (cm)', inch: 'Inci (in)', tolerance: 'Toleransi ukuran ± 0.5 inci',
    info: 'Kolom Tinggi dan Berat Badan sangat disarankan untuk panduan pembeli yang lebih baik.',
    subtitle: 'Pilih jenis pakaian, sesuaikan kolom, dan unduh gambar.',
    unit_note: 'Semua ukuran dalam', language: 'Bahasa', app_title: 'Pembuat Tabel Ukuran Visual', size_label: 'Ukuran'
  }
};

// 动态获取服装配置
const getGarmentConfig = (lang) => {
  const t = TRANSLATIONS[lang];
  return {
    tshirt: { id: 'tshirt', name: t.tshirt, defaultTitle: `${t.title_suffix} (${t.tshirt.toUpperCase()})`, labels: { A: t.chest, B: t.length, C: t.shoulder, D: t.sleeve, E: t.height, F: t.weight } },
    pants: { id: 'pants', name: t.pants, defaultTitle: `${t.title_suffix} (${t.pants.toUpperCase()})`, labels: { A: t.waist, B: t.hip, C: t.length, D: t.bottom, E: t.height, F: t.weight } },
    shorts: { id: 'shorts', name: t.shorts, defaultTitle: `${t.title_suffix} (${t.shorts.toUpperCase()})`, labels: { A: t.waist, B: t.hip, C: t.length, D: t.leg_opening, E: t.height, F: t.weight } },
    hoodie: { id: 'hoodie', name: t.hoodie, defaultTitle: `${t.title_suffix} (${t.hoodie.toUpperCase()})`, labels: { A: t.chest, B: t.length, C: t.shoulder, D: t.sleeve, E: t.height, F: t.weight } }
  };
};

// 各种服装的默认尺码数据 (新增了 E: Height 和 F: Weight)
const defaultTshirtRows = [
  { id: 't1', size: 'S', valA: '100', valB: '68', valC: '44', valD: '20', valE: '160-165', valF: '50-60' },
  { id: 't2', size: 'M', valA: '104', valB: '70', valC: '46', valD: '21', valE: '165-170', valF: '60-70' },
  { id: 't3', size: 'L', valA: '108', valB: '72', valC: '48', valD: '22', valE: '170-175', valF: '70-80' },
  { id: 't4', size: 'XL', valA: '112', valB: '74', valC: '50', valD: '23', valE: '175-180', valF: '80-90' },
  { id: 't5', size: '2XL', valA: '116', valB: '76', valC: '52', valD: '24', valE: '180-185', valF: '90-100' },
];

const defaultPantsRows = [
  { id: 'p1', size: 'S', valA: '76', valB: '100', valC: '102', valD: '20', valE: '160-165', valF: '50-60' },
  { id: 'p2', size: 'M', valA: '80', valB: '104', valC: '104', valD: '21', valE: '165-170', valF: '60-70' },
  { id: 'p3', size: 'L', valA: '84', valB: '108', valC: '106', valD: '22', valE: '170-175', valF: '70-80' },
  { id: 'p4', size: 'XL', valA: '88', valB: '112', valC: '108', valD: '23', valE: '175-180', valF: '80-90' },
  { id: 'p5', size: '2XL', valA: '92', valB: '116', valC: '110', valD: '24', valE: '180-185', valF: '90-100' },
];

const defaultShortsRows = [
  { id: 's1', size: 'S', valA: '76', valB: '100', valC: '45', valD: '26', valE: '160-165', valF: '50-60' },
  { id: 's2', size: 'M', valA: '80', valB: '104', valC: '46', valD: '27', valE: '165-170', valF: '60-70' },
  { id: 's3', size: 'L', valA: '84', valB: '108', valC: '47', valD: '28', valE: '170-175', valF: '70-80' },
  { id: 's4', size: 'XL', valA: '88', valB: '112', valC: '48', valD: '29', valE: '175-180', valF: '80-90' },
  { id: 's5', size: '2XL', valA: '92', valB: '116', valC: '49', valD: '30', valE: '180-185', valF: '90-100' },
];

const defaultHoodieRows = [
  { id: 'h1', size: 'S', valA: '106', valB: '68', valC: '46', valD: '62', valE: '160-165', valF: '50-60' },
  { id: 'h2', size: 'M', valA: '110', valB: '70', valC: '48', valD: '63', valE: '165-170', valF: '60-70' },
  { id: 'h3', size: 'L', valA: '114', valB: '72', valC: '50', valD: '64', valE: '170-175', valF: '70-80' },
  { id: 'h4', size: 'XL', valA: '118', valB: '74', valC: '52', valD: '65', valE: '175-180', valF: '80-90' },
  { id: 'h5', size: '2XL', valA: '122', valB: '76', valC: '54', valD: '66', valE: '180-185', valF: '90-100' },
];

export default function App() {
  const svgRef = useRef(null);

  // 多语言状态
  const [language, setLanguage] = useState('en');
  const t = TRANSLATIONS[language];
  const GARMENT_CONFIG = getGarmentConfig(language);

  // 状态管理
  const [garmentType, setGarmentType] = useState('tshirt');
  const [settings, setSettings] = useState({
    title: getGarmentConfig('en').tshirt.defaultTitle,
    unit: 'cm',
    logoUrl: '20250516-154044_3.png',
  });
  
  // 控制 A/B/C/D/E/F 每一列是否可见
  const [visibleColumns, setVisibleColumns] = useState({
    A: true, B: true, C: true, D: true, E: true, F: true
  });

  const [rows, setRows] = useState(defaultTshirtRows);
  const currentLabels = GARMENT_CONFIG[garmentType].labels;

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSettings(prev => ({ ...prev, logoUrl: event.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTypeChange = (type) => {
    setGarmentType(type);
    setSettings({ ...settings, title: GARMENT_CONFIG[type].defaultTitle });
    // 重置数据时保持 E/F 列的格式
    if (type === 'pants') setRows([...defaultPantsRows]);
    else if (type === 'shorts') setRows([...defaultShortsRows]);
    else if (type === 'hoodie') setRows([...defaultHoodieRows]);
    else setRows([...defaultTshirtRows]);
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    const newConfig = getGarmentConfig(newLang);
    setSettings(prev => ({ ...prev, title: newConfig[garmentType].defaultTitle }));
  };

  const handleAddRow = () => {
    setRows([...rows, { 
      id: Math.random().toString(36).substring(7), 
      size: 'New', 
      valA: '', valB: '', valC: '', valD: '', valE: '', valF: '' 
    }]);
  };

  const handleRemoveRow = (id) => {
    if (rows.length <= 1) return;
    setRows(rows.filter(row => row.id !== id));
  };

  const handleChange = (id, field, value) => {
    setRows(rows.map(row => row.id === id ? { ...row, [field]: value } : row));
  };

  const exportAsImage = () => {
    const svgElement = svgRef.current;
    if (!svgElement) return;

    const serializer = new XMLSerializer();
    let svgString = serializer.serializeToString(svgElement);
    if (!svgString.includes('xmlns="http://www.w3.org/2000/svg"')) {
      svgString = svgString.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }

    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const DOMURL = window.URL || window.webkitURL || window;
    const url = DOMURL.createObjectURL(svgBlob);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      const scale = 2; // 提高分辨率
      
      // 动态获取 SVG 的视口尺寸，防止超长表格或超宽列被截断
      const viewBox = svgElement.getAttribute('viewBox').split(' ');
      const vWidth = parseInt(viewBox[2], 10) || 1000;
      const vHeight = parseInt(viewBox[3], 10) || 540;

      canvas.width = vWidth * scale;
      canvas.height = vHeight * scale;
      
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      DOMURL.revokeObjectURL(url);

      const imgURI = canvas.toDataURL('image/png').replace('image/png', 'image/octet-stream');
      const link = document.createElement('a');
      link.download = `Size_Chart_${GARMENT_CONFIG[garmentType].name}.png`;
      link.href = imgURI;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    img.src = url;
  };

  // 动态计算 SVG 表格的列和位置
  const rowHeight = 40;
  
  // 生成当前激活的列配置 (A, B, C, D 带有单位，E, F 是特殊建议列)
  const columnsConfig = [
    { key: 'size', label: t.size, width: 70, dataKey: 'size' },
    ...(visibleColumns.A ? [{ key: 'A', label: `${currentLabels.A.toUpperCase()} (A)`, width: 85, dataKey: 'valA' }] : []),
    ...(visibleColumns.B ? [{ key: 'B', label: `${currentLabels.B.toUpperCase()} (B)`, width: 85, dataKey: 'valB' }] : []),
    ...(visibleColumns.C ? [{ key: 'C', label: `${currentLabels.C.toUpperCase()} (C)`, width: 95, dataKey: 'valC' }] : []),
    ...(visibleColumns.D ? [{ key: 'D', label: `${currentLabels.D.toUpperCase()} (D)`, width: 85, dataKey: 'valD' }] : []),
    ...(visibleColumns.E ? [{ key: 'E', label: `${currentLabels.E.toUpperCase()}`, width: 90, dataKey: 'valE' }] : []),
    ...(visibleColumns.F ? [{ key: 'F', label: `${currentLabels.F.toUpperCase()}`, width: 80, dataKey: 'valF' }] : []),
  ];

  const tableWidth = columnsConfig.reduce((sum, col) => sum + col.width, 0);
  const tableHeight = (rows.length + 1) * rowHeight;
  const tableStartY = 130;
  
  // 动态计算 SVG 总宽度和总高度，确保全选列或行数较多时不会被截断
  const svgWidth = 1000;
  const minSvgHeight = 540;
  const svgHeight = Math.max(minSvgHeight, tableStartY + tableHeight + 80);
  const footerY = svgHeight - 30;
  
  // 动态居中表格（由于画布加宽至 1000，调整中心点坐标）
  const tableStartX = Math.max(380, 680 - (tableWidth / 2));

  // 计算每列的具体 X 坐标
  let currentX = tableStartX;
  const colPositions = columnsConfig.map(col => {
    const pos = { ...col, x: currentX };
    currentX += col.width;
    return pos;
  });

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 p-2 rounded-lg text-white">
              <ImageIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t.app_title}</h1>
              <p className="text-sm text-gray-500">{t.subtitle}</p>
            </div>
          </div>
          <button 
            onClick={exportAsImage}
            className="flex items-center px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors shadow-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            {t.download}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {}
          <div className="lg:col-span-5 xl:col-span-4 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-gray-500" />
                {t.settings}
              </h2>
              
              <div className="space-y-5">
                {/* Language Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.language}</label>
                  <div className="flex items-center relative">
                    <Globe className="w-4 h-4 absolute left-3 text-gray-500" />
                    <select 
                      value={language} 
                      onChange={(e) => handleLanguageChange(e.target.value)} 
                      className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm font-medium"
                    >
                      <option value="en">English</option>
                      <option value="th">ไทย (Thai)</option>
                      <option value="id">Bahasa Indonesia</option>
                    </select>
                  </div>
                </div>

                {/* Garment Type Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t.garment_type}</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => handleTypeChange('tshirt')} className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${garmentType === 'tshirt' ? 'bg-blue-50 border-blue-600 text-blue-700' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}>
                      <Shirt className="w-4 h-4" /> {GARMENT_CONFIG.tshirt.name}
                    </button>
                    <button onClick={() => handleTypeChange('pants')} className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${garmentType === 'pants' ? 'bg-blue-50 border-blue-600 text-blue-700' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}>
                      <Scissors className="w-4 h-4 transform rotate-180" /> {GARMENT_CONFIG.pants.name}
                    </button>
                    <button onClick={() => handleTypeChange('shorts')} className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${garmentType === 'shorts' ? 'bg-blue-50 border-blue-600 text-blue-700' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}>
                      <Scissors className="w-4 h-4" /> {GARMENT_CONFIG.shorts.name}
                    </button>
                    <button onClick={() => handleTypeChange('hoodie')} className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${garmentType === 'hoodie' ? 'bg-blue-50 border-blue-600 text-blue-700' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}>
                      <Shirt className="w-4 h-4" /> {GARMENT_CONFIG.hoodie.name}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.chart_title}</label>
                    <input type="text" value={settings.title} onChange={(e) => setSettings({...settings, title: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.unit}</label>
                    <select value={settings.unit} onChange={(e) => setSettings({...settings, unit: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm">
                      <option value="cm">{t.cm}</option>
                      <option value="inch">{t.inch}</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.custom_logo}</label>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                  </div>
                </div>

                {/* 核心新功能：可见列控制 */}
                <div className="col-span-2 pt-3 border-t border-gray-100">
                  <label className="block text-sm font-semibold text-gray-800 mb-2">{t.visible_cols}</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['A', 'B', 'C', 'D', 'E', 'F'].map(col => (
                      <label key={col} className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer p-1.5 hover:bg-gray-50 rounded">
                        <input
                          type="checkbox"
                          checked={visibleColumns[col]}
                          onChange={(e) => setVisibleColumns({...visibleColumns, [col]: e.target.checked})}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <span className="truncate" title={currentLabels[col]}>{currentLabels[col]} ({col})</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">{t.size_data}</h2>
                <button onClick={handleAddRow} className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                  <Plus className="w-4 h-4" /> {t.add_size}
                </button>
              </div>
              
              <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2">
                {rows.map((row) => (
                  <div key={row.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200 relative group">
                    <div className="flex flex-wrap gap-2">
                      {/* Size Input */}
                      <div className="flex-1 min-w-[50px]">
                        <label className="block text-xs text-gray-500 mb-1 font-semibold">{t.size_label}</label>
                        <input type="text" value={row.size} onChange={(e) => handleChange(row.id, 'size', e.target.value)} className="w-full px-1 py-1 text-xs border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500 font-bold text-center" />
                      </div>
                      
                      {/* Dynamic Column Inputs */}
                      {['A', 'B', 'C', 'D', 'E', 'F'].map(col => visibleColumns[col] && (
                        <div key={col} className="flex-1 min-w-[50px]">
                          <label className="block text-[10px] text-gray-500 mb-1 truncate" title={currentLabels[col]}>{currentLabels[col]}</label>
                          <input type="text" value={row[`val${col}`]} onChange={(e) => handleChange(row.id, `val${col}`, e.target.value)} className="w-full px-1 py-1 text-xs border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500 text-center" />
                        </div>
                      ))}
                    </div>
                    {rows.length > 1 && (
                      <button onClick={() => handleRemoveRow(row.id)} className="absolute -top-2 -right-2 bg-red-100 text-red-600 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-200 shadow-sm" title="Delete Row">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-xl flex gap-3 text-sm text-blue-800">
              <Info className="w-5 h-5 shrink-0" />
              <p>{t.info}</p>
            </div>
          </div>

          {}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col items-center">
            <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-200 w-full overflow-x-auto flex justify-center">
              
              <svg 
                ref={svgRef}
                viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
                className="w-full max-w-[1000px] h-auto bg-white drop-shadow-sm font-sans"
                style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
              >
                <defs>
                  <marker id="arrow-start" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 10 0 L 0 5 L 10 10 z" fill="#dc2626" />
                  </marker>
                  <marker id="arrow-end" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#dc2626" />
                  </marker>
                  <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.05"/>
                  </filter>
                </defs>

                {/* White Background */}
                <rect width="100%" height="100%" fill="#ffffff" />

                {/* Logo */}
                {settings.logoUrl && (
                  <image href={settings.logoUrl} x="20" y="20" width="120" height="120" preserveAspectRatio="xMidYMid meet" />
                )}

                {/* Title & Unit */}
                <text x={svgWidth / 2} y="60" fontSize="28" fontWeight="bold" fill="#111827" textAnchor="middle" letterSpacing="1">
                  {settings.title.toUpperCase()}
                </text>
                <text x={svgWidth / 2} y="85" fontSize="14" fill="#6b7280" textAnchor="middle">
                  {t.unit_note} {settings.unit === 'cm' ? t.cm : t.inch}
                </text>

                {/* Garment Illustration */}
                <g transform="translate(50, 110)">
                  
                  {garmentType === 'tshirt' && (
                    <g id="tshirt-diagram">
                      {/* Outline */}
                      <path d="M 140 20 Q 175 45 210 20 L 280 40 L 310 110 L 260 130 L 240 85 L 240 280 Q 175 290 110 280 L 110 85 L 90 130 L 40 110 L 70 40 Z" fill="#f3f4f6" stroke="#374151" strokeWidth="2.5" strokeLinejoin="round" filter="url(#shadow)" />
                      {/* Details */}
                      <path d="M 140 20 Q 175 55 210 20" fill="none" stroke="#374151" strokeWidth="1.5" />
                      <path d="M 140 20 Q 175 35 210 20" fill="none" stroke="#e5e7eb" strokeWidth="1" />
                      <line x1="110" y1="85" x2="125" y2="35" stroke="#9ca3af" strokeWidth="1" strokeDasharray="3,3" />
                      <line x1="240" y1="85" x2="225" y2="35" stroke="#9ca3af" strokeWidth="1" strokeDasharray="3,3" />

                      {visibleColumns.A && (
                        <g>
                          <line x1="110" y1="150" x2="240" y2="150" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="175" cy="150" r="12" fill="#dc2626" />
                          <text x="175" y="154" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">A</text>
                        </g>
                      )}
                      {visibleColumns.B && (
                        <g>
                          <line x1="130" y1="25" x2="130" y2="283" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="130" cy="160" r="12" fill="#dc2626" />
                          <text x="130" y="164" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">B</text>
                        </g>
                      )}
                      {visibleColumns.C && (
                        <g>
                          <line x1="75" y1="12" x2="275" y2="12" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="175" cy="12" r="12" fill="#dc2626" />
                          <text x="175" y="16" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">C</text>
                        </g>
                      )}
                      {visibleColumns.D && (
                        <g>
                          <line x1="260" y1="35" x2="310" y2="100" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="285" cy="65" r="12" fill="#dc2626" />
                          <text x="285" y="69" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">D</text>
                        </g>
                      )}
                    </g>
                  )}

                  {garmentType === 'pants' && (
                    <g id="pants-diagram">
                      <path d="M 100 20 Q 150 25 200 20 L 210 80 L 225 340 L 165 340 L 150 140 L 135 340 L 75 340 L 90 80 Z" fill="#f3f4f6" stroke="#374151" strokeWidth="2.5" strokeLinejoin="round" filter="url(#shadow)" />
                      <path d="M 100 20 Q 150 25 200 20" fill="none" stroke="#374151" strokeWidth="1.5" />
                      <path d="M 98 40 Q 150 45 202 40" fill="none" stroke="#374151" strokeWidth="1.5" />
                      <path d="M 150 42 L 150 120" fill="none" stroke="#374151" strokeWidth="1.5" />
                      <path d="M 145 115 Q 150 125 155 115" fill="none" stroke="#374151" strokeWidth="1.5" />
                      <path d="M 90 80 Q 110 90 120 40" fill="none" stroke="#9ca3af" strokeWidth="1.5" />
                      <path d="M 210 80 Q 190 90 180 40" fill="none" stroke="#9ca3af" strokeWidth="1.5" />
                      <line x1="225" y1="330" x2="165" y2="330" stroke="#9ca3af" strokeWidth="1" strokeDasharray="2,2" />
                      <line x1="135" y1="330" x2="75" y2="330" stroke="#9ca3af" strokeWidth="1" strokeDasharray="2,2" />

                      {visibleColumns.A && (
                        <g>
                          <line x1="90" y1="5" x2="210" y2="5" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="150" cy="5" r="12" fill="#dc2626" />
                          <text x="150" y="9" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">A</text>
                        </g>
                      )}
                      {visibleColumns.B && (
                        <g>
                          <line x1="82" y1="90" x2="218" y2="90" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="150" cy="90" r="12" fill="#dc2626" />
                          <text x="150" y="94" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">B</text>
                        </g>
                      )}
                      {visibleColumns.C && (
                        <g>
                          <line x1="60" y1="20" x2="60" y2="340" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="60" cy="180" r="12" fill="#dc2626" />
                          <text x="60" y="184" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">C</text>
                        </g>
                      )}
                      {visibleColumns.D && (
                        <g>
                          <line x1="235" y1="355" x2="155" y2="355" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="195" cy="355" r="12" fill="#dc2626" />
                          <text x="195" y="359" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">D</text>
                        </g>
                      )}
                    </g>
                  )}

                  {garmentType === 'shorts' && (
                    <g id="shorts-diagram">
                      <path d="M 100 40 Q 150 45 200 40 L 220 100 L 210 240 L 160 235 L 150 140 L 140 235 L 90 240 L 80 100 Z" fill="#f3f4f6" stroke="#374151" strokeWidth="2.5" strokeLinejoin="round" filter="url(#shadow)" />
                      <path d="M 100 40 Q 150 45 200 40" fill="none" stroke="#374151" strokeWidth="1.5" />
                      <path d="M 96 60 Q 150 65 204 60" fill="none" stroke="#374151" strokeWidth="1.5" />
                      <path d="M 150 62 L 150 130" fill="none" stroke="#374151" strokeWidth="1.5" />
                      <path d="M 145 125 Q 150 135 155 125" fill="none" stroke="#374151" strokeWidth="1.5" />
                      <path d="M 85 100 Q 105 110 120 60" fill="none" stroke="#9ca3af" strokeWidth="1.5" />
                      <path d="M 215 100 Q 195 110 180 60" fill="none" stroke="#9ca3af" strokeWidth="1.5" />
                      <line x1="210" y1="230" x2="160" y2="225" stroke="#9ca3af" strokeWidth="1" strokeDasharray="2,2" />
                      <line x1="140" y1="225" x2="90" y2="230" stroke="#9ca3af" strokeWidth="1" strokeDasharray="2,2" />

                      {visibleColumns.A && (
                        <g>
                          <line x1="85" y1="20" x2="215" y2="20" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="150" cy="20" r="12" fill="#dc2626" />
                          <text x="150" y="24" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">A</text>
                        </g>
                      )}
                      {visibleColumns.B && (
                        <g>
                          <line x1="75" y1="110" x2="225" y2="110" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="150" cy="110" r="12" fill="#dc2626" />
                          <text x="150" y="114" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">B</text>
                        </g>
                      )}
                      {visibleColumns.C && (
                        <g>
                          <line x1="60" y1="40" x2="60" y2="240" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="60" cy="140" r="12" fill="#dc2626" />
                          <text x="60" y="144" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">C</text>
                        </g>
                      )}
                      {visibleColumns.D && (
                        <g>
                          <line x1="230" y1="245" x2="150" y2="245" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="190" cy="245" r="12" fill="#dc2626" />
                          <text x="190" y="249" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">D</text>
                        </g>
                      )}
                    </g>
                  )}

                  {garmentType === 'hoodie' && (
                    <g id="hoodie-diagram">
                      <path d="M 175 10 Q 130 10 130 75 L 80 85 L 20 220 L 50 230 L 95 130 L 95 310 L 255 310 L 255 130 L 300 230 L 330 220 L 270 85 L 220 75 Q 220 10 175 10 Z" fill="#f3f4f6" stroke="#374151" strokeWidth="2.5" strokeLinejoin="round" filter="url(#shadow)" />
                      <path d="M 130 75 Q 175 100 220 75" fill="none" stroke="#374151" strokeWidth="1.5" />
                      <path d="M 160 85 Q 155 120 160 140" fill="none" stroke="#374151" strokeWidth="2" />
                      <circle cx="160" cy="140" r="2.5" fill="#374151" />
                      <path d="M 190 85 Q 195 120 190 140" fill="none" stroke="#374151" strokeWidth="2" />
                      <circle cx="190" cy="140" r="2.5" fill="#374151" />
                      <path d="M 120 240 L 140 210 L 210 210 L 230 240 L 230 285 L 120 285 Z" fill="none" stroke="#9ca3af" strokeWidth="1.5" strokeLinejoin="round" />
                      <line x1="95" y1="285" x2="255" y2="285" stroke="#9ca3af" strokeWidth="1.5" />
                      <line x1="26" y1="206" x2="55" y2="220" stroke="#9ca3af" strokeWidth="1.5" />
                      <line x1="324" y1="206" x2="295" y2="220" stroke="#9ca3af" strokeWidth="1.5" />

                      {visibleColumns.A && (
                        <g>
                          <line x1="95" y1="140" x2="255" y2="140" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="175" cy="140" r="12" fill="#dc2626" />
                          <text x="175" y="144" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">A</text>
                        </g>
                      )}
                      {visibleColumns.B && (
                        <g>
                          <line x1="70" y1="75" x2="70" y2="310" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="70" cy="190" r="12" fill="#dc2626" />
                          <text x="70" y="194" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">B</text>
                        </g>
                      )}
                      {visibleColumns.C && (
                        <g>
                          <line x1="80" y1="65" x2="270" y2="65" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="175" cy="65" r="12" fill="#dc2626" />
                          <text x="175" y="69" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">C</text>
                        </g>
                      )}
                      {visibleColumns.D && (
                        <g>
                          <line x1="280" y1="75" x2="340" y2="210" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,4" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
                          <circle cx="310" cy="142" r="12" fill="#dc2626" />
                          <text x="310" y="146" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">D</text>
                        </g>
                      )}
                    </g>
                  )}
                </g>

                {}
                <g transform="translate(0, 0)">
                  {/* Table Background */}
                  <rect x={tableStartX} y={tableStartY} width={tableWidth} height={rowHeight} fill="#f3f4f6" />
                  
                  {/* Outer Border */}
                  <rect x={tableStartX} y={tableStartY} width={tableWidth} height={tableHeight} fill="none" stroke="#d1d5db" strokeWidth="1" />

                  {/* Dynamic Header Texts */}
                  {colPositions.map((col, idx) => (
                    <text key={`header-${idx}`} x={col.x + col.width/2} y={tableStartY + 25} fontSize="12" fontWeight="bold" fill="#374151" textAnchor="middle">
                      {col.label}
                    </text>
                  ))}

                  {/* Dynamic Data Rows */}
                  {rows.map((row, index) => {
                    const y = tableStartY + (index + 1) * rowHeight;
                    return (
                      <g key={row.id}>
                        {/* Horizontal row line */}
                        <line x1={tableStartX} y1={y} x2={tableStartX + tableWidth} y2={y} stroke="#e5e7eb" strokeWidth="1" />
                        
                        {/* Cell Texts */}
                        {colPositions.map((col, colIdx) => (
                          <text 
                            key={`cell-${row.id}-${colIdx}`} 
                            x={col.x + col.width/2} 
                            y={y + 25} 
                            fontSize={col.key === 'E' || col.key === 'F' ? "12" : "14"} 
                            fontWeight={col.key === 'size' ? "bold" : "normal"} 
                            fill={col.key === 'size' ? "#111827" : "#4b5563"} 
                            textAnchor="middle"
                          >
                            {row[col.dataKey] || '-'}
                          </text>
                        ))}
                      </g>
                    );
                  })}

                  {/* Vertical Column Lines */}
                  {colPositions.slice(1).map((col, idx) => (
                    <line key={`vline-${idx}`} x1={col.x} y1={tableStartY} x2={col.x} y2={tableStartY + tableHeight} stroke="#e5e7eb" strokeWidth="1" />
                  ))}
                </g>
                
                {/* Footer Tolerance */}
                <text x={svgWidth / 2} y={footerY} fontSize="14" fill="#111827" textAnchor="middle" fontWeight="bold">
                  {t.tolerance}
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}