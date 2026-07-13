import React, { useState, useEffect, useRef } from 'react';
import { useI18n } from '../context/LanguageContext';
import { motion } from 'motion/react';
import { jsPDF } from 'jspdf';
// @ts-ignore
import { PDF417 } from 'pdf417-generator';
import { 
  QrCode, 
  Download, 
  FileDown, 
  Terminal as TerminalIcon, 
  Copy, 
  Check, 
  FileText,
  AlertCircle,
  HelpCircle,
  Printer
} from 'lucide-react';

// Crisp, high-fidelity SVG representation of the Zebra StageNow logo
const StageNowLogo = ({ className = "w-16 h-16" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Blue Gear base */}
    <path
      d="M50 12c-1.8 0-3.3 1.2-3.7 2.9l-.6 2.3c-.8.2-1.7.5-2.5 1l-2-1.2c-1.6-.9-3.6-.5-4.7.9l-2.8 3.3c-1.1 1.4-1 3.4.3 4.5l1.8 1.4c-.3.8-.5 1.7-.6 2.5l-2.3.6c-1.7.4-2.9 1.9-2.9 3.7v4.7c0 1.8 1.2 3.3 2.9 3.7l2.3.6c.2.8.5 1.7 1 2.5l-1.8 1.4c-1.3 1.1-1.4 3.1-.3 4.5l2.8 3.3c1.1 1.4 3.1 1.8 4.7.9l2-1.2c.8.5 1.7.8 2.5 1l.6 2.3c.4 1.7 1.9 2.9 3.7 2.9h4.7c1.8 0 3.3-1.2 3.7-2.9l.6-2.3c.8-.2 1.7-.5 2.5-1l2 1.2c1.6.9 3.6.5 4.7-.9l2.8-3.3c1.1-1.4 1-3.4-.3-4.5l-1.8-1.4c.3-.8.5-1.7.6-2.5l2.3-.6c1.7-.4 2.9-1.9 2.9-3.7v-4.7c0-1.8-1.2-3.3-2.9-3.7l-2.3-.6c-.2-.8-.5-1.7-1-2.5l1.8-1.4c1.3-1.1 1.4-3.1.3-4.5l-2.8-3.3c-1.1-1.4-3.1-1.8-4.7-.9l-2 1.2c-.8-.5-1.7-.8-2.5-1l-.6-2.3C53.3 13.2 51.8 12 50 12z"
      fill="#0284c7"
    />
    {/* Inner Gear circle */}
    <circle cx="50" cy="45" r="18" fill="#38bdf8" />
    {/* Gear Center (White circle with a blue device/down-arrow icon) */}
    <circle cx="50" cy="45" r="12" fill="white" />
    
    {/* Downward pointing arrow representation */}
    <path
      d="M50 38v14M45 47l5 5 5-5"
      stroke="#0284c7"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    
    {/* Support/Book Stand at the base */}
    <path
      d="M20 78c10 5 20 8 30 8s20-3 30-8M15 84c12 5 23 7 35 7s23-2 35-7"
      stroke="#0284c7"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M20 78l-5 6M80 78l5 6"
      stroke="#0284c7"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
  </svg>
);

export default function TzdRenameTab() {
  const { lang } = useI18n();
  const [terminalName, setTerminalName] = useState('p-kv-khmel1--555');
  const [profileName, setProfileName] = useState('p-kv-khmel1--555');
  const [isManualProfileName, setIsManualProfileName] = useState(false);
  const [mxVersion, setMxVersion] = useState('13.1');
  const [copiedXml, setCopiedXml] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Clean and validate terminal name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Allow standard hostname and profile characters (alphanumeric, hyphens, underscores)
    const cleaned = val.replace(/[^a-zA-Z0-9\-_]/g, '');
    setTerminalName(cleaned);

    if (!isManualProfileName) {
      setProfileName(cleaned);
    }

    if (val !== cleaned) {
      setErrorMsg(
        lang === 'ua'
          ? 'Дозволені лише латинські літери, цифри, дефіс та підкреслення.'
          : 'Разрешены только латинские буквы, цифры, дефис и подчеркивание.'
      );
      setTimeout(() => setErrorMsg(null), 5000);
    } else {
      setErrorMsg(null);
    }
  };

  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<wap-provisioningdoc>
  <characteristic version="${mxVersion}" type="HostsMgr">
    <parm name="HostName" value="${terminalName || 'NEW_NAME'}"/>
    <parm name="DeviceName" value="${terminalName || 'NEW_NAME'}"/>
  </characteristic>
</wap-provisioningdoc>`;

  // Generate barcode on canvas when XML content changes
  useEffect(() => {
    if (!canvasRef.current) return;

    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      const textToEncode = xmlContent.trim();
      if (!textToEncode) return;

      // Draw PDF417 onto canvas with black lines on white for optimal scanning contrast
      PDF417.draw(textToEncode, canvas, 2.5, -1, 3, '#000000');
    } catch (err: any) {
      console.error('Error drawing PDF417:', err);
    }
  }, [xmlContent]);

  const handleCopyXml = () => {
    navigator.clipboard.writeText(xmlContent);
    setCopiedXml(true);
    setTimeout(() => setCopiedXml(false), 2000);
  };

  // Vector logo drawer to ensure super crisp PNG and PDF rendering
  const getLogoDataUrl = (): string => {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const cx = 100;
    const cy = 90;
    
    // Draw book base
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    
    ctx.beginPath();
    ctx.arc(100, 150, 60, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(100, 160, 65, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();

    // Gear base
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(cx, cy, 35, 0, Math.PI * 2);
    ctx.fill();

    // Teeth
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 30, cy + Math.sin(angle) * 30);
      ctx.lineTo(cx + Math.cos(angle) * 45, cy + Math.sin(angle) * 45);
      ctx.stroke();
    }

    // Inner light-blue circle
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();

    // White circle inside
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();

    // Draw Down arrow inside
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    ctx.moveTo(100, 80);
    ctx.lineTo(100, 102);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(92, 94);
    ctx.lineTo(100, 102);
    ctx.lineTo(108, 94);
    ctx.stroke();

    return canvas.toDataURL('image/png');
  };

  const handleDownloadPng = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    
    const printCanvas = document.createElement('canvas');
    const ctx = printCanvas.getContext('2d');
    if (!ctx) return;

    // Create a beautifully formatted A4-aspect sheet for PNG download matching the template
    printCanvas.width = 600;
    printCanvas.height = 800;

    // Background white
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, printCanvas.width, printCanvas.height);

    // Draw Vector Logo
    const logoImg = new Image();
    logoImg.src = getLogoDataUrl();
    
    logoImg.onload = () => {
      ctx.drawImage(logoImg, 40, 40, 70, 70);

      // Title
      ctx.fillStyle = '#000000';
      ctx.font = 'normal 42px Arial, sans-serif';
      ctx.fillText('StageNow', 130, 92);

      // Text Fields
      ctx.fillStyle = '#000000';
      ctx.font = '16px Arial, sans-serif';
      ctx.fillText(`Profile Name:${profileName}`, 40, 160);
      ctx.fillText(`Barcode Type:PDF417JS`, 40, 190);
      ctx.fillText(`Minimum Compatible MX Version:${mxVersion}`, 40, 220);

      ctx.font = '18px Arial, sans-serif';
      ctx.fillText('Scan Barcodes with StageNow Client:', 40, 280);

      // Step indicator '1' in red
      ctx.fillStyle = '#ef4444';
      ctx.font = '22px Arial, sans-serif';
      ctx.fillText('1', 130, 360);

      // Draw the crisp barcode itself
      ctx.drawImage(canvas, 160, 330, 380, 410);

      const a = document.createElement('a');
      a.href = printCanvas.toDataURL('image/png');
      a.download = `stagenow-profile-${profileName}.png`;
      a.click();
    };
  };

  const handleDownloadPdf = () => {
    if (!canvasRef.current) return;

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // 1. Draw the StageNow Logo (crisp vector)
      const logoImgData = getLogoDataUrl();
      if (logoImgData) {
        doc.addImage(logoImgData, 'PNG', 20, 20, 20, 20);
      }

      // 2. StageNow Title
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(28);
      doc.setTextColor(0, 0, 0);
      doc.text('StageNow', 44, 33);

      // 3. Info parameters exactly like the screenshot
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);

      doc.text(`Profile Name:${profileName}`, 20, 52);
      doc.text(`Barcode Type:PDF417JS`, 20, 58);
      doc.text(`Minimum Compatible MX Version:${mxVersion}`, 20, 64);

      // 4. Subtitle
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(13);
      doc.text('Scan Barcodes with StageNow Client:', 20, 82);

      // 5. Red/pink step indicator "1"
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(14);
      doc.setTextColor(239, 68, 68); // Red
      doc.text('1', 52, 102);

      // 6. Barcode Image scaled nicely
      const barcodeCanvas = canvasRef.current;
      const aspectRatio = barcodeCanvas.height / barcodeCanvas.width;
      
      const tempCanvas = document.createElement('canvas');
      PDF417.draw(xmlContent.trim(), tempCanvas, 2, -1, 3, '#000000');
      const imgData = tempCanvas.toDataURL('image/png');

      const barcodeWidth = 100; // in mm
      const barcodeHeight = barcodeWidth * aspectRatio;
      
      doc.addImage(imgData, 'PNG', 60, 96, barcodeWidth, barcodeHeight);

      doc.save(`stagenow-profile-${profileName}.pdf`);
    } catch (err) {
      console.error('PDF Generation failed:', err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
      {/* Styles for direct browser A4 printing */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
            background: transparent !important;
          }
          #stagenow-printable-sheet, #stagenow-printable-sheet * {
            visibility: visible;
          }
          #stagenow-printable-sheet {
            position: absolute;
            left: 15mm;
            top: 15mm;
            width: 180mm;
            background: white !important;
            color: black !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
        }
      `}</style>

      {/* Left Form controls and instruction */}
      <div className="xl:col-span-5 flex flex-col justify-between space-y-5 bg-slate-950/40 border border-slate-800/80 rounded-2xl p-6">
        <div className="space-y-5">
          <div className="flex items-center space-x-2.5 pb-2 border-b border-slate-800/60">
            <div className="p-2 rounded-lg bg-red-500/10 text-red-400">
              <TerminalIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">
                {lang === 'ua' ? 'Налаштування StageNow' : 'Настройки StageNow'}
              </h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">
                {lang === 'ua' ? 'Генерація штрих-коду PDF417JS' : 'Генерация штрих-кода PDF417JS'}
              </p>
            </div>
          </div>

          {/* Desired HostName Input */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">
              {lang === 'ua' ? 'Ім\'я терміналу (HostName / DeviceName):' : 'Имя терминала (HostName / DeviceName):'}
            </label>
            <div className="relative">
              <input
                type="text"
                value={terminalName}
                onChange={handleNameChange}
                maxLength={32}
                placeholder="E.g. p-kv-khmel1--555"
                className="w-full pl-3 pr-16 py-2.5 rounded-xl text-xs font-bold border border-slate-800 bg-slate-950/60 text-white placeholder-slate-600 focus:outline-hidden focus:border-red-500/50 focus:ring-1 focus:ring-red-500/20 tracking-wider transition-all"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[9px] font-mono text-slate-500 font-bold">
                {terminalName.length}/32
              </span>
            </div>
          </div>

          {/* Customizable Profile Name */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">
              {lang === 'ua' ? 'Назва профілю (Profile Name):' : 'Имя профиля (Profile Name):'}
            </label>
            <input
              type="text"
              value={profileName}
              onChange={(e) => {
                setProfileName(e.target.value);
                setIsManualProfileName(true);
              }}
              maxLength={64}
              placeholder="p-kv-khmel1--555"
              className="w-full px-3 py-2.5 rounded-xl text-xs font-bold border border-slate-800 bg-slate-950/60 text-white placeholder-slate-600 focus:outline-hidden focus:border-red-500/50 focus:ring-1 focus:ring-red-500/20 tracking-wider transition-all"
            />
          </div>

          {/* MX Version Selection */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">
              {lang === 'ua' ? 'Версія MX (Minimum Compatible MX Version):' : 'Версия MX (Minimum Compatible MX Version):'}
            </label>
            <select
              value={mxVersion}
              onChange={(e) => setMxVersion(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-xs font-bold border border-slate-800 bg-slate-950/60 text-white focus:outline-hidden focus:border-red-500/50 transition-all cursor-pointer"
            >
              <option value="13.1">13.1</option>
              <option value="11.5">11.5</option>
              <option value="10.2">10.2</option>
              <option value="9.3">9.3</option>
            </select>
          </div>

          {errorMsg && (
            <div className="flex items-start space-x-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-amber-400 text-xs leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Generated XML profile viewer card */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider flex items-center">
                <FileText className="w-3.5 h-3.5 mr-1 text-red-500" />
                {lang === 'ua' ? 'Згенерований XML профіль' : 'Сгенерированный XML профиль'}
              </span>
              <button
                type="button"
                onClick={handleCopyXml}
                className="flex items-center space-x-1 text-[10px] font-bold text-red-400 hover:text-red-300 transition-colors cursor-pointer"
              >
                {copiedXml ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">{lang === 'ua' ? 'Скопійовано!' : 'Скопировано!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{lang === 'ua' ? 'Копіювати XML' : 'Копировать XML'}</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3 rounded-xl border border-slate-900 bg-slate-950/80 text-[10px] font-mono text-slate-400 leading-relaxed overflow-x-auto max-h-[120px] scrollbar-thin">
              {xmlContent}
            </pre>
          </div>
        </div>

        {/* Dynamic usage hints */}
        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/50 space-y-1.5 text-xs">
          <div className="flex items-center space-x-1.5 text-slate-300 font-bold">
            <HelpCircle className="w-4 h-4 text-red-500" />
            <span>{lang === 'ua' ? 'Як користуватися цим профілем?' : 'Как пользоваться этим профилем?'}</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {lang === 'ua' 
              ? 'Зліва задайте параметри профілю. Справа сформується точний бланк StageNow, готовий до миттєвого друку або збереження. Відскануйте його ТЗД-сканером для автоматичного перейменування.' 
              : 'Слева настройте параметры профиля. Справа сформируется точный бланк StageNow, готовый для моментальной печати или сохранения. Отсканируйте его ТСД-сканером для автоматического переименования.'}
          </p>
        </div>
      </div>

      {/* Right Barcode Output preview matching official template exactly */}
      <div className="xl:col-span-7 flex flex-col justify-between items-center bg-slate-950/40 border border-slate-800/80 rounded-2xl p-6 text-center">
        <div className="w-full space-y-4">
          
          {/* Authentic StageNow Sheet Card - Styled 100% to match the screenshot */}
          <div 
            id="stagenow-printable-sheet"
            className="w-full bg-white border border-slate-200 rounded-xl p-8 shadow-xl text-left text-black relative overflow-hidden font-sans"
          >
            {/* Logo and StageNow Title Header */}
            <div className="flex items-start mb-6">
              <StageNowLogo className="w-14 h-14 shrink-0 mr-4" />
              <div className="pt-2">
                <h1 className="text-3xl font-normal tracking-tight text-black font-sans leading-none">StageNow</h1>
              </div>
            </div>

            {/* Profile parameters matching official format */}
            <div className="space-y-1.5 text-sm text-black font-sans mb-8">
              <div>
                <span className="font-normal text-black">Profile Name:</span>
                <span className="font-normal text-black">{profileName}</span>
              </div>
              <div>
                <span className="font-normal text-black">Barcode Type:</span>
                <span className="font-normal text-black">PDF417JS</span>
              </div>
              <div>
                <span className="font-normal text-black">Minimum Compatible MX Version:</span>
                <span className="font-normal text-black">{mxVersion}</span>
              </div>
            </div>

            {/* Scan Barcode Instruction header */}
            <h2 className="text-[17px] font-normal text-black font-sans mb-6">
              Scan Barcodes with StageNow Client:
            </h2>

            {/* Barcode display with Step red number '1' on left */}
            <div className="flex items-start space-x-6 min-h-[340px]">
              {/* Red number '1' positioned at top-left of barcode container */}
              <div className="text-[22px] font-normal text-red-500 select-none pt-2 w-6 text-center">
                1
              </div>

              {/* Barcode drawing area */}
              <div className="flex-1 bg-white p-2 flex items-center justify-start">
                <canvas 
                  ref={canvasRef} 
                  id="barcode-preview"
                  className="max-w-[280px] md:max-w-[340px] bg-white h-auto object-contain"
                />
              </div>
            </div>
            
          </div>
        </div>

        {/* Action Panel - Print, PDF, PNG */}
        <div className="w-full grid grid-cols-3 gap-3.5 mt-5">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handlePrint}
            className="flex items-center justify-center space-x-2 px-4 py-3 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
          >
            <Printer className="w-4 h-4 text-red-500 animate-pulse" />
            <span>{lang === 'ua' ? 'Друкувати бланк' : 'Печать бланка'}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDownloadPng}
            className="flex items-center justify-center space-x-2 px-4 py-3 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-400" />
            <span>{lang === 'ua' ? 'Зберегти PNG' : 'Сохранить PNG'}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDownloadPdf}
            className="flex items-center justify-center space-x-2 px-4 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-lg shadow-red-600/10"
          >
            <FileDown className="w-4 h-4 text-red-200" />
            <span>{lang === 'ua' ? 'Зберегти PDF' : 'Сохранить PDF'}</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
