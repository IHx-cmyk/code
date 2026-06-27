const { createCanvas, loadImage, CanvasRenderingContext2D } = require('canvas');
const axios = require('axios');
const fs = require('fs');

//  atur atur aja di sini 
const config = {
    storeName: 'Pasukan Jaya',
    logoUrl: 'https://files.soonex.biz.id/cc0e64906c2c.png',
    primaryColor: '#FFD700',

    invoiceNumber: 'INV-2026-001',
    cashier: 'Pasukan Pantura',
    date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }),
    time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),

    items: [
        { name: 'Lahan Sawit 20 H', qty: 1, price: 15000 },
        { name: 'Rumah Elon', qty: 1, price: 9000 },
        { name: 'Dino Zyera', qty: 3, price: 1500 },
        { name: 'Jantung Kyu', qty: 1, price: 5000 },
    ],

    taxRate: 11,
    footerText: 'Makasih ye setan.\nMoga masih idup',
};

async function generateReceipt() {
    const { storeName, logoUrl, primaryColor, items, taxRate, footerText, invoiceNumber, cashier, date, time } = config;

    const width = 600;
    const height = 1000;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // backgroundnya
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#f5f5f7');
    bgGrad.addColorStop(1, '#e8e8ec');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // kartu utamanya
    const cardX = 30;
    const cardY = 30;
    const cardW = width - 60;
    const cardH = height - 60;
    const radius = 30;

    ctx.shadowColor = 'rgba(0,0,0,0.10)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.moveTo(cardX + radius, cardY);
    ctx.lineTo(cardX + cardW - radius, cardY);
    ctx.quadraticCurveTo(cardX + cardW, cardY, cardX + cardW, cardY + radius);
    ctx.lineTo(cardX + cardW, cardY + cardH - radius);
    ctx.quadraticCurveTo(cardX + cardW, cardY + cardH, cardX + cardW - radius, cardY + cardH);
    ctx.lineTo(cardX + radius, cardY + cardH);
    ctx.quadraticCurveTo(cardX, cardY + cardH, cardX, cardY + cardH - radius);
    ctx.lineTo(cardX, cardY + radius);
    ctx.quadraticCurveTo(cardX, cardY, cardX + radius, cardY);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // header
    const headerH = 180;
    const gradHeader = ctx.createLinearGradient(cardX, cardY, cardX, cardY + headerH);
    const c = hexToRgb(primaryColor);
    gradHeader.addColorStop(0, `rgba(${c.r}, ${c.g}, ${c.b}, 1)`);
    gradHeader.addColorStop(1, `rgba(${c.r}, ${c.g}, ${c.b}, 0.80)`);
    ctx.beginPath();
    ctx.moveTo(cardX + radius, cardY);
    ctx.lineTo(cardX + cardW - radius, cardY);
    ctx.quadraticCurveTo(cardX + cardW, cardY, cardX + cardW, cardY + radius);
    ctx.lineTo(cardX + cardW, cardY + headerH);
    ctx.lineTo(cardX, cardY + headerH);
    ctx.lineTo(cardX, cardY + radius);
    ctx.quadraticCurveTo(cardX, cardY, cardX + radius, cardY);
    ctx.closePath();
    ctx.fillStyle = gradHeader;
    ctx.fill();

    // logo dari url di atas langit
    let logoImg = null;
    try {
        const response = await axios.get(logoUrl, { responseType: 'arraybuffer' });
        const buffer = Buffer.from(response.data, 'binary');
        logoImg = await loadImage(buffer);
    } catch (e) {
        console.warn('⚠️ Gagal download logo, pakai placeholder.');
    }

    const logoX = cardX + 40;
    const logoY = cardY + 30;
    const logoSize = 100;
    if (logoImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(logoX + logoSize/2, logoY + logoSize/2, logoSize/2, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(logoX + logoSize/2, logoY + logoSize/2, logoSize/2, 0, Math.PI * 2, true);
        ctx.stroke();
    } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(logoX + logoSize/2, logoY + logoSize/2, logoSize/2, 0, Math.PI * 2, true);
        ctx.fill();
        ctx.fillStyle = primaryColor;
        ctx.font = '50px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🏪', logoX + logoSize/2, logoY + logoSize/2 + 4);
    }

    // nama dan inv ny
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px "Courier New", monospace';
    ctx.fillText(storeName, logoX + logoSize + 30, logoY + 40);
    ctx.font = '18px "Courier New", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(`#${invoiceNumber}`, logoX + logoSize + 30, logoY + 85);

    // garis dekor aja
    ctx.beginPath();
    ctx.moveTo(cardX + 30, cardY + headerH - 12);
    ctx.lineTo(cardX + cardW - 30, cardY + headerH - 12);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 10]);
    ctx.stroke();
    ctx.setLineDash([]);

    // tgl, ksir, jam
    let yPos = cardY + headerH + 35;
    ctx.textBaseline = 'top';
    ctx.font = '16px "Courier New", monospace';
    ctx.fillStyle = '#444';
    ctx.textAlign = 'left';
    ctx.fillText(`Tanggal : ${date}`, cardX + 35, yPos);
    ctx.textAlign = 'right';
    ctx.fillText(`Kasir   : ${cashier}`, cardX + cardW - 35, yPos);
    yPos += 32;
    ctx.textAlign = 'left';
    ctx.fillText(`Waktu   : ${time}`, cardX + 35, yPos);
    yPos += 40;

    // gradasi garis ny
    const lineGrad = ctx.createLinearGradient(cardX + 30, 0, cardX + cardW - 30, 0);
    lineGrad.addColorStop(0, 'rgba(0,0,0,0)');
    lineGrad.addColorStop(0.5, primaryColor);
    lineGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cardX + 30, yPos);
    ctx.lineTo(cardX + cardW - 30, yPos);
    ctx.stroke();
    yPos += 20;

  const col1 = cardX + 35;         // item [kiri]
    const col2 = cardX + 290;        // qty [tengah] -> Digeser dari 310 ke 290
    const col3 = cardX + 410;        // harga [kanan] -> Digeser dari 440 ke 410 biar ga nabrak
    const col4 = cardX + cardW - 35; // total [paling ujung kanan]

    ctx.textBaseline = 'top';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillStyle = '#666';
    ctx.textAlign = 'left';
    ctx.fillText('ITEM', col1, yPos);
    ctx.textAlign = 'center';
    ctx.fillText('QTY', col2, yPos);
    ctx.textAlign = 'right';
    ctx.fillText('HARGA', col3, yPos);
    ctx.fillText('TOTAL', col4, yPos);
    yPos += 26;

    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cardX + 30, yPos);
    ctx.lineTo(cardX + cardW - 30, yPos);
    ctx.stroke();
    yPos += 12;

    // dftr item
    let subtotal = 0;
    ctx.font = '16px "Courier New", monospace';
    items.forEach((item) => {
        const qty = item.qty || 1;
        const totalItem = qty * item.price;
        subtotal += totalItem;

        ctx.textBaseline = 'top';
        ctx.fillStyle = '#222';
        ctx.textAlign = 'left';
        // membatasi nama item maksimal 20 karakter agar ga nabrak QTY nya aja sih
        ctx.fillText(item.name.substring(0, 20), col1, yPos);
        
        ctx.textAlign = 'center';
        ctx.fillText(qty, col2, yPos);
        
        ctx.textAlign = 'right';
        ctx.fillStyle = '#444';
        ctx.fillText(formatRupiah(item.price), col3, yPos);
        
        ctx.fillStyle = '#111';
        ctx.font = 'bold 16px "Courier New", monospace';
        ctx.fillText(formatRupiah(totalItem), col4, yPos);
        ctx.font = '16px "Courier New", monospace';
        yPos += 30;
    });

    yPos += 10;

    // garis putus"
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = '#bbb';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cardX + 30, yPos);
    ctx.lineTo(cardX + cardW - 30, yPos);
    ctx.stroke();
    ctx.setLineDash([]);
    yPos += 24;

    // subtotal dan pajak nya
    const taxAmount = subtotal * (taxRate / 100);
    const grandTotal = subtotal + taxAmount;

    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.font = '16px "Courier New", monospace';
    ctx.fillStyle = '#555';
    ctx.fillText('Subtotal', col3, yPos);
    ctx.fillStyle = '#222';
    ctx.fillText(formatRupiah(subtotal), col4, yPos);
    yPos += 28;

    ctx.fillStyle = '#555';
    ctx.fillText(`Pajak (${taxRate}%)`, col3, yPos);
    ctx.fillStyle = '#222';
    ctx.fillText(formatRupiah(taxAmount), col4, yPos);
    yPos += 36;

    // box total
    const boxY = yPos - 4;
    const boxH = 56;
    const cPrimary = hexToRgb(primaryColor);
    ctx.shadowColor = `rgba(${cPrimary.r}, ${cPrimary.g}, ${cPrimary.b}, 0.3)`;
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = primaryColor;
    ctx.beginPath();
    ctx.roundRect(cardX + 30, boxY, cardW - 60, boxH, 12);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    ctx.textBaseline = 'middle';
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText('💰 TOTAL', cardX + 50, boxY + boxH/2);
    ctx.textAlign = 'right';
    ctx.font = 'bold 30px "Courier New", monospace';
    ctx.fillText(formatRupiah(grandTotal), cardX + cardW - 50, boxY + boxH/2);

    yPos = boxY + boxH + 40;

    // ucpan trma ksih atas
    const lines = footerText.split('\n');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '15px "Courier New", monospace';
    ctx.fillStyle = '#888';
    lines.forEach((line, idx) => {
        ctx.fillText(line, cardX + cardW/2, yPos + idx * 22);
    });
    yPos += lines.length * 22 + 20;

    // barcode ala ala 
    const barcodeX = cardX + 80;
    const barcodeY = yPos;
    const barcodeW = cardW - 160;
    const barcodeH = 40;
    ctx.fillStyle = '#111';
    for (let i = 0; i < 45; i++) {
        const x = barcodeX + (i * (barcodeW / 45));
        const w = (Math.random() > 0.4) ? 4 : 2;
        const h = barcodeH * (0.4 + Math.random() * 0.6);
        ctx.fillRect(x, barcodeY + (barcodeH - h), w, h);
    }
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    ctx.strokeRect(barcodeX, barcodeY, barcodeW, barcodeH);

    // footer paling bawah
    ctx.font = '12px "Courier New", monospace';
    ctx.fillStyle = '#555';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('• • • Matur Nuwun • • •', cardX + cardW/2, barcodeY + barcodeH + 22);

    // simpen result ny
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync('struk.png', buffer);
    console.log('✅ SELESAI! File "struk.png" siap. Rapi, HD, & Estetik! 🚀');
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 108, g: 99, b: 255 };
}

function formatRupiah(angka) {
    return 'Rp ' + angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
        const r = typeof radii === 'number' ? radii : (radii || 0);
        this.moveTo(x + r, y);
        this.arcTo(x + w, y, x + w, y + h, r);
        this.arcTo(x + w, y + h, x, y + h, r);
        this.arcTo(x, y + h, x, y, r);
        this.arcTo(x, y, x + w, y, r);
        return this;
    };
}

generateReceipt().catch(err => console.error('❌ Error:', err));
